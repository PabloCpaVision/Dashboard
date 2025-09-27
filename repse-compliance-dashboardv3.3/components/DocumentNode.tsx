import React, { useState, useEffect } from 'react';
import { RelatedDocument, RelatedDocumentType, DocumentValidityStatus } from '../types';
import { formatDate, formatDateForInput } from '../utils';

interface DocumentNodeProps {
  id: string;
  type: RelatedDocumentType | 'CONTRATO';
  name: string;
  date: string;
  onClick: (id: string) => void;
  startDate: string;
  endDate: string;
  renewalInfo?: {
    isAutomatic: boolean;
    period: string;
  };
  status: DocumentValidityStatus;
  onUpdateDocumentDetails: (documentId: string, details: Partial<Pick<RelatedDocument, 'startDate' | 'endDate'>>) => void;
}

const CalendarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const RenewalIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.667 0l3.181-3.183m-4.991-2.696h-4.992v.001M21.015 4.356v4.992m0 0h-4.992m4.992 0l-3.181-3.183a8.25 8.25 0 00-11.667 0L3.181 7.333m4.991 2.696h4.992" />
    </svg>
);

const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);

const SaveIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const CancelIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);


// Fix: Use React.ReactElement instead of JSX.Element for better type compatibility.
const ICONS: Record<DocumentNodeProps['type'], { icon: React.ReactElement; color: string }> = {
  CONTRATO: {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    ),
    color: 'text-cyan-400',
  },
  [RelatedDocumentType.CONTRATO_FIRMADO]: {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    ),
    color: 'text-blue-400',
  },
  [RelatedDocumentType.ANEXO]: {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.122 2.122l7.81-7.81" />
      </svg>
    ),
    color: 'text-green-400',
  },
  [RelatedDocumentType.ADDENDA]: {
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m.75 12l3 3m0 0l3-3m-3 3v-6m-1.5-9H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    ),
    color: 'text-yellow-400',
  },
  [RelatedDocumentType.TERMINACION]: {
    icon: (
       <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
      </svg>
    ),
    color: 'text-red-400',
  },
};

const DocumentNode: React.FC<DocumentNodeProps> = ({ id, type, name, date, onClick, startDate, endDate, renewalInfo, status, onUpdateDocumentDetails }) => {
  const { icon, color } = ICONS[type];
  const [isEditingDates, setIsEditingDates] = useState(false);
  const [editedStartDate, setEditedStartDate] = useState(startDate);
  const [editedEndDate, setEditedEndDate] = useState(endDate);

  useEffect(() => {
      setEditedStartDate(startDate);
      setEditedEndDate(endDate);
  }, [startDate, endDate]);

  const statusConfig: Record<DocumentValidityStatus, string> = {
    [DocumentValidityStatus.VIGENTE]: 'bg-green-500/20 text-green-300',
    [DocumentValidityStatus.VENCIDO]: 'bg-red-500/20 text-red-300',
  };

  const hasValidity = !!endDate;
  
  const handleSave = () => {
      onUpdateDocumentDetails(id, { startDate: editedStartDate, endDate: editedEndDate });
      setIsEditingDates(false);
  };
  
  const handleCancel = () => {
      setEditedStartDate(startDate);
      setEditedEndDate(endDate);
      setIsEditingDates(false);
  };

  return (
    <div className="flex items-center gap-4">
      <button
        onClick={() => onClick(id)}
        title={`Ver documento ${name}`}
        className="flex-shrink-0"
      >
        <div className={`bg-gray-800/60 p-3 rounded-lg ${color} transition-transform duration-200 ease-in-out hover:scale-110 hover:shadow-lg`}>
          {icon}
        </div>
      </button>
      <div>
        <div className="flex items-center gap-2 flex-wrap">
            <p className={`font-semibold ${type === 'CONTRATO' ? 'text-lg text-white' : 'text-base text-gray-200'}`}>{name}</p>
            {hasValidity && (
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusConfig[status]}`}>
                    {status}
                </span>
            )}
        </div>
        {date && <p className="text-sm text-gray-400 font-mono">Firma: {formatDate(date)}</p>}
        
        {(startDate && endDate || renewalInfo?.isAutomatic) && (
            <div className="mt-2 space-y-1.5 text-xs text-gray-400">
                {startDate && endDate && (
                  isEditingDates ? (
                    <div className="flex items-center gap-2 p-2 bg-gray-900/50 rounded-md">
                        <input type="date" value={formatDateForInput(editedStartDate)} onChange={e => setEditedStartDate(e.target.value)} className="bg-gray-700 text-xs rounded p-1 w-32 focus:ring-1 focus:ring-cyan-500 focus:outline-none" />
                        <span>&rarr;</span>
                        <input type="date" value={formatDateForInput(editedEndDate)} onChange={e => setEditedEndDate(e.target.value)} className="bg-gray-700 text-xs rounded p-1 w-32 focus:ring-1 focus:ring-cyan-500 focus:outline-none" />
                        <button onClick={handleSave} title="Guardar" className="p-1 text-green-400 hover:text-green-300"><SaveIcon /></button>
                        <button onClick={handleCancel} title="Cancelar" className="p-1 text-red-400 hover:text-red-300"><CancelIcon /></button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 group" title={`Vigencia del ${formatDate(startDate)} al ${formatDate(endDate)}`}>
                        <CalendarIcon />
                        <span>Vigencia: {formatDate(startDate)} &rarr; {formatDate(endDate)}</span>
                         <button onClick={() => setIsEditingDates(true)} className="p-1 text-gray-500 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <EditIcon />
                        </button>
                    </div>
                  )
                )}
                {renewalInfo?.isAutomatic && (
                    <div className="flex items-center gap-1.5 text-green-400/80 font-medium" title={`Se renueva automáticamente por ${renewalInfo.period}`}>
                        <RenewalIcon />
                        <span>Renovación Automática ({renewalInfo.period})</span>
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};

export default DocumentNode;