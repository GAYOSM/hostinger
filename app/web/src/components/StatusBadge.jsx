import React from 'react';

const StatusBadge = ({ status, type = 'attendance' }) => {
  let className = 'px-2.5 py-0.5 rounded-full text-xs font-medium inline-flex items-center';
  let label = status;

  if (type === 'attendance') {
    if (status === 'present') className += ' status-present';
    else if (status === 'absent') className += ' status-absent';
    else if (status === 'leave') className += ' status-leave';
  } else if (type === 'marks') {
    const score = Number(status);
    if (score >= 40) {
      className += ' status-pass';
      label = 'Pass';
    } else if (score >= 30) {
      className += ' status-average';
      label = 'Average';
    } else {
      className += ' status-fail';
      label = 'Fail';
    }
  } else if (type === 'text') {
    if (status === 'finalized' || status === 'active') className += ' status-pass';
    else if (status === 'draft' || status === 'inactive') className += ' status-average';
  }

  return <span className={className}>{label}</span>;
};

export default StatusBadge;