import React, { useState } from 'react';
import { History, AlertCircle, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { NoFeedingIntervalResponse, NoFeedingWorkerResponse } from '../types/noFeeding.types';
import { formatTime, formatDurationSeconds, getInitials, getAvatarColor } from '../utils/formatters';

interface NoFeedingHistoryCardProps {
  intervals: NoFeedingIntervalResponse[];
  workers: NoFeedingWorkerResponse[];
  selectedPo: string;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
}

export const NoFeedingHistoryCard: React.FC<NoFeedingHistoryCardProps> = ({
  intervals,
  workers,
  selectedPo,
  isLoading,
  isError,
  errorMessage,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [showActiveWorkersOnly, setShowActiveWorkersOnly] = useState(true);
  const pageSize = 5;

  // Set of employee IDs and session IDs currently associated with the selected PO
  const poEmployeeIds = new Set(workers.map((w) => w.employeeId));
  const poSessionIds = new Set(workers.map((w) => w.sessionId));

  // Determine filtered intervals
  const filteredIntervals = intervals.filter((item) => {
    if (!selectedPo) return true;
    if (showActiveWorkersOnly) {
      // Filter to intervals associated with the sessions or employees currently active on this PO
      return poSessionIds.has(item.sessionId) || poEmployeeIds.has(item.employeeId);
    }
    return true;
  });

  const totalPages = Math.ceil(filteredIntervals.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const currentIntervals = filteredIntervals.slice(startIndex, startIndex + pageSize);

  // Helper map from employeeId to employeeName
  const employeeNames = new Map<number, string>();
  workers.forEach((w) => {
    if (w.employeeName) employeeNames.set(w.employeeId, w.employeeName);
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
            <History className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900">No Feeding History</h2>
          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
            {filteredIntervals.length} records
          </span>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>
              {currentPage}/{totalPages}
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

      {/* Backend API Limitation Banner */}
      {selectedPo && (
        <div className="bg-amber-50/70 border-b border-amber-200/60 px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-amber-900">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-900">
                API Limitation: Intervals lack Production Order association
              </p>
              <p className="text-[11px] text-amber-800/90 mt-0.5 leading-relaxed">
                The backend <code className="font-mono text-amber-950">/api/no-feeding/intervals</code> API does not support a{' '}
                <code className="font-mono text-amber-950">productionOrderNumber</code> query filter.
                {showActiveWorkersOnly
                  ? ` Correlating records with active operators assigned to PO ${selectedPo}.`
                  : ' Showing all global starvation interval records.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowActiveWorkersOnly((prev) => !prev)}
            className="text-[11px] font-semibold text-amber-900 hover:text-amber-950 bg-amber-100 hover:bg-amber-200/80 px-2.5 py-1 rounded-lg border border-amber-300/60 self-start sm:self-auto shrink-0 transition-colors"
          >
            {showActiveWorkersOnly ? 'Show All Intervals' : 'Filter by PO Operators'}
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse min-w-[580px]">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-4">Employee</th>
              <th className="py-3 px-4">Session</th>
              <th className="py-3 px-4">Start Time</th>
              <th className="py-3 px-4">End Time</th>
              <th className="py-3 px-4">Duration</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && intervals.length === 0 ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-200" />
                      <div className="h-3 w-20 bg-slate-200 rounded" />
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-5 w-16 bg-slate-200 rounded-full" />
                  </td>
                </tr>
              ))
            ) : isError ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-rose-600">
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <AlertCircle className="w-5 h-5 text-rose-500" />
                    <p className="font-medium">Failed to load starvation history</p>
                    <p className="text-slate-500 text-[11px] max-w-sm">
                      {errorMessage || 'Check backend connection or authToken permissions.'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : filteredIntervals.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-xs text-slate-500">
                  <div className="max-w-md mx-auto space-y-1">
                    <p className="font-medium text-slate-700">
                      No starvation history records for this order
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {selectedPo
                        ? `No interval records found matching active operators on PO ${selectedPo}. Unrelated intervals are withheld per integration rules.`
                        : 'No historical starvation intervals recorded in the database.'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              currentIntervals.map((interval) => {
                const isOngoing = !interval.endTime;
                const empName =
                  interval.employeeName ||
                  employeeNames.get(interval.employeeId) ||
                  `Employee #${interval.employeeId}`;
                const initials = getInitials(empName, interval.employeeId);
                const avatarBg = getAvatarColor(empName || interval.employeeId);

                return (
                  <tr
                    key={interval.id}
                    className="hover:bg-slate-50/70 border-b border-slate-100 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-7 h-7 rounded-full border flex items-center justify-center font-semibold text-xs shrink-0 ${avatarBg}`}
                        >
                          {initials}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-800">{empName}</p>
                          <p className="text-[10px] text-slate-400">ID: {interval.employeeId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-slate-600">
                      S{interval.sessionId}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {formatTime(interval.startTime)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {interval.endTime ? formatTime(interval.endTime) : '-'}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono font-semibold">
                      {isOngoing ? (
                        <span className="text-rose-600 font-bold">Active</span>
                      ) : (
                        <span className="text-slate-700">
                          {formatDurationSeconds(interval.durationSeconds)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {isOngoing ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                          ONGOING
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                          COMPLETED
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default NoFeedingHistoryCard;
