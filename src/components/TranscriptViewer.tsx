import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Calendar,
  User,
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
  Clock,
  Mic,
  Hash,
  X,
  Download,
  Play,
  Pause,
  Volume2
} from 'lucide-react';

interface Transcript {
  id: string;
  session_id: string;
  patient_id: string;
  phase_number?: number;
  phase_name?: string;
  transcript_text: string;
  speaker_label: string;
  confidence_score: number;
  timestamp_start: string;
  timestamp_end: string;
  audio_url?: string;
  created_at: string;
  session_number?: number;
  session_date?: string;
  target_memory?: string;
}

interface SessionGroup {
  sessionNumber: number;
  sessionDate: string;
  targetMemory?: string;
  transcripts: Transcript[];
}

interface TranscriptViewerProps {
  patientId: string;
  patientName?: string;
  onClose?: () => void;
}

export function TranscriptViewer({ patientId, patientName, onClose }: TranscriptViewerProps) {
  const [sessions, setSessions] = useState<SessionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPhase, setSelectedPhase] = useState<string>('all');
  const [expandedSessions, setExpandedSessions] = useState<Set<string>>(new Set());
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [audioRef, setAudioRef] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    fetchTranscripts();
  }, [patientId]);

  const fetchTranscripts = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/transcripts/patient/${patientId}/chronological`);
      const data = await response.json();
      setSessions(data.sessions);
      // Auto-expand first session
      if (data.sessions.length > 0) {
        const firstSessionKey = `${data.sessions[0].sessionDate}_${data.sessions[0].sessionNumber}`;
        setExpandedSessions(new Set([firstSessionKey]));
      }
    } catch (error) {
      console.error('Error fetching transcripts:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSession = (sessionKey: string) => {
    setExpandedSessions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sessionKey)) {
        newSet.delete(sessionKey);
      } else {
        newSet.add(sessionKey);
      }
      return newSet;
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getSpeakerColor = (label: string) => {
    return label === 'therapist' ? 'text-blue-400' : 'text-green-400';
  };

  const getSpeakerBg = (label: string) => {
    return label === 'therapist' ? 'bg-blue-600/10 border-blue-500/30' : 'bg-green-600/10 border-green-500/30';
  };

  const playAudio = (audioUrl: string) => {
    if (audioRef) {
      audioRef.pause();
    }

    const audio = new Audio(audioUrl);
    audio.onended = () => setPlayingAudio(null);
    audio.play();
    setAudioRef(audio);
    setPlayingAudio(audioUrl);
  };

  const pauseAudio = () => {
    if (audioRef) {
      audioRef.pause();
      setPlayingAudio(null);
    }
  };

  const downloadTranscripts = () => {
    const content = sessions.map(session => {
      const header = `\nSession ${session.sessionNumber} - ${formatDate(session.sessionDate)}\n`;
      const memory = session.targetMemory ? `Target Memory: ${session.targetMemory}\n` : '';
      const divider = '='.repeat(50) + '\n';

      const transcripts = session.transcripts.map(t => {
        const phase = t.phase_name ? ` [Phase ${t.phase_number}: ${t.phase_name}]` : '';
        const speaker = t.speaker_label.toUpperCase();
        const time = formatTimestamp(t.timestamp_start);
        return `[${time}] ${speaker}${phase}: ${t.transcript_text}`;
      }).join('\n');

      return header + memory + divider + transcripts;
    }).join('\n\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${patientName || 'patient'}_transcripts_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredSessions = sessions.map(session => ({
    ...session,
    transcripts: session.transcripts.filter(transcript => {
      const matchesSearch = !searchQuery ||
        transcript.transcript_text.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPhase = selectedPhase === 'all' ||
        transcript.phase_number?.toString() === selectedPhase;
      return matchesSearch && matchesPhase;
    })
  })).filter(session => session.transcripts.length > 0);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <div className="w-full max-w-6xl h-[90vh] bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-700/50 bg-slate-900/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600/20 rounded-xl">
                <FileText className="text-blue-400" size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Session Transcripts</h2>
                <p className="text-slate-400 text-sm">{patientName || 'Patient'} - Chronological View</p>
              </div>
            </div>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={downloadTranscripts}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-xl transition-all"
                title="Download Transcripts"
              >
                <Download size={20} />
              </motion.button>
              {onClose && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-xl transition-all"
                >
                  <X size={20} />
                </motion.button>
              )}
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search transcripts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-800/50 text-white placeholder-slate-400 rounded-xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
            <select
              value={selectedPhase}
              onChange={(e) => setSelectedPhase(e.target.value)}
              className="px-4 py-2 bg-slate-800/50 text-white rounded-xl border border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="all">All Phases</option>
              <option value="1">Phase 1</option>
              <option value="2">Phase 2</option>
              <option value="3">Phase 3</option>
              <option value="4">Phase 4</option>
              <option value="5">Phase 5</option>
              <option value="6">Phase 6</option>
              <option value="7">Phase 7</option>
              <option value="8">Phase 8</option>
            </select>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-slate-400">Loading transcripts...</p>
              </div>
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto text-slate-600 mb-4" size={48} />
              <p className="text-slate-400">No transcripts found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSessions.map((session) => {
                const sessionKey = `${session.sessionDate}_${session.sessionNumber}`;
                const isExpanded = expandedSessions.has(sessionKey);

                return (
                  <motion.div
                    key={sessionKey}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-slate-800/30 rounded-xl border border-slate-700/50 overflow-hidden"
                  >
                    {/* Session Header */}
                    <button
                      onClick={() => toggleSession(sessionKey)}
                      className="w-full p-4 flex items-center justify-between hover:bg-slate-700/20 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        {isExpanded ? (
                          <ChevronDown className="text-slate-400" size={20} />
                        ) : (
                          <ChevronRight className="text-slate-400" size={20} />
                        )}
                        <div className="flex items-center gap-4">
                          <span className="px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-sm font-medium">
                            Session {session.sessionNumber}
                          </span>
                          <div className="flex items-center gap-2 text-slate-400 text-sm">
                            <Calendar size={14} />
                            {formatDate(session.sessionDate)}
                          </div>
                        </div>
                      </div>
                      <span className="text-slate-500 text-sm">
                        {session.transcripts.length} segments
                      </span>
                    </button>

                    {/* Session Transcripts */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: 'auto' }}
                          exit={{ height: 0 }}
                          className="border-t border-slate-700/50 overflow-hidden"
                        >
                          {session.targetMemory && (
                            <div className="px-4 py-3 bg-slate-900/30 border-b border-slate-700/30">
                              <p className="text-sm text-slate-400">
                                <span className="font-medium text-slate-300">Target Memory:</span> {session.targetMemory}
                              </p>
                            </div>
                          )}

                          <div className="p-4 space-y-3">
                            {session.transcripts.map((transcript) => (
                              <motion.div
                                key={transcript.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={`p-3 rounded-lg border ${getSpeakerBg(transcript.speaker_label)} border-l-4`}
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-1">
                                      <User size={14} className={getSpeakerColor(transcript.speaker_label)} />
                                      <span className={`text-sm font-medium ${getSpeakerColor(transcript.speaker_label)}`}>
                                        {transcript.speaker_label.toUpperCase()}
                                      </span>
                                    </div>
                                    {transcript.phase_number && (
                                      <div className="flex items-center gap-1">
                                        <Hash size={12} className="text-slate-500" />
                                        <span className="text-xs text-slate-400">
                                          Phase {transcript.phase_number}
                                        </span>
                                      </div>
                                    )}
                                    <div className="flex items-center gap-1">
                                      <Clock size={12} className="text-slate-500" />
                                      <span className="text-xs text-slate-500">
                                        {formatTimestamp(transcript.timestamp_start)}
                                      </span>
                                    </div>
                                  </div>

                                  {transcript.audio_url && (
                                    <motion.button
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={() => {
                                        if (playingAudio === transcript.audio_url) {
                                          pauseAudio();
                                        } else {
                                          playAudio(transcript.audio_url!);
                                        }
                                      }}
                                      className="p-1.5 bg-slate-700/50 hover:bg-slate-700 rounded-lg transition-colors"
                                    >
                                      {playingAudio === transcript.audio_url ? (
                                        <Pause size={14} className="text-blue-400" />
                                      ) : (
                                        <Volume2 size={14} className="text-slate-400" />
                                      )}
                                    </motion.button>
                                  )}
                                </div>

                                <p className="text-sm text-slate-200 leading-relaxed">
                                  {transcript.transcript_text}
                                </p>

                                {transcript.confidence_score < 0.8 && (
                                  <div className="mt-2 text-xs text-yellow-500/70">
                                    Low confidence transcription ({Math.round(transcript.confidence_score * 100)}%)
                                  </div>
                                )}
                              </motion.div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}