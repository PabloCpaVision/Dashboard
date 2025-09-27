import React, { useState, useEffect } from 'react';
import { Invoice } from '../types';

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


interface InvoiceNotesProps {
    invoice: Invoice;
    onUpdateNote: (invoiceId: string, note: string) => void;
}

const InvoiceNotes: React.FC<InvoiceNotesProps> = ({ invoice, onUpdateNote }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState('');

    useEffect(() => {
        setEditText(invoice.notes || '');
        setIsEditing(false); // Reset editing state when invoice changes
    }, [invoice]);


    const handleEdit = () => {
        setEditText(invoice.notes || '');
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
    };

    const handleSave = () => {
        onUpdateNote(invoice.id, editText);
        setIsEditing(false);
    };

    return (
        <div className="bg-gray-900/50 p-4 rounded-lg">
            <div className="flex items-start gap-3">
                <div className="flex-shrink-0 bg-gray-700/50 rounded-md p-2 text-cyan-400 mt-0.5">
                    <NotesIcon />
                </div>
                <div className="flex-grow">
                    <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Notas de la Factura</h3>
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
                                {invoice.notes || 'Sin notas para esta factura...'}
                            </p>
                            <button onClick={handleEdit} className="p-1 text-gray-500 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" title="Editar notas">
                                <EditIcon/>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default InvoiceNotes;
