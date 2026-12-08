export const LoginLeftBanner = ({
  headline = 'Welcome Back to Smart Career AI',
  tagline = 'Sign in to manage your applications and career opportunities.',
  className = '',
}) => {
  return (
    <div className={`hidden md:flex md:w-5/12 lg:w-5/12 bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-950 text-white p-6 md:p-6 lg:p-8 xl:p-10 2xl:p-16 3xl:p-20 flex-col justify-center relative overflow-hidden h-full shrink-0 ${className}`}>
      <div className="relative z-10 max-w-sm 2xl:max-w-lg 3xl:max-w-xl 4k:max-w-2xl mx-auto w-full space-y-4 md:space-y-4 lg:space-y-5 2xl:space-y-8">
        <div className="flex items-center gap-2.5 2xl:gap-4">
          <img
            src="/logo.png"
            alt="Smart Career AI Logo"
            className="w-8 h-8 md:w-9 md:h-9 2xl:w-12 2xl:h-12 3xl:w-14 3xl:h-14 rounded-lg 2xl:rounded-xl object-contain bg-white/15 backdrop-blur-md p-1 2xl:p-1.5 border border-white/25 shadow-sm"
          />
          <div>
            <h2 className="text-sm md:text-sm lg:text-base 2xl:text-xl 3xl:text-2xl font-bold tracking-tight text-white leading-tight">
              Smart Career AI
            </h2>
          </div>
        </div>

        <div>
          <h1 className="text-xl md:text-2xl lg:text-3xl 2xl:text-4xl 3xl:text-5xl font-extrabold tracking-tight leading-snug mb-1.5 md:mb-2 2xl:mb-4 text-white">
            {headline}
          </h1>
          <p className="text-xs md:text-xs lg:text-sm 2xl:text-base 3xl:text-lg text-blue-100/90 leading-relaxed">
            {tagline}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginLeftBanner;
