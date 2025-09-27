import React, { useState, useMemo } from 'react';
import { UploadLogEntry, DocumentStatus } from '../types';
import { formatTimestamp } from '../utils';
import DocumentTypeIcon from './DocumentTypeIcon';
import LogDocumentTypeFilter from './LogDocumentTypeFilter';
import { getDocumentTypeKey } from './documentTypes';
import DocumentViewerModal from './DocumentViewerModal';

const ChevronDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
);

const NoteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-5-5h11.5a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2h10l5 5L18 18z" />
    </svg>
);

const SatIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5h1.586a1 1 0 01.707.293l2.414 2.414a1 1 0 01.293.707V21H9z" />
    </svg>
);


interface UploadLogViewProps {
  logEntries: UploadLogEntry[];
  onBack: () => void;
}

const UploadLogView: React.FC<UploadLogViewProps> = ({ logEntries, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [docTypeFilter, setDocTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Exitosa' | 'Fallida'>('all');
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [viewingDocument, setViewingDocument] = useState<{ url: string; name: string } | null>(null);


  const filteredLogEntries = useMemo(() => {
    let logs = logEntries;

    // Filter by status
    if (statusFilter !== 'all') {
      logs = logs.filter(log => log.status === statusFilter);
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const lowercasedFilter = searchTerm.toLowerCase();
      logs = logs.filter(log =>
        log.fileName.toLowerCase().includes(lowercasedFilter) ||
        log.clientName.toLowerCase().includes(lowercasedFilter)
      );
    }
    
    // Filter by document type
    if (docTypeFilter !== 'all') {
        logs = logs.filter(log => getDocumentTypeKey(log.fileName) === docTypeFilter);
    }

    return logs;
  }, [logEntries, searchTerm, docTypeFilter, statusFilter]);

  const toggleRow = (logId: string) => {
    setExpandedRowId(currentId => (currentId === logId ? null : logId));
  };


  return (
    <div className="space-y-6">
      {viewingDocument && (
        <DocumentViewerModal
          url={viewingDocument.url}
          fileName={viewingDocument.name}
          onClose={() => setViewingDocument(null)}
        />
      )}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-gray-700/50">
        <div>
          <button onClick={onBack} className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-2 mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver al Dashboard
          </button>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Bitácora de Carga de Documentos
          </h1>
          <p className="mt-1 text-gray-400">
            Historial de todos los archivos subidos al sistema.
          </p>
        </div>
      </header>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative flex-grow w-full">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
                <input
                    type="text"
                    placeholder="Buscar por archivo o cliente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full rounded-md border-0 bg-white/5 py-2.5 pl-10 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 transition-all duration-150"
                    aria-label="Buscar en bitácora"
                />
            </div>
            <div className="flex-shrink-0 flex items-center gap-2 p-1 bg-gray-900/50 rounded-lg">
                <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${statusFilter === 'all' ? 'bg-cyan-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                >
                    Todos
                </button>
                <button
                    onClick={() => setStatusFilter('Exitosa')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${statusFilter === 'Exitosa' ? 'bg-green-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                >
                    Exitosa
                </button>
                <button
                    onClick={() => setStatusFilter('Fallida')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${statusFilter === 'Fallida' ? 'bg-red-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                >
                    Fallida
                </button>
            </div>
        </div>
        <LogDocumentTypeFilter
            logEntries={logEntries}
            activeFilter={docTypeFilter}
            onFilterChange={setDocTypeFilter}
        />
      </div>
      
      <section className="bg-gray-800/40 rounded-xl shadow-lg border border-gray-700/50 overflow-hidden">
        {logEntries.length > 0 ? (
          filteredLogEntries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-800">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-300 sm:pl-6">Archivo</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Usuario</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Fecha y Hora</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Cliente</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Contrato / Factura</th>
                    <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-gray-300">Estado</th>
                    <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800 bg-gray-900/50">
                  {filteredLogEntries.slice().reverse().map((log) => (
                    <React.Fragment key={log.id}>
                        <tr className="hover:bg-gray-800/60 transition-colors duration-150">
                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-white sm:pl-6">
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => { if (log.url) setViewingDocument({ url: log.url, name: log.fileName }) }}
                                        disabled={!log.url}
                                        className="flex items-center gap-3 group disabled:cursor-not-allowed"
                                        title={log.url ? `Ver documento ${log.fileName}` : 'Documento no disponible para visualización'}
                                    >
                                        <DocumentTypeIcon
                                            name={log.fileName}
                                            status={log.status === 'Exitosa' ? DocumentStatus.COMPLETED : DocumentStatus.OVERDUE}
                                            size="sm"
                                        />
                                        <span className={log.url ? "group-hover:text-cyan-300 group-hover:underline transition-colors" : "text-gray-400"}>
                                            {log.fileName}
                                        </span>
                                    </button>
                                {log.source === 'SAT' && (
                                    <span title="Cargado automáticamente desde SAT">
                                        <SatIcon />
                                    </span>
                                )}
                                {log.notes && (
                                    <span className="text-yellow-500" title="Este documento tenía una nota asociada.">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    </span>
                                )}
                                </div>
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300">{log.user}</td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-400 font-mono">{formatTimestamp(log.timestamp)}</td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300">{log.clientName}</td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-400">
                                <div className="flex flex-col">
                                    <span>{log.contractName}</span>
                                    <span className="text-xs text-gray-500 font-mono">{log.invoiceNumber}</span>
                                </div>
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-center">
                                {log.status === 'Exitosa' ? (
                                <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full bg-green-500/10 text-green-300">
                                    {log.status}
                                </span>
                                ) : (
                                <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full bg-red-500/10 text-red-300">
                                    {log.status}
                                </span>
                                )}
                            </td>
                            <td className="whitespace-nowrap py-4 pl-3 pr-4 text-center text-sm font-medium sm:pr-6">
                                {log.notes && (
                                    <button
                                    onClick={() => toggleRow(log.id)}
                                    className="p-1.5 rounded-full hover:bg-gray-700 text-gray-400 transition-transform duration-300"
                                    title={expandedRowId === log.id ? "Ocultar nota" : "Mostrar nota"}
                                    aria-expanded={expandedRowId === log.id}
                                    >
                                        <div className={`transition-transform duration-300 ${expandedRowId === log.id ? 'rotate-180' : ''}`}>
                                            <ChevronDownIcon />
                                        </div>
                                    </button>
                                )}
                            </td>
                        </tr>
                        {expandedRowId === log.id && log.notes && (
                            <tr className="bg-gray-800/70">
                                <td colSpan={7} className="p-4 border-l-4 border-yellow-500">
                                    <div className="flex items-start gap-3 ml-6">
                                        <NoteIcon />
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-300 mb-1">Nota del Documento Original</h4>
                                            <p className="text-sm text-gray-300 italic whitespace-pre-wrap">{log.notes}</p>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-20 px-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <h3 className="mt-2 text-lg font-medium text-gray-300">Sin Resultados</h3>
              <p className="mt-1 text-sm text-gray-500">No se encontraron registros que coincidan con los filtros actuales.</p>
            </div>
          )
        ) : (
          <div className="text-center py-20 px-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-300">Bitácora Vacía</h3>
            <p className="mt-1 text-sm text-gray-500">No se han registrado cargas de documentos todavía.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default UploadLogView;
