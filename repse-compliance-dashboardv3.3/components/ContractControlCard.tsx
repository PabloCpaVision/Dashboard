

import React, { useMemo } from 'react';
import { Contract, RelatedDocumentType, Document } from '../types';
import StatusSemaphore from './StatusSemaphore';

interface ContractControlCardProps {
  contract: Contract & { clientName: string };
  isActive: boolean;
  onSelect: () => void;
  onStartAiSession: (contractId: string) => void;
  documents: Document[];
}

const ICONS: Record<RelatedDocumentType, { icon: React.ReactElement; title: string }> = {
    [RelatedDocumentType.CONTRATO_FIRMADO]: {
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
      title: 'Contrato Firmado',
    },
    [RelatedDocumentType.ANEXO]: {
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>,
      title: 'Anexos',
    },
    [RelatedDocumentType.ADDENDA]: {
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
      title: 'Addendas',
    },
    [RelatedDocumentType.TERMINACION]: {
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>,
      title: 'Terminación',
    },
};

const AiIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
);

const ContractControlCard: React.FC<ContractControlCardProps> = ({ contract, isActive, onSelect, onStartAiSession, documents }) => {
  
  const docSummary = useMemo(() => {
    const summary = {
      [RelatedDocumentType.CONTRATO_FIRMADO]: false,
      [RelatedDocumentType.ANEXO]: false,
      [RelatedDocumentType.ADDENDA]: false,
      [RelatedDocumentType.TERMINACION]: false,
    };
    if (contract.relatedDocuments) {
      for (const doc of contract.relatedDocuments) {
        if (doc.type in summary) {
          summary[doc.type] = true;
        }
      }
    }
    return summary;
  }, [contract.relatedDocuments]);
  
  const activeClasses = isActive
    ? 'bg-cyan-500/20 border-cyan-400 ring-2 ring-cyan-400'
    : 'bg-gray-900/50 border-gray-700 hover:border-gray-600 hover:bg-gray-800/80';
    
  const handleAiClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      onStartAiSession(contract.id);
  };

  return (
    <div
      onClick={onSelect}
      className={`w-full text-left p-3 rounded-lg border transition-all duration-200 relative cursor-pointer group ${activeClasses}`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelect() }}
    >
      <p className="font-semibold text-white truncate text-sm pr-10">{contract.name}</p>
      <p className="text-xs text-gray-400 truncate mb-2">{contract.clientName}</p>
      <div className="flex items-center gap-2">
        {Object.entries(docSummary).map(([type, present]) => {
          const { icon, title } = ICONS[type as RelatedDocumentType];
          return (
            <div 
              key={type} 
              title={title} 
              className={`p-1.5 rounded-full ${present ? 'bg-green-500/30 text-green-300' : 'bg-gray-700/50 text-gray-500'}`}
            >
              {icon}
            </div>
          );
        })}
      </div>
       <div className="mt-3">
        <StatusSemaphore documents={documents} />
      </div>
       <button
        onClick={handleAiClick}
        className="absolute top-2 right-2 p-1.5 rounded-full bg-purple-500/20 text-purple-400 hover:bg-purple-500/40 hover:text-purple-300 opacity-0 group-hover:opacity-100 transition-opacity duration-200 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-purple-400"
        title="Iniciar Asistente IA para este contrato"
      >
        <AiIcon />
      </button>
    </div>
  );
};

export default ContractControlCard;