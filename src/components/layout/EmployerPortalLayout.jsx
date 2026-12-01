import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  EmployerPortalProvider,
  useEmployerPortal,
} from '../../context/EmployerPortalContext';
import { EmployerSidebar, EmployerTopBar, FloatingRecruiterCopilotWidget } from '../employer';
import PageLoader from '../common/PageLoader';
import { selectCurrentUser, setCredentials } from '../../store/slices/authSlice';
import { useGetMeQuery } from '../../store/api/authApiSlice';

const EmployerPortalShell = () => {
  const { sidebarOpen, setSidebarOpen } = useEmployerPortal();
  const location = useLocation();
  const isDarkPage = location.pathname.startsWith('/employer/post-job');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Desktop & Tablet Permanent Fixed Sidebar (Tablet: w-16 icon rail, Desktop: w-64) */}
      <aside className="hidden sm:flex sm:fixed sm:inset-y-0 sm:left-0 w-16 lg:w-64 shrink-0 bg-gradient-to-b from-[#0b1f4c] via-[#091b42] to-[#071536] text-blue-100 flex-col justify-between border-r border-[#1e3a7a]/60 h-screen z-30 shadow-xl shadow-blue-950/20 overflow-hidden transition-[width] duration-300 ease-in-out">
        <EmployerSidebar isDrawer={false} />
      </aside>

      {/* Mobile & Tablet Off-Canvas Drawer (< 1024px) */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-300 ${
          sidebarOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        />
        <aside
          className={`relative z-50 w-72 max-w-[85vw] bg-gradient-to-b from-[#0b1f4c] via-[#091b42] to-[#071536] text-blue-100 flex flex-col justify-between h-full border-r border-[#1e3a7a]/60 shadow-2xl transition-transform duration-300 ease-in-out transform ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <EmployerSidebar isDrawer={true} />
        </aside>
      </div>

      {/* Main Right Wrapper (offset by fixed sidebar width on sm/lg+) */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen sm:ml-16 lg:ml-64 transition-[margin] duration-300 ease-in-out">
        {/* TopBar with matching light theme */}
        <EmployerTopBar />

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-5 lg:p-6 xl:p-8 2xl:p-10 3xl:p-14 max-w-7xl 2xl:max-w-[2000px] 3xl:max-w-[2400px] 4k:max-w-[2800px] w-full mx-auto space-y-6 2xl:space-y-10">
          <Outlet />
        </main>

        {/* Portal Footer */}
        <footer className="mt-auto shrink-0 bg-white border-t border-slate-200/80 py-4 2xl:py-6 px-6 2xl:px-12 text-center text-xs 2xl:text-base text-slate-500">
          <div className="w-full max-w-[2400px] 3xl:max-w-[2800px] mx-auto px-2 sm:px-4 2xl:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>© 2026 Smart Career Role Match AI System — Employer Operations.</p>
            <div className="flex items-center gap-4 text-[11px] 2xl:text-sm">
              <Link to="/contact" className="hover:text-blue-600 transition-colors">
                Support Desk
              </Link>
              <Link to="/" className="hover:text-blue-600 transition-colors">
                Home
              </Link>
            </div>
          </div>
        </footer>
      </div>

      {/* Floating Recruiter AI Widget */}
      <FloatingRecruiterCopilotWidget />
    </div>
  );
};

export const EmployerPortalLayout = () => {
  const reduxUser = useSelector(selectCurrentUser);
  const dispatch = useDispatch();

  // Rehydrate authenticated employer profile from HttpOnly cookie session if store is empty
  const { data: meData, isLoading } = useGetMeQuery(undefined, {
    skip: !!reduxUser,
  });

  React.useEffect(() => {
    if (meData?.data && !reduxUser) {
      dispatch(setCredentials({ user: meData.data }));
    }
  }, [meData, reduxUser, dispatch]);

  const activeUser = reduxUser || meData?.data;

  if (isLoading && !activeUser) {
    return <PageLoader message="Loading Employer Operations Workspace..." />;
  }

  return (
    <EmployerPortalProvider initialUser={activeUser}>
      <EmployerPortalShell />
    </EmployerPortalProvider>
  );
};

export default EmployerPortalLayout;
