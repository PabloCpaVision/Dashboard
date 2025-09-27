import React from 'react';

interface ContractLinkProps {
  contractId: string;
  contractName?: string;
  onSelectContract: (contractId: string) => void;
}

const ContractLink: React.FC<ContractLinkProps> = ({ contractId, contractName, onSelectContract }) => {
  return (
    <button
        onClick={() => onSelectContract(contractId)}
        className="flex items-center gap-2 max-w-[200px] text-left group"
        title={`Ver detalles del contrato ${contractName}`}
    >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500 flex-shrink-0 group-hover:text-cyan-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
        <span className="truncate text-gray-400 group-hover:text-cyan-300 group-hover:underline transition-colors" title={contractName}>
            {contractName}
        </span>
    </button>
  );
};

export default ContractLink;
