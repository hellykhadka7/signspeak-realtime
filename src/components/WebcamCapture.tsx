import { useRef, useEffect, useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, CameraOff } from 'lucide-react';

interface WebcamCaptureProps {
  onCapture: (imageData: string) => void;
  isCapturing: boolean;
  captureInterval?: number;
}

export const WebcamCapture = ({ 
  onCapture, 
  isCapturing, 
  captureInterval = 500 
}: WebcamCaptureProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string | null>(null);
  const startInFlightRef = useRef(false);

  // Initialize webcam once on mount (handles React StrictMode double-mount in dev)
  useEffect(() => {
    let mounted = true;

    const startWebcam = async () => {
      if (startInFlightRef.current) return;
      startInFlightRef.current = true;

      try {
        setDebugInfo('Requesting getUserMedia...');
        const stream = await navigator.mediaDevices.getUserMedia({
          // Some devices/browsers fail with strict constraints; keep them "ideal".
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: { ideal: 'user' },
          },
          audio: false,
        });

        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        setHasPermission(true);
        setError(null);
        setDebugInfo('Stream acquired. Attaching to video...');

        const videoEl = videoRef.current;
        if (!videoEl) {
          setDebugInfo('Video element missing (unexpected).');
          return;
        }

        videoEl.srcObject = stream;

        // Avoid awaiting play() because it may hang depending on browser autoplay policy.
        const playPromise = videoEl.play();
        if (playPromise) {
          playPromise
            .then(() => setDebugInfo('Video playing.'))
            .catch((e) => {
              console.warn('video.play() blocked:', e);
              setDebugInfo(`Video attached but play() blocked: ${String(e?.name || e)}`);
            });
        }

        // If the browser pauses/ends tracks, show a clear error instead of "Requesting..."
        stream.getVideoTracks().forEach((track) => {
          track.onended = () => {
            if (!mounted) return;
            setError('Camera stream ended (another app/tab may be using the camera).');
            setDebugInfo('Track ended.');
            setHasPermission(false);
          };
        });
      } catch (err) {
        console.error('Webcam access error:', err);
        if (mounted) {
          setHasPermission(false);
          setError(
            err instanceof Error
              ? err.message
              : 'Camera access denied. Please allow camera permissions and refresh.'
          );
          setDebugInfo(`getUserMedia failed: ${String((err as any)?.name || err)}`);
        }
      } finally {
        startInFlightRef.current = false;
      }
    };

    startWebcam();

    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx || video.readyState !== 4) return;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Mirror the image for natural feel
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    
    const imageData = canvas.toDataURL('image/jpeg', 0.8);
    const base64Data = imageData.split(',')[1];
    onCapture(base64Data);
  }, [onCapture]);

  // Capture interval effect
  useEffect(() => {
    if (!isCapturing || !hasPermission) return;
    
    const intervalId = setInterval(captureFrame, captureInterval);
    return () => clearInterval(intervalId);
  }, [isCapturing, hasPermission, captureFrame, captureInterval]);

  if (hasPermission === false) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="webcam-container aspect-video flex flex-col items-center justify-center bg-card p-8"
      >
        <CameraOff className="w-16 h-16 text-muted-foreground mb-4" />
        <p className="text-muted-foreground text-center">{error}</p>
      </motion.div>
    );
  }

  if (hasPermission === null) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="webcam-container aspect-video flex flex-col items-center justify-center bg-card"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Camera className="w-16 h-16 text-primary" />
        </motion.div>
        <p className="text-muted-foreground mt-4">Requesting camera access...</p>
        {debugInfo && <p className="text-xs text-muted-foreground mt-2">{debugInfo}</p>}
      </motion.div>
    );
  }

  return (
    <div className="relative">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="webcam-container aspect-video"
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)' }}
        />
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Recording indicator */}
        {isCapturing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute top-4 right-4 flex items-center gap-2 bg-card/80 backdrop-blur-sm rounded-full px-3 py-1.5"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-destructive"
            />
            <span className="text-sm font-medium">Live</span>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
