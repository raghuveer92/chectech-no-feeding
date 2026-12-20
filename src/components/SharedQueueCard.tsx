import React, { useState } from 'react';
import { Boxes, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { NoFeedingQueueResponse } from '../types/noFeeding.types';
import { formatTime } from '../utils/formatters';

interface SharedQueueCardProps {
  queues: NoFeedingQueueResponse[];
  routingGroupNames: Record<number, string>;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
}

export const SharedQueueCard: React.FC<SharedQueueCardProps> = ({
  queues,
  routingGroupNames,
  isLoading,
  isError,
  errorMessage,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  const totalPages = Math.ceil(queues.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const currentQueues = queues.slice(startIndex, startIndex + pageSize);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
            <Boxes className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Shared Queue / Buffer</h2>
          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
            {queues.length} {queues.length === 1 ? 'record' : 'records'}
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
        <table className="w-full text-left border-collapse min-w-[420px]">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-4">Routing Group</th>
              <th className="py-3 px-4">Production Order</th>
              <th className="py-3 px-4 text-center">Available Bundles</th>
              <th className="py-3 px-4">Last Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && queues.length === 0 ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-3 px-4">
                    <div className="h-3 w-20 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-24 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="h-5 w-8 bg-slate-200 rounded-full mx-auto" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                  </td>
                </tr>
              ))
            ) : isError ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-xs text-rose-600">
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <AlertCircle className="w-5 h-5 text-rose-500" />
                    <p className="font-medium">Failed to load shared queue</p>
                    <p className="text-slate-500 text-[11px] max-w-xs">
                      {errorMessage || 'Check backend connection or account permissions.'}
                    </p>
                  </div>
                </td>
              </tr>
            ) : queues.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-xs text-slate-500">
                  <p className="font-medium text-slate-600">No buffer queue entries</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    No active queues found for the selected production order.
                  </p>
                </td>
              </tr>
            ) : (
              currentQueues.map((q, idx) => (
                <tr
                  key={`${q.routingGroupId}-${q.productionOrderNumber}-${idx}`}
                  className="hover:bg-slate-50/70 border-b border-slate-100 transition-colors"
                >
                  <td
                    className="py-3 px-4 text-xs font-semibold text-slate-700"
                    title={`Routing Group #${q.routingGroupId}`}
                  >
                    {q.processName?.trim() ||
                      routingGroupNames[q.routingGroupId] ||
                      `Routing Group #${q.routingGroupId}`}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 font-mono">
                    {q.productionOrderNumber}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded-full text-xs font-bold ${
                        q.availableBundles > 0
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {q.availableBundles}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                    {formatTime(q.lastUpdatedAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SharedQueueCard;
