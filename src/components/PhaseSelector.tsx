import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

const phases = [
  { id: 1, name: 'History Taking', description: 'Gather client history and identify targets' },
  { id: 2, name: 'Preparation', description: 'Explain EMDR and teach coping strategies' },
  { id: 3, name: 'Assessment', description: 'Identify target memory and baseline measurements' },
  { id: 4, name: 'Desensitization', description: 'Process target with bilateral stimulation' },
  { id: 5, name: 'Installation', description: 'Strengthen positive cognition' },
  { id: 6, name: 'Body Scan', description: 'Check for residual physical sensations' },
  { id: 7, name: 'Closure', description: 'Return to equilibrium and provide coping strategies' },
  { id: 8, name: 'Reevaluation', description: 'Check progress and identify new targets' }
];

export function PhaseSelector() {
  const [currentPhase, setCurrentPhase] = useState(1);
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 shadow-2xl"
    >
      <div
        className="flex items-center justify-between mb-4 cursor-pointer group"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 className="text-lg font-semibold text-white">EMDR Phases</h3>
        <ChevronRight
          className={`transform transition-transform text-slate-400 group-hover:text-white ${isExpanded ? 'rotate-90' : ''}`}
          size={20}
        />
      </div>

      {isExpanded && (
        <div className="space-y-2 mb-4">
          {phases.map((phase) => (
            <motion.button
              key={phase.id}
              whileHover={{ scale: 1.01, x: 2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setCurrentPhase(phase.id)}
              className={`w-full text-left p-3 rounded-xl transition-all border ${
                currentPhase === phase.id
                  ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-blue-500/50 shadow-lg shadow-blue-500/10'
                  : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/60 hover:border-slate-600/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className={`font-semibold text-sm mb-1 ${currentPhase === phase.id ? 'text-white' : 'text-slate-300'}`}>
                    {phase.id}. {phase.name}
                  </div>
                  <div className={`text-xs ${currentPhase === phase.id ? 'text-blue-300' : 'text-slate-500'}`}>
                    {phase.description}
                  </div>
                </div>
                {currentPhase === phase.id && (
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-lg shadow-emerald-400/50 ml-2" />
                )}
              </div>
            </motion.button>
          ))}
        </div>
      )}

      <div className="pt-4 border-t border-slate-700/50">
        <div className="text-sm text-slate-400">
          Current: <span className="text-blue-400 font-semibold">
            {phases[currentPhase - 1].name}
          </span>
        </div>
      </div>
    </motion.div>
  );
}