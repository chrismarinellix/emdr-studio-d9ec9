import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

interface SessionData {
  sessionId: string;
  patientId: string;
  patientName: string;
  currentPhase: number;
  startTime: Date;
  notes: any[];
  sudHistory: number[];
  vocHistory: number[];
}

interface SessionContextType {
  currentSession: SessionData | null;
  startSession: (patientId: string, patientName: string) => void;
  endSession: () => void;
  updatePhase: (phase: number) => void;
  addNote: (note: any) => void;
  recordSUD: (value: number) => void;
  recordVOC: (value: number) => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [currentSession, setCurrentSession] = useState<SessionData | null>(null);

  const startSession = (patientId: string, patientName: string) => {
    setCurrentSession({
      sessionId: Date.now().toString(),
      patientId,
      patientName,
      currentPhase: 1,
      startTime: new Date(),
      notes: [],
      sudHistory: [],
      vocHistory: []
    });
  };

  const endSession = () => {
    // Save session data to backend
    setCurrentSession(null);
  };

  const updatePhase = (phase: number) => {
    if (currentSession) {
      setCurrentSession({ ...currentSession, currentPhase: phase });
    }
  };

  const addNote = (note: any) => {
    if (currentSession) {
      setCurrentSession({
        ...currentSession,
        notes: [...currentSession.notes, note]
      });
    }
  };

  const recordSUD = (value: number) => {
    if (currentSession) {
      setCurrentSession({
        ...currentSession,
        sudHistory: [...currentSession.sudHistory, value]
      });
    }
  };

  const recordVOC = (value: number) => {
    if (currentSession) {
      setCurrentSession({
        ...currentSession,
        vocHistory: [...currentSession.vocHistory, value]
      });
    }
  };

  return (
    <SessionContext.Provider
      value={{
        currentSession,
        startSession,
        endSession,
        updatePhase,
        addNote,
        recordSUD,
        recordVOC
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}