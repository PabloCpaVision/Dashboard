import React, { useMemo, useState, useEffect } from 'react';
import { Document, DocumentStatus } from '../types';
import StatusIndicator from './StatusIndicator';
import DocumentTypeIcon from './DocumentTypeIcon';
import { formatDate } from '../utils';

// Add icons for note editing
const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);

const SaveIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const CancelIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

interface DocumentTableProps {
    documents: Document[];
    activeFilter: DocumentStatus | 'all';
    docTypeFilter: string | 'all';
}

const docTypeKeywords: { [key: string]: string } = {
    'CSF': 'fiscal',
    'SAT': 'sat',
    'IMSS': 'imss',
    'INFONAVIT': 'infonavit',
    'REPSE': 'repse',
};
const allKeywords = Object.values(docTypeKeywords);

const DocumentTable: React.FC<DocumentTableProps> = ({ documents, activeFilter, docTypeFilter }) => {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  
  useEffect(() => {
    try {
        const savedNotes = localStorage.getItem('document_notes');
        if (savedNotes) {
            setNotes(JSON.parse(savedNotes));
        }
    } catch (error) {
        console.error("Failed to parse notes from localStorage", error);
    }
  }, []);

  const handleEditClick = (doc: Document) => {
    setEditingDocId(doc.id);
    setEditText(notes[doc.id] || '');
  };

  const handleCancelEdit = () => {
    setEditingDocId(null);
    setEditText('');
  };
  
  const handleSaveNote = () => {
    if (!editingDocId) return;

    const newNotes = { ...notes, [editingDocId]: editText };
    setNotes(newNotes);
    localStorage.setItem('document_notes', JSON.stringify(newNotes));
    handleCancelEdit();
  };
  
  const filteredDocuments = useMemo(() => {
    let docs = documents;
    
    // 1. Filter by status
    if (activeFilter !== 'all') {
      docs = docs.filter(doc => doc.status === activeFilter);
    }

    // 2. Filter by document type
    if (docTypeFilter !== 'all') {
        docs = docs.filter(doc => {
            const lowerCaseName = doc.name.toLowerCase();
            if (docTypeFilter === 'OTHER') {
                return !allKeywords.some(kw => lowerCaseName.includes(kw));
            }
            const keyword = docTypeKeywords[docTypeFilter];
            return keyword ? lowerCaseName.includes(keyword) : false;
        });
    }

    return docs;
  }, [documents, activeFilter, docTypeFilter]);
  
  if (documents.length === 0) {
    return (
      <div className="text-center py-16 px-6 bg-gray-900/50">
        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="mt-2 text-lg font-medium text-gray-300">No hay documentos</h3>
        <p className="mt-1 text-sm text-gray-500">No se encontraron documentos asociados a esta factura.</p>
      </div>
    );
  }

  if (filteredDocuments.length === 0) {
    return (
        <div className="text-center py-16 px-6 bg-gray-900/50">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-300">Sin resultados</h3>
            <p className="mt-1 text-sm text-gray-500">No hay documentos que coincidan con los filtros seleccionados.</p>
        </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead className="bg-gray-800">
          <tr>
            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-300 sm:pl-6">Documento</th>
            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Estatus</th>
            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Última Actualización</th>
            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Fecha de Vencimiento</th>
            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-300">Notas</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800 bg-gray-900/50">
          {filteredDocuments.map((doc) => (
            <tr key={doc.id} className="hover:bg-gray-800/60 transition-colors duration-150 group">
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-white sm:pl-6">
                <div className="flex items-center gap-3">
                  <DocumentTypeIcon name={doc.name} status={doc.status} />
                  <span>{doc.name}</span>
                </div>
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300"><StatusIndicator status={doc.status} /></td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-400">{formatDate(doc.lastUpdated)}</td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-400">{formatDate(doc.dueDate)}</td>
              <td className="px-3 py-4 text-sm text-gray-300 w-1/4">
                {editingDocId === doc.id ? (
                    <div>
                        <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="w-full bg-gray-700 text-gray-200 rounded-md p-1.5 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                            rows={2}
                            autoFocus
                        />
                        <div className="flex items-center justify-end gap-2 mt-1">
                            <button onClick={handleCancelEdit} title="Cancelar" className="p-1 text-red-400 hover:text-red-300"><CancelIcon/></button>
                            <button onClick={handleSaveNote} title="Guardar" className="p-1 text-green-400 hover:text-green-300"><SaveIcon/></button>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-start justify-between gap-2">
                        <p className="whitespace-pre-wrap flex-grow italic">
                            {notes[doc.id] || 'Sin notas...'}
                        </p>
                        <button 
                            onClick={() => handleEditClick(doc)} 
                            className="p-1 text-gray-500 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                            title="Editar nota"
                        >
                            <EditIcon/>
                        </button>
                    </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DocumentTable;