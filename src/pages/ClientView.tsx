import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BilateralStimulation } from '../components/BilateralStimulation';

const ClientView: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sessionCode = searchParams.get('session');
  const [sessionData, setSessionData] = useState<any>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');

  useEffect(() => {
    // In a real implementation, this would connect to WebSocket or SSE for real-time updates
    // For now, we'll simulate the connection
    if (sessionCode) {
      setTimeout(() => {
        setConnectionStatus('connected');
        setSessionData({
          therapistName: 'Dr. Smith',
          sessionActive: true,
          pattern: 'horizontal',
          speed: 1
        });
      }, 1000);
    } else {
      setConnectionStatus('error');
    }
  }, [sessionCode]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  if (connectionStatus === 'error' || !sessionCode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Invalid Session Link</h1>
          <p className="text-gray-300">Please use the link provided by your therapist.</p>
        </div>
      </div>
    );
  }

  if (connectionStatus === 'connecting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Connecting to Session...</h1>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 ${isFullscreen ? 'cursor-none' : ''}`}>
      {/* Minimal header - only shown when not fullscreen */}
      {!isFullscreen && (
        <div className="absolute top-0 left-0 right-0 p-4 z-20">
          <div className="bg-white/10 backdrop-blur-md rounded-xl px-6 py-3 max-w-md mx-auto">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-300">Session with</p>
                <p className="text-white font-semibold">{sessionData?.therapistName}</p>
              </div>
              <button
                onClick={toggleFullscreen}
                className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Fullscreen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EMDR Ball - this is all the client sees */}
      <div className="flex items-center justify-center min-h-screen">
        <BilateralStimulation
          pattern={sessionData?.pattern || 'horizontal'}
          speed={sessionData?.speed || 1}
          color="#3B82F6"
          size={1}
          isRunning={sessionData?.sessionActive}
          onComplete={() => {}}
        />
      </div>

      {/* Fullscreen exit hint */}
      {isFullscreen && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white/50 text-sm">
          Press ESC to exit fullscreen
        </div>
      )}

      {/* Connection status indicator */}
      <div className="absolute bottom-4 right-4">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500' : 'bg-yellow-500'} animate-pulse`}></div>
          <span className="text-xs text-white/50">
            {connectionStatus === 'connected' ? 'Connected' : 'Connecting...'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ClientView;