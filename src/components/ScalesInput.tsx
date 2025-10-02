import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingDown, TrendingUp, Activity } from 'lucide-react';

export function ScalesInput() {
  const [sud, setSud] = useState(5);
  const [voc, setVoc] = useState(4);
  const [history, setHistory] = useState<{ time: string; sud: number; voc: number }[]>([]);

  const handleSave = () => {
    const now = new Date().toLocaleTimeString();
    setHistory([...history, { time: now, sud, voc }]);
  };

  const sudColor = sud <= 3 ? 'text-green-400' : sud <= 6 ? 'text-yellow-400' : 'text-red-400';
  const vocColor = voc >= 6 ? 'text-green-400' : voc >= 4 ? 'text-yellow-400' : 'text-red-400';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 shadow-2xl"
    >
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Activity className="text-purple-400" size={20} />
        Clinical Scales
      </h3>

      <div className="space-y-6">
        <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-slate-300">
              SUD <span className="text-xs text-slate-500">(Disturbance)</span>
            </label>
            <span className={`text-3xl font-bold ${sudColor}`}>{sud}</span>
          </div>
          <div className="relative">
            <input
              type="range"
              min="0"
              max="10"
              value={sud}
              onChange={(e) => setSud(parseInt(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #10b981 0%, #eab308 50%, #ef4444 100%)`
              }}
            />
            <div className="flex justify-between text-xs text-slate-500 mt-2">
              <span>0</span>
              <span>5</span>
              <span>10</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2 flex items-center justify-between">
            <span>No disturbance</span>
            <span>→</span>
            <span>Maximum</span>
          </p>
        </div>

        <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/30">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-slate-300">
              VOC <span className="text-xs text-slate-500">(Validity)</span>
            </label>
            <span className={`text-3xl font-bold ${vocColor}`}>{voc}</span>
          </div>
          <div className="relative">
            <input
              type="range"
              min="1"
              max="7"
              value={voc}
              onChange={(e) => setVoc(parseInt(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #ef4444 0%, #eab308 50%, #10b981 100%)`
              }}
            />
            <div className="flex justify-between text-xs text-slate-500 mt-2">
              <span>1</span>
              <span>4</span>
              <span>7</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2 flex items-center justify-between">
            <span>False</span>
            <span>→</span>
            <span>Completely true</span>
          </p>
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleSave}
        className="w-full mt-6 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white font-medium py-3 px-4 rounded-xl transition-all shadow-lg shadow-purple-500/20"
      >
        Record Measurement
      </motion.button>

      {history.length > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-700/50">
          <h4 className="text-sm font-semibold text-slate-300 mb-3">Session History</h4>
          <div className="space-y-2 max-h-32 overflow-y-auto bg-slate-800/20 rounded-lg p-2">
            {history.map((entry, index) => (
              <div key={index} className="flex justify-between text-xs bg-slate-700/20 rounded-lg px-3 py-1.5">
                <span className="text-slate-400">{entry.time}</span>
                <div className="flex gap-3">
                  <span className="text-slate-300">SUD: <span className="font-semibold">{entry.sud}</span></span>
                  <span className="text-slate-300">VOC: <span className="font-semibold">{entry.voc}</span></span>
                </div>
              </div>
            ))}
          </div>
          {history.length > 1 && (
            <div className="mt-3 flex items-center justify-center gap-2 text-xs bg-slate-800/30 rounded-lg py-2">
              {history[history.length - 1].sud < history[0].sud ? (
                <>
                  <TrendingDown size={14} className="text-emerald-400" />
                  <span className="text-emerald-400 font-medium">SUD Improving</span>
                </>
              ) : (
                <>
                  <TrendingUp size={14} className="text-amber-400" />
                  <span className="text-amber-400 font-medium">SUD Increasing</span>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}