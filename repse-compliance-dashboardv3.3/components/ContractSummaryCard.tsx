import React, { useMemo } from 'react';
import { Contract, InvoicePaymentStatus } from '../types';
import StatusSemaphore from './StatusSemaphore';

interface ContractSummaryCardProps {
  contract: Contract;
  onSelect: (id: string) => void;
  isActive: boolean;
  onDeleteRequest: (contractId: string) => void;
}

const ContractSummaryCard: React.FC<ContractSummaryCardProps> = ({ contract, onSelect, isActive, onDeleteRequest }) => {

  const summary = useMemo(() => {
    const allDocuments = contract.invoices.flatMap(inv => inv.documents);
    const paidInvoices = contract.invoices.filter(inv => inv.paymentStatus === InvoicePaymentStatus.PAID).length;
    const totalAmount = contract.invoices.reduce((sum, inv) => sum + inv.amount, 0);

    return {
      totalInvoices: contract.invoices.length,
      paidInvoices,
      pendingInvoices: contract.invoices.length - paidInvoices,
      allDocuments,
      totalAmount
    };
  }, [contract]);
  
  const isDeletable = useMemo(() => {
    return contract.invoices.length === 0 && (!contract.relatedDocuments || contract.relatedDocuments.length === 0);
  }, [contract]);

  const activeClasses = isActive
    ? 'bg-cyan-500/20 border-cyan-400 ring-2 ring-cyan-400'
    : 'bg-gray-800/60 border-gray-700 hover:border-gray-600 hover:bg-gray-800/80';
    
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDeleteRequest(contract.id);
  };

  return (
    <button
      onClick={() => onSelect(contract.id)}
      className={`w-full text-left p-5 rounded-lg border transition-all duration-200 relative group ${activeClasses}`}
    >
      {isDeletable && (
        <button
          onClick={handleDeleteClick}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/40 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity duration-200 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-red-400"
          aria-label={`Eliminar contrato ${contract.name}`}
          title="Eliminar contrato"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
      <div className="flex flex-col h-full">
        <h3 className="text-lg font-semibold text-white">{contract.name}</h3>
        
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div className="text-gray-400">Facturas Totales:</div>
          <div className="text-gray-200 font-medium text-right">{summary.totalInvoices}</div>
          
          <div className="text-gray-400">Facturas Pagadas:</div>
          <div className="text-green-400 font-medium text-right">{summary.paidInvoices}</div>

          <div className="text-gray-400">Monto Facturado:</div>
           <div className="text-cyan-300 font-mono text-right">
             {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(summary.totalAmount)}
           </div>
        </div>

        <div className="mt-auto pt-4">
          <div className="text-xs text-gray-400 mb-1.5">Estatus General de Documentos</div>
          <StatusSemaphore documents={summary.allDocuments} />
        </div>
      </div>
    </button>
  );
};

export default ContractSummaryCard;