import React, { useState, useEffect } from 'react';
import { ContactPerson, Contract } from '../types';

interface LinkContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (contactId: string, contractIds: string[]) => void;
  contact: ContactPerson | null;
  contracts: Contract[];
}

const LinkContactModal: React.FC<LinkContactModalProps> = ({ isOpen, onClose, onConfirm, contact, contracts }) => {
  const [selectedContractIds, setSelectedContractIds] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen && contact) {
      setSelectedContractIds(contact.linkedContracts?.map(lc => lc.contractId) || []);
    }
  }, [isOpen, contact]);

  const handleCheckboxChange = (contractId: string) => {
    setSelectedContractIds(prev =>
      prev.includes(contractId)
        ? prev.filter(id => id !== contractId)
        : [...prev, contractId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contact) {
      onConfirm(contact.id, selectedContractIds);
    }
  };

  if (!isOpen || !contact) {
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
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-lg m-4 p-6 border border-gray-700"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold text-white mb-2">Vincular Contacto a Contratos</h2>
        <p className="text-gray-400 mb-4">
          Selecciona los contratos para <span className="font-semibold text-gray-200">{contact.name}</span>.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="max-h-64 overflow-y-auto space-y-3 pr-2">
            {contracts.length > 0 ? (
              contracts.map(contract => (
                <label
                  key={contract.id}
                  className="flex items-center p-3 rounded-md bg-gray-900/50 hover:bg-gray-900 transition-colors cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedContractIds.includes(contract.id)}
                    onChange={() => handleCheckboxChange(contract.id)}
                    className="h-5 w-5 rounded border-gray-600 bg-gray-700 text-cyan-500 focus:ring-cyan-600"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-200">{contract.name}</span>
                </label>
              ))
            ) : (
              <p className="text-sm text-gray-500 italic text-center py-4">No hay contratos disponibles para vincular.</p>
            )}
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
              className="px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors"
            >
              Guardar Vínculos
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LinkContactModal;