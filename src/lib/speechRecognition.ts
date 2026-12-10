interface SpeechRecognitionResultAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionResultAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function formatSpeechErrorMessage(code: string, isKm: boolean): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return isKm
        ? 'សូមអនុញ្ញាតឱ្យប្រើមីក្រូហ្វូននៅក្នុង Browser របស់អ្នកជាមុនសិន។'
        : 'Please allow microphone access in your browser settings to use voice input.';
    case 'audio-capture':
      return isKm
        ? 'រកមិនឃើញមីក្រូហ្វូននៅលើឧបករណ៍នេះទេ។'
        : 'No microphone was detected on this device.';
    case 'no-speech':
      return isKm
        ? 'មិនឮសំឡេងនិយាយទេ សូមសាកល្បងម្តងទៀត។'
        : 'No speech detected. Please speak closer to the microphone and try again.';
    case 'network':
      return isKm
        ? 'មានបញ្ហាបណ្តាញក្នុងការបំប្លែងសំឡេងទៅជាអក្សរ។'
        : 'Network issue during speech recognition. Please try again.';
    default:
      return isKm
        ? 'មិនអាចប្រើការនិយាយជាសំឡេងបានទេនៅពេលនេះ។'
        : 'Voice input could not be completed right now.';
  }
}

export function startSpeechDictation(options: {
  lang: 'km-KH' | 'en-US';
  isKm: boolean;
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onError?: (message: string) => void;
  onEnd?: () => void;
}): () => void {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    options.onError?.(
      options.isKm
        ? 'កម្មវិធី Browser នេះមិនទាន់គាំទ្រការបំប្លែងសំឡេងជាអក្សរទេ (សូមប្រើ Chrome ឬ Edge)។'
        : 'Voice typing is not supported in this browser. Please use Chrome, Edge, or Safari.'
    );
    options.onEnd?.();
    return () => {};
  }

  const recognition = new Ctor();
  recognition.lang = options.lang;
  recognition.continuous = false;
  recognition.interimResults = true;

  let stopped = false;

  recognition.onresult = (event) => {
    let interim = '';
    const finalParts: string[] = [];

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      const transcript = res?.[0]?.transcript?.trim() ?? '';
      if (!transcript) continue;
      if (res.isFinal) {
        finalParts.push(transcript);
      } else {
        interim = interim ? `${interim} ${transcript}` : transcript;
      }
    }

    if (interim) {
      options.onInterim?.(interim);
    }
    if (finalParts.length > 0) {
      options.onInterim?.('');
      options.onFinal(finalParts.join(' '));
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'aborted') return;
    options.onError?.(formatSpeechErrorMessage(event.error, options.isKm));
  };

  recognition.onend = () => {
    options.onInterim?.('');
    if (!stopped) {
      options.onEnd?.();
    }
  };

  try {
    recognition.start();
  } catch (err) {
    options.onError?.(
      err instanceof Error ? err.message : formatSpeechErrorMessage('unknown', options.isKm)
    );
    options.onEnd?.();
  }

  return () => {
    stopped = true;
    try {
      recognition.stop();
    } catch {
      try {
        recognition.abort();
      } catch {
        // Ignore cleanup errors
      }
    }
    options.onInterim?.('');
    options.onEnd?.();
  };
}
