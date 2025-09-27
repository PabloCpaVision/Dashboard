import React from 'react';
import { Contract, Antecedent, AntecedentType, Proposal } from '../types';
import { formatTimestamp } from '../utils';
import AddAntecedentForm from './AddAntecedentForm';

interface AntecedentsTimelineProps {
  contract: Contract;
  onAddAntecedent: (contractId: string, antecedent: Antecedent) => void;
  proposals: (Proposal & { status: string })[];
}

const ICONS: Record<AntecedentType, { icon: React.ReactElement; color: string }> = {
  [AntecedentType.COMMENT]: {
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>,
    color: 'bg-sky-500',
  },
  [AntecedentType.FILE]: {
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>,
    color: 'bg-green-500',
  },
  [AntecedentType.RFP]: {
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>,
    color: 'bg-indigo-500',
  },
  [AntecedentType.EMAIL]: {
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
    color: 'bg-amber-500',
  },
   [AntecedentType.AUDIO]: {
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>,
    color: 'bg-purple-500',
  },
};

const AntecedentsTimeline: React.FC<AntecedentsTimelineProps> = ({ contract, onAddAntecedent, proposals }) => {
  const sortedAntecedents = (contract.antecedents || []).slice().sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="bg-gray-800/40 rounded-xl border border-gray-700/50 h-full flex flex-col">
      <div className="p-4 border-b border-gray-700/50">
        <h3 className="text-lg font-semibold text-white">Línea de Tiempo de Antecedentes</h3>
        <p className="text-sm text-gray-400 truncate">{contract.name}</p>
      </div>
      
      <AddAntecedentForm contractId={contract.id} onAddAntecedent={onAddAntecedent} proposals={proposals} />

      <div className="flex-grow p-4 overflow-y-auto">
        {sortedAntecedents.length > 0 ? (
          <div className="relative">
             {/* Timeline line */}
            <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gray-700/50" aria-hidden="true"></div>
            <ul className="space-y-6">
              {sortedAntecedents.map(item => {
                const { icon, color } = ICONS[item.type];
                return (
                  <li key={item.id} className="relative pl-10">
                    <div className={`absolute left-0 top-1.5 h-8 w-8 rounded-full ${color} flex items-center justify-center text-white ring-8 ring-gray-800/40`}>
                      {icon}
                    </div>
                    <div className="ml-4 bg-gray-900/40 p-3 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-gray-200">{item.title}</p>
                          <p className="text-xs text-gray-500 font-mono">{formatTimestamp(item.timestamp)} por {item.user}</p>
                        </div>
                        <span className="text-xs font-medium bg-gray-700/80 text-gray-300 px-2 py-1 rounded-full">{item.type}</span>
                      </div>
                      {item.content && <p className="mt-2 text-sm text-gray-300 whitespace-pre-wrap">{item.content}</p>}
                      {item.url && (
                        <a 
                          href={item.url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="mt-2 text-sm text-cyan-400 hover:underline hover:text-cyan-300 inline-block"
                        >
                          Ver Archivo Adjunto &rarr;
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-10">
            <p>No hay antecedentes registrados para este contrato.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AntecedentsTimeline;