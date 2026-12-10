import React from 'react';
import { Wifi, Battery, Signal, ArrowLeft } from 'lucide-react';

interface DeviceFrameProps {
  children: React.ReactNode;
  onExit: () => void;
}

export const DeviceFrame: React.FC<DeviceFrameProps> = ({ children, onExit }) => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-2 sm:p-6 animate-fadeIn">
      {/* Top Controller Bar */}
      <div className="w-full max-w-sm sm:max-w-md mb-3 flex items-center justify-between text-xs text-slate-400 px-2">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-slate-200">Android Application Mode (Flutter Native Experience)</span>
        </div>
        <button
          onClick={onExit}
          className="text-xs text-emerald-400 hover:text-emerald-300 font-bold underline"
        >
          Exit to Full Web
        </button>
      </div>

      {/* Android Phone Body (Google Pixel / Samsung Galaxy style) */}
      <div className="w-full max-w-sm sm:max-w-md h-[88vh] bg-slate-900 rounded-[44px] p-3 shadow-2xl border-4 border-slate-700/80 ring-1 ring-slate-600 flex flex-col relative overflow-hidden">
        {/* Top Camera Punch Hole & Android Status Bar */}
        <div className="h-7 bg-slate-950 rounded-t-[36px] flex items-center justify-between px-6 text-white text-[11px] select-none">
          <span className="font-semibold">09:41</span>
          {/* Camera Notch */}
          <div className="w-3.5 h-3.5 rounded-full bg-slate-850 ring-1 ring-slate-700 mx-auto" />
          <div className="flex items-center space-x-1.5 text-slate-300">
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <Battery className="w-3.5 h-3.5 text-emerald-400" />
          </div>
        </div>

        {/* Screen Content */}
        <div className="flex-1 bg-slate-950 overflow-y-auto text-slate-100 flex flex-col">
          {children}
        </div>

        {/* Android Gesture Navigation Bar */}
        <div className="h-4 bg-slate-950 rounded-b-[36px] flex items-center justify-center">
          <div className="w-32 h-1 bg-slate-600 rounded-full" />
        </div>
      </div>
    </div>
  );
};
