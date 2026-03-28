import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, Mic, StopCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { EmergencyType } from '../types';

interface SOSButtonProps {
  onSOS: () => void;
  onLongPressStart: () => void;
  onLongPressEnd: () => void;
  isRecording: boolean;
  emergencyType: EmergencyType;
}

export const SOSButton: React.FC<SOSButtonProps> = ({
  onSOS,
  onLongPressStart,
  onLongPressEnd,
  isRecording,
  emergencyType
}) => {
  const [isPressing, setIsPressing] = useState(false);
  const pressTimer = useRef<NodeJS.Timeout | null>(null);
  const longPressTriggered = useRef(false);

  const handleMouseDown = () => {
    setIsPressing(true);
    longPressTriggered.current = false;
    pressTimer.current = setTimeout(() => {
      longPressTriggered.current = true;
      onLongPressStart();
    }, 800);
  };

  const handleMouseUp = () => {
    setIsPressing(false);
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
    }
    if (longPressTriggered.current) {
      onLongPressEnd();
    } else {
      onSOS();
    }
  };

  const buttonColor = {
    Police: 'bg-red-600',
    Medical: 'bg-blue-600',
    Fire: 'bg-orange-600'
  }[emergencyType];

  const shadowColor = {
    Police: 'shadow-red-500/50',
    Medical: 'shadow-blue-500/50',
    Fire: 'shadow-orange-500/50'
  }[emergencyType];

  return (
    <div className="relative flex items-center justify-center">
      <AnimatePresence>
        {!isRecording && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.1, 0.3] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className={cn("absolute w-64 h-64 rounded-full", buttonColor)}
          />
        )}
      </AnimatePresence>

      <motion.button
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
        whileTap={{ scale: 0.9 }}
        className={cn(
          "relative w-48 h-48 rounded-full flex flex-col items-center justify-center text-white font-bold text-2xl shadow-2xl transition-colors duration-300",
          buttonColor,
          shadowColor,
          isRecording && "bg-gray-800"
        )}
      >
        {isRecording ? (
          <>
            <StopCircle className="w-12 h-12 mb-2 animate-pulse text-red-500" />
            <span className="text-sm uppercase tracking-widest">Recording...</span>
          </>
        ) : (
          <>
            <AlertCircle className="w-16 h-16 mb-2" />
            <span>SOS</span>
            <span className="text-xs font-normal opacity-75 mt-1 uppercase tracking-tighter">
              Long press to record
            </span>
          </>
        )}
      </motion.button>
    </div>
  );
};
