import React from 'react';
import { ChangeLogEntry } from '../types';
import { formatTimestamp } from '../utils';

interface ChangeLogProps {
    entries: ChangeLogEntry[];
}

const HistoryIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const ChangeLog: React.FC<ChangeLogProps> = ({ entries }) => {

    const formatChange = (entry: ChangeLogEntry) => {
        return `Cambió el ${entry.fieldChanged} de "${entry.oldValue}" a "${entry.newValue}".`;
    };

    return (
        <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700/60">
            <h4 className="font-semibold text-gray-200 mb-3 flex items-center gap-2">
                <HistoryIcon />
                Historial de Cambios
            </h4>
            {entries.length > 0 ? (
                <ul className="space-y-3 max-h-48 overflow-y-auto pr-2">
                    {entries.slice().reverse().map(entry => (
                        <li key={entry.id} className="text-sm">
                            <p className="text-gray-300">{formatChange(entry)}</p>
                            <p className="text-xs text-gray-500 font-mono">
                                {formatTimestamp(entry.timestamp)} por {entry.user}
                            </p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-gray-500 italic">No se han registrado cambios.</p>
            )}
        </div>
    );
};

export default ChangeLog;
