import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BilateralStimulation } from './components/BilateralStimulation';
import { PatientDashboard } from './components/PatientDashboard';
import { SessionManager } from './components/SessionManager';
import { PhaseSelector } from './components/PhaseSelector';
import { NotesPanel } from './components/NotesPanel';
import { ScalesInput } from './components/ScalesInput';
import { AIAssistant } from './components/AIAssistant';
import { AudioRecorder } from './components/AudioRecorder';
import { TranscriptViewer } from './components/TranscriptViewer';
import ClientView from './pages/ClientView';
import { AuthProvider } from './contexts/AuthContext';
import { SessionProvider } from './contexts/SessionContext';
import { ComplianceOnboarding } from './components/ComplianceOnboarding';
import { PricingPage } from './components/PricingPage';
import './index.css';
// import './styles/privacy.css';  // Commenting out in case this is causing issues

const queryClient = new QueryClient();

function MainApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [currentView, setCurrentView] = useState<'dashboard' | 'session'>('dashboard');
  const [showTranscripts, setShowTranscripts] = useState(false);
  const [currentSessionId] = useState('session-123');
  const [currentPatientId] = useState('patient-456');
  const [currentPhaseNumber, setCurrentPhaseNumber] = useState(1);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [userData, setUserData] = useState<any>(null);

  // Check for existing user session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('emdr_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setUserData(user);
        setHasCompletedOnboarding(true);
        setIsAuthenticated(true);
      } catch (e) {
        console.error('Error parsing saved user data:', e);
      }
    }
  }, []);

  const handleOnboardingComplete = (data: any) => {
    // Save user data
    localStorage.setItem('emdr_user', JSON.stringify(data));
    setUserData(data);
    setHasCompletedOnboarding(true);
    setIsAuthenticated(true);

    // Save API keys if provided
    if (data.openaiApiKey) {
      localStorage.setItem('openai_api_key', data.openaiApiKey);
    }
    if (data.anthropicApiKey) {
      localStorage.setItem('anthropic_api_key', data.anthropicApiKey);
    }
  };

  // Simple test to ensure something renders
  console.log('App rendering, onboarding status:', hasCompletedOnboarding);

  if (!hasCompletedOnboarding) {
    return <ComplianceOnboarding onComplete={handleOnboardingComplete} />;
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-96">
          <h1 className="text-3xl font-bold mb-6 text-center text-white">EMDR Clinical System</h1>
          <button
            onClick={() => setIsAuthenticated(true)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition duration-200"
          >
            Enter System
          </button>
        </div>
      </div>
    );
  }

  if (currentView === 'dashboard') {
    return <PatientDashboard onStartSession={() => setCurrentView('session')} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Session Header */}
      <SessionManager onEndSession={() => setCurrentView('dashboard')} />

      {/* Main Content Grid */}
      <div className="pt-24 px-4 pb-6">
        <div className="max-w-[1800px] mx-auto">
          {/* View Transcripts Button */}
          <div className="mb-4 flex justify-end">
            <button
              onClick={() => setShowTranscripts(true)}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white rounded-xl font-medium shadow-lg shadow-purple-500/20 transition-all"
            >
              View Session Transcripts
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Sidebar - Phases & Scales */}
            <div className="lg:col-span-3 space-y-6">
              <PhaseSelector />
              <ScalesInput />
            </div>

            {/* Center - Bilateral Stimulation & Audio Recording */}
            <div className="lg:col-span-6 space-y-6">
              <BilateralStimulation isRecording={isRecordingAudio} />
              <AudioRecorder
                sessionId={currentSessionId}
                patientId={currentPatientId}
                phaseNumber={currentPhaseNumber}
                onRecordingChange={setIsRecordingAudio}
                onTranscriptionComplete={(transcript) => {
                  console.log('Transcription completed:', transcript);
                }}
              />
            </div>

            {/* Right Sidebar - Notes & AI */}
            <div className="lg:col-span-3 space-y-6">
              <NotesPanel />
              <AIAssistant />
            </div>
          </div>
        </div>
      </div>

      {/* Transcript Viewer Modal */}
      {showTranscripts && (
        <TranscriptViewer
          patientId={currentPatientId}
          patientName="Sarah Johnson"
          onClose={() => setShowTranscripts(false)}
        />
      )}
    </div>
  );
}

function App() {
  // Test render
  console.log('Root App component rendering');

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SessionProvider>
          <Router>
            <div className="min-h-screen bg-gray-900 text-gray-100">
              <Routes>
                <Route path="/" element={<MainApp />} />
                <Route path="/client" element={<ClientView />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </Router>
        </SessionProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;