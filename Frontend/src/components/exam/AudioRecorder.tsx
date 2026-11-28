import { useEffect } from 'react';
import { Mic, RotateCcw, Square, Volume2 } from 'lucide-react';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { Button } from '@/components/common/Button';
import { formatDurationClock } from '@/utils/format';

interface AudioRecorderProps {
  onRecordingComplete?: (payload: {
    blob: Blob;
    url: string;
    durationSeconds: number;
    transcript: string;
  }) => void;
  allowRerecord?: boolean;
  maxSeconds?: number;
}

export function AudioRecorder({
  onRecordingComplete,
  allowRerecord = true,
  maxSeconds = 120,
}: AudioRecorderProps) {
  const {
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
  } = useAudioRecorder();

  useEffect(() => {
    if (state === 'recording' && durationSeconds >= maxSeconds) {
      stopRecording();
    }
  }, [state, durationSeconds, maxSeconds, stopRecording]);

  useEffect(() => {
    if (state === 'stopped' && audioBlob && audioUrl) {
      onRecordingComplete?.({ blob: audioBlob, url: audioUrl, durationSeconds, transcript });
    }
  }, [state, audioBlob, audioUrl, durationSeconds, transcript, onRecordingComplete]);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">Speaking Microphone Studio</p>
          <p className="text-xs text-slate-500">
            {state === 'idle' && 'Click Start Recording when ready to speak.'}
            {state === 'requesting' && 'Requesting microphone permission...'}
            {state === 'recording' && 'Recording in progress — speak clearly into your microphone.'}
            {state === 'stopped' && 'Recording captured. Play back to review or submit for evaluation.'}
            {state === 'error' && 'Microphone check failed.'}
          </p>
        </div>
        <span className="font-mono text-sm font-semibold px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-800">
          {formatDurationClock(durationSeconds)} / {formatDurationClock(maxSeconds)}
        </span>
      </div>

      {/* Live waveform bars */}
      <div
        className="h-14 rounded-lg bg-slate-900 px-4 flex items-center justify-center gap-1.5"
        aria-label="Audio waveform meter"
      >
        {frequencyData.map((height, index) => (
          <div
            key={index}
            style={{ height: `${height}px` }}
            className={`w-1.5 rounded-full transition-all duration-75 ${
              state === 'recording' ? 'bg-mint-400' : 'bg-slate-600'
            }`}
          />
        ))}
      </div>

      {errorMessage && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
          {errorMessage}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {state !== 'recording' && state !== 'stopped' && (
          <Button
            variant="primary"
            onClick={() => void startRecording()}
            isLoading={state === 'requesting'}
            leftIcon={<Mic className="h-4 w-4" />}
          >
            Start Recording
          </Button>
        )}

        {state === 'recording' && (
          <Button
            variant="danger"
            onClick={stopRecording}
            leftIcon={<Square className="h-4 w-4" />}
          >
            Stop Recording
          </Button>
        )}

        {state === 'stopped' && audioUrl && (
          <>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5 flex-1 min-w-[220px]">
              <Volume2 className="h-4 w-4 text-brand-600 shrink-0" />
              <audio src={audioUrl} controls className="w-full h-8" />
            </div>
            {allowRerecord && (
              <Button
                variant="outline"
                onClick={resetRecording}
                leftIcon={<RotateCcw className="h-4 w-4" />}
              >
                Re-record
              </Button>
            )}
          </>
        )}
      </div>

      {transcript && (
        <div className="rounded-lg bg-white border border-slate-200 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Live Speech-to-Text Preview
          </p>
          <p className="text-xs text-slate-700 leading-relaxed">{transcript}</p>
        </div>
      )}
    </div>
  );
}
