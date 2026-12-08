import { useEffect, useRef, Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { AppToaster } from './components/ui/Toast';
import ErrorBoundary from './components/common/ErrorBoundary';
import PageLoader from './components/common/PageLoader';
import {
  selectCurrentUser,
  selectCurrentToken,
  logOut,
  setCredentials,
} from './store/slices/authSlice';
import { apiSlice } from './store/api/apiSlice';
import { useGetMeQuery } from './store/api/authApiSlice';
import { connectSocket, disconnectSocket } from './services/socketService';

const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Contact = lazy(() => import('./pages/Contact'));
const NotFound = lazy(() => import('./pages/NotFound'));
const CandidatePortalLayout = lazy(() => import('./components/layout/CandidatePortalLayout'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const JobFeed = lazy(() => import('./pages/JobFeed'));
const RoleMatches = lazy(() => import('./pages/RoleMatches'));
const JobDetails = lazy(() => import('./pages/JobDetails'));
const Applications = lazy(() => import('./pages/Applications'));
const Profile = lazy(() => import('./pages/Profile'));
const CandidateSupport = lazy(() => import('./pages/CandidateSupport'));
const CareerChat = lazy(() => import('./pages/CareerChat'));
const InterviewPrep = lazy(() => import('./pages/InterviewPrep'));
const EmployerPortalLayout = lazy(() => import('./components/layout/EmployerPortalLayout'));
const EmployerDashboard = lazy(() => import('./pages/EmployerDashboard'));
const EmployerPostJob = lazy(() => import('./pages/EmployerPostJob'));
const EmployerJobs = lazy(() => import('./pages/EmployerJobs'));
const EmployerApplicants = lazy(() => import('./pages/EmployerApplicants'));
const EmployerCompany = lazy(() => import('./pages/EmployerCompany'));
const AdminPortalLayout = lazy(() => import('./components/layout/AdminPortalLayout'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/AdminUsers'));
const AdminEmployers = lazy(() => import('./pages/AdminEmployers'));
const AdminJobs = lazy(() => import('./pages/AdminJobs'));
const AdminLogs = lazy(() => import('./pages/AdminLogs'));
const AdminProfile = lazy(() => import('./pages/AdminProfile'));

const ProtectedRoute = ({ children, allowedRoles }) => {
  const user = useSelector(selectCurrentUser);
  const location = useLocation();
  const dispatch = useDispatch();

  const { data: meData, isLoading } = useGetMeQuery(undefined, {
    skip: !!user,
  });

  useEffect(() => {
    if (meData?.data && !user) {
      dispatch(setCredentials({ user: meData.data }));
    }
  }, [meData, user, dispatch]);

  const activeUser = user || meData?.data;

  if (isLoading && !activeUser) {
    return <PageLoader message="Checking security permissions..." />;
  }

  if (!activeUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (activeUser.role === 'admin' || activeUser.role === 'super_admin') {
    return children;
  }

  if (
    activeUser.role === 'sub_admin' &&
    allowedRoles &&
    !allowedRoles.includes(activeUser.role)
  ) {
    return <Navigate to="/admin/profile" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(activeUser.role)) {
    if (activeUser.role === 'employer') {
      return <Navigate to="/employer/dashboard" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AdminHomeRedirect = () => {
  const user = useSelector(selectCurrentUser);
  return (
    <Navigate
      to={user?.role === 'sub_admin' ? '/admin/profile' : '/admin/dashboard'}
      replace
    />
  );
};

function App() {
  const user = useSelector(selectCurrentUser);
  const token = useSelector(selectCurrentToken);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userId = user?._id || user?.id;
  const sessionRevocationHandled = useRef(false);
  const { data: meData } = useGetMeQuery(undefined, {
    skip: !!user,
  });

  useEffect(() => {
    if (meData?.data && !user) {
      dispatch(setCredentials({ user: meData.data }));
    }
  }, [meData, user, dispatch]);

  useEffect(() => {
    if (userId) {
      sessionRevocationHandled.current = false;
    }
  }, [userId]);

  useEffect(() => {
    const handleSessionRevoked = (event) => {
      if (sessionRevocationHandled.current) return;
      sessionRevocationHandled.current = true;
      disconnectSocket();
      dispatch(logOut());
      dispatch(apiSlice.util.resetApiState());
      toast.error(
        event.detail?.message ||
          'Your session was revoked. Please sign in again.'
      );
      navigate('/login', { replace: true });
    };

    window.addEventListener('auth:session-revoked', handleSessionRevoked);
    return () =>
      window.removeEventListener('auth:session-revoked', handleSessionRevoked);
  }, [dispatch, navigate]);

  useEffect(() => {
    if (!userId) {
      disconnectSocket();
      return undefined;
    }

    const socket = connectSocket(
      { _id: userId, role: user?.role },
      token
    );
    const handleSessionRevoked = (detail) => {
      window.dispatchEvent(
        new CustomEvent('auth:session-revoked', { detail })
      );
    };
    socket.on('auth:revoked', handleSessionRevoked);

    return () => {
      socket.off('auth:revoked', handleSessionRevoked);
    };
  }, [userId, user?.role, token]);

  return (
    <ErrorBoundary>
      <AppToaster />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/public-contact" element={<Contact />} />

          <Route
            element={
              <ProtectedRoute allowedRoles={['student', 'fresh_graduate', 'professional', 'experienced']}>
                <CandidatePortalLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/candidate" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/career-chat" element={<CareerChat />} />
            <Route path="/interview-prep" element={<InterviewPrep />} />
            <Route path="/jobs" element={<JobFeed />} />
            <Route path="/matches" element={<RoleMatches />} />
            <Route path="/jobs/:id" element={<JobDetails />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/support" element={<CandidateSupport />} />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={['employer']}>
                <EmployerPortalLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/employer" element={<Navigate to="/employer/dashboard" replace />} />
            <Route path="/employer/dashboard" element={<EmployerDashboard />} />
            <Route path="/employer/post-job" element={<EmployerPostJob />} />
            <Route path="/employer/jobs" element={<EmployerJobs />} />
            <Route path="/employer/applicants" element={<EmployerApplicants />} />
            <Route path="/employer/company" element={<EmployerCompany />} />
            <Route path="/employer/profile" element={<Navigate to="/employer/company" replace />} />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={['admin', 'super_admin', 'sub_admin']}>
                <AdminPortalLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin" element={<AdminHomeRedirect />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                  <AdminUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/employers"
              element={
                <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                  <AdminEmployers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/jobs"
              element={
                <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                  <AdminJobs />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/logs"
              element={
                <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                  <AdminLogs />
                </ProtectedRoute>
              }
            />
            <Route path="/admin/profile" element={<AdminProfile />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
