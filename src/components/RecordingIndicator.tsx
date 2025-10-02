import { motion } from 'framer-motion';
import { Mic } from 'lucide-react';

interface RecordingIndicatorProps {
  isRecording: boolean;
  isFullscreen?: boolean;
}

export function RecordingIndicator({ isRecording, isFullscreen }: RecordingIndicatorProps) {
  if (!isRecording) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className={`${
        isFullscreen
          ? 'fixed top-6 left-6 z-[110]'
          : 'absolute top-4 left-4 z-50'
      } flex items-center gap-3 px-4 py-2 bg-red-600/20 backdrop-blur-md rounded-full border border-red-500/30`}
    >
      <div className="relative">
        <Mic className="text-red-500" size={20} />
        <motion.div
          className="absolute inset-0"
          animate={{ scale: [1, 1.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-full h-full bg-red-500 rounded-full opacity-40" />
        </motion.div>
      </div>

      {/* Voice Activity Waveform */}
      <div className="flex items-center gap-0.5">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="w-0.5 bg-red-500 rounded-full"
            animate={{
              height: [4, 16, 8, 20, 4],
              opacity: [0.6, 1, 0.8, 1, 0.6]
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.1,
              ease: "easeInOut"
            }}
            style={{ minHeight: '4px' }}
          />
        ))}
      </div>

      <span className="text-xs text-red-300 font-medium">Recording</span>
    </motion.div>
  );
}