import React, { useState, useEffect } from 'react';
import { Proposal, Contract } from '../types';

interface LinkProposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (proposalId: string, contractId: string) => void;
  proposal: Proposal | null;
  contracts: Contract[];
}

const LinkProposalModal: React.FC<LinkProposalModalProps> = ({ isOpen, onClose, onConfirm, proposal, contracts }) => {
  const [selectedContractId, setSelectedContractId] = useState('');

  useEffect(() => {
    if (proposal && contracts.length > 0) {
      setSelectedContractId(proposal.linkedContractId || '');
    } else {
        setSelectedContractId('');
    }
  }, [proposal, contracts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (proposal && selectedContractId) {
      onConfirm(proposal.id, selectedContractId);
    }
  };

  if (!isOpen || !proposal) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-md m-4 p-6 border border-gray-700"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold text-white mb-2">Vincular Propuesta</h2>
        <p className="text-gray-400 mb-4">Vincular "<span className="font-semibold text-gray-200">{proposal.name}</span>" a un contrato.</p>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="contractSelect" className="block text-sm font-medium text-gray-300 mb-1">
              Seleccione un Contrato
            </label>
            <select
              id="contractSelect"
              value={selectedContractId}
              onChange={(e) => setSelectedContractId(e.target.value)}
              className="block w-full rounded-md border-0 bg-white/5 py-2 pl-3 pr-10 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 transition-all duration-150"
            >
              <option value="">-- Elija un contrato --</option>
              {contracts.map((contract) => (
                <option key={contract.id} value={contract.id} className="bg-gray-800">
                  {contract.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-6 flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-gray-300 bg-gray-700/50 hover:bg-gray-700 rounded-md transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!selectedContractId}
              className="px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Vincular Contrato
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LinkProposalModal;
