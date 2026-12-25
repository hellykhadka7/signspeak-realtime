import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { normalizeBackendUrl, usePrediction } from '@/hooks/usePrediction';

describe('usePrediction', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('normalizes trailing slashes and whitespace in backend URL', () => {
    expect(normalizeBackendUrl('  http://localhost:8000///  ')).toBe('http://localhost:8000');
  });

  it('does not submit /predict requests while backend is disconnected or unverified', async () => {
    const { result } = renderHook(() => usePrediction('http://localhost:8000'));

    await act(async () => {
      const sent = await result.current.predict('abc');
      expect(sent).toBe(false);
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('connects via /health, prevents overlapping /predict calls, and records history after 2 consecutive frames', async () => {
    let resolveFirst!: (val: Response) => void;
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'healthy' }), { status: 200 }))
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            resolveFirst = resolve;
          })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ gesture: 'A', confidence: 0.91 }), { status: 200 })
      );

    const { result } = renderHook(() => usePrediction('http://localhost:8000/'));

    await act(async () => {
      const ok = await result.current.checkHealth();
      expect(ok).toBe(true);
    });
    expect(result.current.isConnected).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8000/health',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );

    let firstPromise!: Promise<boolean>;
    await act(async () => {
      firstPromise = result.current.predict('frame-1');
      const overlapSent = await result.current.predict('frame-overlap');
      expect(overlapSent).toBe(false);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await act(async () => {
      resolveFirst(new Response(JSON.stringify({ gesture: 'A', confidence: 0.88 }), { status: 200 }));
      await firstPromise;
    });
    expect(result.current.currentPrediction).toEqual({ gesture: 'A', confidence: 0.88 });
    expect(result.current.history).toHaveLength(0);

    await act(async () => {
      await result.current.predict('frame-2');
    });
    expect(result.current.history).toHaveLength(1);
    expect(result.current.history[0].gesture).toBe('A');
  });

  it('aborts and disregards stale in-flight predictions when cancelled', async () => {
    let capturedSignal: AbortSignal | undefined;
    let rejectStale!: (reason?: unknown) => void;

    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'healthy' }), { status: 200 }))
      .mockImplementationOnce((_url: string, init?: RequestInit) => {
        capturedSignal = init?.signal ?? undefined;
        return new Promise<Response>((_resolve, reject) => {
          rejectStale = reject;
        });
      });

    const { result } = renderHook(() => usePrediction('http://localhost:8000'));

    await act(async () => {
      await result.current.checkHealth();
    });

    let pending!: Promise<boolean>;
    await act(async () => {
      pending = result.current.predict('frame-1');
    });

    act(() => {
      result.current.cancelPendingPredictions();
    });
    expect(capturedSignal?.aborted).toBe(true);

    await act(async () => {
      rejectStale(new DOMException('Aborted', 'AbortError'));
      const outcome = await pending;
      expect(outcome).toBe(false);
    });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.currentPrediction).toBeNull();
  });

  it('surfaces HTTP errors, switches to disconnected, and blocks subsequent /predict calls', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'healthy' }), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: 'Model failed to decode image' }), { status: 500 })
      );

    const { result } = renderHook(() => usePrediction('http://localhost:8000'));

    await act(async () => {
      await result.current.checkHealth();
    });

    await act(async () => {
      const ok = await result.current.predict('bad-frame');
      expect(ok).toBe(false);
    });

    expect(result.current.isConnected).toBe(false);
    expect(result.current.error).toBe('Model failed to decode image');
    expect(result.current.currentPrediction).toBeNull();

    await act(async () => {
      const retryWhileDown = await result.current.predict('another-frame');
      expect(retryWhileDown).toBe(false);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('transitions to disconnected on /health timeout and keeps disconnected state during silent background polls', async () => {
    vi.useFakeTimers();
    try {
      fetchMock.mockImplementation((_url: string, init?: RequestInit) => {
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        });
      });

      const { result } = renderHook(() => usePrediction('http://localhost:8000'));
      let healthPromise!: Promise<boolean>;
      act(() => {
        healthPromise = result.current.checkHealth();
      });
      expect(result.current.status).toBe('checking');

      await act(async () => {
        await vi.advanceTimersByTimeAsync(3100);
        const ok = await healthPromise;
        expect(ok).toBe(false);
      });
      expect(result.current.status).toBe('disconnected');

      // Silent background poll should keep status as disconnected instead of flickering to checking
      act(() => {
        void result.current.checkHealth({ silent: true });
      });
      expect(result.current.status).toBe('disconnected');
    } finally {
      vi.useRealTimers();
    }
  });
});
