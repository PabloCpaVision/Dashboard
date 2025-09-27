
import React from 'react';
import { DocumentStatus } from '../types';

interface StatusIndicatorProps {
  status: DocumentStatus;
}

const statusConfig = {
  [DocumentStatus.COMPLETED]: {
    color: 'bg-green-500',
    textColor: 'text-green-300',
    text: 'Cumplido',
  },
  [DocumentStatus.PENDING]: {
    color: 'bg-yellow-500',
    textColor: 'text-yellow-300',
    text: 'Pendiente',
  },
  [DocumentStatus.OVERDUE]: {
    color: 'bg-red-500',
    textColor: 'text-red-300',
    text: 'Vencido',
  },
};

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status }) => {
  const config = statusConfig[status];

  return (
    <div className="flex items-center">
      <div className={`h-2.5 w-2.5 rounded-full ${config.color} mr-2`}></div>
      <span className={`${config.textColor}`}>{config.text}</span>
    </div>
  );
};

export default StatusIndicator;
