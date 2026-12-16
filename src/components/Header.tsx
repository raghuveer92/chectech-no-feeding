import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, Clock, UserRound, LogOut, ChevronDown, Search, X } from 'lucide-react';
import { formatTime } from '../utils/formatters';
import { getSessionToken, logout } from '../services/apiClient';
import LoginModal from './common/LoginModal';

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
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getSessionToken()));
  const [isPoMenuOpen, setIsPoMenuOpen] = useState(false);
  const [poSearch, setPoSearch] = useState('');
  const poMenuRef = useRef<HTMLDivElement>(null);

  const filteredPoOptions = useMemo(() => {
    const query = poSearch.trim().toLowerCase();
    if (!query) return poOptions;
    return poOptions.filter((po) => po.toLowerCase().includes(query));
  }, [poOptions, poSearch]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (poMenuRef.current && !poMenuRef.current.contains(event.target as Node)) {
        setIsPoMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!isPoMenuOpen) setPoSearch('');
  }, [isPoMenuOpen]);

  useEffect(() => {
    const handleAuthStateChanged = () => setIsAuthenticated(Boolean(getSessionToken()));
    window.addEventListener('auth-state-changed', handleAuthStateChanged);
    return () => window.removeEventListener('auth-state-changed', handleAuthStateChanged);
  }, []);

  const handleLogout = () => {
    logout();
    onManualRefresh();
  };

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

            {/* Right Controls: PO Filter, Last Updated, Auto Refresh, Refresh Button, Login */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              
              {/* Production Order (PO) Filter with searchable type-ahead list */}
              <div
                ref={poMenuRef}
                className="relative flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 shadow-2xs hover:border-slate-300 transition-colors"
              >
                <label htmlFor="po-select" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                  PO:
                </label>
                <button
                  id="po-select"
                  type="button"
                  onClick={() => setIsPoMenuOpen((open) => !open)}
                  disabled={isLoadingPos}
                  aria-haspopup="listbox"
                  aria-expanded={isPoMenuOpen}
                  className="flex items-center gap-1 bg-transparent text-xs font-medium text-slate-800 pl-1 py-0.5 focus:outline-none cursor-pointer max-w-[180px] sm:max-w-[220px] disabled:cursor-wait disabled:opacity-60"
                >
                  <span className="truncate">
                    {isLoadingPos ? 'Loading...' : selectedPo || '-- All Production Orders --'}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${isPoMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {isPoMenuOpen && !isLoadingPos && (
                  <div className="absolute right-0 top-full mt-2 z-50 w-[280px] sm:w-[340px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                    <div className="border-b border-slate-100 p-2">
                      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
                        <Search className="h-4 w-4 shrink-0 text-slate-400" />
                        <input
                          autoFocus
                          type="search"
                          value={poSearch}
                          onChange={(event) => setPoSearch(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Escape') setIsPoMenuOpen(false);
                          }}
                          placeholder="Type to search production orders..."
                          className="min-w-0 flex-1 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400"
                          aria-label="Search production orders"
                        />
                        {poSearch && (
                          <button
                            type="button"
                            onClick={() => setPoSearch('')}
                            className="text-slate-400 hover:text-slate-600"
                            aria-label="Clear production order search"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="max-h-72 overflow-y-auto py-1" role="listbox" aria-label="Production orders">
                      <button
                        type="button"
                        role="option"
                        aria-selected={!selectedPo}
                        onClick={() => {
                          onSelectPo('');
                          setIsPoMenuOpen(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-xs transition-colors hover:bg-blue-50 ${!selectedPo ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-700'}`}
                      >
                        -- All Production Orders --
                      </button>

                      {filteredPoOptions.map((po) => (
                        <button
                          key={po}
                          type="button"
                          role="option"
                          aria-selected={selectedPo === po}
                          onClick={() => {
                            onSelectPo(po);
                            setIsPoMenuOpen(false);
                          }}
                          className={`w-full px-3 py-2 text-left text-xs transition-colors hover:bg-blue-50 ${selectedPo === po ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-700'}`}
                        >
                          {po}
                        </button>
                      ))}

                      {filteredPoOptions.length === 0 && (
                        <p className="px-3 py-4 text-center text-xs text-slate-500">
                          No production orders match “{poSearch}”.
                        </p>
                      )}
                    </div>
                  </div>
                )}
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

              {/* Login / Logout Button */}
              <button
                type="button"
                onClick={() => (isAuthenticated ? handleLogout() : setIsLoginModalOpen(true))}
                className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-2 rounded-xl border transition-all ${
                  isAuthenticated
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                }`}
                title={isAuthenticated ? 'Sign out' : 'Sign in'}
              >
                {isAuthenticated ? <LogOut className="w-3.5 h-3.5" /> : <UserRound className="w-3.5 h-3.5" />}
                <span className="hidden md:inline">
                  {isAuthenticated ? 'Logout' : 'Login'}
                </span>
              </button>

            </div>
          </div>
        </div>
      </header>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoggedIn={onManualRefresh}
      />
    </>
  );
};

export default Header;
