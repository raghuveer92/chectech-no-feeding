import React from 'react';
import { Layers, Timer, AlertCircle } from 'lucide-react';
import { NoFeedingSummaryResponse } from '../types/noFeeding.types';
import { formatDurationSeconds } from '../utils/formatters';

interface RoutingGroupSummaryCardProps {
  summary: NoFeedingSummaryResponse | null;
  routingGroupId: number | null;
  relevantGroupIds: number[];
  routingGroupNames: Record<number, string>;
  onSelectRoutingGroup: (id: number) => void;
  productionOrderNumber?: string;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
}

export const RoutingGroupSummaryCard: React.FC<RoutingGroupSummaryCardProps> = ({
  summary,
  routingGroupId,
  relevantGroupIds,
  routingGroupNames,
  onSelectRoutingGroup,
  productionOrderNumber,
  isLoading,
  isError,
  errorMessage,
}) => {
  const getGroupName = (gid: number) => routingGroupNames[gid]?.trim() || '';
  const selectedGroupName =
    summary?.processName?.trim() || (routingGroupId ? getGroupName(routingGroupId) : '');

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900 truncate">Routing Group Summary</h2>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </span>
        </div>

        {/* If multiple routing groups are associated with this PO, let user select */}
        {relevantGroupIds.length > 1 && (
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
            {relevantGroupIds.map((gid) => {
              const name = getGroupName(gid);
              const label = name || `Group #${gid}`;
              return (
                <button
                  key={gid}
                  onClick={() => onSelectRoutingGroup(gid)}
                  title={name ? `${name} (Group #${gid})` : `Group #${gid}`}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    routingGroupId === gid
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        {/* Routing Group & Production Order Meta */}
        <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-100 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Routing Group</span>
            <span
              className="font-semibold text-slate-800 text-sm block truncate"
              title={routingGroupId ? `Routing Group #${routingGroupId}` : undefined}
            >
              {selectedGroupName ||
                (routingGroupId ? `Routing Group #${routingGroupId}` : 'No group active')}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Production Order</span>
            <span className="font-semibold text-slate-800 text-sm font-mono truncate block">
              {productionOrderNumber || summary?.productionOrderNumber || 'All Orders'}
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="py-8 space-y-4 animate-pulse">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-12 bg-slate-100 rounded-xl" />
              ))}
            </div>
            <div className="h-20 bg-slate-100 rounded-2xl" />
          </div>
        ) : isError ? (
          <div className="py-6 text-center text-xs text-rose-600">
            <AlertCircle className="w-5 h-5 text-rose-500 mx-auto mb-1" />
            <p className="font-medium">Failed to load group summary</p>
            <p className="text-slate-500 text-[11px] mt-0.5">
              {errorMessage || 'Check backend connection or account permissions.'}
            </p>
          </div>
        ) : !summary && !routingGroupId ? (
          <div className="py-8 text-center text-xs text-slate-500">
            <p className="font-medium text-slate-600">No active routing group</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Select a production order with active sessions to view group summary.
            </p>
          </div>
        ) : (
          <>
            {/* Metric counters mini-grid */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
              <div className="bg-slate-50/80 p-2.5 rounded-xl border border-slate-100">
                <span className="text-[11px] text-slate-500 font-medium block">Active</span>
                <span className="text-lg font-bold text-slate-800">
                  {summary?.totalActiveWorkers ?? 0}
                </span>
              </div>
              <div className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-100/60">
                <span className="text-[11px] text-emerald-700 font-medium block">Working</span>
                <span className="text-lg font-bold text-emerald-700">
                  {summary?.workingWorkers ?? 0}
                </span>
              </div>
              <div className="bg-amber-50/60 p-2.5 rounded-xl border border-amber-100/60">
                <span className="text-[11px] text-amber-700 font-medium block">Partial</span>
                <span className="text-lg font-bold text-amber-700">
                  {summary?.partialWorkingWorkers ?? 0}
                </span>
              </div>
              <div className="bg-rose-50/60 p-2.5 rounded-xl border border-rose-100/60">
                <span className="text-[11px] text-rose-700 font-medium block">No Feeding</span>
                <span className="text-lg font-bold text-rose-700">
                  {summary?.noFeedingWorkers ?? 0}
                </span>
              </div>
              <div className="bg-slate-50/80 p-2.5 rounded-xl border border-slate-100">
                <span className="text-[11px] text-slate-500 font-medium block">Bundles</span>
                <span className="text-lg font-bold text-slate-800">
                  {summary?.availableBundles ?? 0}
                </span>
              </div>
              <div className="bg-purple-50/60 p-2.5 rounded-xl border border-purple-100/60">
                <span className="text-[11px] text-purple-700 font-medium block">Intervals</span>
                <span className="text-lg font-bold text-purple-700">
                  {summary?.openNoFeedingIntervals ?? 0}
                </span>
              </div>
            </div>

            {/* Total No Feeding Duration Highlight Callout Box */}
            <div className="bg-gradient-to-r from-amber-50/80 via-orange-50/70 to-rose-50/80 rounded-2xl p-4 border border-orange-200/60 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-orange-500 text-white shadow-sm shrink-0">
                <Timer className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Total No Feeding Duration
                </p>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-2xl sm:text-3xl font-extrabold text-rose-600 font-mono tracking-tight">
                    {formatDurationSeconds(summary?.totalNoFeedingSeconds ?? 0)}
                  </span>
                  <span className="text-xs font-medium text-slate-500">(Cumulative)</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Total starvation time for this routing group and production order
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RoutingGroupSummaryCard;
