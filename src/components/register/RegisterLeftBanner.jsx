import { CheckCircle2 } from 'lucide-react';

export const RegisterLeftBanner = ({
  headline = 'Join the Future of AI Role Matching',
  tagline = 'Create your profile, get personalized role recommendations, and connect with employers.',
  className = '',
}) => {
  return (
    <div className={`hidden lg:flex lg:w-5/12 bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-950 text-white p-5 lg:p-6 xl:p-8 2xl:p-12 flex-col justify-center relative overflow-hidden h-full shrink-0 ${className}`}>
      <div className="relative z-10 max-w-sm xl:max-w-md 2xl:max-w-lg mx-auto w-full space-y-3.5 lg:space-y-4 xl:space-y-5">
        <div className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Smart Career AI Logo"
            className="w-7 h-7 lg:w-8 lg:h-8 2xl:w-10 2xl:h-10 rounded-lg object-contain bg-white/15 backdrop-blur-md p-1 border border-white/25 shadow-xs"
          />
          <div>
            <h2 className="text-sm lg:text-base 2xl:text-lg font-bold tracking-tight text-white leading-tight">
              Smart Career AI
            </h2>
            <p className="text-[10px] lg:text-xs text-blue-200">Role Match & Recommendation</p>
          </div>
        </div>

        <div>
          <h1 className="text-lg lg:text-xl xl:text-2xl 2xl:text-3xl font-extrabold tracking-tight leading-snug mb-1 text-white">
            {headline}
          </h1>
          <p className="text-xs lg:text-xs xl:text-sm text-blue-100/90 leading-relaxed">
            {tagline}
          </p>
        </div>

        <div className="rounded-xl bg-white/10 border border-white/15 p-3 lg:p-4">
          <p className="text-xs lg:text-sm font-semibold text-white mb-2">Your career tools</p>
          <ul className="space-y-2">
            <li className="flex items-center gap-2 text-[11px] lg:text-xs text-blue-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              Personalized job recommendations
            </li>
            <li className="flex items-center gap-2 text-[11px] lg:text-xs text-blue-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              Skill-based role matching
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default RegisterLeftBanner;
