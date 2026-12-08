import { useState } from 'react';
import { useRoleMatches } from './RoleMatchesContext';
import { RoleMatchesSectionHeader } from './RoleMatchesSectionHeader';
import { RoleMatchesCard } from './RoleMatchesCard';
import { Pagination } from '../common/Pagination';

export const RoleMatchesRankedList = ({ children, className = '' }) => {
  const { jobs } = useRoleMatches();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const maxPage = Math.max(1, Math.ceil(jobs.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, maxPage);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const paginatedJobs = jobs.slice(startIndex, startIndex + pageSize);

  return (
    <div className={`space-y-4 ${className}`}>
      <RoleMatchesSectionHeader />
      <div className="grid grid-cols-1 2xl:grid-cols-2 gap-4 2xl:gap-6">
        {children ||
          (jobs.length > 0 ? paginatedJobs.map((job, idx) => (
            <RoleMatchesCard key={job.id} job={job} idx={startIndex + idx} />
          )) : (
            <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              No open roles are available for your current profile yet.
            </div>
          ))}
      </div>

      {jobs.length > 0 && (
        <Pagination
          currentPage={safeCurrentPage}
          totalItems={jobs.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[5, 10, 20]}
          itemLabel="matches"
          className="rounded-2xl border border-slate-200/90 shadow-2xs"
        />
      )}
    </div>
  );
};

export default RoleMatchesRankedList;
