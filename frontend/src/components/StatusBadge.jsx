/**
 * TASK 4 & TASK 6: Status Badge Component
 * Color-coded status display for tasks
 * Fulfills requirement: "Display list of all tasks with their status (use color coding)"
 */

import React from 'react';
import { STATUS_COLORS, STATUS_LABELS } from '../utils/constants';

const StatusBadge = ({ status }) => {
  const statusStyles = {
    pending: 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border-gray-300',
    in_progress: 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 border-blue-300',
    completed: 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border-green-300',
    blocked: 'bg-gradient-to-r from-red-100 to-red-200 text-red-800 border-red-300',
  };
  
  const label = STATUS_LABELS[status] || status;

  return (
    <span
      className={`
        inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border shadow-sm
        ${statusStyles[status] || statusStyles.pending}
      `}
    >
      {label}
    </span>
  );
};

export default StatusBadge;
