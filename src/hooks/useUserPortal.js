import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { selectCurrentUser, selectIsAuthenticated, setCredentials } from '../store/slices/authSlice';
import { useGetMeQuery } from '../store/api/authApiSlice';
import { Building2, GraduationCap, ShieldCheck } from 'lucide-react';

export const useUserPortal = () => {
  const dispatch = useDispatch();
  const reduxUser = useSelector(selectCurrentUser);
  const { data: meData } = useGetMeQuery(undefined, {
    skip: !!reduxUser,
  });

  useEffect(() => {
    if (meData?.data && !reduxUser) {
      dispatch(setCredentials({ user: meData.data }));
    }
  }, [meData, reduxUser, dispatch]);

  const user = reduxUser || meData?.data;
  const isAuthenticated = useSelector(selectIsAuthenticated) || !!user;

  if (!isAuthenticated || !user) {
    return {
      isAuthenticated: false,
      user: null,
      portalPath: '/login',
      portalName: 'Employer Portal',
      PortalIcon: Building2,
      primaryLabel: 'Create Free Account',
      portalLabel: 'Go to Portal',
      roleBadge: null,
      secondaryPath: '/login',
      secondaryLabel: 'Employer Portal',
    };
  }

  const role = user.role || 'candidate';
  if (role === 'sub_admin') {
    return {
      isAuthenticated: true,
      user,
      portalPath: '/admin/profile',
      portalName: 'Admin Portal',
      PortalIcon: ShieldCheck,
      primaryLabel: 'Go to Portal',
      portalLabel: 'Go to Admin Profile',
      roleBadge: 'Sub-admin',
      secondaryPath: '/admin/profile',
      secondaryLabel: 'Admin Profile',
    };
  }

  if (role === 'admin' || role === 'super_admin') {
    return {
      isAuthenticated: true,
      user,
      portalPath: '/admin/dashboard',
      portalName: 'Admin Portal',
      PortalIcon: ShieldCheck,
      primaryLabel: 'Go to Portal',
      portalLabel: 'Go to Admin Console',
      roleBadge: 'Admin',
      secondaryPath: '/admin/logs',
      secondaryLabel: 'Audit & Security Logs',
    };
  }

  if (role === 'employer') {
    return {
      isAuthenticated: true,
      user,
      portalPath: '/employer/dashboard',
      portalName: 'Employer Portal',
      PortalIcon: Building2,
      primaryLabel: 'Go to Portal',
      portalLabel: 'Go to Employer Portal',
      roleBadge: 'Employer',
      secondaryPath: '/employer/jobs',
      secondaryLabel: 'Manage Job Vacancies',
    };
  }

  return {
    isAuthenticated: true,
    user,
    portalPath: '/dashboard',
    portalName: 'Candidate Portal',
    PortalIcon: GraduationCap,
    primaryLabel: 'Go to Portal',
    portalLabel: 'Go to Candidate Portal',
    roleBadge:
      role === 'student'
        ? 'Student'
        : role === 'fresh_graduate'
          ? 'Fresh Graduate'
          : role === 'professional'
            ? 'Professional'
            : 'Candidate',
    secondaryPath: '/jobs',
    secondaryLabel: 'Explore Role Matches',
  };
};

export default useUserPortal;
