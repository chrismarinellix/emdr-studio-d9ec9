import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Lock, Mail, Key, AlertCircle, CheckCircle, ChevronRight, Globe, Cpu, Brain, FileText, MapPin } from 'lucide-react';

interface ComplianceOnboardingProps {
  onComplete: (userData: any) => void;
}

export const ComplianceOnboarding: React.FC<ComplianceOnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState<'compliance' | 'account' | 'api' | 'complete'>('compliance');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    practiceName: '',
    practiceLocation: '',
    acceptedCompliance: false,
    openaiApiKey: '',
    anthropicApiKey: '',
    useLocalMLOnly: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const australianStates = [
    { code: 'NSW', name: 'New South Wales', compliant: true },
    { code: 'VIC', name: 'Victoria', compliant: true },
    { code: 'QLD', name: 'Queensland', compliant: true },
    { code: 'SA', name: 'South Australia', compliant: true },
    { code: 'WA', name: 'Western Australia', compliant: false, note: 'Pending approval' },
    { code: 'TAS', name: 'Tasmania', compliant: true },
    { code: 'NT', name: 'Northern Territory', compliant: false, note: 'Limited compliance' },
    { code: 'ACT', name: 'Australian Capital Territory', compliant: true }
  ];

  const handleNext = () => {
    if (step === 'compliance') {
      if (!formData.acceptedCompliance) {
        setErrors({ compliance: 'You must accept the compliance terms to continue' });
        return;
      }
      setStep('account');
    } else if (step === 'account') {
      // Validate account fields
      const newErrors: Record<string, string> = {};
      if (!formData.email) newErrors.email = 'Email is required';
      if (!formData.password) newErrors.password = 'Password is required';
      if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
      if (!formData.name) newErrors.name = 'Name is required';

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }
      setStep('api');
    } else if (step === 'api') {
      setStep('complete');
      setTimeout(() => {
        onComplete(formData);
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-4xl w-full"
      >
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            {['Compliance', 'Account', 'API Setup', 'Complete'].map((label, index) => (
              <div key={label} className="flex items-center">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center
                  ${index === 0 && step === 'compliance' ? 'bg-blue-600 text-white' :
                    index === 1 && step === 'account' ? 'bg-blue-600 text-white' :
                    index === 2 && step === 'api' ? 'bg-blue-600 text-white' :
                    index === 3 && step === 'complete' ? 'bg-green-600 text-white' :
                    index < ['compliance', 'account', 'api', 'complete'].indexOf(step) ? 'bg-green-600 text-white' :
                    'bg-slate-700 text-slate-400'
                  }
                `}>
                  {index < ['compliance', 'account', 'api', 'complete'].indexOf(step) ? '✓' : index + 1}
                </div>
                {index < 3 && (
                  <div className={`w-24 h-0.5 ${
                    index < ['compliance', 'account', 'api', 'complete'].indexOf(step) ? 'bg-green-600' : 'bg-slate-700'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* Compliance Step */}
          {step === 'compliance' && (
            <motion.div
              key="compliance"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-8 border border-slate-700/50"
            >
              <div className="flex items-center gap-3 mb-6">
                <Shield className="text-blue-400" size={32} />
                <h2 className="text-2xl font-bold text-white">Privacy & Compliance</h2>
              </div>

              <div className="space-y-6">
                {/* HIPAA Compliance */}
                <div className="bg-slate-900/50 rounded-xl p-4">
                  <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <FileText className="text-green-400" size={20} />
                    HIPAA Compliance (USA)
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-300">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="text-green-400 mt-0.5" size={16} />
                      <span>All patient data is encrypted at rest and in transit</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="text-green-400 mt-0.5" size={16} />
                      <span>Automatic session timeouts after 15 minutes of inactivity</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="text-green-400 mt-0.5" size={16} />
                      <span>Audit logging for all patient data access</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <AlertCircle className="text-amber-400 mt-0.5" size={16} />
                      <span>Audio recordings stored locally - ensure device security</span>
                    </li>
                  </ul>
                </div>

                {/* Australian Privacy Act */}
                <div className="bg-slate-900/50 rounded-xl p-4">
                  <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <MapPin className="text-blue-400" size={20} />
                    Australian Privacy Act 1988 & State Compliance
                  </h3>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    {australianStates.map(state => (
                      <div key={state.code} className="flex items-center justify-between p-2 bg-slate-800/50 rounded-lg">
                        <span className="text-sm text-slate-300">{state.name}</span>
                        {state.compliant ? (
                          <CheckCircle className="text-green-400" size={16} />
                        ) : (
                          <div className="flex items-center gap-1">
                            <AlertCircle className="text-amber-400" size={16} />
                            {state.note && <span className="text-xs text-amber-400">{state.note}</span>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400">
                    Compliant with Australian Privacy Principles (APPs) and relevant state health records legislation
                  </p>
                </div>

                {/* What We Don't Do */}
                <div className="bg-red-900/20 border border-red-700/30 rounded-xl p-4">
                  <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <AlertCircle className="text-red-400" size={20} />
                    Important Limitations
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="text-red-400">•</span>
                      <span>NOT a certified medical device - for professional use only</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-400">•</span>
                      <span>Does NOT replace professional clinical judgment</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-400">•</span>
                      <span>Audio transcriptions may contain errors - always review</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-400">•</span>
                      <span>Cloud storage NOT included - data stored locally</span>
                    </li>
                  </ul>
                </div>

                {/* Acceptance */}
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="accept-compliance"
                    checked={formData.acceptedCompliance}
                    onChange={(e) => setFormData({ ...formData, acceptedCompliance: e.target.checked })}
                    className="w-5 h-5 bg-slate-700 border-slate-600 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="accept-compliance" className="text-sm text-slate-300">
                    I understand and accept these compliance terms and limitations
                  </label>
                </div>
                {errors.compliance && (
                  <p className="text-red-400 text-sm">{errors.compliance}</p>
                )}
              </div>

              <div className="flex justify-end mt-8">
                <button
                  onClick={handleNext}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition-colors flex items-center gap-2"
                >
                  Continue
                  <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          )}

          {/* Account Setup Step */}
          {step === 'account' && (
            <motion.div
              key="account"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-8 border border-slate-700/50"
            >
              <div className="flex items-center gap-3 mb-6">
                <Lock className="text-blue-400" size={32} />
                <h2 className="text-2xl font-bold text-white">Create Your Account</h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Dr. Jane Smith"
                  />
                  {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Practice Name</label>
                  <input
                    type="text"
                    value={formData.practiceName}
                    onChange={(e) => setFormData({ ...formData, practiceName: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Smith Mental Health Clinic"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="jane@clinic.com"
                  />
                  {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Practice Location</label>
                  <select
                    value={formData.practiceLocation}
                    onChange={(e) => setFormData({ ...formData, practiceLocation: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Location</option>
                    {australianStates.map(state => (
                      <option key={state.code} value={state.code}>
                        {state.name} {!state.compliant && '⚠️'}
                      </option>
                    ))}
                    <option value="USA">United States</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Min 8 characters"
                  />
                  {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Confirm Password</label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Confirm password"
                  />
                  {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>}
                </div>
              </div>

              <div className="flex justify-between mt-8">
                <button
                  onClick={() => setStep('compliance')}
                  className="px-6 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-medium transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleNext}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-medium transition-colors flex items-center gap-2"
                >
                  Continue
                  <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          )}

          {/* API Setup Step */}
          {step === 'api' && (
            <motion.div
              key="api"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-8 border border-slate-700/50"
            >
              <div className="flex items-center gap-3 mb-6">
                <Key className="text-purple-400" size={32} />
                <h2 className="text-2xl font-bold text-white">AI Configuration</h2>
              </div>

              <div className="space-y-6">
                {/* Choice Section */}
                <div className="grid grid-cols-2 gap-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setFormData({ ...formData, useLocalMLOnly: false })}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      !formData.useLocalMLOnly
                        ? 'border-blue-500 bg-blue-900/20'
                        : 'border-slate-700 bg-slate-900/50'
                    }`}
                  >
                    <Brain className="text-blue-400 mb-2" size={32} />
                    <h3 className="text-lg font-semibold text-white mb-1">Full AI Power</h3>
                    <p className="text-xs text-slate-400">
                      Use OpenAI & Anthropic APIs for superior transcription and analysis
                    </p>
                    <div className="mt-2 text-xs text-green-400">Recommended</div>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setFormData({ ...formData, useLocalMLOnly: true })}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      formData.useLocalMLOnly
                        ? 'border-purple-500 bg-purple-900/20'
                        : 'border-slate-700 bg-slate-900/50'
                    }`}
                  >
                    <Cpu className="text-purple-400 mb-2" size={32} />
                    <h3 className="text-lg font-semibold text-white mb-1">Local ML Only</h3>
                    <p className="text-xs text-slate-400">
                      No API needed, but limited accuracy (60-70% quality)
                    </p>
                    <div className="mt-2 text-xs text-amber-400">Basic features only</div>
                  </motion.button>
                </div>

                {/* API Input Fields */}
                {!formData.useLocalMLOnly && (
                  <div className="space-y-4">
                    <div className="bg-blue-900/20 border border-blue-700/30 rounded-xl p-4">
                      <p className="text-sm text-blue-300 mb-3">
                        <strong>Why APIs?</strong> Professional-grade transcription and intelligent summaries that understand EMDR context.
                        Without APIs, the tool provides only basic functionality.
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        OpenAI API Key (for Whisper transcription)
                      </label>
                      <input
                        type="password"
                        value={formData.openaiApiKey}
                        onChange={(e) => setFormData({ ...formData, openaiApiKey: e.target.value })}
                        className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="sk-..."
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        Get yours at <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener" className="text-blue-400 hover:underline">platform.openai.com</a>
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Anthropic API Key (for Claude summaries)
                      </label>
                      <input
                        type="password"
                        value={formData.anthropicApiKey}
                        onChange={(e) => setFormData({ ...formData, anthropicApiKey: e.target.value })}
                        className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="sk-ant-..."
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        Get yours at <a href="https://console.anthropic.com" target="_blank" rel="noopener" className="text-blue-400 hover:underline">console.anthropic.com</a>
                      </p>
                    </div>

                    <div className="bg-amber-900/20 border border-amber-700/30 rounded-xl p-4">
                      <p className="text-xs text-amber-300">
                        <strong>Note:</strong> You can add or change API keys later in settings.
                        Keys are stored locally and never sent to our servers.
                      </p>
                    </div>
                  </div>
                )}

                {/* Local ML Warning */}
                {formData.useLocalMLOnly && (
                  <div className="bg-amber-900/20 border border-amber-700/30 rounded-xl p-4">
                    <h4 className="text-sm font-semibold text-amber-300 mb-2">Local ML Limitations:</h4>
                    <ul className="text-xs text-amber-200 space-y-1">
                      <li>• Basic transcription accuracy (may miss clinical terminology)</li>
                      <li>• Simple summaries without EMDR-specific insights</li>
                      <li>• Slower processing on older devices</li>
                      <li>• No cloud backup or sync capabilities</li>
                    </ul>
                    <p className="text-xs text-amber-400 mt-3">
                      You can always add API keys later for full functionality
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-between mt-8">
                <button
                  onClick={() => setStep('account')}
                  className="px-6 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-medium transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleNext}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl font-medium transition-colors flex items-center gap-2"
                >
                  Complete Setup
                  <CheckCircle size={20} />
                </button>
              </div>
            </motion.div>
          )}

          {/* Complete Step */}
          {step === 'complete' && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-12 border border-slate-700/50 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <CheckCircle className="text-white" size={48} />
              </motion.div>
              <h2 className="text-3xl font-bold text-white mb-4">Welcome to EMDR Clinical System!</h2>
              <p className="text-slate-300 mb-2">Your account has been created successfully.</p>
              <p className="text-sm text-slate-400">
                {formData.useLocalMLOnly
                  ? 'Using local ML processing - you can add APIs anytime in settings'
                  : 'Full AI capabilities enabled with your API keys'}
              </p>
              <div className="mt-8">
                <div className="inline-flex items-center gap-2 text-blue-400">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                  <span>Initializing your workspace...</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};