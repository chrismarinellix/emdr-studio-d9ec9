import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Brain, FileText, Loader2, ChevronRight } from 'lucide-react';

interface Suggestion {
  id: string;
  text: string;
  type: 'emotion' | 'prompt' | 'summary';
}

export function AIAssistant() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showApiInput, setShowApiInput] = useState(false);

  const generateEmotions = async () => {
    setIsGenerating(true);
    // Simulate AI generation
    setTimeout(() => {
      setSuggestions([
        { id: '1', text: 'Notice what comes up around that feeling', type: 'prompt' },
        { id: '2', text: 'Where do you feel that in your body?', type: 'prompt' },
        { id: '3', text: 'Stay with that sensation', type: 'prompt' },
        { id: '4', text: 'What else is there?', type: 'prompt' },
        { id: '5', text: 'Let yourself explore that', type: 'prompt' }
      ]);
      setIsGenerating(false);
    }, 1500);
  };

  const generatePhaseSummary = async () => {
    setIsGenerating(true);
    setTimeout(() => {
      setSuggestions([
        { id: '1', text: 'Client reported initial SUD of 8, decreased to 4', type: 'summary' },
        { id: '2', text: 'Processed childhood memory related to abandonment', type: 'summary' },
        { id: '3', text: 'Physical sensations in chest area resolved', type: 'summary' },
        { id: '4', text: 'Positive cognition "I am safe now" strengthened to VOC 6', type: 'summary' }
      ]);
      setIsGenerating(false);
    }, 1500);
  };

  const useSuggestion = (suggestion: Suggestion) => {
    // This would be connected to the notes panel
    console.log('Using suggestion:', suggestion.text);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-gray-800 rounded-xl p-4 h-[600px] flex flex-col"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-purple-400 flex items-center gap-2">
          <Sparkles size={20} />
          AI Assistant
        </h3>
        <button
          onClick={() => setShowApiInput(!showApiInput)}
          className="text-xs text-gray-500 hover:text-gray-300 transition"
        >
          {apiKey ? 'API Connected' : 'Add API Key'}
        </button>
      </div>

      <AnimatePresence>
        {showApiInput && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mb-4 overflow-hidden"
          >
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter Claude API Key"
              className="w-full bg-gray-700 text-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-2 mb-4">
        <button
          onClick={generateEmotions}
          disabled={isGenerating}
          className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-medium py-2 px-3 rounded-lg transition duration-200 text-sm"
        >
          {isGenerating ? (
            <Loader2 className="animate-spin mx-auto" size={16} />
          ) : (
            'Generate Prompts'
          )}
        </button>
        <button
          onClick={generatePhaseSummary}
          disabled={isGenerating}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 text-white font-medium py-2 px-3 rounded-lg transition duration-200 text-sm"
        >
          Phase Summary
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        <AnimatePresence>
          {suggestions.map((suggestion, index) => (
            <motion.div
              key={suggestion.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => useSuggestion(suggestion)}
              className="bg-gray-700 hover:bg-gray-600 rounded-lg p-3 cursor-pointer transition-all group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {suggestion.type === 'prompt' && <Brain size={14} className="text-purple-400" />}
                    {suggestion.type === 'summary' && <FileText size={14} className="text-indigo-400" />}
                    <span className="text-xs text-gray-400 capitalize">{suggestion.type}</span>
                  </div>
                  <p className="text-sm text-gray-200">{suggestion.text}</p>
                </div>
                <ChevronRight size={16} className="text-gray-500 group-hover:text-gray-300 mt-1" />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {suggestions.length === 0 && !isGenerating && (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <Sparkles size={48} className="mb-3 opacity-20" />
            <p className="text-sm text-center">
              Click "Generate Prompts" for therapeutic suggestions
              <br />
              or "Phase Summary" to summarize session notes
            </p>
          </div>
        )}
      </div>

      <div className="border-t border-gray-700 pt-3 mt-3">
        <div className="text-xs text-gray-500 space-y-1">
          <p>• Click any suggestion to add to notes</p>
          <p>• AI generates non-directive, neutral prompts</p>
          <p>• Summaries based on session notes</p>
        </div>
      </div>
    </motion.div>
  );
}