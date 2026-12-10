import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { startSpeechDictation } from '@/lib/speechRecognition';

export default function VoiceInputButton({
  disabled,
  isKm,
  onAppendTranscript,
  onError,
}: {
  disabled?: boolean;
  isKm: boolean;
  onAppendTranscript: (text: string) => void;
  onError?: (message: string) => void;
}) {
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopRef.current?.();
      stopRef.current = null;
    };
  }, []);

  function toggleVoice() {
    if (disabled) return;

    if (listening) {
      stopRef.current?.();
      stopRef.current = null;
      setListening(false);
      setInterimText('');
      return;
    }

    setListening(true);
    setInterimText('');
    stopRef.current = startSpeechDictation({
      lang: isKm ? 'km-KH' : 'en-US',
      isKm,
      onInterim: (text) => setInterimText(text),
      onFinal: (text) => {
        if (text.trim()) {
          onAppendTranscript(text.trim());
        }
      },
      onError: (msg) => {
        onError?.(msg);
        setListening(false);
        setInterimText('');
      },
      onEnd: () => {
        stopRef.current = null;
        setListening(false);
        setInterimText('');
      },
    });
  }

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        disabled={disabled}
        onClick={toggleVoice}
        title={
          listening
            ? isKm
              ? 'ចុចដើម្បីបញ្ឈប់ការនិយាយ'
              : 'Click to stop voice input'
            : isKm
              ? 'និយាយជាសំឡេង (ខ្មែរ / English)'
              : 'Voice input (speak your message)'
        }
        aria-label={
          listening
            ? isKm
              ? 'បញ្ឈប់ការនិយាយជាសំឡេង'
              : 'Stop voice input'
            : isKm
              ? 'និយាយជាសំឡេង'
              : 'Voice input'
        }
        aria-pressed={listening}
        className={`grid place-items-center w-9 h-9 rounded-full transition-all shrink-0 ${
          listening
            ? 'bg-rose-500 text-white shadow-sm ring-4 ring-rose-500/25 animate-pulse'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40'
        }`}
      >
        {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
      </button>

      {listening && (
        <span className="ml-1.5 inline-flex items-center gap-1.5 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-2.5 py-0.5 text-[11px] font-medium text-rose-600 dark:text-rose-300 max-w-[170px] truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping shrink-0" />
          <span className="truncate">
            {interimText || (isKm ? 'កំពុងស្តាប់...' : 'Listening...')}
          </span>
        </span>
      )}
    </div>
  );
}
