import { useCallback, useEffect, useRef, useState } from 'react';

export type RecordingState = 'idle' | 'requesting' | 'recording' | 'stopped' | 'error';

export function useAudioRecorder() {
  const [state, setState] = useState<RecordingState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [frequencyData, setFrequencyData] = useState<number[]>(new Array(28).fill(6));

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const cleanupStreams = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore speech stop failures
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      void audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupStreams();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [cleanupStreams, audioUrl]);

  const startRecording = useCallback(async () => {
    setErrorMessage(null);
    setState('requesting');
    setTranscript('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setState('error');
      setErrorMessage('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        setState('stopped');
        setFrequencyData(new Array(28).fill(6));
        cleanupStreams();
      };

      // Live waveform via Web Audio API AnalyserNode
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioContextRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const buffer = new Uint8Array(analyser.frequencyBinCount);

        const tickWaveform = () => {
          analyser.getByteFrequencyData(buffer);
          const bars = Array.from({ length: 28 }, (_, index) => {
            const sample = buffer[index % buffer.length] || 0;
            return Math.max(6, Math.round((sample / 255) * 44));
          });
          setFrequencyData(bars);
          rafRef.current = window.requestAnimationFrame(tickWaveform);
        };
        tickWaveform();
      }

      // Optional live browser SpeechRecognition preview if supported
      const SpeechRec =
        (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

      if (SpeechRec) {
        try {
          const recognition = new SpeechRec() as {
            continuous: boolean;
            interimResults: boolean;
            lang: string;
            onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
            onerror: () => void;
            start: () => void;
            stop: () => void;
          };
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = 'en-US';
          recognition.onresult = (event) => {
            const parts: string[] = [];
            for (let i = 0; i < event.results.length; i += 1) {
              parts.push(event.results[i][0].transcript);
            }
            setTranscript(parts.join(' ').trim());
          };
          recognition.onerror = () => undefined;
          recognition.start();
          recognitionRef.current = recognition;
        } catch {
          // SpeechRecognition unavailable or blocked
        }
      }

      setDurationSeconds(0);
      recorder.start(250);
      setState('recording');

      timerRef.current = window.setInterval(() => {
        setDurationSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      cleanupStreams();
      setState('error');
      const message =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Allow microphone access in your browser settings to record.'
          : 'Unable to access your microphone. Connect a microphone and try again.';
      setErrorMessage(message);
    }
  }, [audioUrl, cleanupStreams]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const resetRecording = useCallback(() => {
    cleanupStreams();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioBlob(null);
    setAudioUrl(null);
    setDurationSeconds(0);
    setTranscript('');
    setErrorMessage(null);
    setState('idle');
  }, [audioUrl, cleanupStreams]);

  return {
    state,
    errorMessage,
    durationSeconds,
    audioBlob,
    audioUrl,
    transcript,
    frequencyData,
    startRecording,
    stopRecording,
    resetRecording,
  };
}
