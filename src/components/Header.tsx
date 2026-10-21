import React, { useState } from 'react';
import { RefreshCw, Clock, KeyRound, ChevronDown } from 'lucide-react';
import { formatTime } from '../utils/formatters';
import { getAuthToken } from '../services/apiClient';
import AuthTokenModal from './common/AuthTokenModal';

interface HeaderProps {
  selectedPo: string;
  onSelectPo: (po: string) => void;
  poOptions: string[];
  isLoadingPos: boolean;
  lastUpdated: Date;
  autoRefresh: boolean;
  onToggleAutoRefresh: () => void;
  onManualRefresh: () => void;
  isFetching: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  selectedPo,
  onSelectPo,
  poOptions,
  isLoadingPos,
  lastUpdated,
  autoRefresh,
  onToggleAutoRefresh,
  onManualRefresh,
  isFetching,
}) => {
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const currentToken = getAuthToken();

  return (
    <>
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
        <div className="max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            
            {/* Title & Subtitle */}
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm shadow-blue-500/20">
                CT
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    No Feeding Dashboard
                  </h1>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200/60">
                    Live Monitor
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Real-time worker status and buffer availability across routing groups
                </p>
              </div>
            </div>

            {/* Right Controls: PO Filter, Last Updated, Auto Refresh, Refresh Button, Auth Token */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              
              {/* Production Order (PO) Filter Dropdown - Only filter on the screen */}
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 shadow-2xs hover:border-slate-300 transition-colors">
                <label htmlFor="po-select" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                  PO:
                </label>
                <div className="relative">
                  <select
                    id="po-select"
                    value={selectedPo}
                    onChange={(e) => onSelectPo(e.target.value)}
                    disabled={isLoadingPos}
                    className="appearance-none bg-transparent text-xs font-medium text-slate-800 pr-6 pl-1 py-0.5 focus:outline-none cursor-pointer max-w-[180px] sm:max-w-[220px] truncate"
                  >
                    <option value="">-- All Production Orders --</option>
                    {poOptions.map((po) => (
                      <option key={po} value={po}>
                        {po}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-0.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Last Updated Timestamp */}
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>Last updated:</span>
                <span className="font-semibold text-slate-700">
                  {formatTime(lastUpdated.toISOString())}
                </span>
              </div>

              {/* Auto-Refresh Toggle Button */}
              <button
                type="button"
                onClick={onToggleAutoRefresh}
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border transition-all ${
                  autoRefresh
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
                title="Toggle automatic background polling every 5 seconds"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Auto refresh (5s)</span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    autoRefresh ? 'bg-emerald-500' : 'bg-slate-400'
                  }`}
                />
              </button>

              {/* Manual Refresh Button */}
              <button
                type="button"
                onClick={onManualRefresh}
                disabled={isFetching}
                className="p-2 text-slate-600 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-xl transition-all active:scale-95 disabled:opacity-50"
                title="Refresh all data now"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isFetching ? 'animate-spin text-blue-600' : ''}`}
                />
              </button>

              {/* Auth Token Button */}
              <button
                type="button"
                onClick={() => setIsTokenModalOpen(true)}
                className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-2 rounded-xl border transition-all ${
                  currentToken
                    ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                    : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                }`}
                title="Configure authToken"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span className="hidden md:inline">
                  {currentToken ? 'Token Configured' : 'Set Token'}
                </span>
              </button>

            </div>
          </div>
        </div>
      </header>

      {/* Auth Token Modal */}
      <AuthTokenModal
        isOpen={isTokenModalOpen}
        onClose={() => setIsTokenModalOpen(false)}
        onSaved={onManualRefresh}
      />
    </>
  );
};

export default Header;
