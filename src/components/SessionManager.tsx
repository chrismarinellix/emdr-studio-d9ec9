import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Save, Pause, Play, Clock, Shield, Share2, Copy, Check } from 'lucide-react';

interface SessionManagerProps {
  onEndSession: () => void;
}

export function SessionManager({ onEndSession }: SessionManagerProps) {
  const [isPaused, setIsPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [clientLink, setClientLink] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout>();

  // Timer logic
  useEffect(() => {
    if (!isPaused) {
      intervalRef.current = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isPaused]);

  // Format time display
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const sessionTime = formatTime(seconds);

  // Generate client link
  const generateClientLink = () => {
    const sessionCode = Math.random().toString(36).substring(2, 15);
    const baseUrl = window.location.origin;
    const link = `${baseUrl}/client?session=${sessionCode}`;
    setClientLink(link);
    setShowShareModal(true);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(clientLink);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const togglePrivacyMode = () => {
    setPrivacyMode(!privacyMode);
    // In privacy mode, blur or hide sensitive data
    if (!privacyMode) {
      document.body.classList.add('privacy-mode');
    } else {
      document.body.classList.remove('privacy-mode');
    }
  };

  return (
    <>
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-slate-900/95 via-slate-800/95 to-slate-900/95 backdrop-blur-md border-b border-slate-700/50 shadow-2xl"
    >
      <div className="max-w-[1800px] mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse shadow-lg shadow-emerald-400/50" />
            <span className="text-sm font-medium text-slate-300">Session Active</span>
          </div>

          <div className="h-6 w-px bg-slate-700" />

          <div className="flex items-center gap-2 text-slate-300 bg-slate-800/50 px-3 py-1.5 rounded-lg">
            <Clock size={16} className="text-blue-400" />
            <span className="font-mono text-sm font-semibold">{sessionTime}</span>
          </div>

          <div className="h-6 w-px bg-slate-700" />

          <div className="text-sm text-slate-400">
            Patient: <span className="text-white font-semibold">Sarah Johnson</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Privacy Mode Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={togglePrivacyMode}
            className={`p-2.5 border rounded-xl transition-all ${
              privacyMode
                ? 'bg-green-600/20 hover:bg-green-600/30 border-green-500/50 text-green-400'
                : 'bg-slate-700/50 hover:bg-slate-700 border-slate-600/50 text-slate-400'
            }`}
            title={privacyMode ? 'Privacy Mode On' : 'Privacy Mode Off'}
          >
            <Shield size={18} />
          </motion.button>

          {/* Share for Remote Session */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={generateClientLink}
            className="p-2.5 bg-slate-700/50 hover:bg-slate-700 border border-slate-600/50 rounded-xl transition-all"
            title="Share for Remote Session"
          >
            <Share2 size={18} className="text-blue-400" />
          </motion.button>

          <div className="h-6 w-px bg-slate-700" />

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsPaused(!isPaused)}
            className="p-2.5 bg-slate-700/50 hover:bg-slate-700 border border-slate-600/50 rounded-xl transition-all"
          >
            {isPaused ? <Play size={18} className="text-emerald-400" /> : <Pause size={18} className="text-amber-400" />}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 rounded-xl transition-all shadow-lg shadow-blue-500/20"
          >
            <Save size={18} />
            <span className="text-sm font-medium">Save Progress</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onEndSession}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 rounded-xl transition-all shadow-lg shadow-red-500/20"
          >
            <X size={18} />
            <span className="text-sm font-medium">End Session</span>
          </motion.button>
        </div>
      </div>
    </motion.div>

    {/* Share Modal */}
    {showShareModal && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60]"
        onClick={() => setShowShareModal(false)}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-slate-800/95 backdrop-blur-md rounded-2xl p-6 max-w-lg w-full mx-4 border border-slate-700/50"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="text-xl font-semibold text-white mb-4">Share for Remote Session</h3>

          <div className="bg-slate-900/50 rounded-lg p-4 mb-4">
            <p className="text-sm text-slate-400 mb-2">Client-Only Link (Safe for Screen Sharing):</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={clientLink}
                readOnly
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={copyLink}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors flex items-center gap-2"
              >
                {linkCopied ? <Check size={16} /> : <Copy size={16} />}
                <span className="text-sm">{linkCopied ? 'Copied!' : 'Copy'}</span>
              </motion.button>
            </div>
          </div>

          <div className="bg-amber-900/20 border border-amber-700/30 rounded-lg p-3 mb-4">
            <p className="text-sm text-amber-300">
              <strong>Privacy Mode Active:</strong> When sharing this link, the client will only see the EMDR ball.
              No clinical data, transcripts, or notes will be visible.
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowShareModal(false)}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-sm"
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    )}
    </>
  );
}