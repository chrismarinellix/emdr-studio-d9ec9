import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Users, Clock, TrendingUp, Search, Calendar, Activity, FileText, ChevronRight, Brain, X, BarChart3, CalendarDays, Trash2, Archive, Shield, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface Patient {
  id: string;
  name: string;
  age: number;
  lastSession: string;
  totalSessions: number;
  presentingIssue: string;
  progress: number;
}

interface SessionHistory {
  id: string;
  date: string;
  phase: string;
  duration: string;
  sudStart: number;
  sudEnd: number;
  vocStart: number;
  vocEnd: number;
  notes: string;
}

interface PatientDashboardProps {
  onStartSession: () => void;
}

export function PatientDashboard({ onStartSession }: PatientDashboardProps) {
  const [patients, setPatients] = useState<Patient[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      age: 34,
      lastSession: '2024-01-15',
      totalSessions: 8,
      presentingIssue: 'PTSD - Motor vehicle accident',
      progress: 65
    },
    {
      id: '2',
      name: 'Michael Chen',
      age: 28,
      lastSession: '2024-01-14',
      totalSessions: 5,
      presentingIssue: 'Anxiety disorder',
      progress: 40
    },
    {
      id: '3',
      name: 'Emma Williams',
      age: 42,
      lastSession: '2024-01-12',
      totalSessions: 12,
      presentingIssue: 'Complex trauma',
      progress: 75
    }
  ]);

  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [resumeSessionData, setResumeSessionData] = useState<any>(null);
  const [showNewPatientModal, setShowNewPatientModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showPrivacyView, setShowPrivacyView] = useState(true); // Start with privacy view

  // Mock session history data
  const [sessionHistory] = useState<SessionHistory[]>([
    {
      id: '1',
      date: '2024-01-15 10:00 AM',
      phase: 'Desensitization',
      duration: '45 min',
      sudStart: 8,
      sudEnd: 4,
      vocStart: 3,
      vocEnd: 5,
      notes: 'Good progress with target memory. Client reported feeling lighter.'
    },
    {
      id: '2',
      date: '2024-01-12 2:00 PM',
      phase: 'Installation',
      duration: '50 min',
      sudStart: 5,
      sudEnd: 3,
      vocStart: 4,
      vocEnd: 6,
      notes: 'Positive cognition strengthening. Client engaged well.'
    },
    {
      id: '3',
      date: '2024-01-08 11:00 AM',
      phase: 'Assessment',
      duration: '60 min',
      sudStart: 9,
      sudEnd: 7,
      vocStart: 2,
      vocEnd: 3,
      notes: 'Initial assessment completed. Target memory identified.'
    }
  ]);

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.presentingIssue.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleResumeSession = () => {
    // Set resume data (would come from database)
    setResumeSessionData({
      patientId: selectedPatient?.id,
      lastPhase: 'Desensitization',
      lastSud: 4,
      lastVoc: 5,
      sessionNotes: 'Continuing from previous session...'
    });
    // Then start session
    onStartSession();
  };

  const handleAddPatient = (newPatient: Omit<Patient, 'id' | 'totalSessions' | 'progress'>) => {
    const patient: Patient = {
      ...newPatient,
      id: Date.now().toString(),
      totalSessions: 0,
      progress: 0
    };
    setPatients([patient, ...patients]);
    setShowNewPatientModal(false);
  };

  const handleDeletePatient = (patientId: string) => {
    setPatients(patients.filter(p => p.id !== patientId));
    setShowDeleteConfirm(null);
    if (selectedPatient?.id === patientId) {
      setSelectedPatient(null);
    }
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    // Only show patient list if there's a search term
    if (term.length > 0) {
      setShowPrivacyView(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1600px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-center justify-between"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Brain className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">EMDR Clinical System</h1>
                <p className="text-slate-400 text-sm sm:text-base">Patient Management Dashboard</p>
              </div>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowNewPatientModal(true)}
            className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-medium shadow-lg shadow-blue-500/20 transition-all"
          >
            <UserPlus size={20} />
            <span>New Patient</span>
          </motion.button>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="group relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 hover:border-blue-500/50 transition-all duration-300 shadow-xl hover:shadow-blue-500/10"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                  <Users className="text-blue-400" size={24} />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-white mb-1">{patients.length}</div>
                  <div className="text-xs text-blue-400 font-medium">+2 this month</div>
                </div>
              </div>
              <p className="text-slate-400 text-sm font-medium">Active Patients</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="group relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 hover:border-emerald-500/50 transition-all duration-300 shadow-xl hover:shadow-emerald-500/10"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                  <Calendar className="text-emerald-400" size={24} />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-white mb-1">12</div>
                  <div className="text-xs text-emerald-400 font-medium">5 scheduled</div>
                </div>
              </div>
              <p className="text-slate-400 text-sm font-medium">Sessions This Week</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="group relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 hover:border-purple-500/50 transition-all duration-300 shadow-xl hover:shadow-purple-500/10"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
                  <TrendingUp className="text-purple-400" size={24} />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-white mb-1">68%</div>
                  <div className="text-xs text-purple-400 font-medium">↑ 12% vs last month</div>
                </div>
              </div>
              <p className="text-slate-400 text-sm font-medium">Avg. Progress</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="group relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 hover:border-amber-500/50 transition-all duration-300 shadow-xl hover:shadow-amber-500/10"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center group-hover:bg-amber-500/20 transition-colors">
                  <Clock className="text-amber-400" size={24} />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-white mb-1">3</div>
                  <div className="text-xs text-amber-400 font-medium">Next at 2:00 PM</div>
                </div>
              </div>
              <p className="text-slate-400 text-sm font-medium">Today's Sessions</p>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 shadow-2xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <Activity className="text-blue-400" size={24} />
                  Patient List
                </h2>
                <div className="flex items-center gap-3">
                  <div className="relative flex-1 sm:flex-initial">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => handleSearch(e.target.value)}
                      placeholder="Search by name, ID, or 'today' for recent..."
                      className="w-full sm:w-80 bg-slate-700/50 text-white pl-10 pr-4 py-2.5 rounded-xl border border-slate-600/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 placeholder:text-slate-500 transition-all"
                    />
                  </div>
                  <button className="sm:hidden bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white p-2.5 rounded-xl transition shadow-lg shadow-blue-500/20">
                    <UserPlus size={20} />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {showPrivacyView && searchTerm.length === 0 ? (
                  <div className="py-12 text-center">
                    <Shield className="mx-auto text-slate-600 mb-4" size={48} />
                    <h3 className="text-lg font-semibold text-slate-300 mb-2">Privacy Protection Active</h3>
                    <p className="text-slate-500 mb-6 max-w-md mx-auto">
                      Patient information is hidden by default. Use the search bar above to find specific patients.
                    </p>
                    <div className="bg-slate-800/30 rounded-xl p-4 max-w-sm mx-auto">
                      <p className="text-sm text-slate-400 mb-2">Search examples:</p>
                      <ul className="text-xs text-slate-500 space-y-1 text-left">
                        <li>• Patient name: "John Smith"</li>
                        <li>• Today's sessions: "today"</li>
                        <li>• Recent activity: "recent"</li>
                      </ul>
                    </div>
                  </div>
                ) : filteredPatients.length === 0 ? (
                  <div className="py-8 text-center">
                    <AlertCircle className="mx-auto text-slate-600 mb-3" size={32} />
                    <p className="text-slate-400">No patients found matching "{searchTerm}"</p>
                  </div>
                ) : (
                  filteredPatients.map((patient, index) => (
                  <motion.div
                    key={patient.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    whileHover={{ scale: 1.01, x: 4 }}
                    onClick={() => setSelectedPatient(patient)}
                    className={cn(
                      "group relative p-5 rounded-xl cursor-pointer transition-all duration-300 border",
                      selectedPatient?.id === patient.id
                        ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-blue-500/50 shadow-lg shadow-blue-500/20'
                        : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/60 hover:border-slate-600/50'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold",
                            selectedPatient?.id === patient.id
                              ? "bg-blue-500/20 text-blue-300"
                              : "bg-slate-700/50 text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-300"
                          )}>
                            {patient.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg text-white mb-0.5">{patient.name}</h3>
                            <p className={cn(
                              "text-sm flex items-center gap-1.5",
                              selectedPatient?.id === patient.id ? "text-blue-300" : "text-slate-400"
                            )}>
                              <FileText size={14} />
                              {patient.presentingIssue}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-x-6 gap-y-1 mt-3 text-xs">
                          <span className={cn(
                            "flex items-center gap-1.5",
                            selectedPatient?.id === patient.id ? "text-slate-300" : "text-slate-500"
                          )}>
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                            Age: {patient.age}
                          </span>
                          <span className={cn(
                            "flex items-center gap-1.5",
                            selectedPatient?.id === patient.id ? "text-slate-300" : "text-slate-500"
                          )}>
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            {patient.totalSessions} Sessions
                          </span>
                          <span className={cn(
                            "flex items-center gap-1.5",
                            selectedPatient?.id === patient.id ? "text-slate-300" : "text-slate-500"
                          )}>
                            <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Last: {patient.lastSession}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 ml-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowDeleteConfirm(patient.id);
                          }}
                          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Delete patient"
                        >
                          <Trash2 size={16} />
                        </button>
                        <div className={cn(
                          "text-right px-3 py-1.5 rounded-lg",
                          selectedPatient?.id === patient.id
                            ? "bg-blue-500/20"
                            : "bg-slate-700/50"
                        )}>
                          <div className="text-2xl font-bold text-white">{patient.progress}%</div>
                          <div className={cn(
                            "text-xs mt-0.5",
                            selectedPatient?.id === patient.id ? "text-blue-300" : "text-slate-400"
                          )}>Progress</div>
                        </div>
                        <ChevronRight
                          size={20}
                          className={cn(
                            "transition-all",
                            selectedPatient?.id === patient.id
                              ? "text-blue-400 transform translate-x-1"
                              : "text-slate-600 group-hover:text-slate-400 group-hover:translate-x-1"
                          )}
                        />
                      </div>
                    </div>
                  </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </div>

          <div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 shadow-2xl sticky top-6"
            >
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Activity className="text-purple-400" size={24} />
                Session Actions
              </h2>

              {selectedPatient ? (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-slate-700/30 to-slate-800/30 rounded-xl p-5 border border-slate-600/30">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold shadow-lg">
                        {selectedPatient.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="font-semibold text-white text-lg">{selectedPatient.name}</h3>
                        <p className="text-sm text-slate-400 flex items-center gap-1.5">
                          <FileText size={12} />
                          {selectedPatient.presentingIssue}
                        </p>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={onStartSession}
                      className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-medium py-3.5 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                    >
                      <Activity size={18} />
                      Start New Session
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleResumeSession}
                      className="w-full mt-3 bg-slate-700/50 hover:bg-slate-700 border border-slate-600/50 hover:border-slate-500/50 text-white font-medium py-3.5 px-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
                    >
                      <Clock size={18} />
                      Resume Last Session
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setShowHistory(true)}
                      className="w-full mt-3 bg-slate-700/50 hover:bg-slate-700 border border-slate-600/50 hover:border-slate-500/50 text-white font-medium py-3.5 px-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
                    >
                      <FileText size={18} />
                      View History
                    </motion.button>
                  </div>

                  <div className="bg-gradient-to-br from-slate-700/20 to-slate-800/20 rounded-xl p-5 border border-slate-600/20">
                    <h4 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                      <TrendingUp size={16} className="text-purple-400" />
                      Quick Stats
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
                        <span className="text-slate-400 text-sm">Total Sessions</span>
                        <span className="text-white font-semibold">{selectedPatient.totalSessions}</span>
                      </div>
                      <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
                        <span className="text-slate-400 text-sm">Progress</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                              style={{ width: `${selectedPatient.progress}%` }}
                            />
                          </div>
                          <span className="text-white font-semibold text-sm">{selectedPatient.progress}%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center p-2 rounded-lg bg-slate-800/30">
                        <span className="text-slate-400 text-sm">Last Session</span>
                        <span className="text-white font-semibold text-sm">{selectedPatient.lastSession}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-slate-500 py-12">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-800/50 flex items-center justify-center">
                    <Users size={36} className="opacity-30" />
                  </div>
                  <p className="text-sm font-medium">Select a patient to begin</p>
                  <p className="text-xs text-slate-600 mt-1">Choose from the patient list</p>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Session History Modal */}
      <AnimatePresence>
        {showHistory && selectedPatient && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowHistory(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gradient-to-br from-slate-800/95 to-slate-900/95 backdrop-blur-xl rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden border border-slate-700/50"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-slate-800/80 to-slate-900/80 p-6 border-b border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                      <CalendarDays className="text-blue-400" size={28} />
                      Session History
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">
                      {selectedPatient.name} • {selectedPatient.totalSessions} Total Sessions
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowHistory(false)}
                    className="p-2 bg-slate-700/50 hover:bg-slate-700 rounded-xl transition-all"
                  >
                    <X size={20} className="text-slate-400" />
                  </motion.button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                <div className="space-y-4">
                  {sessionHistory.map((session, index) => (
                    <motion.div
                      key={session.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gradient-to-br from-slate-700/30 to-slate-800/30 rounded-xl p-5 border border-slate-600/30 hover:border-slate-500/50 transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-3">
                            <div className="text-white font-semibold">{session.date}</div>
                            <div className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-lg border border-blue-500/30">
                              Phase: {session.phase}
                            </div>
                            <div className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-lg border border-purple-500/30">
                              {session.duration}
                            </div>
                          </div>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            setResumeSessionData({
                              sessionId: session.id,
                              phase: session.phase,
                              lastSud: session.sudEnd,
                              lastVoc: session.vocEnd
                            });
                            setShowHistory(false);
                            onStartSession();
                          }}
                          className="px-3 py-1.5 bg-gradient-to-r from-emerald-600/20 to-emerald-500/20 text-emerald-300 text-sm rounded-lg border border-emerald-500/30 hover:from-emerald-600/30 hover:to-emerald-500/30 transition-all"
                        >
                          Resume from here
                        </motion.button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                        <div className="bg-slate-800/30 rounded-lg p-2">
                          <div className="text-xs text-slate-500 mb-1">SUD Progress</div>
                          <div className="flex items-center gap-2">
                            <span className="text-red-400 font-semibold">{session.sudStart}</span>
                            <TrendingUp size={14} className={session.sudEnd < session.sudStart ? "text-emerald-400 rotate-180" : "text-red-400"} />
                            <span className="text-emerald-400 font-semibold">{session.sudEnd}</span>
                          </div>
                        </div>
                        <div className="bg-slate-800/30 rounded-lg p-2">
                          <div className="text-xs text-slate-500 mb-1">VOC Progress</div>
                          <div className="flex items-center gap-2">
                            <span className="text-amber-400 font-semibold">{session.vocStart}</span>
                            <TrendingUp size={14} className="text-emerald-400" />
                            <span className="text-emerald-400 font-semibold">{session.vocEnd}</span>
                          </div>
                        </div>
                        <div className="bg-slate-800/30 rounded-lg p-2 sm:col-span-2">
                          <div className="text-xs text-slate-500 mb-1">Improvement</div>
                          <div className="flex items-center gap-2">
                            <BarChart3 size={14} className="text-blue-400" />
                            <span className="text-white font-semibold">
                              {Math.round(((session.sudStart - session.sudEnd) / session.sudStart) * 100)}% SUD Reduction
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-slate-800/20 rounded-lg p-3">
                        <div className="text-xs text-slate-500 mb-1">Session Notes</div>
                        <p className="text-sm text-slate-300">{session.notes}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Summary Stats */}
                <div className="mt-6 p-4 bg-gradient-to-br from-blue-600/10 to-purple-600/10 rounded-xl border border-blue-500/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-slate-400">Overall Progress</div>
                      <div className="text-2xl font-bold text-white mt-1">
                        {selectedPatient.progress}% Complete
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-slate-400">Average SUD Reduction</div>
                      <div className="text-2xl font-bold text-emerald-400 mt-1">
                        -47%
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-slate-400">Last Session</div>
                      <div className="text-lg font-semibold text-blue-400 mt-1">
                        {sessionHistory[0]?.date.split(' ')[0]}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Patient Modal */}
      {showNewPatientModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowNewPatientModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-800/95 backdrop-blur-md rounded-2xl p-6 max-w-md w-full border border-slate-700/50"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-semibold text-white mb-4">Add New Patient</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                handleAddPatient({
                  name: formData.get('name') as string,
                  age: parseInt(formData.get('age') as string),
                  presentingIssue: formData.get('issue') as string,
                  lastSession: new Date().toISOString().split('T')[0]
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
                <input
                  name="name"
                  type="text"
                  required
                  className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Patient name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Age</label>
                <input
                  name="age"
                  type="number"
                  required
                  className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Age"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Presenting Issue</label>
                <textarea
                  name="issue"
                  required
                  className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Brief description of presenting issue"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewPatientModal(false)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors"
                >
                  Add Patient
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowDeleteConfirm(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-800/95 backdrop-blur-md rounded-2xl p-6 max-w-sm w-full border border-slate-700/50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <AlertCircle className="mx-auto text-amber-400 mb-3" size={48} />
              <h3 className="text-xl font-semibold text-white mb-2">Delete Patient?</h3>
              <p className="text-slate-400 mb-6">
                This action cannot be undone. All patient records and session data will be permanently deleted.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeletePatient(showDeleteConfirm)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg transition-colors"
                >
                  Delete Patient
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}