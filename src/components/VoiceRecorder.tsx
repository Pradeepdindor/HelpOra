import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, StopCircle, CheckCircle2, X, Share2 } from 'lucide-react';

interface VoiceRecorderProps {
  isRecording: boolean;
  onStop: () => void;
  onCancel: () => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ isRecording, onStop, onCancel }) => {
  const [duration, setDuration] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      setDuration(0);
      setIsComplete(false);
      setIsProcessing(false);
      interval = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleStop = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsComplete(true);
      onStop();
    }, 1500);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isRecording && !isComplete && !isProcessing) return null;

  return (
    <AnimatePresence>
      {(isRecording || isProcessing || isComplete) && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-6 bg-brand-card rounded-t-[40px] shadow-[0_-20px_40px_rgba(0,0,0,0.5)] border-t border-white/10"
        >
          <div className="max-w-md mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {isRecording ? "Recording Voice Note" : isProcessing ? "Processing Audio" : "Voice Note Shared"}
              </h3>
              {!isProcessing && (
                <button onClick={onCancel} className="p-2 text-slate-500 hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              )}
            </div>

            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              {isRecording ? (
                <>
                  <div className="relative">
                    <motion.div
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="absolute inset-0 bg-red-500/20 rounded-full"
                    />
                    <div className="relative p-6 bg-red-600 rounded-full text-white shadow-xl shadow-red-500/20">
                      <Mic className="w-12 h-12" />
                    </div>
                  </div>
                  <div className="text-4xl font-mono font-bold text-white">{formatDuration(duration)}</div>
                  <p className="text-sm text-slate-400 animate-pulse">Capturing audio for emergency services...</p>
                </>
              ) : isProcessing ? (
                <>
                  <div className="p-6 bg-cyan-500/20 rounded-full text-cyan-400 animate-spin">
                    <Share2 className="w-12 h-12" />
                  </div>
                  <p className="text-sm text-slate-400">Encrypting and sharing with selected channels...</p>
                </>
              ) : (
                <>
                  <div className="p-6 bg-cyan-500/20 rounded-full text-cyan-400">
                    <CheckCircle2 className="w-12 h-12" />
                  </div>
                  <p className="text-sm text-slate-400">Audio file shared with Police, Contacts, and Nearby Users.</p>
                </>
              )}
            </div>

            {isRecording && (
              <button
                onClick={handleStop}
                className="w-full py-4 bg-cyan-600 text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-cyan-700 transition-all shadow-lg shadow-cyan-500/20"
              >
                <StopCircle className="w-5 h-5" />
                Stop and Share
              </button>
            )}

            {isComplete && (
              <button
                onClick={onCancel}
                className="w-full py-4 bg-red-600 text-white font-bold rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-red-500/20"
              >
                Done
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
