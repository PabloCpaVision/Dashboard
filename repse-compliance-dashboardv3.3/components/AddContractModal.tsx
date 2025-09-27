import React, { useState, useEffect } from 'react';

interface AddContractModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (contractName: string) => void;
}

const AddContractModal: React.FC<AddContractModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [contractName, setContractName] = useState('');

  useEffect(() => {
    if (isOpen) {
      setContractName('');
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contractName.trim()) {
      onAdd(contractName.trim());
    }
  };

  if (!isOpen) {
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
        <h2 className="text-xl font-semibold text-white mb-4">Agregar Nuevo Contrato</h2>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="contractName" className="block text-sm font-medium text-gray-300 mb-1">
              Nombre del Contrato
            </label>
            <input
              type="text"
              id="contractName"
              value={contractName}
              onChange={(e) => setContractName(e.target.value)}
              className="block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 transition-all duration-150"
              placeholder="Ej. Contrato de Mantenimiento 2025"
              autoFocus
            />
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
              disabled={!contractName.trim()}
              className="px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Agregar Contrato
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddContractModal;
