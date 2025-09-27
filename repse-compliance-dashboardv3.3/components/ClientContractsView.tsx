import React from 'react';
import { Client, RelatedDocumentType, RelatedDocument } from '../types';
import ContractAccordionItem from './ContractAccordionItem';

interface ClientContractsViewProps {
  client: Client;
  onBack: () => void;
  onUpdateDocumentDetails: (contractId: string, documentId: string, details: Partial<Pick<RelatedDocument, 'name' | 'type' | 'startDate' | 'endDate'>>) => void;
}

const ClientContractsView: React.FC<ClientContractsViewProps> = ({ client, onBack, onUpdateDocumentDetails }) => {
  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-gray-700/50">
        <div>
          <button onClick={onBack} className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-2 mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver al Resumen
          </button>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Contratos de: <span className="text-cyan-300">{client.name}</span>
          </h1>
          <p className="mt-1 text-gray-400">
            Visualiza y administra los documentos de todos los contratos del cliente.
          </p>
        </div>
      </header>
      
      <section className="space-y-4">
        {client.contracts.length > 0 ? (
          client.contracts.map((contract) => (
            <ContractAccordionItem key={contract.id} contract={contract} client={client} onUpdateDocumentDetails={onUpdateDocumentDetails} />
          ))
        ) : (
          <div className="text-center py-20 px-6 bg-gray-800/40 rounded-xl border border-gray-700/50">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-300">Sin Contratos</h3>
            <p className="mt-1 text-sm text-gray-500">Este cliente no tiene contratos registrados.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default ClientContractsView;