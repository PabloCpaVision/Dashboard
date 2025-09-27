import React, { useState, useEffect } from 'react';
import { RelatedDocument, RelatedDocumentType } from '../types';
import { formatDate, formatDateForInput } from '../utils';

const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);

const SaveIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const CancelIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

interface DocumentViewerModalProps {
    document: (RelatedDocument & { isEditable: boolean }) | null;
    onClose: () => void;
    onSave: (documentId: string, newDetails: { name: string; type: RelatedDocumentType; startDate: string; endDate: string }) => void;
}

const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({ document, onClose, onSave }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState('');
    const [editedType, setEditedType] = useState<RelatedDocumentType>(RelatedDocumentType.ANEXO);
    const [editedStartDate, setEditedStartDate] = useState('');
    const [editedEndDate, setEditedEndDate] = useState('');


    useEffect(() => {
        if (document) {
            setEditedName(document.name);
            setEditedType(document.type);
            setEditedStartDate(document.startDate);
            setEditedEndDate(document.endDate);
            setIsEditing(false); // Reset editing state when document changes
        }
    }, [document]);

    if (!document) return null;

    const { isEditable } = document;

    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditedName(document.name);
        setEditedType(document.type);
        setEditedStartDate(document.startDate);
        setEditedEndDate(document.endDate);
    };

    const handleSave = () => {
        onSave(document.id, { name: editedName, type: editedType, startDate: editedStartDate, endDate: editedEndDate });
        setIsEditing(false);
    };

    // Dummy URL for all docs for now
    const url = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

    return (
        <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-50 p-4 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <style>{`
                @keyframes fade-in {
                from { opacity: 0; }
                to { opacity: 1; }
                }
                .animate-fade-in {
                animation: fade-in 0.2s ease-out;
                }
            `}</style>
            <div
                className="bg-gray-800 rounded-lg shadow-xl w-full h-full max-w-6xl flex flex-col border border-gray-700"
                onClick={e => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-4 border-b border-gray-700 flex-shrink-0 gap-4">
                    {isEditing ? (
                        <div className="flex-grow grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                            <input
                                type="text"
                                value={editedName}
                                onChange={(e) => setEditedName(e.target.value)}
                                className="block w-full rounded-md border-0 bg-white/5 py-1.5 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-base"
                                autoFocus
                            />
                            <div className="flex items-center gap-2">
                                <label htmlFor="doc-type" className="text-sm text-gray-400">Tipo:</label>
                                <select
                                    id="doc-type"
                                    value={editedType}
                                    onChange={(e) => setEditedType(e.target.value as RelatedDocumentType)}
                                    className="block w-full rounded-md border-0 bg-white/5 py-2 pl-3 pr-8 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm"
                                >
                                    {Object.values(RelatedDocumentType).map(type => (
                                        <option key={type} value={type} className="bg-gray-800">{type}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex items-center gap-2 justify-end">
                                <button onClick={handleSave} title="Guardar Cambios" className="p-2 text-green-400 hover:text-green-300 bg-gray-700 hover:bg-gray-600 rounded-md"><SaveIcon /></button>
                                <button onClick={handleCancel} title="Cancelar" className="p-2 text-red-400 hover:text-red-300 bg-gray-700 hover:bg-gray-600 rounded-md"><CancelIcon /></button>
                            </div>
                            <div className="md:col-span-3 flex items-center gap-2 text-sm text-gray-400">
                                <label htmlFor="start-date">Vigencia:</label>
                                <input id="start-date" type="date" value={formatDateForInput(editedStartDate)} onChange={e => setEditedStartDate(e.target.value)} className="bg-gray-700 text-xs rounded p-1 w-32 focus:ring-1 focus:ring-cyan-500 focus:outline-none" />
                                <span>&rarr;</span>
                                <input aria-label="End Date" type="date" value={formatDateForInput(editedEndDate)} onChange={e => setEditedEndDate(e.target.value)} className="bg-gray-700 text-xs rounded p-1 w-32 focus:ring-1 focus:ring-cyan-500 focus:outline-none" />
                            </div>
                        </div>
                    ) : (
                        <div className="flex-grow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 min-w-0">
                          <div className='min-w-0'>
                            <h3 className="text-lg font-semibold text-white truncate" title={document.name}>{document.name}</h3>
                             <p className="text-sm text-gray-400 font-mono">
                                Vigencia: {formatDate(document.startDate)} &rarr; {formatDate(document.endDate)}
                            </p>
                          </div>
                          <div className="flex items-center gap-4 flex-shrink-0">
                            <span className="text-xs font-medium bg-gray-700 text-gray-300 px-2 py-1 rounded-full">{document.type}</span>
                            {isEditable && (
                                <button onClick={handleEdit} className="p-2 text-gray-400 hover:text-cyan-300 bg-gray-700 hover:bg-gray-600 rounded-md" title="Editar documento"><EditIcon /></button>
                            )}
                           </div>
                        </div>
                    )}
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors flex-shrink-0"
                        title="Cerrar visor"
                        aria-label="Cerrar"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </header>
                <div className="flex-grow p-2 bg-gray-900/50 rounded-b-lg">
                    <iframe
                        src={url}
                        className="w-full h-full border-0 rounded-b-lg"
                        title="Visor de Documento"
                    />
                </div>
            </div>
        </div>
    );
};

export default DocumentViewerModal;