// ==========================================
// Base Response Wrappers
// ==========================================

export interface BaseApiResponse<T> {
  error: boolean;
  code: string;
  message: string;
  detailedMessage?: string | null;
  data: T;
}

export interface BasePaginationApiResponse<T> extends BaseApiResponse<T> {
  totalCount: number;
}

// ==========================================
// Enumerations
// ==========================================

export type WorkerStateStatus = 'WORKING' | 'PARTIAL_WORKING' | 'NO_FEEDING' | 'OFFLINE';

// ==========================================
// DTOs matching backend exact fields
// ==========================================

export interface NoFeedingWorkerResponse {
  sessionId: number;
  employeeId: number;
  employeeName: string | null;
  lineProcessId: number;
  lineProcessName: string | null;
  processName: string | null;
  routingGroupId?: number | null;
  productionOrderNumber: string;
  status: WorkerStateStatus;
  checkinTime: string;          // ISO-8601 Date String
  checkoutTime?: string | null; // ISO-8601 Date String or null
  unresolvedStartTime?: string | null; // Authoritative starvation start
  updatedAt: string;            // ISO-8601 Date String
}

export interface NoFeedingRoutingGroupResponse {
  routingGroupId: number;
  processName?: string | null;
  upstreamProcessRoutingGroupId: number | null;
  parallelLineProcessIds: number[];
}

export interface NoFeedingQueueResponse {
  routingGroupId: number;
  processName?: string | null;
  productionOrderNumber: string;
  availableBundles: number;
  lastUpdatedAt: string;        // ISO-8601 Date String
}

export interface NoFeedingAllocationResponse {
  routingGroupId: number;
  processName?: string | null;
  productionOrderNumber: string;
  bundleNumber: string;
  employeeId: number;
  employeeName?: string | null;
  sessionId: number;
  startTime: string;            // ISO-8601 Date String
  endTime?: string | null;      // ISO-8601 Date String or null
}

export interface NoFeedingIntervalResponse {
  id: number;
  sessionId: number;
  employeeId: number;
  employeeName?: string | null;
  lineProcessId: number;
  startTime: string;            // ISO-8601 Date String
  endTime?: string | null;      // ISO-8601 Date String or null
  durationSeconds?: number | null; // Sealed duration in seconds
}

export interface NoFeedingSummaryResponse {
  routingGroupId: number;
  processName?: string | null;
  productionOrderNumber?: string | null;
  totalActiveWorkers: number;
  workingWorkers: number;
  partialWorkingWorkers: number;
  noFeedingWorkers: number;
  availableBundles: number;
  activePartialAllocations: number;
  openNoFeedingIntervals: number;
  totalNoFeedingSeconds: number;
}

export interface ProductionOrderOption {
  value: string;
  label?: string;
}
