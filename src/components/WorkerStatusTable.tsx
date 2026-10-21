import React, { useState } from 'react';
import { Users, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { NoFeedingWorkerResponse } from '../types/noFeeding.types';
import StatusBadge from './common/StatusBadge';
import { formatTime, getInitials, getAvatarColor } from '../utils/formatters';
import { useNoFeedingDuration } from '../hooks/useNoFeedingDuration';

interface WorkerStatusTableProps {
  workers: NoFeedingWorkerResponse[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
}

// Dedicated row component so the 1-second local timer hook triggers only the active row
const WorkerRow: React.FC<{ worker: NoFeedingWorkerResponse }> = ({ worker }) => {
  const duration = useNoFeedingDuration(worker.status, worker.unresolvedStartTime);
  const initials = getInitials(worker.employeeName, worker.employeeId);
  const avatarBg = getAvatarColor(worker.employeeName || worker.employeeId);

  return (
    <tr className="hover:bg-slate-50/70 border-b border-slate-100 transition-colors">
      {/* Employee */}
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-8 h-8 rounded-full border flex items-center justify-center font-semibold text-xs shrink-0 ${avatarBg}`}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">
              {worker.employeeName || `Employee #${worker.employeeId}`}
            </p>
            <p className="text-[11px] text-slate-400">ID: {worker.employeeId}</p>
          </div>
        </div>
      </td>

      {/* Line Process */}
      <td className="py-3 px-4 text-xs font-medium text-slate-700">
        {worker.lineProcessName || worker.processName || `Line Process #${worker.lineProcessId}`}
      </td>

      {/* Production Order */}
      <td className="py-3 px-4 text-xs text-slate-600 font-mono">
        {worker.productionOrderNumber || '-'}
      </td>

      {/* Status */}
      <td className="py-3 px-4">
        <StatusBadge status={worker.status} />
      </td>

      {/* No Feeding Duration (Live ticking for NO_FEEDING) */}
      <td className="py-3 px-4 text-xs">
        {worker.status === 'NO_FEEDING' ? (
          <span className="font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200/50">
            {duration}
          </span>
        ) : (
          <span className="text-slate-400">-</span>
        )}
      </td>

      {/* Last Updated */}
      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
        {formatTime(worker.updatedAt)}
      </td>
    </tr>
  );
};

export const WorkerStatusTable: React.FC<WorkerStatusTableProps> = ({
  workers,
  isLoading,
  isError,
  errorMessage,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const totalPages = Math.ceil(workers.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const currentWorkers = workers.slice(startIndex, startIndex + pageSize);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col h-full">
      {/* Card Header */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
            <Users className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Worker Status</h2>
          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
            {workers.length} {workers.length === 1 ? 'worker' : 'workers'}
          </span>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse min-w-[620px]">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-4">Employee</th>
              <th className="py-3 px-4">Line Process</th>
              <th className="py-3 px-4">Production Order</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">No Feeding Duration</th>
              <th className="py-3 px-4">Last Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && workers.length === 0 ? (
              // Skeleton loading state
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200" />
                      <div className="space-y-1">
                        <div className="h-3 w-24 bg-slate-200 rounded" />
                        <div className="h-2.5 w-12 bg-slate-100 rounded" />
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-20 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-24 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-5 w-18 bg-slate-200 rounded-full" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                  </td>
                </tr>
              ))
            ) : isError ? (
              // Error state
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-rose-600">
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <AlertCircle className="w-5 h-5 text-rose-500" />
                    <p className="font-medium">Failed to load worker status</p>
                    <p className="text-slate-500 text-[11px] max-w-sm">
                      {errorMessage || 'Check backend connection or authToken permissions.'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : workers.length === 0 ? (
              // Empty state
              <tr>
                <td colSpan={6} className="py-10 text-center text-xs text-slate-500">
                  <p className="font-medium text-slate-600">No worker records found</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    No active sessions match the selected Production Order.
                  </p>
                </td>
              </tr>
            ) : (
              currentWorkers.map((worker) => (
                <WorkerRow key={`${worker.sessionId}-${worker.employeeId}`} worker={worker} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WorkerStatusTable;
