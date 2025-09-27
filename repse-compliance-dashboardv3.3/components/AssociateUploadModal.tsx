import React, { useState, useEffect, useMemo } from 'react';
import { Client, Contract, Invoice } from '../types';

interface AssociateUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (files: File[], clientId: string, contractId: string, invoiceId: string) => void;
  files: File[] | null;
  clients: Client[];
}

const AssociateUploadModal: React.FC<AssociateUploadModalProps> = ({ isOpen, onClose, onConfirm, files, clients }) => {
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedContractId, setSelectedContractId] = useState('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState('');

  useEffect(() => {
    if (isOpen) {
      // Reset form on open
      setSelectedClientId('');
      setSelectedContractId('');
      setSelectedInvoiceId('');
    }
  }, [isOpen]);

  const selectedClient = useMemo(() => clients.find(c => c.id === selectedClientId), [clients, selectedClientId]);
  const availableContracts = useMemo(() => selectedClient?.contracts || [], [selectedClient]);
  const selectedContract = useMemo(() => availableContracts.find(c => c.id === selectedContractId), [availableContracts, selectedContractId]);
  const availableInvoices = useMemo(() => selectedContract?.invoices || [], [selectedContract]);

  // Reset contract selection if client changes
  useEffect(() => {
    setSelectedContractId('');
    setSelectedInvoiceId('');
  }, [selectedClientId]);

  // Reset invoice selection if contract changes
  useEffect(() => {
    setSelectedInvoiceId('');
  }, [selectedContractId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (files && selectedClientId && selectedContractId && selectedInvoiceId) {
      onConfirm(files, selectedClientId, selectedContractId, selectedInvoiceId);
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
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-lg m-4 p-6 border border-gray-700"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold text-white mb-2">Asociar Documento</h2>
        <p className="text-gray-400 mb-4">
          Selecciona a dónde pertenece el documento <span className="font-semibold text-gray-200">{files?.[0]?.name}</span>
          {files && files.length > 1 && ` y otros ${files.length - 1} archivos`}.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Client Dropdown */}
          <div>
            <label htmlFor="clientSelect" className="block text-sm font-medium text-gray-300 mb-1">
              Cliente
            </label>
            <select
              id="clientSelect"
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 transition-all duration-150"
              required
            >
              <option value="">-- Seleccionar Cliente --</option>
              {clients.map(client => (
                <option key={client.id} value={client.id} className="bg-gray-800">{client.name}</option>
              ))}
            </select>
          </div>

          {/* Contract Dropdown */}
          <div>
            <label htmlFor="contractSelect" className="block text-sm font-medium text-gray-300 mb-1">
              Contrato
            </label>
            <select
              id="contractSelect"
              value={selectedContractId}
              onChange={(e) => setSelectedContractId(e.target.value)}
              className="block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 transition-all duration-150 disabled:opacity-50"
              disabled={!selectedClientId}
              required
            >
              <option value="">-- Seleccionar Contrato --</option>
              {availableContracts.map(contract => (
                <option key={contract.id} value={contract.id} className="bg-gray-800">{contract.name}</option>
              ))}
            </select>
          </div>

          {/* Invoice Dropdown */}
          <div>
            <label htmlFor="invoiceSelect" className="block text-sm font-medium text-gray-300 mb-1">
              Factura
            </label>
            <select
              id="invoiceSelect"
              value={selectedInvoiceId}
              onChange={(e) => setSelectedInvoiceId(e.target.value)}
              className="block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 transition-all duration-150 disabled:opacity-50"
              disabled={!selectedContractId}
              required
            >
              <option value="">-- Seleccionar Factura --</option>
              {availableInvoices.map(invoice => (
                <option key={invoice.id} value={invoice.id} className="bg-gray-800">{invoice.number} ({invoice.issueDate})</option>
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
              disabled={!selectedClientId || !selectedContractId || !selectedInvoiceId}
              className="px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Asociar y Registrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssociateUploadModal;
