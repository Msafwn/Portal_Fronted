import { Sparkles } from 'lucide-react';

export const CareerLoaderMark = ({ className = 'h-4 w-4' }) => (
  <span
    className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
    aria-hidden="true"
  >
    <span className="absolute inset-[8%] rotate-45 rounded-[28%] border border-blue-200 bg-white shadow-[0_0_14px_rgba(59,130,246,0.3)] animate-pulse motion-reduce:animate-none" />
    <Sparkles
      className="relative h-[62%] w-[62%] text-blue-600 animate-pulse motion-reduce:animate-none"
      strokeWidth={2.2}
    />
  </span>
);

export const PageLoader = ({ message = 'Loading Smart Career System...' }) => (
  <div
    className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-900 select-none"
    role="status"
    aria-live="polite"
    aria-busy="true"
  >
    <div className="relative flex h-48 w-48 items-center justify-center mb-5">
      <div className="absolute inset-0 rounded-full bg-blue-50/70" />
      <CareerLoaderMark className="h-20 w-20" />
    </div>

    <div className="text-center space-y-3">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
        Smart Career <span className="text-blue-600">AI</span>
      </h1>
      <p className="text-sm font-medium text-slate-500 tracking-wide uppercase">
        {message}
      </p>
    </div>

    <div
      className="w-[276px] max-w-[80vw] h-2 bg-slate-200 rounded-full mt-8 overflow-hidden"
      role="progressbar"
      aria-label={message}
    >
      <div className="loader-progress h-full w-[42%] rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500" />
    </div>
  </div>
);

export default PageLoader;
