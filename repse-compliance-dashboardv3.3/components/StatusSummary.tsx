import React, { useMemo } from 'react';
import { Document, DocumentStatus } from '../types';

interface StatusSummaryProps {
  documents: Document[];
  activeFilter: DocumentStatus | 'all';
  onFilterChange: (filter: DocumentStatus | 'all') => void;
}

const statusConfig = {
  [DocumentStatus.COMPLETED]: {
    label: 'Cumplidos',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    textColor: 'text-green-300',
    borderColor: 'border-green-500/50',
    activeRingColor: 'ring-green-400',
  },
  [DocumentStatus.PENDING]: {
    label: 'Pendientes',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    textColor: 'text-yellow-300',
    borderColor: 'border-yellow-500/50',
    activeRingColor: 'ring-yellow-400',
  },
  [DocumentStatus.OVERDUE]: {
    label: 'Vencidos',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    textColor: 'text-red-300',
    borderColor: 'border-red-500/50',
    activeRingColor: 'ring-red-400',
  },
};

const StatusSummary: React.FC<StatusSummaryProps> = ({ documents, activeFilter, onFilterChange }) => {
  const summary = useMemo(() => {
    if (!documents) {
      return {
        total: 0,
        [DocumentStatus.COMPLETED]: 0,
        [DocumentStatus.PENDING]: 0,
        [DocumentStatus.OVERDUE]: 0,
      };
    }
    return documents.reduce(
      (acc, doc) => {
        acc[doc.status]++;
        acc.total++;
        return acc;
      },
      {
        total: 0,
        [DocumentStatus.COMPLETED]: 0,
        [DocumentStatus.PENDING]: 0,
        [DocumentStatus.OVERDUE]: 0,
      }
    );
  }, [documents]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Documents */}
        <button
            onClick={() => onFilterChange('all')}
            className={`bg-gray-800/50 border rounded-lg p-4 flex items-center text-left w-full transition-all duration-200 focus:outline-none focus:ring-2 ${activeFilter === 'all' ? 'ring-2 ring-cyan-400' : 'border-gray-700 hover:border-gray-600'}`}
        >
            <div className="flex-shrink-0 bg-cyan-500/20 text-cyan-400 rounded-md p-3">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            </div>
            <div className="ml-4">
                <p className="text-sm font-medium text-gray-400">Total Documentos</p>
                <p className="text-2xl font-semibold text-white">{summary.total}</p>
            </div>
        </button>

        {/* Status cards */}
        {(Object.keys(statusConfig) as DocumentStatus[]).map((status) => {
            const config = statusConfig[status];
            return (
                <button 
                    key={status}
                    onClick={() => onFilterChange(status)}
                    className={`bg-gray-800/50 border rounded-lg p-4 flex items-center text-left w-full transition-all duration-200 focus:outline-none focus:ring-2 ${activeFilter === status ? `ring-2 ${config.activeRingColor}` : `${config.borderColor} hover:border-gray-600`}`}
                >
                    <div className="flex-shrink-0 bg-gray-700/50 rounded-md p-3">
                        {config.icon}
                    </div>
                    <div className="ml-4">
                        <p className={`text-sm font-medium ${config.textColor}`}>{config.label}</p>
                        <p className="text-2xl font-semibold text-white">{summary[status]}</p>
                    </div>
                </button>
            );
        })}
    </div>
  );
};

export default StatusSummary;