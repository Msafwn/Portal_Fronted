import { Camera, Sparkles, Mail, Phone, MapPin, UserRound } from 'lucide-react';
import { useProfile } from './ProfileContext';

export const ProfileHeroCard = ({ className = '' }) => {
  const {
    profile,
    currentAvatar,
    headline,
    phone,
    location,
    handlePhotoUpload,
    isUploadingAvatar,
  } = useProfile();
  const avatarSource = currentAvatar || profile.avatar;
  const coverImage = profile.coverImage;
  const avatarClass =
    'w-28 h-28 sm:w-32 sm:h-32 2xl:w-44 2xl:h-44 3xl:w-52 3xl:h-52 rounded-3xl object-cover border-4 2xl:border-6 border-white shadow-xl';

  return (
    <div className={`bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden ${className}`}>
      {/* Cover Photo or Placeholder */}
      <div className="h-32 sm:h-40 2xl:h-52 3xl:h-64 bg-slate-50 relative overflow-hidden border-b border-slate-200">
        {coverImage ? (
          <img
            src={coverImage}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div
            role="img"
            aria-label="Default cover photo"
            className="absolute inset-0 flex items-center justify-center bg-white"
          >
            <UserRound className="w-12 h-12 2xl:w-16 2xl:h-16 text-slate-300" />
          </div>
        )}
        <div className="absolute top-4 2xl:top-6 right-4 2xl:right-6 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 2xl:gap-2 px-3 2xl:px-4 py-1 2xl:py-1.5 rounded-full text-xs 2xl:text-base font-bold bg-white/90 text-slate-700 border border-slate-200 backdrop-blur-md shadow-sm">
            <Sparkles className="w-3.5 h-3.5 2xl:w-4 2xl:h-4 text-blue-600" />
            <span>{profile.department || 'Candidate'} Portal</span>
          </span>
        </div>
      </div>

      {/* Profile Info Row with Overlapping Avatar */}
      <div className="px-6 2xl:px-10 pb-6 2xl:pb-10 pt-0 relative">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 2xl:gap-8 -mt-16 sm:-mt-20 2xl:-mt-28 3xl:-mt-32 mb-4 2xl:mb-6">
          {/* Avatar with Camera Overlay & Verification Badge */}
          <div className="relative group shrink-0">
            {avatarSource ? (
              <img src={avatarSource} alt={profile.name} className={`${avatarClass} bg-slate-100`} />
            ) : (
              <div
                role="img"
                aria-label="Default profile photo"
                className={`${avatarClass} bg-white text-slate-400 flex items-center justify-center`}
              >
                <UserRound className="w-12 h-12 2xl:w-16 2xl:h-16" />
              </div>
            )}
            {/* Upload photo trigger */}
            <label
              htmlFor="avatar-upload"
              className="absolute inset-0 rounded-3xl bg-slate-950/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity cursor-pointer backdrop-blur-2xs"
              title="Change Avatar Photo"
            >
              <Camera className="w-6 h-6 2xl:w-9 2xl:h-9 mb-1" />
              <span className="text-[10px] 2xl:text-xs font-bold">Change</span>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={isUploadingAvatar}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Candidate Name and Title */}
        <div className="space-y-1 2xl:space-y-2">
          <h1 className="text-2xl sm:text-3xl 2xl:text-4xl 3xl:text-5xl font-black text-slate-900">
            {profile.name}
          </h1>

          <p className="text-sm 2xl:text-lg 3xl:text-xl font-semibold text-slate-700">
            {headline}
          </p>

          <div className="flex items-center gap-4 2xl:gap-6 text-xs 2xl:text-base 3xl:text-lg text-slate-500 flex-wrap pt-1 2xl:pt-2">
            <span className="flex items-center gap-1.5 2xl:gap-2">
              <Mail className="w-3.5 h-3.5 2xl:w-5 2xl:h-5 text-slate-400" />
              {profile.email}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 2xl:gap-2">
              <Phone className="w-3.5 h-3.5 2xl:w-5 2xl:h-5 text-slate-400" />
              {phone}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 2xl:gap-2">
              <MapPin className="w-3.5 h-3.5 2xl:w-5 2xl:h-5 text-slate-400" />
              {location}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeroCard;
