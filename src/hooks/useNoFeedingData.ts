import { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import noFeedingService from '../services/noFeedingService';
import {
  NoFeedingWorkerResponse,
  NoFeedingQueueResponse,
  NoFeedingAllocationResponse,
  NoFeedingIntervalResponse,
  NoFeedingSummaryResponse,
  NoFeedingRoutingGroupResponse
} from '../types/noFeeding.types';

export function useNoFeedingData() {
  // Selected Production Order filter (Single filter required)
  const [selectedPo, setSelectedPo] = useState<string>('');
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [selectedRoutingGroupId, setSelectedRoutingGroupId] = useState<number | null>(null);

  // Re-fetch interval: 5 seconds if autoRefresh is enabled
  const refetchInterval = autoRefresh ? 5000 : false;

  // 1. Fetch available production orders from backend API
  const {
    data: poOptions = [],
    isLoading: isLoadingPos,
    isError: isErrorPos,
  } = useQuery({
    queryKey: ['productionOrders'],
    queryFn: async ({ signal }) => {
      const pos = await noFeedingService.getProductionOrders(signal);
      return pos;
    },
    staleTime: 60000,
    refetchOnWindowFocus: false,
  });

  // 2. Fetch Workers (Filtered by selected PO if present)
  const {
    data: workersResponse,
    isLoading: isLoadingWorkers,
    isFetching: isFetchingWorkers,
    isError: isErrorWorkers,
    error: workersError,
    refetch: refetchWorkers,
  } = useQuery({
    queryKey: ['workers', selectedPo],
    queryFn: async ({ signal }) => {
      const res = await noFeedingService.getWorkers({
        productionOrderNumber: selectedPo || undefined,
        size: 500,
        signal,
      });
      return res;
    },
    refetchInterval,
    refetchOnWindowFocus: true,
  });

  // 3. Fetch Queues (Filtered by selected PO if present)
  const {
    data: queuesResponse,
    isLoading: isLoadingQueues,
    isFetching: isFetchingQueues,
    isError: isErrorQueues,
    error: queuesError,
    refetch: refetchQueues,
  } = useQuery({
    queryKey: ['queues', selectedPo],
    queryFn: async ({ signal }) => {
      const res = await noFeedingService.getQueues({
        productionOrderNumber: selectedPo || undefined,
        size: 500,
        signal,
      });
      return res;
    },
    refetchInterval,
    refetchOnWindowFocus: true,
  });

  // 4. Fetch Partial Allocations (Filtered by selected PO if present)
  const {
    data: allocationsResponse,
    isLoading: isLoadingAllocations,
    isFetching: isFetchingAllocations,
    isError: isErrorAllocations,
    error: allocationsError,
    refetch: refetchAllocations,
  } = useQuery({
    queryKey: ['allocations', selectedPo],
    queryFn: async ({ signal }) => {
      const res = await noFeedingService.getAllocations({
        productionOrderNumber: selectedPo || undefined,
        size: 500,
        signal,
      });
      return res;
    },
    refetchInterval,
    refetchOnWindowFocus: true,
  });

  // 5. Fetch Routing Groups Metadata
  const {
    data: routingGroupsResponse,
    refetch: refetchRoutingGroups,
  } = useQuery({
    queryKey: ['routingGroups', selectedPo],
    queryFn: async ({ signal }) => {
      const res = await noFeedingService.getRoutingGroups({
        productionOrderNumber: selectedPo || undefined,
        size: 200,
        signal,
      });
      return res;
    },
    staleTime: 60000,
  });

  // Extract arrays from responses
  const workers: NoFeedingWorkerResponse[] = useMemo(() => {
    return workersResponse?.data || [];
  }, [workersResponse]);

  const queues: NoFeedingQueueResponse[] = useMemo(() => {
    return queuesResponse?.data || [];
  }, [queuesResponse]);

  const allocations: NoFeedingAllocationResponse[] = useMemo(() => {
    return allocationsResponse?.data || [];
  }, [allocationsResponse]);

  const routingGroups: NoFeedingRoutingGroupResponse[] = useMemo(() => {
    return routingGroupsResponse?.data || [];
  }, [routingGroupsResponse]);

  // Derive PO list if the primary PO endpoint returned empty
  const allPoOptions: string[] = useMemo(() => {
    if (poOptions.length > 0) return poOptions;
    // Derive unique POs from queues and workers
    const fromQueues = queues.map((q) => q.productionOrderNumber);
    const fromWorkers = workers.map((w) => w.productionOrderNumber);
    const unique = Array.from(new Set([...fromQueues, ...fromWorkers])).filter(Boolean);
    return unique;
  }, [poOptions, queues, workers]);

  // Set initial selected PO if available and none selected yet
  useEffect(() => {
    if (!selectedPo && allPoOptions.length > 0) {
      setSelectedPo(allPoOptions[0]);
    }
  }, [allPoOptions, selectedPo]);

  // Automatically identify relevant routing groups for the selected PO
  const relevantRoutingGroupIds: number[] = useMemo(() => {
    const groupSet = new Set<number>();
    workers.forEach((w) => {
      if (w.routingGroupId) groupSet.add(w.routingGroupId);
    });
    queues.forEach((q) => {
      if (q.routingGroupId) groupSet.add(q.routingGroupId);
    });
    allocations.forEach((a) => {
      if (a.routingGroupId) groupSet.add(a.routingGroupId);
    });
    if (selectedPo) {
      routingGroups.forEach((g) => {
        if (g.routingGroupId) groupSet.add(g.routingGroupId);
      });
    }
    return Array.from(groupSet).sort((a, b) => a - b);
  }, [workers, queues, allocations, routingGroups, selectedPo]);

  // Update selected routing group ID if current one is not in relevant list
  useEffect(() => {
    if (relevantRoutingGroupIds.length > 0) {
      if (!selectedRoutingGroupId || !relevantRoutingGroupIds.includes(selectedRoutingGroupId)) {
        setSelectedRoutingGroupId(relevantRoutingGroupIds[0]);
      }
    } else {
      setSelectedRoutingGroupId(null);
    }
  }, [relevantRoutingGroupIds, selectedRoutingGroupId]);

  // 6. Fetch Routing Group Summary for selected routing group & selected PO
  const activeRoutingGroupId = selectedRoutingGroupId || (relevantRoutingGroupIds[0] ?? null);

  const {
    data: summaryResponse,
    isLoading: isLoadingSummary,
    isFetching: isFetchingSummary,
    isError: isErrorSummary,
    error: summaryError,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: ['summary', activeRoutingGroupId, selectedPo],
    queryFn: async ({ signal }) => {
      if (!activeRoutingGroupId) return null;
      const res = await noFeedingService.getSummary({
        routingGroupId: activeRoutingGroupId,
        productionOrderNumber: selectedPo || undefined,
        signal,
      });
      return res;
    },
    enabled: Boolean(activeRoutingGroupId),
    refetchInterval,
    refetchOnWindowFocus: true,
  });

  const summary: NoFeedingSummaryResponse | null = summaryResponse?.data || null;

  const routingGroupNames: Record<number, string> = useMemo(() => {
    const names: Record<number, string> = {};
    const register = (groupId?: number | null, processName?: string | null) => {
      const trimmed = processName?.trim();
      if (groupId && trimmed && !names[groupId]) {
        names[groupId] = trimmed;
      }
    };
    routingGroups.forEach((g) => register(g.routingGroupId, g.processName));
    queues.forEach((q) => register(q.routingGroupId, q.processName));
    allocations.forEach((a) => register(a.routingGroupId, a.processName));
    if (summary) register(summary.routingGroupId, summary.processName);
    return names;
  }, [routingGroups, queues, allocations, summary]);

  // 7. Fetch Intervals (No Feeding History)
  const {
    data: intervalsResponse,
    isLoading: isLoadingIntervals,
    isFetching: isFetchingIntervals,
    isError: isErrorIntervals,
    error: intervalsError,
    refetch: refetchIntervals,
  } = useQuery({
    queryKey: ['intervals', selectedPo],
    queryFn: async ({ signal }) => {
      const res = await noFeedingService.getIntervals({
        productionOrderNumber: selectedPo || undefined,
        size: 100,
        signal,
      });
      return res;
    },
    refetchInterval: autoRefresh ? 10000 : false, // Poll intervals less frequently
    refetchOnWindowFocus: true,
  });

  const intervals: NoFeedingIntervalResponse[] = useMemo(() => {
    return intervalsResponse?.data || [];
  }, [intervalsResponse]);

  // Track last updated timestamp whenever queries successfully return
  useEffect(() => {
    if (workersResponse || queuesResponse || summaryResponse) {
      setLastUpdated(new Date());
    }
  }, [workersResponse, queuesResponse, summaryResponse]);

  // Manual refresh all trigger
  const refetchAll = useCallback(() => {
    setLastUpdated(new Date());
    refetchWorkers();
    refetchQueues();
    refetchAllocations();
    refetchRoutingGroups();
    if (activeRoutingGroupId) refetchSummary();
    refetchIntervals();
  }, [
    refetchWorkers,
    refetchQueues,
    refetchAllocations,
    refetchRoutingGroups,
    refetchSummary,
    refetchIntervals,
    activeRoutingGroupId,
  ]);

  // Compute Top KPI Metrics cleanly without double counting
  // Deduplicate workers by employeeId / sessionId
  const uniqueWorkers = useMemo(() => {
    const map = new Map<number, NoFeedingWorkerResponse>();
    workers.forEach((w) => {
      map.set(w.employeeId || w.sessionId, w);
    });
    return Array.from(map.values());
  }, [workers]);

  const activeWorkersCount = useMemo(() => {
    return uniqueWorkers.filter((w) => w.status !== 'OFFLINE').length;
  }, [uniqueWorkers]);

  const workingCount = useMemo(() => {
    return uniqueWorkers.filter((w) => w.status === 'WORKING').length;
  }, [uniqueWorkers]);

  const partialWorkingCount = useMemo(() => {
    return uniqueWorkers.filter((w) => w.status === 'PARTIAL_WORKING').length;
  }, [uniqueWorkers]);

  const noFeedingCount = useMemo(() => {
    return uniqueWorkers.filter((w) => w.status === 'NO_FEEDING').length;
  }, [uniqueWorkers]);

  const availableBundlesCount = useMemo(() => {
    // If summary has available bundles for this group/PO, prioritize it, or sum unique queues
    if (summary && summary.availableBundles !== undefined) {
      return summary.availableBundles;
    }
    return queues.reduce((sum, q) => sum + (q.availableBundles || 0), 0);
  }, [summary, queues]);

  const openIntervalsCount = useMemo(() => {
    if (summary && summary.openNoFeedingIntervals !== undefined) {
      return summary.openNoFeedingIntervals;
    }
    return noFeedingCount;
  }, [summary, noFeedingCount]);

  const totalNoFeedingSeconds = useMemo(() => {
    if (summary && summary.totalNoFeedingSeconds !== undefined) {
      return summary.totalNoFeedingSeconds;
    }
    return 0;
  }, [summary]);

  const isFetchingAny =
    isFetchingWorkers || isFetchingQueues || isFetchingAllocations || isFetchingSummary || isFetchingIntervals;

  return {
    // PO and filters
    selectedPo,
    setSelectedPo,
    allPoOptions,
    isLoadingPos,
    isErrorPos,

    // Auto-refresh and timestamps
    autoRefresh,
    setAutoRefresh,
    lastUpdated,
    refetchAll,
    isFetchingAny,

    // Routing groups
    routingGroups,
    routingGroupNames,
    relevantRoutingGroupIds,
    selectedRoutingGroupId: activeRoutingGroupId,
    setSelectedRoutingGroupId,

    // Worker table data & states
    workers: uniqueWorkers,
    isLoadingWorkers,
    isErrorWorkers,
    workersError,

    // Queue data & states
    queues,
    isLoadingQueues,
    isErrorQueues,
    queuesError,

    // Allocations data & states
    allocations,
    isLoadingAllocations,
    isErrorAllocations,
    allocationsError,

    // Summary data & states
    summary,
    isLoadingSummary,
    isErrorSummary,
    summaryError,

    // Intervals data & states
    intervals,
    isLoadingIntervals,
    isErrorIntervals,
    intervalsError,

    // KPI Card Counts
    kpi: {
      activeWorkers: activeWorkersCount,
      working: workingCount,
      partialWorking: partialWorkingCount,
      noFeeding: noFeedingCount,
      availableBundles: availableBundlesCount,
      openIntervals: openIntervalsCount,
      totalNoFeedingSeconds,
    },
  };
}

export default useNoFeedingData;
