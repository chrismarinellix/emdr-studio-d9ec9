import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, TrendingUp, TrendingDown, Activity, ChevronLeft, ChevronRight, FileText, Brain, Mic, AlertCircle } from 'lucide-react';

interface SessionData {
  id: string;
  date: string;
  time: string;
  phase: string;
  duration: string;
  sudStart: number;
  sudEnd: number;
  vocStart: number;
  vocEnd: number;
  notes: string;
  hasRecording?: boolean;
  hasTranscript?: boolean;
  summary?: string;
}

interface SessionTimelineProps {
  sessions: SessionData[];
  patientName: string;
  onSessionClick?: (session: SessionData) => void;
}

export const SessionTimeline: React.FC<SessionTimelineProps> = ({
  sessions,
  patientName,
  onSessionClick
}) => {
  const [selectedSession, setSelectedSession] = useState<SessionData | null>(null);
  const [timelinePosition, setTimelinePosition] = useState(0);
  const timelineRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Group sessions by month
  const groupedSessions = sessions.reduce((acc, session) => {
    const monthYear = new Date(session.date).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
    if (!acc[monthYear]) acc[monthYear] = [];
    acc[monthYear].push(session);
    return acc;
  }, {} as Record<string, SessionData[]>);

  const scroll = (direction: 'left' | 'right') => {
    if (containerRef.current) {
      const scrollAmount = 300;
      const newPosition = direction === 'left'
        ? timelinePosition - scrollAmount
        : timelinePosition + scrollAmount;

      containerRef.current.scrollTo({
        left: newPosition,
        behavior: 'smooth'
      });
      setTimelinePosition(newPosition);
    }
  };

  const handleSessionClick = (session: SessionData) => {
    setSelectedSession(session);
    onSessionClick?.(session);
  };

  // Calculate progress metrics
  const calculateProgress = (session: SessionData) => {
    const sudImprovement = ((session.sudStart - session.sudEnd) / session.sudStart) * 100;
    const vocImprovement = ((session.vocEnd - session.vocStart) / (7 - session.vocStart)) * 100;
    return {
      sudImprovement: Math.round(sudImprovement),
      vocImprovement: Math.round(vocImprovement),
      overall: Math.round((sudImprovement + vocImprovement) / 2)
    };
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-white mb-2 flex items-center gap-2">
          <Activity className="text-blue-400" size={24} />
          Session Timeline - {patientName}
        </h3>
        <p className="text-slate-400 text-sm">
          {sessions.length} sessions • {Object.keys(groupedSessions).length} months of treatment
        </p>
      </div>

      {/* Timeline Container */}
      <div className="relative">
        {/* Navigation Buttons */}
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-slate-800/90 hover:bg-slate-700 rounded-full shadow-lg transition-colors backdrop-blur-sm"
        >
          <ChevronLeft className="text-white" size={20} />
        </button>
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-slate-800/90 hover:bg-slate-700 rounded-full shadow-lg transition-colors backdrop-blur-sm"
        >
          <ChevronRight className="text-white" size={20} />
        </button>

        {/* Timeline Scroll Container */}
        <div
          ref={containerRef}
          className="overflow-x-auto scrollbar-hide pb-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <div
            ref={timelineRef}
            className="flex gap-8 px-12 py-6 min-w-max"
          >
            {Object.entries(groupedSessions).map(([monthYear, monthSessions]) => (
              <div key={monthYear} className="flex flex-col items-center">
                {/* Month Label */}
                <div className="text-sm font-medium text-slate-500 mb-4 whitespace-nowrap">
                  {monthYear}
                </div>

                {/* Timeline Line */}
                <div className="relative flex items-center gap-4">
                  <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-700 -z-10" />

                  {/* Session Nodes */}
                  {monthSessions.map((session, index) => {
                    const progress = calculateProgress(session);
                    const isSelected = selectedSession?.id === session.id;

                    return (
                      <motion.div
                        key={session.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="relative group"
                      >
                        {/* Session Node */}
                        <motion.button
                          whileHover={{ scale: 1.2 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleSessionClick(session)}
                          className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                            isSelected
                              ? 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/30'
                              : 'bg-slate-700 hover:bg-slate-600'
                          }`}
                        >
                          {/* Progress Indicator */}
                          <div className="absolute inset-0 rounded-full">
                            <svg className="w-full h-full -rotate-90">
                              <circle
                                cx="24"
                                cy="24"
                                r="22"
                                stroke="rgba(59, 130, 246, 0.2)"
                                strokeWidth="2"
                                fill="none"
                              />
                              <circle
                                cx="24"
                                cy="24"
                                r="22"
                                stroke={progress.overall > 50 ? '#10b981' : '#f59e0b'}
                                strokeWidth="2"
                                fill="none"
                                strokeDasharray={`${(progress.overall / 100) * 138} 138`}
                                className="transition-all duration-500"
                              />
                            </svg>
                          </div>

                          {/* Session Number */}
                          <span className="text-white font-semibold text-sm z-10">
                            {monthSessions.length - index}
                          </span>

                          {/* Icons for features */}
                          {session.hasRecording && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                              <Mic size={10} className="text-white" />
                            </div>
                          )}
                          {session.hasTranscript && (
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                              <FileText size={10} className="text-white" />
                            </div>
                          )}
                        </motion.button>

                        {/* Hover Card */}
                        <AnimatePresence>
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-20"
                          >
                            <div className="bg-slate-800/95 backdrop-blur-md rounded-lg p-3 shadow-xl border border-slate-700/50 whitespace-nowrap">
                              <div className="text-xs text-slate-400 mb-1">
                                {new Date(session.date).toLocaleDateString()}
                              </div>
                              <div className="text-sm font-medium text-white mb-1">
                                Phase: {session.phase}
                              </div>
                              <div className="flex gap-4 text-xs">
                                <div className="flex items-center gap-1">
                                  <TrendingDown className="text-green-400" size={12} />
                                  <span className="text-slate-300">SUD: {session.sudStart}→{session.sudEnd}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <TrendingUp className="text-blue-400" size={12} />
                                  <span className="text-slate-300">VOC: {session.vocStart}→{session.vocEnd}</span>
                                </div>
                              </div>
                            </div>
                            <div className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-slate-800/95 absolute left-1/2 -translate-x-1/2" />
                          </motion.div>
                        </AnimatePresence>

                        {/* Date Label (for first session of month) */}
                        {index === 0 && (
                          <div className="absolute top-full mt-2 text-xs text-slate-500 whitespace-nowrap">
                            {new Date(session.date).getDate()}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Session Details */}
      <AnimatePresence>
        {selectedSession && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6 bg-slate-800/50 rounded-xl p-4 border border-slate-700/50"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="text-lg font-semibold text-white mb-1">
                  Session Details - {new Date(selectedSession.date).toLocaleDateString()}
                </h4>
                <div className="flex gap-4 text-sm text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {selectedSession.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <Brain size={14} />
                    {selectedSession.phase}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedSession(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Progress Metrics */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-slate-900/50 rounded-lg p-3">
                <div className="text-xs text-slate-400 mb-1">SUD Progress</div>
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-white">
                    {selectedSession.sudStart} → {selectedSession.sudEnd}
                  </span>
                  <span className={`text-sm ${
                    selectedSession.sudEnd < selectedSession.sudStart ? 'text-green-400' : 'text-amber-400'
                  }`}>
                    {selectedSession.sudEnd < selectedSession.sudStart ? '↓' : '='}
                    {Math.abs(selectedSession.sudStart - selectedSession.sudEnd)}
                  </span>
                </div>
              </div>
              <div className="bg-slate-900/50 rounded-lg p-3">
                <div className="text-xs text-slate-400 mb-1">VOC Progress</div>
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-white">
                    {selectedSession.vocStart} → {selectedSession.vocEnd}
                  </span>
                  <span className={`text-sm ${
                    selectedSession.vocEnd > selectedSession.vocStart ? 'text-green-400' : 'text-amber-400'
                  }`}>
                    {selectedSession.vocEnd > selectedSession.vocStart ? '↑' : '='}
                    {Math.abs(selectedSession.vocEnd - selectedSession.vocStart)}
                  </span>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="bg-slate-900/50 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-2">Session Notes</div>
              <p className="text-sm text-slate-300">{selectedSession.notes}</p>
            </div>

            {/* ML Summary if available */}
            {selectedSession.summary && (
              <div className="mt-3 bg-blue-900/20 border border-blue-700/30 rounded-lg p-3">
                <div className="flex items-center gap-2 text-xs text-blue-400 mb-2">
                  <AlertCircle size={14} />
                  <span>AI-Generated Summary (Local ML)</span>
                </div>
                <p className="text-sm text-blue-200">{selectedSession.summary}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};