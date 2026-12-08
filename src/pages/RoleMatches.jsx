import { useEffect, useState } from 'react';
import { CareerLoaderMark } from '../components/common/PageLoader';
import { useCandidatePortal } from '../context/CandidatePortalContext';
import { RoleMatchesView } from '../components/matches/RoleMatchesView';
import { axiosPrivate } from '../services/apiClient';

export const RoleMatches = () => {
  const { appliedJobIds, handleApply } = useCandidatePortal();
  const [matches, setMatches] = useState({ jobs: [], skillGaps: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadRoleMatches = async () => {
      try {
        const response = await axiosPrivate.get('/candidate/role-matches', {
          signal: controller.signal,
        });
        const data = response.data?.data;
        if (!Array.isArray(data?.jobs) || !Array.isArray(data?.skillGaps)) {
          throw new Error('The role-matching service returned invalid data.');
        }

        if (active) {
          setMatches({ jobs: data.jobs, skillGaps: data.skillGaps });
          setErrorMessage('');
        }
      } catch (error) {
        if (active && !controller.signal.aborted) {
          setErrorMessage(
            error.response?.data?.message ||
              error.message ||
              'Could not load live role matches.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadRoleMatches();
    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadKey]);

  const retryLoading = () => {
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  };

  if (isLoading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-12 max-w-[2400px] mx-auto">
        <div
          className="min-h-[40vh] flex flex-col items-center justify-center gap-3 text-center"
          role="status"
          aria-live="polite"
        >
          <CareerLoaderMark className="h-14 w-14" />
          <p className="text-sm font-semibold text-slate-600">
            Updating matches from your current profile...
          </p>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-12 max-w-[2400px] mx-auto">
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3 text-center">
          <p className="text-sm font-semibold text-rose-700">{errorMessage}</p>
          <button
            type="button"
            onClick={retryLoading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <RoleMatchesView
      jobs={matches.jobs}
      appliedJobIds={appliedJobIds}
      handleApply={handleApply}
      skillGaps={matches.skillGaps}
    >
      <RoleMatchesView.Hero />
      <RoleMatchesView.RankedList />
      <RoleMatchesView.SkillGapRoadmap />
    </RoleMatchesView>
  );
};

export default RoleMatches;
