import { useRef, useState, useCallback, useEffect } from 'react';

// Web Speech API types
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

// Browser compatibility
const SpeechRecognition =
  (window as any).SpeechRecognition ||
  (window as any).webkitSpeechRecognition;

export interface TranscriptSegment {
  text: string;
  timestamp: number;
  isFinal: boolean;
  confidence: number;
}

export interface UseSpeechRecognitionOptions {
  continuous?: boolean;
  interimResults?: boolean;
  language?: string;
  onTranscript?: (transcript: string, segment: TranscriptSegment) => void;
  onError?: (error: string) => void;
}

export function useSpeechRecognition(options: UseSpeechRecognitionOptions = {}) {
  const {
    continuous = true,
    interimResults = true,
    language = 'en-US',
    onTranscript,
    onError
  } = options;

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef<any>(null);
  const finalTranscriptRef = useRef('');

  useEffect(() => {
    setIsSupported(!!SpeechRecognition);
  }, []);

  const startListening = useCallback(() => {
    if (!SpeechRecognition) {
      onError?.('Speech recognition not supported in this browser');
      return;
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.lang = language;

    recognition.onstart = () => {
      setIsListening(true);
      console.log('Speech recognition started');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcriptText = result[0].transcript;
        const confidence = result[0].confidence || 0.9;

        if (result.isFinal) {
          finalTranscriptRef.current += transcriptText + ' ';

          const segment: TranscriptSegment = {
            text: transcriptText,
            timestamp: Date.now(),
            isFinal: true,
            confidence
          };

          setSegments(prev => [...prev, segment]);
          onTranscript?.(finalTranscriptRef.current, segment);
        } else {
          interimTranscript += transcriptText;
        }
      }

      setTranscript(finalTranscriptRef.current + interimTranscript);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      onError?.(event.error);

      if (event.error === 'no-speech') {
        // Auto-restart if no speech detected
        setTimeout(() => {
          if (isListening) {
            recognition.start();
          }
        }, 1000);
      }
    };

    recognition.onend = () => {
      console.log('Speech recognition ended');

      // Auto-restart if continuous mode
      if (continuous && isListening) {
        setTimeout(() => {
          if (isListening) {
            recognition.start();
          }
        }, 100);
      } else {
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [continuous, interimResults, language, onTranscript, onError, isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      setIsListening(false);
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setSegments([]);
    finalTranscriptRef.current = '';
  }, []);

  // Send to Anthropic for analysis
  const analyzeWithClaude = useCallback(async (text: string) => {
    try {
      const response = await fetch('/api/ai/analyze-transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: text })
      });

      const analysis = await response.json();
      return analysis;
    } catch (error) {
      console.error('Claude analysis error:', error);
      return null;
    }
  }, []);

  return {
    isListening,
    transcript,
    segments,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    analyzeWithClaude
  };
}