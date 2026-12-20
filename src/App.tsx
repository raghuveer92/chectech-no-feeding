import React from 'react';
import Header from './components/Header';
import KpiRibbon from './components/KpiRibbon';
import WorkerStatusTable from './components/WorkerStatusTable';
import SharedQueueCard from './components/SharedQueueCard';
import RoutingGroupSummaryCard from './components/RoutingGroupSummaryCard';
import PartialAllocationsCard from './components/PartialAllocationsCard';
import NoFeedingHistoryCard from './components/NoFeedingHistoryCard';
import { useNoFeedingData } from './hooks/useNoFeedingData';
import { API_BASE_URL } from './services/apiClient';
import { ShieldAlert, Server } from 'lucide-react';

export const App: React.FC = () => {
  const {
    // PO and filters
    selectedPo,
    setSelectedPo,
    allPoOptions,
    isLoadingPos,

    // Auto-refresh and actions
    autoRefresh,
    setAutoRefresh,
    lastUpdated,
    refetchAll,
    isFetchingAny,

    // Routing groups
    routingGroupNames,
    relevantRoutingGroupIds,
    selectedRoutingGroupId,
    setSelectedRoutingGroupId,

    // Data lists & loading states
    workers,
    isLoadingWorkers,
    isErrorWorkers,
    workersError,

    queues,
    isLoadingQueues,
    isErrorQueues,
    queuesError,

    allocations,
    isLoadingAllocations,
    isErrorAllocations,
    allocationsError,

    summary,
    isLoadingSummary,
    isErrorSummary,
    summaryError,

    intervals,
    isLoadingIntervals,
    isErrorIntervals,
    intervalsError,

    // Aggregated KPI counts
    kpi,
  } = useNoFeedingData();

  // Check if any query failed with unauthorized (401)
  const isUnauthorized =
    (workersError as any)?.response?.data?.code === '401' ||
    (queuesError as any)?.response?.data?.code === '401' ||
    (allocationsError as any)?.response?.data?.code === '401' ||
    (summaryError as any)?.response?.data?.code === '401';

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Top Header */}
      <Header
        selectedPo={selectedPo}
        onSelectPo={setSelectedPo}
        poOptions={allPoOptions}
        isLoadingPos={isLoadingPos}
        lastUpdated={lastUpdated}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((prev) => !prev)}
        onManualRefresh={refetchAll}
        isFetching={isFetchingAny}
      />

      {/* Main Single-Screen Dashboard Layout */}
      <main className="flex-1 max-w-[1700px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-6">
        
        {/* Unauthorized Notification Banner if the session is missing or expired */}
        {isUnauthorized && (
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex items-center justify-between gap-4 text-xs text-amber-800 shadow-2xs animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-xl shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-900 text-sm">Authentication Required</p>
                <p className="text-slate-600 mt-0.5">
                  Your session is missing or expired. Please sign in again using the Login button in the header. Your account must have <code className="font-mono text-amber-900 bg-amber-100/60 px-1 py-0.5 rounded">NoFeeding&gt;View</code> permission.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 1. KPI Cards Ribbon */}
        <section aria-label="Key Performance Indicators">
          <KpiRibbon
            activeWorkers={kpi.activeWorkers}
            working={kpi.working}
            partialWorking={kpi.partialWorking}
            noFeeding={kpi.noFeeding}
            availableBundles={kpi.availableBundles}
            openIntervals={kpi.openIntervals}
            totalNoFeedingSeconds={kpi.totalNoFeedingSeconds}
            isLoading={isLoadingWorkers && isLoadingQueues}
          />
        </section>

        {/* 2. Middle Row: Worker Status (Left) & Buffer Queues + Group Summary (Right) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Worker Status Table (Left, ~58% width) */}
          <div className="lg:col-span-7 flex flex-col">
            <WorkerStatusTable
              workers={workers}
              isLoading={isLoadingWorkers}
              isError={isErrorWorkers}
              errorMessage={
                (workersError as any)?.response?.data?.message ||
                (workersError as Error)?.message
              }
            />
          </div>

          {/* Shared Queue & Routing Group Summary (Right, ~42% width) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Shared Queue / Buffer Inventory */}
            <div className="flex-1">
              <SharedQueueCard
                queues={queues}
                routingGroupNames={routingGroupNames}
                isLoading={isLoadingQueues}
                isError={isErrorQueues}
                errorMessage={
                  (queuesError as any)?.response?.data?.message ||
                  (queuesError as Error)?.message
                }
              />
            </div>

            {/* Routing Group Summary */}
            <div className="flex-1">
              <RoutingGroupSummaryCard
                summary={summary}
                routingGroupId={selectedRoutingGroupId}
                relevantGroupIds={relevantRoutingGroupIds}
                routingGroupNames={routingGroupNames}
                onSelectRoutingGroup={setSelectedRoutingGroupId}
                productionOrderNumber={selectedPo}
                isLoading={isLoadingSummary}
                isError={isErrorSummary}
                errorMessage={
                  (summaryError as any)?.response?.data?.message ||
                  (summaryError as Error)?.message
                }
              />
            </div>
          </div>
        </section>

        {/* 3. Bottom Row: Partial Allocations (Left) & Starvation History (Right) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch pb-6">
          {/* Partial Allocations Card */}
          <div className="flex flex-col">
            <PartialAllocationsCard
              allocations={allocations}
              routingGroupNames={routingGroupNames}
              isLoading={isLoadingAllocations}
              isError={isErrorAllocations}
              errorMessage={
                (allocationsError as any)?.response?.data?.message ||
                (allocationsError as Error)?.message
              }
            />
          </div>

          {/* No Feeding History Card */}
          <div className="flex flex-col">
            <NoFeedingHistoryCard
              intervals={intervals}
              workers={workers}
              selectedPo={selectedPo}
              isLoading={isLoadingIntervals}
              isError={isErrorIntervals}
              errorMessage={
                (intervalsError as any)?.response?.data?.message ||
                (intervalsError as Error)?.message
              }
            />
          </div>
        </section>

      </main>

      {/* Footer bar */}
      <footer className="bg-white border-t border-slate-200/80 py-3 mt-auto">
        <div className="max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex items-center gap-2">
            <Server className="w-3.5 h-3.5 text-slate-400" />
            <span>Backend: <span className="font-mono text-slate-600">{API_BASE_URL}</span></span>
          </div>
          <div>
            <span>Chectech Manufacturing Execution System &bull; No Feeding Starvation Detection Engine</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
