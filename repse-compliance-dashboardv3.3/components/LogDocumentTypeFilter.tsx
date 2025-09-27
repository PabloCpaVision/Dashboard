import React, { useMemo } from 'react';
import { UploadLogEntry } from '../types';
import { DOC_TYPES, OTHER_TYPE, getDocumentTypeKey } from './documentTypes';

interface LogDocumentTypeFilterProps {
  logEntries: UploadLogEntry[];
  activeFilter: string | 'all';
  onFilterChange: (filter: string | 'all') => void;
}

const LogDocumentTypeFilter: React.FC<LogDocumentTypeFilterProps> = ({ logEntries, activeFilter, onFilterChange }) => {
    const presentTypes = useMemo(() => {
        const typeKeys = new Set<string>();
        logEntries.forEach(log => {
            typeKeys.add(getDocumentTypeKey(log.fileName));
        });

        const sortedKeys = Array.from(typeKeys).sort((a, b) => {
            const aIndex = DOC_TYPES.findIndex(t => t.key === a);
            const bIndex = DOC_TYPES.findIndex(t => t.key === b);
            if (a === 'OTHER') return 1;
            if (b === 'OTHER') return -1;
            return aIndex - bIndex;
        });

        return sortedKeys.map(key => DOC_TYPES.find(t => t.key === key) || OTHER_TYPE);
    }, [logEntries]);

    if (presentTypes.length <= 1) return null;

    return (
        <div className="flex items-center gap-2 flex-wrap bg-gray-900/50 p-3 rounded-lg border border-gray-700/50">
             <button
                onClick={() => onFilterChange('all')}
                title="Mostrar todos los tipos"
                className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-2 transition-colors duration-150 ${activeFilter === 'all' ? 'bg-cyan-500 text-white shadow' : 'bg-gray-700/60 hover:bg-gray-700 text-gray-300'}`}
            >
                Todos
            </button>

            {presentTypes.map(type => {
                const isActive = activeFilter === type.key;
                return (
                    <button
                        key={type.key}
                        onClick={() => onFilterChange(type.key)}
                        title={type.name}
                        className={`p-2 rounded-lg transition-colors duration-150 flex items-center gap-2 ${isActive ? 'bg-cyan-500/20 ring-1 ring-cyan-400' : 'bg-gray-700/60 hover:bg-gray-700'}`}
                    >
                        <span className="sr-only">{type.name}</span>
                        <div className={isActive ? 'text-cyan-300' : 'text-gray-400'}>
                            {type.icon}
                        </div>
                    </button>
                )
            })}
        </div>
    );
};

export default LogDocumentTypeFilter;
