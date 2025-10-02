import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HardDrive, Trash2, Download, AlertCircle, Settings, Database, FolderOpen, Archive, Cloud } from 'lucide-react';

interface StorageStats {
  totalSpace: number;
  usedSpace: number;
  availableSpace: number;
  appUsage: {
    audio: number;
    transcripts: number;
    database: number;
    cache: number;
  };
  fileCount: {
    audio: number;
    transcripts: number;
  };
}

interface StorageManagerProps {
  onCleanup?: () => void;
  onExport?: () => void;
}

export const StorageManager: React.FC<StorageManagerProps> = ({ onCleanup, onExport }) => {
  const [storageStats, setStorageStats] = useState<StorageStats>({
    totalSpace: 500 * 1024 * 1024 * 1024, // 500GB example
    usedSpace: 150 * 1024 * 1024 * 1024,  // 150GB used
    availableSpace: 350 * 1024 * 1024 * 1024, // 350GB free
    appUsage: {
      audio: 2.5 * 1024 * 1024 * 1024,    // 2.5GB audio
      transcripts: 50 * 1024 * 1024,      // 50MB transcripts
      database: 100 * 1024 * 1024,        // 100MB database
      cache: 200 * 1024 * 1024            // 200MB cache
    },
    fileCount: {
      audio: 125,
      transcripts: 450
    }
  });

  const [settings, setSettings] = useState({
    autoDelete: true,
    retentionDays: 30,
    maxStorageGB: 5,
    deleteAfterTranscript: true,
    compressOldFiles: true
  });

  const [showSettings, setShowSettings] = useState(false);
  const [cleanupInProgress, setCleanupInProgress] = useState(false);

  useEffect(() => {
    // Check actual storage if available
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      navigator.storage.estimate().then(({ usage, quota }) => {
        if (usage && quota) {
          setStorageStats(prev => ({
            ...prev,
            totalSpace: quota,
            usedSpace: usage,
            availableSpace: quota - usage
          }));
        }
      });
    }
  }, []);

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getUsagePercentage = (): number => {
    const appTotal = Object.values(storageStats.appUsage).reduce((a, b) => a + b, 0);
    return (appTotal / storageStats.totalSpace) * 100;
  };

  const getStorageColor = (percentage: number): string => {
    if (percentage < 50) return 'text-green-400';
    if (percentage < 75) return 'text-amber-400';
    return 'text-red-400';
  };

  const handleCleanup = async () => {
    setCleanupInProgress(true);

    // Simulate cleanup process
    setTimeout(() => {
      // Update stats after cleanup
      setStorageStats(prev => ({
        ...prev,
        appUsage: {
          ...prev.appUsage,
          audio: prev.appUsage.audio * 0.3, // Remove 70% of audio
          cache: 0 // Clear cache
        },
        fileCount: {
          ...prev.fileCount,
          audio: Math.floor(prev.fileCount.audio * 0.3)
        }
      }));

      setCleanupInProgress(false);
      onCleanup?.();
    }, 2000);
  };

  const appTotal = Object.values(storageStats.appUsage).reduce((a, b) => a + b, 0);
  const usagePercentage = getUsagePercentage();

  return (
    <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-white flex items-center gap-2">
          <HardDrive className="text-blue-400" size={24} />
          Storage Management
        </h3>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
        >
          <Settings className="text-slate-400" size={20} />
        </button>
      </div>

      {/* Main Storage Overview */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-slate-400 mb-2">
          <span>App Storage Usage</span>
          <span className={getStorageColor(usagePercentage)}>
            {formatBytes(appTotal)} / {formatBytes(storageStats.totalSpace)}
          </span>
        </div>
        <div className="w-full bg-slate-700/50 rounded-full h-3 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${usagePercentage}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full rounded-full ${
              usagePercentage < 50 ? 'bg-green-500' :
              usagePercentage < 75 ? 'bg-amber-500' : 'bg-red-500'
            }`}
          />
        </div>
      </div>

      {/* Storage Breakdown */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-900/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <FileAudio className="text-purple-400" size={18} />
            <span className="text-sm text-slate-300">Audio Files</span>
          </div>
          <div className="text-xl font-bold text-white">
            {formatBytes(storageStats.appUsage.audio)}
          </div>
          <div className="text-xs text-slate-500">
            {storageStats.fileCount.audio} files
          </div>
        </div>

        <div className="bg-slate-900/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Database className="text-blue-400" size={18} />
            <span className="text-sm text-slate-300">Transcripts</span>
          </div>
          <div className="text-xl font-bold text-white">
            {formatBytes(storageStats.appUsage.transcripts)}
          </div>
          <div className="text-xs text-slate-500">
            {storageStats.fileCount.transcripts} records
          </div>
        </div>
      </div>

      {/* Auto-cleanup Status */}
      {settings.autoDelete && (
        <div className="bg-blue-900/20 border border-blue-700/30 rounded-xl p-3 mb-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="text-blue-400 mt-0.5" size={16} />
            <div className="text-xs text-blue-300">
              <p className="font-medium mb-1">Auto-cleanup enabled</p>
              <p>Audio files older than {settings.retentionDays} days will be deleted after transcription</p>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleCleanup}
          disabled={cleanupInProgress}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 disabled:from-gray-600 disabled:to-gray-500 rounded-xl transition-all"
        >
          {cleanupInProgress ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              <span className="text-sm font-medium">Cleaning...</span>
            </>
          ) : (
            <>
              <Trash2 size={18} />
              <span className="text-sm font-medium">Clean Up</span>
            </>
          )}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onExport}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 rounded-xl transition-all"
        >
          <Download size={18} />
          <span className="text-sm font-medium">Export Data</span>
        </motion.button>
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
            <h4 className="text-sm font-medium text-slate-300 mb-3">Storage Settings</h4>

            <div className="space-y-3">
              {/* Auto Delete Toggle */}
              <div className="flex items-center justify-between">
                <label className="text-sm text-slate-400">Auto-delete after transcription</label>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.deleteAfterTranscript}
                    onChange={(e) => setSettings({ ...settings, deleteAfterTranscript: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Retention Days */}
              <div className="flex items-center justify-between">
                <label className="text-sm text-slate-400">Keep audio for (days)</label>
                <input
                  type="number"
                  value={settings.retentionDays}
                  onChange={(e) => setSettings({ ...settings, retentionDays: parseInt(e.target.value) })}
                  className="w-20 bg-slate-700/50 border border-slate-600 rounded-lg px-2 py-1 text-sm text-white text-center"
                  min="1"
                  max="365"
                />
              </div>

              {/* Max Storage */}
              <div className="flex items-center justify-between">
                <label className="text-sm text-slate-400">Max storage (GB)</label>
                <input
                  type="number"
                  value={settings.maxStorageGB}
                  onChange={(e) => setSettings({ ...settings, maxStorageGB: parseInt(e.target.value) })}
                  className="w-20 bg-slate-700/50 border border-slate-600 rounded-lg px-2 py-1 text-sm text-white text-center"
                  min="1"
                  max="100"
                />
              </div>

              {/* Compress Old Files */}
              <div className="flex items-center justify-between">
                <label className="text-sm text-slate-400">Compress old files</label>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.compressOldFiles}
                    onChange={(e) => setSettings({ ...settings, compressOldFiles: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>

            <button
              onClick={() => {
                localStorage.setItem('storage_settings', JSON.stringify(settings));
                setShowSettings(false);
              }}
              className="mt-4 w-full py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors"
            >
              Save Settings
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Add this type import for FileAudio if it doesn't exist in lucide-react
import { Music as FileAudio } from 'lucide-react';