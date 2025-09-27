import React, { useState } from 'react';
import { Client, Contract, RelatedDocument, RelatedDocumentType } from '../types';
import ContractManager from './ContractManager';
import StatusSemaphore from './StatusSemaphore';

interface ContractAccordionItemProps {
  contract: Contract;
  client: Client;
  onUpdateDocumentDetails: (contractId: string, documentId: string, details: Partial<Pick<RelatedDocument, 'name' | 'type' | 'startDate' | 'endDate'>>) => void;
}

const ContractAccordionItem: React.FC<ContractAccordionItemProps> = ({ contract, client, onUpdateDocumentDetails }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const allDocuments = contract.invoices.flatMap(inv => inv.documents);

  return (
    <div className="bg-gray-800/40 rounded-xl shadow-lg border border-gray-700/50 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-800/60 transition-colors"
        aria-expanded={isOpen}
        aria-controls={`contract-content-${contract.id}`}
      >
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-white">{contract.name}</h3>
          <div className="mt-2">
            <StatusSemaphore documents={allDocuments} />
          </div>
        </div>
        <div className="ml-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-6 w-6 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </button>
      <div
        id={`contract-content-${contract.id}`}
        className={`transition-all duration-500 ease-in-out overflow-hidden ${isOpen ? 'max-h-[2000px]' : 'max-h-0'}`}
      >
        <ContractManager contract={contract} client={client} onAddContract={() => {}} onUpdateDocumentDetails={onUpdateDocumentDetails} />
      </div>
    </div>
  );
};

export default ContractAccordionItem;