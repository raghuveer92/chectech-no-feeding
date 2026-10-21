import React from 'react';
import {
  Users,
  CheckCircle2,
  Clock,
  AlertOctagon,
  Boxes,
  Activity,
  Timer
} from 'lucide-react';
import { formatDurationSeconds } from '../utils/formatters';

interface KpiRibbonProps {
  activeWorkers: number;
  working: number;
  partialWorking: number;
  noFeeding: number;
  availableBundles: number;
  openIntervals: number;
  totalNoFeedingSeconds: number;
  isLoading?: boolean;
}

export const KpiRibbon: React.FC<KpiRibbonProps> = ({
  activeWorkers,
  working,
  partialWorking,
  noFeeding,
  availableBundles,
  openIntervals,
  totalNoFeedingSeconds,
  isLoading = false,
}) => {
  const workingPct =
    activeWorkers > 0 ? ((working / activeWorkers) * 100).toFixed(1) + '%' : '0.0%';
  const partialWorkingPct =
    activeWorkers > 0
      ? ((partialWorking / activeWorkers) * 100).toFixed(1) + '%'
      : '0.0%';
  const noFeedingPct =
    activeWorkers > 0 ? ((noFeeding / activeWorkers) * 100).toFixed(1) + '%' : '0.0%';

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 sm:gap-4">
      {/* 1. Active Workers */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:shadow-sm transition-shadow">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">Active Workers</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">
                {isLoading ? '-' : activeWorkers}
              </span>
            </div>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2 truncate">Currently logged in</p>
      </div>

      {/* 2. Working */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:shadow-sm transition-shadow">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">Working</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">
                {isLoading ? '-' : working}
              </span>
              <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                {workingPct}
              </span>
            </div>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2 truncate">Processing bundles</p>
      </div>

      {/* 3. Partial Working */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:shadow-sm transition-shadow">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">Partial Working</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">
                {isLoading ? '-' : partialWorking}
              </span>
              <span className="text-[11px] font-medium text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md">
                {partialWorkingPct}
              </span>
            </div>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2 truncate">Temporarily allocated</p>
      </div>

      {/* 4. No Feeding */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:shadow-sm transition-shadow">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">No Feeding</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">
                {isLoading ? '-' : noFeeding}
              </span>
              <span className="text-[11px] font-medium text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded-md">
                {noFeedingPct}
              </span>
            </div>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2 truncate">Waiting for bundles</p>
      </div>

      {/* 5. Available Bundles */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:shadow-sm transition-shadow">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700 shrink-0">
            <Boxes className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">Available Bundles</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">
                {isLoading ? '-' : availableBundles}
              </span>
            </div>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2 truncate">In shared buffer</p>
      </div>

      {/* 6. Open Intervals */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:shadow-sm transition-shadow">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">Open Intervals</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-bold text-slate-900 tracking-tight">
                {isLoading ? '-' : openIntervals}
              </span>
            </div>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2 truncate">Active no feeding</p>
      </div>

      {/* 7. Total No Feeding Duration */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:shadow-sm transition-shadow col-span-2 sm:col-span-3 lg:col-span-1">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-orange-50 text-orange-600 shrink-0">
            <Timer className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">Total Duration</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-mono">
                {isLoading ? '--:--' : formatDurationSeconds(totalNoFeedingSeconds)}
              </span>
            </div>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-2 truncate">Total starvation time</p>
      </div>
    </div>
  );
};

export default KpiRibbon;
