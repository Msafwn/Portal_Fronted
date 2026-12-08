import React from 'react';

export const RegisterRightPanel = ({ children, className = '' }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-3 sm:p-4 md:p-5 lg:px-6 lg:py-2 xl:px-8 xl:py-3 bg-white h-full overflow-y-auto">
      <div className={`w-full max-w-md sm:max-w-lg lg:max-w-xl xl:max-w-xl my-auto ${className}`}>
        {children}
      </div>
    </div>
  );
};

export default RegisterRightPanel;
