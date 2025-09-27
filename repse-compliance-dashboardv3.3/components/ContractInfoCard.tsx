import React, { useState } from 'react';
import { Contract } from '../types';
import { formatDate } from '../utils';

const ObjectiveIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
    </svg>
);

const CalendarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const LocationIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const CoordinatesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2h1a2 2 0 002-2v-1a2 2 0 012-2h1.945M7.757 15.757a1 1 0 010-1.414l4.95-4.95a1 1 0 011.414 0l4.95 4.95a1 1 0 01-1.414 1.414L12 12.561l-3.536 3.535a1 1 0 01-1.414 0zM3 12a9 9 0 1118 0 9 9 0 01-18 0z" />
    </svg>
);

const NotesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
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


interface ContractInfoCardProps {
    contract: Contract;
    onUpdateNotes?: (contractId: string, note: string) => void;
}

const ContractInfoCard: React.FC<ContractInfoCardProps> = ({ contract, onUpdateNotes }) => {
    const { objective, startDate, endDate, location, coordinates } = contract;
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(contract.notes || '');
    const [isInfoCardOpen, setIsInfoCardOpen] = useState(true);

    const hasInfo = objective || startDate || endDate || location || coordinates;

    const handleEdit = () => {
        setEditText(contract.notes || '');
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
    };

    const handleSave = () => {
        if (onUpdateNotes) {
            onUpdateNotes(contract.id, editText);
        }
        setIsEditing(false);
    };

    return (
        <div className="bg-gray-900/50 rounded-lg border border-gray-700/60">
            <button
                onClick={() => setIsInfoCardOpen(!isInfoCardOpen)}
                className="w-full flex justify-between items-center p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-t-lg"
                aria-expanded={isInfoCardOpen}
                aria-controls={`contract-info-content-${contract.id}`}
            >
                <h4 className="text-md font-semibold text-gray-200">Información Clave del Contrato</h4>
                 <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-5 w-5 text-gray-400 transition-transform duration-300 ${isInfoCardOpen ? 'rotate-180' : ''}`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                >
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>

            <div
                id={`contract-info-content-${contract.id}`}
                className={`transition-all duration-500 ease-in-out overflow-hidden ${isInfoCardOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}
            >
                 <div className="p-4 border-t border-gray-700/60">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                        {objective && (
                            <div className="flex items-start gap-3 md:col-span-2">
                                <div className="flex-shrink-0 bg-gray-700/50 rounded-md p-2 text-cyan-400 mt-0.5">
                                    <ObjectiveIcon />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Objeto del Contrato</p>
                                    <p className="text-sm text-gray-200">{objective}</p>
                                </div>
                            </div>
                        )}
                        {startDate && endDate && (
                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 bg-gray-700/50 rounded-md p-2 text-cyan-400 mt-0.5">
                                    <CalendarIcon />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Vigencia</p>
                                    <p className="text-sm text-gray-200 font-mono">{formatDate(startDate)} &rarr; {formatDate(endDate)}</p>
                                </div>
                            </div>
                        )}
                        {location && (
                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 bg-gray-700/50 rounded-md p-2 text-cyan-400 mt-0.5">
                                    <LocationIcon />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Ubicación</p>
                                    <p className="text-sm text-gray-200">{location}</p>
                                </div>
                            </div>
                        )}
                        {coordinates && (
                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 bg-gray-700/50 rounded-md p-2 text-cyan-400 mt-0.5">
                                    <CoordinatesIcon />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Coordenadas</p>
                                    <a 
                                        href={`https://www.google.com/maps/search/?api=1&query=${coordinates.lat},${coordinates.lng}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-cyan-400 hover:text-cyan-300 hover:underline font-mono transition-colors"
                                    >
                                        {coordinates.lat}, {coordinates.lng}
                                    </a>
                                </div>
                            </div>
                        )}

                        {/* Notes Section */}
                        <div className="flex items-start gap-3 md:col-span-2 pt-4 border-t border-gray-700/50">
                            <div className="flex-shrink-0 bg-gray-700/50 rounded-md p-2 text-cyan-400 mt-0.5">
                                <NotesIcon />
                            </div>
                            <div className="flex-grow">
                                <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Notas del Contrato</p>
                                {isEditing ? (
                                    <div className="mt-1">
                                        <textarea
                                            value={editText}
                                            onChange={(e) => setEditText(e.target.value)}
                                            className="w-full bg-gray-700 text-gray-200 rounded-md p-1.5 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                                            rows={3}
                                            autoFocus
                                        />
                                        <div className="flex items-center justify-end gap-2 mt-1">
                                            <button onClick={handleCancel} title="Cancelar" className="p-1 text-gray-400 hover:text-white"><CancelIcon/></button>
                                            <button onClick={handleSave} title="Guardar" className="p-1 text-green-400 hover:text-green-300"><SaveIcon/></button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-start justify-between gap-2 mt-1 group">
                                        <p className="text-sm text-gray-300 italic whitespace-pre-wrap flex-grow">
                                            {contract.notes || 'Sin notas...'}
                                        </p>
                                        {onUpdateNotes && (
                                            <button onClick={handleEdit} className="p-1 text-gray-500 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" title="Editar notas">
                                                <EditIcon/>
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {!hasInfo && !onUpdateNotes && (
                            <p className="text-sm text-gray-500 italic md:col-span-2">No hay información adicional para este contrato.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContractInfoCard;