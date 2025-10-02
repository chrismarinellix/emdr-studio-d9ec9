import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Settings, Maximize, Minimize, Volume2, VolumeX, Eye, EyeOff, Palette } from 'lucide-react';
import { RecordingIndicator } from './RecordingIndicator';

type Pattern = 'horizontal' | 'vertical' | 'diagonal' | 'figure8' | 'circle' | 'butterfly';

interface PatternConfig {
  name: string;
  path: (t: number) => { x: number; y: number };
}

const patterns: Record<Pattern, PatternConfig> = {
  horizontal: {
    name: 'Horizontal',
    path: (t) => ({ x: Math.sin(t) * 350, y: 0 })  // Increased from 200 to 350
  },
  vertical: {
    name: 'Vertical',
    path: (t) => ({ x: 0, y: Math.sin(t) * 250 })  // Increased from 150 to 250
  },
  diagonal: {
    name: 'Diagonal',
    path: (t) => ({ x: Math.sin(t) * 320, y: Math.sin(t) * 200 })  // Increased significantly
  },
  figure8: {
    name: 'Figure 8',
    path: (t) => ({
      x: Math.sin(t) * 320,  // Increased from 180 to 320
      y: Math.sin(2 * t) * 180  // Increased from 100 to 180
    })
  },
  circle: {
    name: 'Circle',
    path: (t) => ({
      x: Math.cos(t) * 250,  // Increased from 150 to 250
      y: Math.sin(t) * 250  // Increased from 150 to 250
    })
  },
  butterfly: {
    name: 'Butterfly',
    path: (t) => ({
      x: Math.sin(t) * 320 * Math.cos(t),  // Increased from 180 to 320
      y: Math.sin(2 * t) * 180  // Increased from 100 to 180
    })
  }
};

interface BilateralStimulationProps {
  isRecording?: boolean;
}

export function BilateralStimulation({ isRecording = false }: BilateralStimulationProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [pattern, setPattern] = useState<Pattern>('horizontal');
  const [speed, setSpeed] = useState(1);
  const [ballSize, setBallSize] = useState(1); // 0.5 to 2 (0.5x to 2x size)
  const [showControls, setShowControls] = useState(true);
  const [mouseIdle, setMouseIdle] = useState(false);
  const [time, setTime] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [showTrail, setShowTrail] = useState(true);
  const [ballColor, setBallColor] = useState('blue');
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();
  const idleTimerRef = useRef<NodeJS.Timeout>();

  // Color presets for the ball
  const colorPresets = {
    blue: { gradient: 'radial-gradient(circle at 30% 30%, #60a5fa, #3b82f6)', shadow: 'rgba(59, 130, 246, 0.8)' },
    green: { gradient: 'radial-gradient(circle at 30% 30%, #4ade80, #22c55e)', shadow: 'rgba(34, 197, 94, 0.8)' },
    purple: { gradient: 'radial-gradient(circle at 30% 30%, #c084fc, #9333ea)', shadow: 'rgba(147, 51, 234, 0.8)' },
    red: { gradient: 'radial-gradient(circle at 30% 30%, #f87171, #ef4444)', shadow: 'rgba(239, 68, 68, 0.8)' },
    amber: { gradient: 'radial-gradient(circle at 30% 30%, #fbbf24, #f59e0b)', shadow: 'rgba(245, 158, 11, 0.8)' },
    cyan: { gradient: 'radial-gradient(circle at 30% 30%, #67e8f9, #06b6d4)', shadow: 'rgba(6, 182, 212, 0.8)' },
    pink: { gradient: 'radial-gradient(circle at 30% 30%, #f9a8d4, #ec4899)', shadow: 'rgba(236, 72, 153, 0.8)' },
    white: { gradient: 'radial-gradient(circle at 30% 30%, #ffffff, #e5e5e5)', shadow: 'rgba(255, 255, 255, 0.8)' }
  };

  // Handle mouse movement for auto-hide controls
  useEffect(() => {
    const handleMouseMove = () => {
      setMouseIdle(false);
      setShowControls(true);

      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        if (isPlaying) {
          setShowControls(false);
          setMouseIdle(true);
          setShowSettings(false);  // Also hide settings when controls hide
        }
      }, 3000);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(idleTimerRef.current);
    };
  }, [isPlaying]);

  // Animation loop - updates time state to trigger re-renders
  useEffect(() => {
    if (isPlaying) {
      const animate = () => {
        setTime(prevTime => prevTime + 0.02 * speed);
        animationRef.current = requestAnimationFrame(animate);
      };
      animationRef.current = requestAnimationFrame(animate);
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, speed]);

  // Calculate current position based on time state
  const currentPosition = patterns[pattern].path(time);

  // Fullscreen toggle function
  const toggleFullscreen = () => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      });
    } else if (document.fullscreenElement) {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`${isFullscreen ? 'fixed inset-0 z-[100] bg-slate-950' : 'bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 shadow-2xl'} overflow-hidden`}>
      {/* Animation Area */}
      <div className={`relative ${isFullscreen ? 'h-screen' : 'h-[600px]'} bg-gradient-to-br from-slate-950/50 to-slate-900/50 flex items-center justify-center overflow-hidden`}>
        {/* Recording Indicator */}
        <RecordingIndicator isRecording={isRecording} isFullscreen={isFullscreen} />

        {/* Ambient glow */}
        <div className="absolute inset-0 bg-gradient-radial from-blue-500/5 via-transparent to-transparent" />

        {/* Trail effect (optional) */}
        {showTrail && (
          <motion.div
            className="absolute w-12 h-12 rounded-full"
            animate={{
              x: currentPosition.x,
              y: currentPosition.y
            }}
            transition={{
              type: 'spring',
              stiffness: 100,
              damping: 40
            }}
            style={{
              background: colorPresets[ballColor as keyof typeof colorPresets].gradient,
              filter: 'blur(8px)',
              opacity: 0.3,
              boxShadow: `0 0 40px ${colorPresets[ballColor as keyof typeof colorPresets].shadow}`
            }}
          />
        )}

        {/* Bilateral Ball */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: `${(isFullscreen ? 100 : 80) * ballSize}px`,
            height: `${(isFullscreen ? 100 : 80) * ballSize}px`,
            background: colorPresets[ballColor as keyof typeof colorPresets].gradient,
            boxShadow: `0 0 30px ${colorPresets[ballColor as keyof typeof colorPresets].shadow}`
          }}
          animate={{
            x: currentPosition.x * (isFullscreen ? 4 : 1.5),  // Much wider movement
            y: currentPosition.y * (isFullscreen ? 3 : 1.5)   // Increased vertical range too
          }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 30
          }}
        />

        {mouseIdle && isPlaying && !isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute top-6 left-1/2 transform -translate-x-1/2 text-slate-600 text-sm font-medium"
          >
            Move mouse to show controls
          </motion.div>
        )}

        {/* Fullscreen indicator */}
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-6 right-6 text-slate-600 text-sm font-medium flex items-center gap-2"
          >
            <Minimize size={16} />
            Press ESC to exit fullscreen
          </motion.div>
        )}
      </div>

      {/* Controls */}
      <AnimatePresence>
        {(showControls || !isPlaying) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`${isFullscreen ? 'absolute bottom-0 left-0 right-0' : ''} p-6 bg-gradient-to-r from-slate-800/80 to-slate-900/80 border-t border-slate-700/50`}>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30 transition-all"
          >
            {isPlaying ? <Pause size={24} className="text-white" /> : <Play size={24} className="text-white ml-0.5" />}
          </motion.button>

          <div className="flex-1 grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 font-medium mb-1.5 block">Pattern</label>
              <select
                value={pattern}
                onChange={(e) => setPattern(e.target.value as Pattern)}
                className="w-full bg-slate-700/50 border border-slate-600/50 text-white px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm"
              >
                {Object.entries(patterns).map(([key, config]) => (
                  <option key={key} value={key}>
                    {config.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium mb-1.5 block flex items-center justify-between">
                <span>Speed</span>
                <span className="text-blue-400 font-semibold">{speed}x</span>
              </label>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-full appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>

          <div className="flex gap-2">
            {/* Fullscreen Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleFullscreen}
              className="p-3 text-slate-400 hover:text-white bg-slate-700/50 hover:bg-slate-700 border border-slate-600/50 rounded-xl transition-all"
              title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            >
              {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </motion.button>

            {/* Settings Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSettings(!showSettings)}
              className="p-3 text-slate-400 hover:text-white bg-slate-700/50 hover:bg-slate-700 border border-slate-600/50 rounded-xl transition-all relative"
            >
              <Settings size={20} />
            </motion.button>
          </div>
        </div>

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-slate-700/50"
            >
              <div className="space-y-4">
                {/* First Row - Basic Settings */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Sound Toggle */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      soundEnabled
                        ? 'bg-blue-600/20 border-blue-500/50 text-blue-300'
                        : 'bg-slate-700/30 border-slate-600/50 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    <span className="text-sm font-medium">Sound</span>
                    {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                  </motion.button>

                  {/* Trail Toggle */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowTrail(!showTrail)}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      showTrail
                        ? 'bg-purple-600/20 border-purple-500/50 text-purple-300'
                        : 'bg-slate-700/30 border-slate-600/50 text-slate-400 hover:text-slate-300'
                    }`}
                  >
                    <span className="text-sm font-medium">Trail Effect</span>
                    {showTrail ? <Eye size={18} /> : <EyeOff size={18} />}
                  </motion.button>

                  {/* Reset Position */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setTime(0)}
                    className="flex items-center justify-center p-3 rounded-xl border bg-slate-700/30 border-slate-600/50 text-slate-400 hover:text-slate-300 hover:bg-slate-700/50 transition-all"
                  >
                    <span className="text-sm font-medium">Reset Position</span>
                  </motion.button>
                </div>

                {/* Ball Size Slider */}
                <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-4 h-4 rounded-full bg-blue-500" style={{ transform: `scale(${ballSize})` }} />
                    <span className="text-sm font-medium text-slate-300">Ball Size</span>
                    <span className="ml-auto text-sm text-blue-400 font-mono">{(ballSize * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={ballSize}
                    onChange={(e) => setBallSize(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-full appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-slate-500">50%</span>
                    <span className="text-xs text-slate-500">100%</span>
                    <span className="text-xs text-slate-500">200%</span>
                  </div>
                </div>

                {/* Color Selection */}
                <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
                  <div className="flex items-center gap-2 mb-3">
                    <Palette size={16} className="text-slate-400" />
                    <span className="text-sm font-medium text-slate-300">Ball Color</span>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {Object.keys(colorPresets).map((color) => (
                      <motion.button
                        key={color}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setBallColor(color)}
                        className={`w-10 h-10 rounded-xl border-2 transition-all ${
                          ballColor === color
                            ? 'border-white shadow-lg scale-110'
                            : 'border-slate-600 hover:border-slate-500'
                        }`}
                        style={{
                          background: colorPresets[color as keyof typeof colorPresets].gradient,
                          boxShadow: ballColor === color
                            ? `0 0 20px ${colorPresets[color as keyof typeof colorPresets].shadow}`
                            : undefined
                        }}
                        title={color.charAt(0).toUpperCase() + color.slice(1)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}