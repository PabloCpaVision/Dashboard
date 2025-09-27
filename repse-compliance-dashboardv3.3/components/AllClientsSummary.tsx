import React from 'react';
import { Client, DocumentStatus } from '../types';
import StatusSemaphore from './StatusSemaphore';

interface AllClientsSummaryProps {
  clients: Client[];
  onSelectClient: (clientId: string) => void;
  onViewContracts: (clientId: string) => void;
  onViewInvoices: (clientId: string) => void;
  onViewPendingInvoices: (clientId: string) => void;
}

const AllClientsSummary: React.FC<AllClientsSummaryProps> = ({ clients, onSelectClient, onViewContracts, onViewInvoices, onViewPendingInvoices }) => {
  return (
    <div className="bg-gray-800/40 rounded-xl shadow-lg border border-gray-700/50 overflow-hidden">
      <div className="p-6">
        <h2 className="text-2xl font-semibold text-white">Resumen de Todos los Clientes</h2>
        <p className="text-gray-400 mt-1">Vista general del estado de cumplimiento y financiero de todos los clientes.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-800">
            <tr>
              <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-300 sm:pl-6">Cliente</th>
              <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-gray-300">Contratos</th>
              <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-gray-300">Facturas</th>
              <th scope="col" className="px-3 py-3.5 text-right text-sm font-semibold text-gray-300">Monto Facturado</th>
              <th scope="col" className="px-3 py-3.5 text-right text-sm font-semibold text-gray-300">Monto Pagado</th>
              <th scope="col" className="px-3 py-3.5 text-right text-sm font-semibold text-gray-300">Monto Pendiente</th>
              <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-gray-300">Facturas con Pendientes</th>
              <th scope="col" className="px-3 py-3.5 text-right text-sm font-semibold text-gray-300">Saldo Pendiente (Doc. Pend.)</th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Estatus General de Documentos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800 bg-gray-900/50">
            {clients.map((client) => {
              const allInvoices = client.contracts.flatMap(c => c.invoices);
              const allDocuments = allInvoices.flatMap(inv => inv.documents);
              
              const totalInvoiced = allInvoices.reduce((sum, inv) => sum + inv.amount, 0);
              const totalPaid = allInvoices.reduce((clientSum, inv) => {
                  const invoicePaidAmount = inv.payments?.reduce((invoiceSum, payment) => invoiceSum + payment.amount, 0) || 0;
                  return clientSum + invoicePaidAmount;
              }, 0);
              const totalPending = totalInvoiced - totalPaid;

              const nonCompliantInvoices = allInvoices.filter(invoice =>
                invoice.documents.some(doc => doc.status !== DocumentStatus.COMPLETED)
              );
              const nonCompliantInvoicesCount = nonCompliantInvoices.length;

              const pendingBalanceForNonCompliant = nonCompliantInvoices.reduce((sum, invoice) => {
                  const invoicePaidAmount = invoice.payments?.reduce((paymentSum, payment) => paymentSum + payment.amount, 0) || 0;
                  const invoicePendingAmount = invoice.amount - invoicePaidAmount;
                  return sum + invoicePendingAmount;
              }, 0);


              return (
                <tr 
                    key={client.id} 
                    className="hover:bg-gray-800/60 transition-colors duration-150"
                >
                  <td 
                    onClick={() => onSelectClient(client.id)}
                    className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-white sm:pl-6 cursor-pointer"
                    title={`Ver detalles de ${client.name}`}
                  >
                    {client.name}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300 text-center">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onViewContracts(client.id);
                        }}
                        className="text-cyan-400 hover:text-cyan-300 hover:underline font-semibold"
                        title={`Ver contratos de ${client.name}`}
                    >
                        {client.contracts.length}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300 text-center">
                     <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onViewInvoices(client.id);
                        }}
                        className="text-cyan-400 hover:text-cyan-300 hover:underline font-semibold"
                        title={`Ver facturas de ${client.name}`}
                    >
                        {allInvoices.length}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-cyan-300 font-mono text-right">
                    {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(totalInvoiced)}
                  </td>
                   <td className="whitespace-nowrap px-3 py-4 text-sm text-green-300 font-mono text-right">
                    {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(totalPaid)}
                  </td>
                   <td className="whitespace-nowrap px-3 py-4 text-sm text-yellow-300 font-mono text-right">
                    {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(totalPending)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-center">
                    {nonCompliantInvoicesCount > 0 ? (
                      <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onViewPendingInvoices(client.id);
                        }}
                        className="font-bold text-red-400 hover:text-red-300 hover:underline"
                        title={`Ver ${nonCompliantInvoicesCount} facturas con documentos pendientes de ${client.name}`}
                      >
                        {nonCompliantInvoicesCount}
                      </button>
                    ) : (
                      <span className="text-gray-300">0</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-red-400 font-mono font-semibold text-right">
                    {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(pendingBalanceForNonCompliant)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300">
                    <StatusSemaphore documents={allDocuments} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllClientsSummary;