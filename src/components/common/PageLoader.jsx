import React from 'react';
import { Sparkles } from 'lucide-react';

export const PageLoader = ({ message = 'Loading Smart Career System...' }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-900 select-none">
      <div className="relative flex items-center justify-center mb-6">
        {/* Outer glowing pulsing ring */}
        <div className="absolute w-20 h-20 bg-blue-500/15 rounded-full animate-ping" />
        <div className="absolute w-16 h-16 bg-indigo-500/15 rounded-2xl animate-pulse blur-xs" />

        {/* Spinning border ring */}
        <div className="w-16 h-16 rounded-2xl border-2 border-blue-200 border-t-blue-600 animate-spin bg-white shadow-md shadow-blue-500/10" />

        {/* Center Sparkles Icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Sparkles className="w-7 h-7 text-blue-600 animate-bounce" />
        </div>
      </div>

      <div className="text-center space-y-2">
        <h3 className="text-lg font-extrabold tracking-tight text-slate-900 flex items-center justify-center gap-1.5">
          <span>Smart Career <span className="text-blue-600">AI</span></span>
        </h3>
        <p className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
          {message}
        </p>
      </div>

      {/* Modern micro-progress bar */}
      <div className="w-48 h-1.5 bg-slate-200 rounded-full mt-6 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 w-full animate-pulse" />
      </div>
    </div>
  );
};

export default PageLoader;

