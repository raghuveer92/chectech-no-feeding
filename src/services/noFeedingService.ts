import apiClient from './apiClient';
import {
  BaseApiResponse,
  BasePaginationApiResponse,
  NoFeedingAllocationResponse,
  NoFeedingIntervalResponse,
  NoFeedingQueueResponse,
  NoFeedingRoutingGroupResponse,
  NoFeedingSummaryResponse,
  NoFeedingWorkerResponse,
  WorkerStateStatus
} from '../types/noFeeding.types';

export interface GetWorkersParams {
  employeeId?: number;
  lineProcessId?: number;
  productionOrderNumber?: string;
  status?: WorkerStateStatus;
  page?: number;
  size?: number;
  signal?: AbortSignal;
}

export interface GetQueuesParams {
  routingGroupId?: number;
  productionOrderNumber?: string;
  page?: number;
  size?: number;
  signal?: AbortSignal;
}

export interface GetAllocationsParams {
  routingGroupId?: number;
  productionOrderNumber?: string;
  employeeId?: number;
  active?: 'true' | 'false';
  page?: number;
  size?: number;
  signal?: AbortSignal;
}

export interface GetIntervalsParams {
  employeeId?: number;
  sessionId?: number;
  productionOrderNumber?: string;
  from?: string;
  to?: string;
  page?: number;
  size?: number;
  signal?: AbortSignal;
}

export interface GetRoutingGroupsParams {
  lineProcessId?: number;
  productionOrderNumber?: string;
  page?: number;
  size?: number;
  signal?: AbortSignal;
}

export interface GetSummaryParams {
  routingGroupId: number;
  productionOrderNumber?: string;
  from?: string;
  to?: string;
  signal?: AbortSignal;
}

export const noFeedingService = {
  /**
   * Fetch available production orders from existing backend order API.
   * If not available or fails, falls back to empty list so caller can derive from queues.
   */
  async getProductionOrders(signal?: AbortSignal): Promise<string[]> {
    try {
      const res = await apiClient.get<BaseApiResponse<Array<{ value: string }>>>(
        '/orders/getAllProductionNumbers',
        { signal }
      );
      if (res.data && Array.isArray(res.data.data)) {
        return res.data.data
          .map((item) => (typeof item === 'string' ? item : item?.value))
          .filter((v): v is string => Boolean(v && v.trim()));
      }
      return [];
    } catch (err) {
      console.warn('Could not fetch production orders from /orders/getAllProductionNumbers:', err);
      return [];
    }
  },

  /**
   * 1. Get Workers List (Global / Filtered)
   * GET /api/no-feeding/workers
   */
  async getWorkers(params?: GetWorkersParams): Promise<BasePaginationApiResponse<NoFeedingWorkerResponse[]>> {
    const { signal, ...queryParams } = params || {};
    const res = await apiClient.get<BasePaginationApiResponse<NoFeedingWorkerResponse[]>>(
      '/api/no-feeding/workers',
      {
        params: queryParams,
        signal,
      }
    );
    return res.data;
  },

  /**
   * 2. Get Workers List by Routing Group
   * GET /api/no-feeding/routing-groups/{routingGroupId}/workers
   */
  async getGroupWorkers(
    routingGroupId: number,
    params?: GetWorkersParams
  ): Promise<BasePaginationApiResponse<NoFeedingWorkerResponse[]>> {
    const { signal, ...queryParams } = params || {};
    const res = await apiClient.get<BasePaginationApiResponse<NoFeedingWorkerResponse[]>>(
      `/api/no-feeding/routing-groups/${routingGroupId}/workers`,
      {
        params: queryParams,
        signal,
      }
    );
    return res.data;
  },

  /**
   * 2a. List Routing Groups
   * GET /api/no-feeding/routing-groups
   */
  async getRoutingGroups(
    params?: GetRoutingGroupsParams
  ): Promise<BasePaginationApiResponse<NoFeedingRoutingGroupResponse[]>> {
    const { signal, ...queryParams } = params || {};
    const res = await apiClient.get<BasePaginationApiResponse<NoFeedingRoutingGroupResponse[]>>(
      '/api/no-feeding/routing-groups',
      {
        params: queryParams,
        signal,
      }
    );
    return res.data;
  },

  /**
   * 3. Get Shared Queues (Global / Filtered)
   * GET /api/no-feeding/queues
   */
  async getQueues(params?: GetQueuesParams): Promise<BasePaginationApiResponse<NoFeedingQueueResponse[]>> {
    const { signal, ...queryParams } = params || {};
    const res = await apiClient.get<BasePaginationApiResponse<NoFeedingQueueResponse[]>>(
      '/api/no-feeding/queues',
      {
        params: queryParams,
        signal,
      }
    );
    return res.data;
  },

  /**
   * 4. Get Shared Queue by Routing Group
   * GET /api/no-feeding/routing-groups/{routingGroupId}/queue
   */
  async getGroupQueue(
    routingGroupId: number,
    params?: GetQueuesParams
  ): Promise<BasePaginationApiResponse<NoFeedingQueueResponse[]>> {
    const { signal, ...queryParams } = params || {};
    const res = await apiClient.get<BasePaginationApiResponse<NoFeedingQueueResponse[]>>(
      `/api/no-feeding/routing-groups/${routingGroupId}/queue`,
      {
        params: queryParams,
        signal,
      }
    );
    return res.data;
  },

  /**
   * 5. Get Partial Allocations
   * GET /api/no-feeding/partial-allocations
   */
  async getAllocations(
    params?: GetAllocationsParams
  ): Promise<BasePaginationApiResponse<NoFeedingAllocationResponse[]>> {
    const { signal, ...queryParams } = params || {};
    const res = await apiClient.get<BasePaginationApiResponse<NoFeedingAllocationResponse[]>>(
      '/api/no-feeding/partial-allocations',
      {
        params: queryParams,
        signal,
      }
    );
    return res.data;
  },

  /**
   * 6. Get No Feeding Intervals (Global / Filtered)
   * GET /api/no-feeding/intervals
   */
  async getIntervals(
    params?: GetIntervalsParams
  ): Promise<BasePaginationApiResponse<NoFeedingIntervalResponse[]>> {
    const { signal, ...queryParams } = params || {};
    const res = await apiClient.get<BasePaginationApiResponse<NoFeedingIntervalResponse[]>>(
      '/api/no-feeding/intervals',
      {
        params: queryParams,
        signal,
      }
    );
    return res.data;
  },

  /**
   * 7. Get Intervals for Specific Employee
   * GET /api/no-feeding/employees/{employeeId}/intervals
   */
  async getEmployeeIntervals(
    employeeId: number,
    params?: GetIntervalsParams
  ): Promise<BasePaginationApiResponse<NoFeedingIntervalResponse[]>> {
    const { signal, ...queryParams } = params || {};
    const res = await apiClient.get<BasePaginationApiResponse<NoFeedingIntervalResponse[]>>(
      `/api/no-feeding/employees/${employeeId}/intervals`,
      {
        params: queryParams,
        signal,
      }
    );
    return res.data;
  },

  /**
   * 8. Get Routing Group Summary
   * GET /api/no-feeding/routing-groups/{routingGroupId}/summary
   */
  async getSummary(params: GetSummaryParams): Promise<BaseApiResponse<NoFeedingSummaryResponse>> {
    const { routingGroupId, signal, ...queryParams } = params;
    const res = await apiClient.get<BaseApiResponse<NoFeedingSummaryResponse>>(
      `/api/no-feeding/routing-groups/${routingGroupId}/summary`,
      {
        params: queryParams,
        signal,
      }
    );
    return res.data;
  },
};

export default noFeedingService;
