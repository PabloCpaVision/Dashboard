import React, { useState, useMemo } from 'react';
import { Client, DocumentStatus } from '../types';
import DocumentTypeIcon from './DocumentTypeIcon';
import StatusIndicator from './StatusIndicator';

interface MissingDocumentInfo {
  docId: string;
  docName: string;
  docStatus: DocumentStatus;
  dueDate: string;
  clientName: string;
  invoiceNumber: string;
}

interface MissingDocumentsSummaryProps {
  clients: Client[];
}

const MissingDocumentsSummary: React.FC<MissingDocumentsSummaryProps> = ({ clients }) => {
    const [selectedClientFilter, setSelectedClientFilter] = useState<string>('all');

    const clientsWithMissingDocs = useMemo(() => {
        const clientMap = new Map<string, { id: string; name: string }>();
        clients.forEach(client => {
            const hasMissing = client.contracts.some(contract =>
                contract.invoices.some(invoice =>
                    invoice.documents.some(doc =>
                        doc.status === DocumentStatus.PENDING || doc.status === DocumentStatus.OVERDUE
                    )
                )
            );
            if (hasMissing) {
                clientMap.set(client.id, { id: client.id, name: client.name });
            }
        });
        return Array.from(clientMap.values()).sort((a,b) => a.name.localeCompare(b.name));
    }, [clients]);
    
    const filteredMissingDocuments = useMemo(() => {
        const allMissing: MissingDocumentInfo[] = [];

        const clientsToProcess = selectedClientFilter === 'all'
            ? clients
            : clients.filter(c => c.id === selectedClientFilter);

        clientsToProcess.forEach(client => {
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
    }, [clients, selectedClientFilter]);

    const hasAnyMissingDocuments = useMemo(() => clientsWithMissingDocs.length > 0, [clientsWithMissingDocs]);

    return (
        <div className="bg-gray-800/40 border border-gray-700/50 rounded-xl">
            {hasAnyMissingDocuments && (
                <div className="p-3 border-b border-gray-700/50">
                    <div className="flex items-center gap-2 flex-wrap">
                        <button
                            onClick={() => setSelectedClientFilter('all')}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${selectedClientFilter === 'all' ? 'bg-cyan-500 text-white shadow' : 'bg-gray-700/60 hover:bg-gray-700 text-gray-300'}`}
                        >
                            Todos
                        </button>
                        {clientsWithMissingDocs.map(client => (
                            <button
                                key={client.id}
                                onClick={() => setSelectedClientFilter(client.id)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${selectedClientFilter === client.id ? 'bg-cyan-500 text-white shadow' : 'bg-gray-700/60 hover:bg-gray-700 text-gray-300'}`}
                            >
                                {client.name}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {filteredMissingDocuments.length === 0 ? (
                <div className="p-6 flex flex-col items-center justify-center text-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-green-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="text-base font-semibold text-green-400">¡Todo en orden!</h3>
                    <p className="mt-1 text-xs">
                        {selectedClientFilter === 'all'
                            ? 'No se encontraron documentos pendientes o vencidos.'
                            : 'Este cliente no tiene documentos pendientes o vencidos.'
                        }
                    </p>
                </div>
            ) : (
                <div className="max-h-72 overflow-y-auto">
                    <ul className="divide-y divide-gray-800">
                        {filteredMissingDocuments.map(item => (
                            <li key={item.docId} className="flex items-center justify-between p-3 hover:bg-gray-800/60 transition-colors">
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
                                    <p className="font-mono text-gray-300" title={`Vencimiento: ${item.dueDate}`}>{item.dueDate}</p>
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