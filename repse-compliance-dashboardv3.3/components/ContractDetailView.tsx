import React from 'react';
import { Client, RelatedDocument, RelatedDocumentType } from '../types';
import ContractManager from './ContractManager';

interface ContractDetailViewProps {
  client: Client;
  contractId: string;
  onBack: () => void;
  previousViewName: string | null;
  onUpdateDocumentDetails: (contractId: string, documentId: string, details: Partial<Pick<RelatedDocument, 'name' | 'type' | 'startDate' | 'endDate'>>) => void;
}

const getPreviousViewTitle = (viewName: string | null) => {
    switch(viewName) {
        case 'clientInvoices':
            return 'Volver a Facturas';
        case 'clientPendingInvoices':
            return 'Volver a Facturas con Pendientes';
        default:
            return 'Volver';
    }
}

const ContractDetailView: React.FC<ContractDetailViewProps> = ({ client, contractId, onBack, previousViewName, onUpdateDocumentDetails }) => {
  const contract = client.contracts.find(c => c.id === contractId);

  if (!contract) {
    return (
      <div className="text-center py-20 px-6 bg-gray-800/40 rounded-xl border border-gray-700/50">
        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="mt-2 text-lg font-medium text-red-300">Error</h3>
        <p className="mt-1 text-sm text-gray-500">No se pudo encontrar el contrato solicitado.</p>
        <button onClick={onBack} className="mt-6 px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors">
            {getPreviousViewTitle(previousViewName)}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-gray-700/50">
        <div>
          <button onClick={onBack} className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-2 mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {getPreviousViewTitle(previousViewName)}
          </button>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Administrador de Documentos del Contrato
          </h1>
          <div className="mt-2 text-gray-400 space-y-1">
            <p>
                Cliente: <span className="font-semibold text-gray-200">{client.name}</span>
            </p>
            <p>
                Contrato: <span className="font-semibold text-gray-200">{contract.name}</span>
            </p>
          </div>
        </div>
      </header>
      
      <section className="bg-gray-800/40 rounded-xl shadow-lg border border-gray-700/50 overflow-hidden">
        <ContractManager contract={contract} client={client} onAddContract={() => {}} onUpdateDocumentDetails={onUpdateDocumentDetails} />
      </section>
    </div>
  );
};

export default ContractDetailView;