import React, { useState } from 'react';
import { Layers, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { NoFeedingAllocationResponse } from '../types/noFeeding.types';
import { formatTime, getInitials, getAvatarColor } from '../utils/formatters';

interface PartialAllocationsCardProps {
  allocations: NoFeedingAllocationResponse[];
  routingGroupNames: Record<number, string>;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
}

export const PartialAllocationsCard: React.FC<PartialAllocationsCardProps> = ({
  allocations,
  routingGroupNames,
  isLoading,
  isError,
  errorMessage,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const totalPages = Math.ceil(allocations.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const currentAllocations = allocations.slice(startIndex, startIndex + pageSize);

  const activeCount = allocations.filter((a) => !a.endTime).length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
            <Layers className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Partial Allocations</h2>
          <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-full">
            {activeCount} active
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

      {/* Table */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse min-w-[580px]">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-4">Employee</th>
              <th className="py-3 px-4">Allocated Bundle</th>
              <th className="py-3 px-4">Routing Group</th>
              <th className="py-3 px-4">Production Order</th>
              <th className="py-3 px-4">Start Time</th>
              <th className="py-3 px-4">End Time</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && allocations.length === 0 ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-200" />
                      <div className="h-3 w-20 bg-slate-200 rounded" />
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-24 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-20 bg-slate-200 rounded" />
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
                <td colSpan={7} className="py-8 text-center text-xs text-rose-600">
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <AlertCircle className="w-5 h-5 text-rose-500" />
                    <p className="font-medium">Failed to load partial allocations</p>
                    <p className="text-slate-500 text-[11px] max-w-sm">
                      {errorMessage || 'Check backend connection or account permissions.'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : allocations.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-xs text-slate-500">
                  <p className="font-medium text-slate-600">No active partial allocations</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Provisional queue slots will display here during partial buffer starvation.
                  </p>
                </td>
              </tr>
            ) : (
              currentAllocations.map((alloc, idx) => {
                const isActive = !alloc.endTime;
                const initials = getInitials(alloc.employeeName, alloc.employeeId);
                const avatarBg = getAvatarColor(alloc.employeeName || alloc.employeeId);

                return (
                  <tr
                    key={`${alloc.routingGroupId}-${alloc.employeeId}-${alloc.bundleNumber}-${idx}`}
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
                          <p className="text-xs font-semibold text-slate-800">
                            {alloc.employeeName || `Employee #${alloc.employeeId}`}
                          </p>
                          <p className="text-[10px] text-slate-400">ID: {alloc.employeeId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs font-mono font-medium text-slate-700">
                      {alloc.bundleNumber}
                    </td>
                    <td
                      className="py-3 px-4 text-xs text-slate-600 font-semibold"
                      title={`Group #${alloc.routingGroupId}`}
                    >
                      {alloc.processName?.trim() ||
                        routingGroupNames[alloc.routingGroupId] ||
                        `Group #${alloc.routingGroupId}`}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 font-mono">
                      {alloc.productionOrderNumber}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {formatTime(alloc.startTime)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {formatTime(alloc.endTime)}
                    </td>
                    <td className="py-3 px-4">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          ACTIVE
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                          RELEASED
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

export default PartialAllocationsCard;
