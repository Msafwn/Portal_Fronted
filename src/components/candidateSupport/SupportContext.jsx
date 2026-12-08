import { createContext, useContext, useState } from 'react';

const SupportContext = createContext(null);

export const useSupport = () => {
  const context = useContext(SupportContext);
  if (!context) {
    throw new Error('Support subcomponents must be used within CandidateSupportView / SupportProvider');
  }
  return context;
};

export const SupportProvider = ({ children }) => {
  const [activeFaq, setActiveFaq] = useState(null);

  return (
    <SupportContext.Provider value={{ activeFaq, setActiveFaq }}>
      {children}
    </SupportContext.Provider>
  );
};

export default SupportContext;
