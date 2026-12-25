import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GestureTextField } from '@/components/GestureTextField';
import { SignSpeakThemeProvider } from '@/theme/SignSpeakThemeProvider';

const renderField = (currentGesture: string | null, isCapturing: boolean) =>
  render(
    <SignSpeakThemeProvider>
      <GestureTextField currentGesture={currentGesture} isCapturing={isCapturing} />
    </SignSpeakThemeProvider>
  );

describe('GestureTextField', () => {
  it('deduplicates repeated gestures, supports Space without re-inserting held sign, Backspace, and Clear', () => {
    const { rerender } = renderField(null, true);

    expect(
      screen.getByText('Hold a supported sign to append its label here. Use Space to separate words.')
    ).toBeInTheDocument();

    // First valid sign A
    rerender(
      <SignSpeakThemeProvider>
        <GestureTextField currentGesture="A" isCapturing />
      </SignSpeakThemeProvider>
    );
    expect(screen.getByText('A')).toBeInTheDocument();

    // Repeated same gesture should not duplicate
    rerender(
      <SignSpeakThemeProvider>
        <GestureTextField currentGesture="A" isCapturing />
      </SignSpeakThemeProvider>
    );
    expect(screen.getByText('1 char')).toBeInTheDocument();

    // Insert space while A is still held — must NOT re-append A immediately
    fireEvent.click(screen.getByRole('button', { name: 'Insert space' }));
    expect(screen.getByText('2 chars')).toBeInTheDocument();

    // Hand leaves frame ('None') then B appears
    rerender(
      <SignSpeakThemeProvider>
        <GestureTextField currentGesture="None" isCapturing />
      </SignSpeakThemeProvider>
    );
    rerender(
      <SignSpeakThemeProvider>
        <GestureTextField currentGesture="B" isCapturing />
      </SignSpeakThemeProvider>
    );
    expect(screen.getByText('3 chars')).toBeInTheDocument();

    // Backspace removes B
    fireEvent.click(screen.getByRole('button', { name: 'Backspace last character' }));
    expect(screen.getByText('2 chars')).toBeInTheDocument();

    // Clear resets text
    fireEvent.click(screen.getByRole('button', { name: 'Clear detected text' }));
    expect(screen.queryByText('2 chars')).not.toBeInTheDocument();
  });
});
