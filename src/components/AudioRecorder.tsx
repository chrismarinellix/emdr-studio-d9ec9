import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Square,
  Play,
  Pause,
  Upload,
  Trash2,
  Clock,
  Loader2,
  FileAudio,
  CheckCircle,
  Brain,
  Wifi,
  Cpu
} from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { localSummarizer } from '../services/localSummarizer';

interface AudioRecorderProps {
  sessionId: string;
  patientId: string;
  phaseId?: string;
  phaseNumber?: number;
  onTranscriptionComplete?: (transcript: any) => void;
  onRecordingChange?: (isRecording: boolean) => void;
}

export function AudioRecorder({
  sessionId,
  patientId,
  phaseId,
  phaseNumber,
  onTranscriptionComplete,
  onRecordingChange
}: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [transcriptionStatus, setTranscriptionStatus] = useState<'idle' | 'processing' | 'completed' | 'error' | 'queued'>('idle');
  const [visualizerData, setVisualizerData] = useState<number[]>(new Array(20).fill(0));
  const [useAsyncMode, setUseAsyncMode] = useState(true); // Default to async
  const [queueId, setQueueId] = useState<string | null>(null);
  const [queuePosition, setQueuePosition] = useState<number | null>(null);
  const [useLocalML, setUseLocalML] = useState(false); // Toggle for local ML
  const [localTranscript, setLocalTranscript] = useState<string>('');
  const [useTestMode, setUseTestMode] = useState(true); // Testing mode without backend

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [audioUrl]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const updateVisualizer = () => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    const normalizedData = [];
    const step = Math.floor(dataArray.length / 20);
    for (let i = 0; i < 20; i++) {
      const value = dataArray[i * step] / 255;
      normalizedData.push(value);
    }

    setVisualizerData(normalizedData);

    if (isRecording && !isPaused) {
      animationRef.current = requestAnimationFrame(updateVisualizer);
    }
  };

  const startRecording = async () => {
    try {
      // Stop any existing iPhone recording behavior
      if ('webkitAudioContext' in window) {
        const AudioContext = (window as any).AudioContext || (window as any).webkitAudioContext;
        const audioContext = new AudioContext();
        // Resume context to prevent iOS issues
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
        }
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100
        }
      });

      // Set up audio visualizer
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm'
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        // Clean up
        stream.getTracks().forEach(track => track.stop());
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };

      mediaRecorder.start(100); // Collect data every 100ms
      setIsRecording(true);
      setRecordingTime(0);
      onRecordingChange?.(true);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      // Start visualizer
      updateVisualizer();
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not start recording. Please check microphone permissions.');
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      updateVisualizer();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      onRecordingChange?.(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const uploadAndTranscribe = async () => {
    if (!audioBlob) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      let result: any;

      if (useTestMode) {
        // TEST MODE: Simulate transcription without backend
        console.log('TEST MODE: Simulating transcription...');

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        clearInterval(progressInterval);
        setUploadProgress(100);

        // Generate mock transcript data
        const mockTranscripts = [
          "Patient discussed experiencing anxiety when recalling the target memory.",
          "Bilateral stimulation was initiated with eye movements at moderate speed.",
          "After several sets, patient reported a decrease in distress from 8 to 5.",
          "Positive cognition 'I am safe now' was installed with additional bilateral sets.",
          "Body scan revealed residual tension in shoulders, addressed with further processing."
        ];

        const fullText = mockTranscripts.join(" ");

        result = {
          success: true,
          testMode: true,
          transcripts: mockTranscripts.map((text, index) => ({
            id: `test-${Date.now()}-${index}`,
            transcript_text: text,
            text: text,
            timestamp: Date.now() - (mockTranscripts.length - index) * 10000
          })),
          message: "TEST MODE: Mock transcription completed",
          processingType: 'test-mode'
        };

        // Store mock transcript
        setLocalTranscript(fullText);

        console.log('TEST MODE: Mock transcription result:', result);
      } else {
        // REAL MODE: Send to backend API
        const formData = new FormData();
        formData.append('audio', audioBlob, 'recording.webm');
        formData.append('sessionId', sessionId);
        formData.append('patientId', patientId);
        if (phaseId) formData.append('phaseId', phaseId);
        if (phaseNumber) formData.append('phaseNumber', phaseNumber.toString());

        // Use async endpoint for immediate response
        const endpoint = useAsyncMode
          ? '/api/transcripts/transcribe-async'
          : '/api/transcripts/transcribe';

        const response = await fetch(endpoint, {
          method: 'POST',
          body: formData
        });

        clearInterval(progressInterval);
        setUploadProgress(100);

        if (!response.ok) {
          throw new Error('Upload failed');
        }

        result = await response.json();
      }

      // If using local ML, process the transcript locally
      if (useLocalML && result.transcripts) {
        setTranscriptionStatus('processing');

        try {
          // Extract text from transcripts
          const fullText = result.transcripts
            .map((t: any) => t.transcript_text || t.text)
            .join(' ');

          // Use local ML for summarization
          const summary = await localSummarizer.summarizeTranscript(fullText, {
            maxLength: 150,
            useML: true
          });

          // Enhance result with local ML summary
          result.localMLSummary = summary;
          result.processingType = 'local-ml';

          setLocalTranscript(fullText);
          console.log('Local ML Summary:', summary);
        } catch (mlError) {
          console.warn('Local ML processing failed, using original result', mlError);
        }
      }

      if (useAsyncMode) {
        // Async mode - queued for processing
        setTranscriptionStatus('queued');
        setQueueId(result.queueId);
        setQueuePosition(result.position);

        // Start polling for completion
        checkTranscriptionStatus(result.queueId);
      } else {
        // Sync mode - immediately processed
        setTranscriptionStatus('completed');
        if (onTranscriptionComplete) {
          onTranscriptionComplete(result);
        }
      }

      // Don't reset immediately in async mode
      if (!useAsyncMode) {
        setTimeout(() => {
          resetRecording();
        }, 2000);
      }
    } catch (error) {
      console.error('Upload error:', error);
      setTranscriptionStatus('error');
    } finally {
      setIsUploading(false);
    }
  };

  // Poll for transcription completion
  const checkTranscriptionStatus = async (queueId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/transcripts/queue/${queueId}`);
        if (!response.ok) throw new Error('Failed to check status');

        const data = await response.json();

        if (data.status === 'completed') {
          clearInterval(pollInterval);
          setTranscriptionStatus('completed');
          setQueueId(null);
          setQueuePosition(null);

          if (onTranscriptionComplete) {
            onTranscriptionComplete({
              transcripts: data.transcripts,
              success: true
            });
          }

          setTimeout(() => {
            resetRecording();
          }, 2000);
        } else if (data.status === 'failed') {
          clearInterval(pollInterval);
          setTranscriptionStatus('error');
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 3000); // Check every 3 seconds

    // Stop polling after 5 minutes
    setTimeout(() => {
      clearInterval(pollInterval);
    }, 300000);
  };

  const resetRecording = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
    setTranscriptionStatus('idle');
    setUploadProgress(0);
    setVisualizerData(new Array(20).fill(0));
  };

  return (
    <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 shadow-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileAudio className="text-blue-400" size={24} />
          <h3 className="text-lg font-semibold text-white">Audio Recording</h3>
        </div>
        {phaseNumber && (
          <span className="px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-sm font-medium">
            Phase {phaseNumber}
          </span>
        )}
      </div>

      {/* Audio Visualizer */}
      {isRecording && (
        <div className="mb-6 p-4 bg-slate-800/50 rounded-xl">
          <div className="flex items-center justify-center gap-1">
            {visualizerData.map((value, index) => (
              <motion.div
                key={index}
                className="w-2 bg-gradient-to-t from-blue-600 to-blue-400 rounded-full"
                animate={{ height: `${Math.max(4, value * 60)}px` }}
                transition={{ duration: 0.1 }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Recording Controls */}
      <div className="flex items-center justify-center gap-4 mb-6">
        {!isRecording && !audioBlob && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startRecording}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-br from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white rounded-xl font-medium shadow-lg shadow-red-500/30"
          >
            <Mic size={20} />
            Start Recording
          </motion.button>
        )}

        {isRecording && (
          <>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={stopRecording}
              className="p-3 bg-red-600 hover:bg-red-500 text-white rounded-xl shadow-lg"
            >
              <Square size={20} />
            </motion.button>

            {!isPaused ? (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={pauseRecording}
                className="p-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl"
              >
                <Pause size={20} />
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={resumeRecording}
                className="p-3 bg-green-600 hover:bg-green-500 text-white rounded-xl shadow-lg"
              >
                <Play size={20} />
              </motion.button>
            )}
          </>
        )}
      </div>

      {/* Recording Time */}
      {(isRecording || audioBlob) && (
        <div className="flex items-center justify-center gap-2 mb-4">
          <Clock size={16} className="text-slate-400" />
          <span className="text-slate-300 font-mono">{formatTime(recordingTime)}</span>
        </div>
      )}

      {/* Async Mode Toggle */}
      <div className="flex items-center justify-between mb-3 p-3 bg-slate-800/30 rounded-xl">
        <div className="flex items-center gap-2">
          <Wifi size={16} className={useAsyncMode ? "text-green-400" : "text-slate-400"} />
          <span className="text-sm text-slate-300">Background Processing</span>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={useAsyncMode}
            onChange={(e) => setUseAsyncMode(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
        </label>
      </div>

      {/* Test Mode Toggle */}
      <div className="flex items-center justify-between mb-3 p-3 bg-slate-800/30 rounded-xl">
        <div className="flex items-center gap-2">
          <Brain size={16} className={useTestMode ? "text-amber-400" : "text-slate-400"} />
          <span className="text-sm text-slate-300">Test Mode</span>
          <span className="text-xs text-slate-500">(No backend required)</span>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={useTestMode}
            onChange={(e) => setUseTestMode(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
        </label>
      </div>

      {/* Local ML Mode Toggle */}
      <div className="flex items-center justify-between mb-4 p-3 bg-slate-800/30 rounded-xl">
        <div className="flex items-center gap-2">
          <Cpu size={16} className={useLocalML ? "text-purple-400" : "text-slate-400"} />
          <span className="text-sm text-slate-300">Local ML Summary</span>
          <span className="text-xs text-slate-500">(No API needed)</span>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={useLocalML}
            onChange={(e) => setUseLocalML(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
        </label>
      </div>

      {/* Audio Preview & Upload */}
      {audioUrl && (
        <div className="space-y-4">
          <audio controls className="w-full" src={audioUrl} />

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={uploadAndTranscribe}
              disabled={isUploading}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-br from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:from-slate-600 disabled:to-slate-500 text-white rounded-xl font-medium transition-all"
            >
              {isUploading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Processing... {uploadProgress}%
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Transcribe Audio
                </>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={resetRecording}
              disabled={isUploading}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 text-white rounded-xl transition-all"
            >
              <Trash2 size={18} />
            </motion.button>
          </div>
        </div>
      )}

      {/* Transcription Status */}
      <AnimatePresence>
        {transcriptionStatus !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`mt-4 p-3 rounded-xl flex items-center gap-2 ${
              transcriptionStatus === 'processing' ? 'bg-blue-600/20 text-blue-300' :
              transcriptionStatus === 'queued' ? 'bg-purple-600/20 text-purple-300' :
              transcriptionStatus === 'completed' ? 'bg-green-600/20 text-green-300' :
              'bg-red-600/20 text-red-300'
            }`}
          >
            {transcriptionStatus === 'processing' && (
              <>
                <Loader2 size={16} className="animate-spin" />
                {useTestMode ? 'Simulating transcription (Test Mode)...' : 'Transcribing audio with Whisper AI...'}
              </>
            )}
            {transcriptionStatus === 'queued' && (
              <>
                <Wifi size={16} className="animate-pulse" />
                <div className="flex-1">
                  <div className="text-sm font-medium">Processing in background</div>
                  <div className="text-xs opacity-70">
                    {queuePosition && `Position ${queuePosition} in queue • `}
                    Continue with your session
                  </div>
                </div>
              </>
            )}
            {transcriptionStatus === 'completed' && (
              <>
                <CheckCircle size={16} />
                {useAsyncMode ? 'Background processing complete!' : 'Transcription completed successfully!'}
              </>
            )}
            {transcriptionStatus === 'error' && (
              <>
                <MicOff size={16} />
                Transcription failed. Please try again.
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}