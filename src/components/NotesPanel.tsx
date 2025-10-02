import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, FileText, Clock } from 'lucide-react';

interface Note {
  id: string;
  content: string;
  timestamp: string;
  phase: string;
  sud?: number;
  voc?: number;
}

export function NotesPanel() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [currentNote, setCurrentNote] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const notesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    notesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [notes]);

  const handleAddNote = () => {
    if (currentNote.trim()) {
      const newNote: Note = {
        id: Date.now().toString(),
        content: currentNote,
        timestamp: new Date().toLocaleTimeString(),
        phase: 'Phase 4: Desensitization', // This would come from context
        sud: 5, // This would come from current SUD value
        voc: 4  // This would come from current VOC value
      };
      setNotes([...notes, newNote]);
      setCurrentNote('');
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddNote();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-gray-800 rounded-xl p-4 h-[600px] flex flex-col"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-blue-400">Session Notes</h3>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Clock size={14} />
          <span>{new Date().toLocaleDateString()}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mb-4 space-y-3 pr-2">
        <AnimatePresence>
          {notes.map((note) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="bg-gray-700 rounded-lg p-3"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="text-xs text-gray-400">
                  <span className="font-medium">{note.phase}</span>
                  <span className="mx-2">•</span>
                  <span>{note.timestamp}</span>
                </div>
                {(note.sud !== undefined || note.voc !== undefined) && (
                  <div className="flex gap-2 text-xs">
                    {note.sud !== undefined && (
                      <span className="bg-gray-600 px-2 py-1 rounded">SUD: {note.sud}</span>
                    )}
                    {note.voc !== undefined && (
                      <span className="bg-gray-600 px-2 py-1 rounded">VOC: {note.voc}</span>
                    )}
                  </div>
                )}
              </div>
              <p className="text-gray-200 text-sm leading-relaxed">{note.content}</p>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={notesEndRef} />
      </div>

      <div className="border-t border-gray-700 pt-4">
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={currentNote}
            onChange={(e) => {
              setCurrentNote(e.target.value);
              setIsTyping(e.target.value.length > 0);
            }}
            onKeyPress={handleKeyPress}
            placeholder="Enter session notes... (Press Enter to save)"
            className="w-full bg-gray-700 text-gray-200 rounded-lg px-4 py-3 pr-12 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500"
            rows={3}
          />
          <button
            onClick={handleAddNote}
            disabled={!currentNote.trim()}
            className={`absolute right-2 bottom-2 p-2 rounded-lg transition-all ${
              currentNote.trim()
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            <Send size={18} />
          </button>
        </div>

        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-2 text-xs text-gray-500"
          >
            Press Enter to add note • Shift+Enter for new line
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}