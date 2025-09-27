import React, { useMemo } from 'react';
import { Document, DocumentStatus } from '../types';

interface StatusSemaphoreProps {
  documents: Document[];
}

const statusOrder = {
  [DocumentStatus.OVERDUE]: 1,
  [DocumentStatus.PENDING]: 2,
  [DocumentStatus.COMPLETED]: 3,
};

const statusColorMap = {
  [DocumentStatus.COMPLETED]: 'bg-green-500',
  [DocumentStatus.PENDING]: 'bg-yellow-500',
  [DocumentStatus.OVERDUE]: 'bg-red-500',
};

const StatusSemaphore: React.FC<StatusSemaphoreProps> = ({ documents }) => {
  if (!documents || documents.length === 0) {
    return <div className="text-xs text-gray-500 italic">Sin documentos</div>;
  }
  
  const summary = useMemo(() => {
    return documents.reduce(
      (acc, doc) => {
        acc[doc.status]++;
        return acc;
      },
      {
        [DocumentStatus.COMPLETED]: 0,
        [DocumentStatus.PENDING]: 0,
        [DocumentStatus.OVERDUE]: 0,
      }
    );
  }, [documents]);


  const sortedDocuments = [...documents].sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
  const segmentWidth = documents.length > 0 ? 100 / documents.length : 0;

  return (
    <div className="flex items-center gap-3 w-full">
      <div className="flex-grow h-5 bg-gray-700 rounded-full flex overflow-hidden shadow-inner" title="Estado general de documentos">
        {sortedDocuments.map((doc) => (
          <div
            key={doc.id}
            className={`h-full ${statusColorMap[doc.status]}`}
            style={{ width: `${segmentWidth}%` }}
            title={`${doc.name}: ${doc.status}`}
          />
        ))}
      </div>
      <div className="flex items-center space-x-2 text-xs font-semibold shrink-0" aria-label="Resumen de estados">
        <span className="flex items-center text-red-300" title={`${summary[DocumentStatus.OVERDUE]} Vencidos`}>
            <div className="h-2 w-2 rounded-full bg-red-500 mr-1.5"></div>
            {summary[DocumentStatus.OVERDUE]}
        </span>
        <span className="flex items-center text-yellow-300" title={`${summary[DocumentStatus.PENDING]} Pendientes`}>
            <div className="h-2 w-2 rounded-full bg-yellow-500 mr-1.5"></div>
            {summary[DocumentStatus.PENDING]}
        </span>
        <span className="flex items-center text-green-300" title={`${summary[DocumentStatus.COMPLETED]} Cumplidos`}>
            <div className="h-2 w-2 rounded-full bg-green-500 mr-1.5"></div>
            {summary[DocumentStatus.COMPLETED]}
        </span>
      </div>
    </div>
  );
};

export default StatusSemaphore;
