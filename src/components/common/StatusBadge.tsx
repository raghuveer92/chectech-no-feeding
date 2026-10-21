import React from 'react';
import { WorkerStateStatus } from '../../types/noFeeding.types';

interface StatusBadgeProps {
  status: WorkerStateStatus | string;
  className?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className = '',
  size = 'md',
}) => {
  let badgeStyles = 'bg-slate-100 text-slate-700 border-slate-200';
  let dotStyles = 'bg-slate-400';
  let label = status;

  switch (status) {
    case 'WORKING':
      badgeStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      dotStyles = 'bg-emerald-500';
      label = 'WORKING';
      break;
    case 'PARTIAL_WORKING':
      badgeStyles = 'bg-amber-50 text-amber-700 border-amber-200';
      dotStyles = 'bg-amber-500';
      label = 'PARTIAL_WORKING';
      break;
    case 'NO_FEEDING':
      badgeStyles = 'bg-rose-50 text-rose-700 border-rose-200';
      dotStyles = 'bg-rose-500 animate-pulse';
      label = 'NO_FEEDING';
      break;
    case 'OFFLINE':
      badgeStyles = 'bg-slate-100 text-slate-600 border-slate-200';
      dotStyles = 'bg-slate-400';
      label = 'OFFLINE';
      break;
    default:
      badgeStyles = 'bg-slate-100 text-slate-600 border-slate-200';
      dotStyles = 'bg-slate-400';
      break;
  }

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-semibold';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${sizeClasses} ${badgeStyles} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotStyles}`} />
      <span>{label}</span>
    </span>
  );
};

export default StatusBadge;
