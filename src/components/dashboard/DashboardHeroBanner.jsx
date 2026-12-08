import { MapPin, GraduationCap } from 'lucide-react';
import { useDashboard } from './DashboardContext';

export const DashboardHeroBanner = ({ className = '' }) => {
  const { profile, currentRoleConfig } = useDashboard();

  const educationDisplay =
    typeof profile?.education === 'string'
      ? profile.education
      : Array.isArray(profile?.education) && profile.education.length > 0
    ? `${profile.education[0]?.degree || 'Degree not specified'}${
          profile.education[0]?.institute ? ` • ${profile.education[0]?.institute}` : ''
        }`
    : 'Education not added';

  const skillNames = (profile?.skills || [])
    .map((s) => (typeof s === 'string' ? s : s?.name || ''))
    .filter(Boolean);

  return (
    <div
      className={`p-3.5 sm:p-4 lg:p-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-xl sm:rounded-2xl relative shadow-sm border border-blue-900/40 ${className}`}
    >
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1 sm:space-y-1.5 max-w-xl 2xl:max-w-2xl">
          <h1 className="text-base sm:text-lg lg:text-xl font-bold text-white tracking-tight">
            Welcome, {profile?.name || 'Candidate'}!
          </h1>

          <p className="text-[11px] sm:text-xs text-cyan-200/90 font-medium leading-relaxed">
            {currentRoleConfig?.welcomeSub}
          </p>

          <p className="text-[11px] text-blue-100 flex items-center gap-1.5 flex-wrap pt-0.5">
            <span className="font-semibold text-white">{profile?.headline || 'Headline not added'}</span>
            <span className="text-blue-300/50">•</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-cyan-300" /> {profile?.location || 'Location not provided'}
            </span>
            <span className="text-blue-300/50">•</span>
            <span className="flex items-center gap-1">
              <GraduationCap className="w-3 h-3 text-cyan-300" /> {educationDisplay}
            </span>
          </p>

          <div className="pt-0.5 flex flex-wrap gap-1 items-center">
            <span className="text-[11px] text-cyan-200/90 font-medium mr-1">Skills:</span>
            {skillNames.slice(0, 6).map((skillName, idx) => (
              <span key={`${skillName}-${idx}`} className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/15 text-blue-100 text-[10px] sm:text-[11px] border border-white/10 transition-colors">
                {skillName}
              </span>
            ))}
            {skillNames.length === 0 && (
              <span className="text-[11px] text-blue-100/70">No skills added</span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardHeroBanner;
