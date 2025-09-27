
import React, { useMemo, useState } from 'react';
import { Client, DocumentStatus } from '../types';
import DocumentTypeIcon from './DocumentTypeIcon';
import StatusIndicator from './StatusIndicator';
import { formatDate } from '../utils';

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

interface MissingDocumentInfo {
  docId: string;
  docName: string;
  docStatus: DocumentStatus;
  dueDate: string;
  clientName: string;
  invoiceNumber: string;
  clientId: string;
  contractId: string;
  invoiceId: string;
  notes?: string;
}

interface MissingDocumentsSummaryProps {
  clients: Client[];
  onUpdateNote: (clientId: string, contractId: string, invoiceId: string, documentId: string, note: string) => void;
}

const MissingDocumentsSummary: React.FC<MissingDocumentsSummaryProps> = ({ clients, onUpdateNote }) => {
    const [editingDocId, setEditingDocId] = useState<string | null>(null);
    const [editText, setEditText] = useState('');
    
    const missingDocuments = useMemo(() => {
        const allMissing: MissingDocumentInfo[] = [];

        clients.forEach(client => {
            client.contracts.forEach(contract => {
                contract.invoices.forEach(invoice => {
                    invoice.documents.forEach(doc => {
                        if (doc.status === DocumentStatus.PENDING || doc.status === DocumentStatus.OVERDUE) {
                            allMissing.push({
                                docId: doc.id,
                                docName: doc.name,
                                docStatus: doc.status,
                                dueDate: doc.dueDate,
                                clientName: client.name,
                                invoiceNumber: invoice.number,
                                clientId: client.id,
                                contractId: contract.id,
                                invoiceId: invoice.id,
                                notes: doc.notes,
                            });
                        }
                    });
                });
            });
        });
        
        return allMissing.sort((a, b) => {
            if (a.docStatus === DocumentStatus.OVERDUE && b.docStatus !== DocumentStatus.OVERDUE) return -1;
            if (a.docStatus !== DocumentStatus.OVERDUE && b.docStatus === DocumentStatus.OVERDUE) return 1;
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        });
    }, [clients]);

    const handleEditClick = (item: MissingDocumentInfo) => {
        setEditingDocId(item.docId);
        setEditText(item.notes || '');
    };

    const handleCancelEdit = () => {
        setEditingDocId(null);
        setEditText('');
    };

    const handleSaveNote = (item: MissingDocumentInfo) => {
        onUpdateNote(item.clientId, item.contractId, item.invoiceId, item.docId, editText);
        handleCancelEdit();
    };

    return (
        <div className="bg-gray-800/40 border border-gray-700/50 rounded-xl">
            {missingDocuments.length === 0 ? (
                <div className="p-6 flex flex-col items-center justify-center text-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-green-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="text-base font-semibold text-green-400">¡Todo en orden!</h3>
                    <p className="mt-1 text-xs">No se encontraron documentos pendientes o vencidos.</p>
                </div>
            ) : (
                <div className="max-h-96 overflow-y-auto">
                    <ul className="divide-y divide-gray-800">
                        {missingDocuments.map(item => (
                            <li key={item.docId} className="p-3 hover:bg-gray-800/60 transition-colors">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 flex items-center gap-3 min-w-0">
                                        <DocumentTypeIcon name={item.docName} status={item.docStatus} size="sm" />
                                        <div className="min-w-0">
                                            <p className="font-semibold text-white text-sm truncate" title={item.docName}>{item.docName}</p>
                                            <p className="text-xs text-gray-400 truncate" title={`${item.clientName} / Factura: ${item.invoiceNumber}`}>
                                                {item.clientName} / <span className="font-mono text-gray-500">Factura: {item.invoiceNumber}</span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 ml-4 flex flex-col items-end gap-1 text-xs text-right">
                                        <StatusIndicator status={item.docStatus} />
                                        <p className="font-mono text-gray-300" title={`Vencimiento: ${formatDate(item.dueDate)}`}>{formatDate(item.dueDate)}</p>
                                    </div>
                                </div>
                                <div className="mt-2 pl-8 text-sm">
                                    {editingDocId === item.docId ? (
                                        <div>
                                            <textarea
                                                value={editText}
                                                onChange={(e) => setEditText(e.target.value)}
                                                className="w-full bg-gray-700 text-gray-200 rounded-md p-1.5 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                                                rows={2}
                                                autoFocus
                                            />
                                            <div className="flex items-center justify-end gap-2 mt-1">
                                                <button onClick={handleCancelEdit} title="Cancelar" className="p-1 text-gray-400 hover:text-white"><CancelIcon/></button>
                                                <button onClick={() => handleSaveNote(item)} title="Guardar" className="p-1 text-green-400 hover:text-green-300"><SaveIcon/></button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-start justify-between gap-2 group">
                                            <p className="text-gray-300 italic whitespace-pre-wrap flex-grow">
                                                {item.notes || 'Sin notas...'}
                                            </p>
                                            <button onClick={() => handleEditClick(item)} className="p-1 text-gray-500 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <EditIcon/>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default MissingDocumentsSummary;