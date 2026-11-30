import { useEffect, useRef, useState } from 'react';
import { Lock, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { formatDurationClock, resolveAssetUrl } from '@/utils/format';
import { Badge } from '@/components/common/Card';
import { Button, Slider } from '@/components/ui';

interface TranscriptLine {
  speaker: string;
  timestamp: string;
  text: string;
}

interface AudioPlayerProps {
  audioUrl?: string;
  accent?: string;
  transcript?: TranscriptLine[];
  examRestricted?: boolean;
  maxReplays?: number;
}

export function AudioPlayer({
  audioUrl,
  accent = 'British English',
  transcript = [],
  examRestricted = false,
  maxReplays = 1,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(transcript.length * 6 || 90);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [playsCompleted, setPlaysCompleted] = useState(0);
  const [activeLineIndex, setActiveLineIndex] = useState(-1);

  const resolvedUrl = resolveAssetUrl(audioUrl);
  const usingSpeechFallback = !resolvedUrl && transcript.length > 0;
  const replayLocked = examRestricted && playsCompleted >= maxReplays;

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!usingSpeechFallback || !isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= duration) {
          setIsPlaying(false);
          setPlaysCompleted((c) => c + 1);
          setActiveLineIndex(-1);
          return duration;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [usingSpeechFallback, isPlaying, duration]);

  const startSpeechFallback = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsPlaying(true);
      return;
    }
    window.speechSynthesis.cancel();
    setIsPlaying(true);
    let idx = 0;

    const speakNext = () => {
      if (idx >= transcript.length) {
        setIsPlaying(false);
        setActiveLineIndex(-1);
        setPlaysCompleted((c) => c + 1);
        return;
      }
      setActiveLineIndex(idx);
      const line = transcript[idx];
      const utterance = new SpeechSynthesisUtterance(`${line.speaker}: ${line.text}`);
      utterance.rate = playbackRate;
      utterance.volume = muted ? 0 : volume;
      utterance.lang = accent.toLowerCase().includes('australian') ? 'en-AU' : 'en-GB';
      utterance.onend = () => {
        idx += 1;
        speakNext();
      };
      utterance.onerror = () => {
        setIsPlaying(false);
      };
      window.speechSynthesis.speak(utterance);
    };

    speakNext();
  };

  const togglePlay = () => {
    if (replayLocked && !isPlaying) return;

    if (usingSpeechFallback) {
      if (isPlaying) {
        window.speechSynthesis?.cancel();
        setIsPlaying(false);
      } else {
        if (currentTime >= duration) setCurrentTime(0);
        startSpeechFallback();
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      void audio.play();
      setIsPlaying(true);
    }
  };

  const handleRestart = () => {
    if (examRestricted) return;
    setCurrentTime(0);
    setActiveLineIndex(-1);
    if (usingSpeechFallback) {
      window.speechSynthesis?.cancel();
      startSpeechFallback();
    } else if (audioRef.current) {
      audioRef.current.currentTime = 0;
      void audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSeek = (nextTime: number) => {
    if (examRestricted) return;
    setCurrentTime(nextTime);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-900 text-white p-4 space-y-3 shadow-sm">
      {resolvedUrl && (
        <audio
          ref={audioRef}
          src={resolvedUrl}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 60)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => {
            setIsPlaying(false);
            setPlaysCompleted((c) => c + 1);
          }}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge tone="mint">{accent}</Badge>
          {usingSpeechFallback && (
            <span className="text-[11px] text-slate-300">
              Interactive Web Speech Audio Track
            </span>
          )}
          {examRestricted && (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-300">
              <Lock className="h-3 w-3" /> Exam Playback Rule ({playsCompleted}/{maxReplays} play)
            </span>
          )}
        </div>
        {!examRestricted && (
          <div className="flex items-center gap-1">
            {[0.85, 1, 1.15, 1.25].map((rate) => (
              <Button
                key={rate}
                type="button"
                size="sm"
                variant={playbackRate === rate ? 'default' : 'ghost'}
                onClick={() => {
                  setPlaybackRate(rate);
                  if (audioRef.current) audioRef.current.playbackRate = rate;
                }}
                className={`h-6 px-2 text-xs font-mono ${
                  playbackRate === rate
                    ? ''
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {rate}x
              </Button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          size="icon"
          onClick={togglePlay}
          disabled={replayLocked}
          aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
          className="h-10 w-10 rounded-full shrink-0"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
        </Button>

        {!examRestricted && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={handleRestart}
            aria-label="Restart audio"
            className="h-9 w-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        )}

        <div className="flex-1 min-w-[160px] space-y-1.5">
          <Slider
            min={0}
            max={Math.max(1, Math.round(duration))}
            step={1}
            value={[Math.round(currentTime)]}
            disabled={examRestricted}
            onValueChange={([v]) => handleSeek(v)}
            aria-label="Audio progress"
            className="cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>{formatDurationClock(currentTime)}</span>
            <span className="truncate max-w-[140px] sm:max-w-none">
              {activeLineIndex >= 0 && transcript[activeLineIndex]
                ? `Speaking: ${transcript[activeLineIndex].speaker}`
                : formatDurationClock(duration)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end pt-1 sm:pt-0 border-t border-slate-800/70 sm:border-t-0">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => {
              const nextMuted = !muted;
              setMuted(nextMuted);
              if (audioRef.current) audioRef.current.muted = nextMuted;
            }}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="h-7 w-7 text-slate-300 hover:text-white hover:bg-slate-800"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
          <Slider
            min={0}
            max={1}
            step={0.05}
            value={[muted ? 0 : volume]}
            onValueChange={([v]) => {
              setVolume(v);
              setMuted(v === 0);
              if (audioRef.current) {
                audioRef.current.volume = v;
                audioRef.current.muted = v === 0;
              }
            }}
            aria-label="Audio volume"
            className="w-20"
          />
        </div>
      </div>
    </div>
  );
}
