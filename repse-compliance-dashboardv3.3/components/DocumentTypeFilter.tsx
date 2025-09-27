import React, { useMemo } from 'react';
import { Document, DocumentStatus } from '../types';
import { DOC_TYPES, OTHER_TYPE, allKeywords } from './documentTypes';

interface DocumentTypeFilterProps {
  documents: Document[];
  activeFilter: string | 'all';
  onFilterChange: (filter: string | 'all') => void;
}

const statusOrder: Record<DocumentStatus, number> = {
  [DocumentStatus.OVERDUE]: 1,
  [DocumentStatus.PENDING]: 2,
  [DocumentStatus.COMPLETED]: 3,
};

const statusColorMap: Record<DocumentStatus, string> = {
  [DocumentStatus.COMPLETED]: 'text-green-400',
  [DocumentStatus.PENDING]: 'text-yellow-400',
  [DocumentStatus.OVERDUE]: 'text-red-400',
};

const DocumentTypeFilter: React.FC<DocumentTypeFilterProps> = ({ documents, activeFilter, onFilterChange }) => {

    const presentTypes = useMemo(() => {
        const typeKeys = new Set<string>();
        documents.forEach(doc => {
            const lowerName = doc.name.toLowerCase();
            const foundType = DOC_TYPES.find(t => t.keyword && lowerName.includes(t.keyword));
            if (foundType) {
                typeKeys.add(foundType.key);
            } else {
                typeKeys.add('OTHER');
            }
        });

        const sortedKeys = Array.from(typeKeys).sort((a, b) => {
            const aIndex = DOC_TYPES.findIndex(t => t.key === a);
            const bIndex = DOC_TYPES.findIndex(t => t.key === b);
            if (a === 'OTHER') return 1;
            if (b === 'OTHER') return -1;
            return aIndex - bIndex;
        });

        return sortedKeys.map(key => {
            const typeInfo = DOC_TYPES.find(t => t.key === key) || OTHER_TYPE;
            let relevantDocs: Document[];

            if (key === 'OTHER') {
                relevantDocs = documents.filter(doc => !allKeywords.some(kw => doc.name.toLowerCase().includes(kw)));
            } else {
                const keyword = DOC_TYPES.find(t => t.key === key)?.keyword;
                relevantDocs = documents.filter(doc => keyword && doc.name.toLowerCase().includes(keyword));
            }

            let summaryStatus: DocumentStatus = DocumentStatus.COMPLETED;
            if (relevantDocs.length > 0) {
                summaryStatus = relevantDocs.reduce((worstStatus, currentDoc) => {
                    return statusOrder[currentDoc.status] < statusOrder[worstStatus] ? currentDoc.status : worstStatus;
                }, relevantDocs[0].status);
            }

            return { ...typeInfo, status: summaryStatus };
        });

    }, [documents]);

    if (presentTypes.length <= 1) return null;

    return (
        <div className="flex items-center gap-2 flex-wrap">
             <button 
                onClick={() => onFilterChange('all')}
                title="Mostrar todos los tipos"
                className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-2 transition-colors duration-150 ${activeFilter === 'all' ? 'bg-cyan-500 text-white shadow' : 'bg-gray-700/60 hover:bg-gray-700 text-gray-300'}`}
            >
                Todos
            </button>

            {presentTypes.map(type => {
                const isActive = activeFilter === type.key;
                const colorClass = statusColorMap[type.status] || 'text-gray-400';

                return (
                    <button
                        key={type.key}
                        onClick={() => onFilterChange(type.key)}
                        title={type.name}
                        className={`p-2 rounded-lg transition-colors duration-150 flex items-center gap-2 ${isActive ? 'bg-cyan-500/20 ring-1 ring-cyan-400' : 'bg-gray-700/60 hover:bg-gray-700'}`}
                    >
                        <span className="sr-only">{type.name}</span>
                        <div className={isActive ? 'text-cyan-300' : colorClass}>
                            {type.icon}
                        </div>
                    </button>
                )
            })}
        </div>
    );
};

export default DocumentTypeFilter;
