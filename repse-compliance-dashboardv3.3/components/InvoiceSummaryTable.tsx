import React from 'react';
import { Invoice } from '../types';
import StatusSemaphore from './StatusSemaphore';
import PaymentStatusBadge from './PaymentStatusBadge';
import ContractLink from './ContractLink';
import { formatDate } from '../utils';

interface InvoiceSummaryTableProps {
  invoices: (Invoice & { contractName?: string; contractId?: string; })[];
  onSelectInvoice: (id: string) => void;
  showContractName?: boolean;
  onSelectContract?: (contractId: string) => void;
}

const InvoiceSummaryTable: React.FC<InvoiceSummaryTableProps> = ({ invoices, onSelectInvoice, showContractName = false, onSelectContract }) => {
    if (invoices.length === 0) {
        return (
          <div className="text-center py-16 px-6">
             <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-300">No hay facturas</h3>
            <p className="mt-1 text-sm text-gray-500">No se encontraron facturas con los filtros seleccionados.</p>
          </div>
        );
    }
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead className="bg-gray-800">
          <tr>
            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-300 sm:pl-6">Factura y Detalles</th>
            {showContractName && (
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">
                    Contrato
                </th>
            )}
            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Estatus de Pago</th>
            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Pagos Efectuados</th>
            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Estatus General de Documentos</th>
            <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
              <span className="sr-only">Ver Detalles</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800 bg-gray-900/50">
          {invoices.map((invoice) => (
            <tr key={invoice.id} className="hover:bg-gray-800/60 transition-colors duration-150">
              <td className="whitespace-nowrap py-3 pl-4 pr-3 text-sm sm:pl-6">
                <div className="flex items-center gap-6">
                  <div className="font-medium text-white">{invoice.number}</div>
                  <div className="border border-gray-700/50 rounded-md p-2 bg-gray-900/30 text-xs shadow-inner">
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                      <div className="text-gray-400">Emisión:</div>
                      <div className="text-gray-200 font-mono text-right">{formatDate(invoice.issueDate)}</div>
                      
                      <div className="text-gray-400">Servicio:</div>
                      <div className="text-gray-200 font-mono text-right">{formatDate(invoice.serviceStartDate)} - {formatDate(invoice.serviceEndDate)}</div>
                    </div>
                    <div className="border-t border-gray-700/50 my-1.5"></div>
                    <div className="grid grid-cols-2 gap-x-2 items-center">
                       <div className="text-gray-400">Monto:</div>
                       <div className="text-cyan-400 font-semibold font-mono text-right text-sm">
                         {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(invoice.amount)}
                       </div>
                    </div>
                  </div>
                </div>
              </td>
              {showContractName && (
                <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-400">
                    {onSelectContract && invoice.contractId ? (
                        <ContractLink
                          contractId={invoice.contractId}
                          contractName={invoice.contractName}
                          onSelectContract={onSelectContract}
                        />
                    ) : (
                         <div className="flex items-center gap-2 max-w-[200px]">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                            <span className="truncate" title={invoice.contractName}>{invoice.contractName}</span>
                        </div>
                    )}
                </td>
              )}
              <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-300">
                <PaymentStatusBadge status={invoice.paymentStatus} />
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-300">
                {invoice.payments && invoice.payments.length > 0 ? (
                    <ul className="space-y-1 text-xs">
                        {invoice.payments.map((payment, index) => (
                            <li key={index} className="flex justify-between items-center gap-2 font-mono bg-gray-800/50 rounded-md p-1">
                                <span className="text-gray-400 pl-1">{formatDate(payment.date)}</span>
                                <span className="font-semibold text-green-300 bg-green-500/20 px-2 py-0.5 rounded">
                                    {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(payment.amount)}
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <span className="text-xs text-gray-500 italic">Sin pagos registrados</span>
                )}
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-300">
                <StatusSemaphore documents={invoice.documents} />
              </td>
              <td className="whitespace-nowrap py-3 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                <button
                  onClick={() => onSelectInvoice(invoice.id)}
                  className="text-cyan-400 hover:text-cyan-300 font-semibold"
                >
                  Ver Detalles &rarr;
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InvoiceSummaryTable;