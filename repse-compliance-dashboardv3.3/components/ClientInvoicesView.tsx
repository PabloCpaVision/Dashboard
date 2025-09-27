import React, { useState, useMemo } from 'react';
import { Client, DocumentStatus, Invoice } from '../types';
import InvoiceSummaryTable from './InvoiceSummaryTable';
import StatusSummary from './StatusSummary';
import DocumentTable from './DocumentTable';
import DocumentTypeFilter from './DocumentTypeFilter';

interface EnrichedInvoice extends Invoice {
    contractName: string;
    contractId: string;
}

interface ClientInvoicesViewProps {
  client: Client;
  onBack: () => void;
  onViewContract: (contractId: string) => void;
}

const ClientInvoicesView: React.FC<ClientInvoicesViewProps> = ({ client, onBack, onViewContract }) => {
    const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
    const [activeStatusFilter, setActiveStatusFilter] = useState<DocumentStatus | 'all'>('all');
    const [docTypeFilter, setDocTypeFilter] = useState<string | 'all'>('all');

    const invoicesWithContract: EnrichedInvoice[] = useMemo(() => {
        return client.contracts.flatMap(contract =>
            contract.invoices.map(invoice => ({
                ...invoice,
                contractName: contract.name,
                contractId: contract.id,
            }))
        ).sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
    }, [client]);
    
    const selectedInvoice = useMemo(() => {
        if (!selectedInvoiceId) return null;
        const foundInvoice = client.contracts
            .flatMap(c => c.invoices)
            .find(i => i.id === selectedInvoiceId);
        return foundInvoice || null;
    }, [client, selectedInvoiceId]);

    const handleSelectInvoice = (invoiceId: string) => {
        setSelectedInvoiceId(invoiceId);
    };

    const handleBackToInvoices = () => {
        setSelectedInvoiceId(null);
    };

    return (
    <div className="space-y-6">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-gray-700/50">
            <div>
                 <button onClick={selectedInvoice ? handleBackToInvoices : onBack} className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-2 mb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    {selectedInvoice ? 'Volver a Facturas' : 'Volver al Resumen'}
                </button>
                 <h1 className="text-3xl font-bold text-white tracking-tight">
                    {selectedInvoice ? `Factura ${selectedInvoice.number}` : `Facturas de: `}
                    {!selectedInvoice && <span className="text-cyan-300">{client.name}</span>}
                </h1>
                <p className="mt-1 text-gray-400">
                    {selectedInvoice ? 'Visualiza y administra los documentos de la factura.' : 'Listado completo de facturas para el cliente seleccionado.'}
                </p>
            </div>
        </header>
        
        <div className="bg-gray-800/40 rounded-xl shadow-lg border border-gray-700/50 overflow-hidden">
        {selectedInvoice ? (
            <div className="p-6 space-y-6">
                <StatusSummary documents={selectedInvoice.documents} activeFilter={activeStatusFilter} onFilterChange={setActiveStatusFilter} />
                <div className="bg-gray-900/50 p-4 rounded-lg">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                        <h3 className="text-lg font-semibold text-gray-200">Lista de Documentos</h3>
                        <DocumentTypeFilter documents={selectedInvoice.documents} activeFilter={docTypeFilter} onFilterChange={setDocTypeFilter} />
                    </div>
                    <DocumentTable documents={selectedInvoice.documents} activeFilter={activeStatusFilter} docTypeFilter={docTypeFilter} />
                </div>
            </div>
        ) : (
            invoicesWithContract.length > 0 ? (
                <InvoiceSummaryTable 
                    invoices={invoicesWithContract} 
                    onSelectInvoice={handleSelectInvoice}
                    showContractName={true}
                    onSelectContract={onViewContract}
                />
            ) : (
                <div className="text-center py-20 px-6">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <h3 className="mt-2 text-lg font-medium text-gray-300">Sin Facturas</h3>
                    <p className="mt-1 text-sm text-gray-500">Este cliente no tiene facturas registradas.</p>
                </div>
            )
        )}
        </div>
    </div>
    );
};

export default ClientInvoicesView;