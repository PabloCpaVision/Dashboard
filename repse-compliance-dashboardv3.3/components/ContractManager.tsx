import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Contract, RelatedDocumentType, RelatedDocument, Client, DocumentValidityStatus } from '../types';
import { GoogleGenAI } from "@google/genai";
import ContractInfoCard from './ContractInfoCard';
import DocumentTree from './DocumentTree';
import DocumentViewerModal from './DocumentViewerModal';
import ChangeLog from './ChangeLog';
import { getDocumentValidityStatus } from '../utils';

interface ContractManagerProps {
  contract: Contract;
  client: Client;
  onAddContract: () => void;
  onUpdateNotes?: (contractId: string, note: string) => void;
  onUpdateDocumentDetails: (contractId: string, documentId: string, details: Partial<Pick<RelatedDocument, 'name' | 'type' | 'startDate' | 'endDate'>>) => void;
  onNavigateToContratos360: () => void;
  isCollapsible?: boolean;
}

const AiAssistantIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
);

const ContactIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const ProposalIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 15.842A4.5 4.5 0 016.75 12.75a4.5 4.5 0 01.913-2.658m5.824 5.498a4.493 4.493 0 003.149-1.416m-3.149 1.416a4.5 4.5 0 00-3.928 2.572M12 3v2.25m6.364.364l-1.591 1.591M21 12h-2.25m-.364 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636" />
    </svg>
);

const GlobeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m0 18a9 9 0 00-9-9" />
    </svg>
);


const ContractManager: React.FC<ContractManagerProps> = ({ contract, client, onAddContract, onUpdateNotes, onUpdateDocumentDetails, onNavigateToContratos360, isCollapsible = false }) => {
  const [documents, setDocuments] = useState<RelatedDocument[]>(contract.relatedDocuments || []);
  const [isLinksOpen, setIsLinksOpen] = useState(true);
  const [viewingDocument, setViewingDocument] = useState<(RelatedDocument & { isEditable: boolean }) | null>(null);
  const [validityFilter, setValidityFilter] = useState<'all' | DocumentValidityStatus>('all');
  const [docTypeFilter, setDocTypeFilter] = useState<'all' | RelatedDocumentType>('all');
  
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const anexoInputRef = useRef<HTMLInputElement>(null);
  const addendaInputRef = useRef<HTMLInputElement>(null);
  const terminacionInputRef = useRef<HTMLInputElement>(null);
  const contratoFirmadoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDocuments(contract.relatedDocuments || []);
    setAiPrompt('');
    setAiResponse(null);
    setIsAiLoading(false);
  }, [contract.id, contract.relatedDocuments]);

  const filteredDocuments = useMemo(() => {
    let docs = documents;

    if (validityFilter !== 'all') {
      docs = docs.filter(doc => getDocumentValidityStatus(doc.endDate) === validityFilter);
    }
    
    if (docTypeFilter !== 'all') {
        docs = docs.filter(doc => doc.type === docTypeFilter);
    }

    return docs;
  }, [documents, validityFilter, docTypeFilter]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: RelatedDocumentType) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const today = new Date();
    const oneYearFromNow = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());

    const newDocument: RelatedDocument = {
      id: `new-${Date.now()}-${Math.random()}`,
      type,
      name: file.name,
      date: today.toISOString().split('T')[0],
      startDate: today.toISOString().split('T')[0],
      endDate: oneYearFromNow.toISOString().split('T')[0],
    };

    setDocuments(prevDocs => [...prevDocs, newDocument].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    
    if(e.target) {
        e.target.value = '';
    }
  };

  const handleAddClick = (ref: React.RefObject<HTMLInputElement>) => {
    ref.current?.click();
  };

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || isAiLoading) return;

    setIsAiLoading(true);
    setAiResponse(null);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        
        const documentContext = documents.map(doc => `- ${doc.type}: ${doc.name} (Fecha: ${doc.date})`).join('\n');

        const fullPrompt = `
            Eres un asistente legal experto en la revisión de documentos contractuales.
            Analiza la siguiente lista de documentos asociados al contrato "${contract.name}":
            ${documentContext.length > 0 ? documentContext : "No hay documentos adicionales."}

            Ahora, responde a la siguiente pregunta del usuario de forma concisa y clara:
            "${aiPrompt}"
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: fullPrompt,
        });

        setAiResponse(response.text);

    } catch (error) {
        console.error("Error al contactar la IA de Gemini:", error);
        setAiResponse("Lo siento, ocurrió un error al procesar tu solicitud. Por favor, intenta de nuevo.");
    } finally {
        setIsAiLoading(false);
    }
  };

  const linkedContacts = client.contactPersons?.filter(p => p.linkedContracts?.some(lc => lc.contractId === contract.id)) || [];
  const linkedProposal = client.acceptedProposals?.find(p => p.linkedContractId === contract.id);

  const handleDocumentSelect = (docId: string) => {
    const relatedDoc = documents.find(d => d.id === docId);
    if (relatedDoc) {
      setViewingDocument({ ...relatedDoc, isEditable: true });
    } else if (docId === contract.id) {
      const mainContractAsDoc: RelatedDocument = {
        id: contract.id,
        name: contract.name,
        date: contract.startDate,
        startDate: contract.startDate,
        endDate: contract.endDate,
        type: RelatedDocumentType.CONTRATO_FIRMADO, 
      };
      setViewingDocument({ ...mainContractAsDoc, isEditable: true });
    }
  };

  const handleSaveDocument = (documentId: string, details: { name: string; type: RelatedDocumentType; startDate: string; endDate: string }) => {
    onUpdateDocumentDetails(contract.id, documentId, details);
    if (viewingDocument) {
      setViewingDocument({ ...viewingDocument, ...details });
    }
  };

  return (
    <>
      <DocumentViewerModal
            document={viewingDocument}
            onClose={() => setViewingDocument(null)}
            onSave={handleSaveDocument}
      />
      <div id="contract-manager-section" className={`p-6 bg-gray-900/40 ${isCollapsible ? '' : 'border-t border-gray-700'}`}>
       <div className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6 ${isCollapsible ? 'justify-end' : 'justify-between'}`}>
            {!isCollapsible && <h3 className="text-xl font-semibold text-white">Administrador de Documentos del Contrato</h3>}
            <div className="flex-shrink-0 flex items-center gap-2 flex-wrap justify-end">
                <input type="file" ref={contratoFirmadoInputRef} onChange={(e) => handleFileChange(e, RelatedDocumentType.CONTRATO_FIRMADO)} className="hidden" aria-hidden="true" accept=".pdf" />
                <input type="file" ref={anexoInputRef} onChange={(e) => handleFileChange(e, RelatedDocumentType.ANEXO)} className="hidden" aria-hidden="true" accept=".pdf" />
                <input type="file" ref={addendaInputRef} onChange={(e) => handleFileChange(e, RelatedDocumentType.ADDENDA)} className="hidden" aria-hidden="true" accept=".pdf" />
                <input type="file" ref={terminacionInputRef} onChange={(e) => handleFileChange(e, RelatedDocumentType.TERMINACION)} className="hidden" aria-hidden="true" accept=".pdf" />

                 <button onClick={onNavigateToContratos360} className="bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 font-semibold py-2 px-3 rounded-md text-xs transition-colors flex items-center">
                    <GlobeIcon />
                    Contratos 360
                 </button>
                 <button onClick={onAddContract} className="bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 font-semibold py-2 px-3 rounded-md text-xs transition-colors">+ Nuevo Contrato</button>
                <button onClick={() => handleAddClick(contratoFirmadoInputRef)} className="bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 font-semibold py-2 px-3 rounded-md text-xs transition-colors">+ Contrato Firmado</button>
                <button onClick={() => handleAddClick(anexoInputRef)} className="bg-green-500/20 text-green-300 hover:bg-green-500/30 font-semibold py-2 px-3 rounded-md text-xs transition-colors">+ Anexo</button>
                <button onClick={() => handleAddClick(addendaInputRef)} className="bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/30 font-semibold py-2 px-3 rounded-md text-xs transition-colors">+ Addenda</button>
                <button onClick={() => handleAddClick(terminacionInputRef)} className="bg-red-500/20 text-red-300 hover:bg-red-500/30 font-semibold py-2 px-3 rounded-md text-xs transition-colors">+ Terminación</button>
            </div>
       </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
            <div className="lg:col-span-2">
                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                    <h4 className="text-lg font-semibold text-gray-200">Jerarquía de Documentos</h4>
                     <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                        <div className="flex-shrink-0 flex items-center gap-2 p-1 bg-gray-900/50 rounded-lg flex-wrap">
                           <button
                                onClick={() => setDocTypeFilter('all')}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${docTypeFilter === 'all' ? 'bg-cyan-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                            >
                                Todos
                            </button>
                            <button
                                onClick={() => setDocTypeFilter(RelatedDocumentType.CONTRATO_FIRMADO)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${docTypeFilter === RelatedDocumentType.CONTRATO_FIRMADO ? 'bg-blue-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                            >
                                Firmados
                            </button>
                            <button
                                onClick={() => setDocTypeFilter(RelatedDocumentType.ADDENDA)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${docTypeFilter === RelatedDocumentType.ADDENDA ? 'bg-yellow-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                            >
                                Addendas
                            </button>
                            <button
                                onClick={() => setDocTypeFilter(RelatedDocumentType.ANEXO)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${docTypeFilter === RelatedDocumentType.ANEXO ? 'bg-green-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                            >
                                Anexos
                            </button>
                            <button
                                onClick={() => setDocTypeFilter(RelatedDocumentType.TERMINACION)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${docTypeFilter === RelatedDocumentType.TERMINACION ? 'bg-red-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                            >
                                Terminación
                            </button>
                        </div>
                        <div className="flex-shrink-0 flex items-center gap-2 p-1 bg-gray-900/50 rounded-lg">
                            <button
                                onClick={() => setValidityFilter('all')}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${validityFilter === 'all' ? 'bg-gray-600 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                            >
                                Todos
                            </button>
                            <button
                                onClick={() => setValidityFilter(DocumentValidityStatus.VIGENTE)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${validityFilter === DocumentValidityStatus.VIGENTE ? 'bg-green-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                            >
                                Vigente
                            </button>
                            <button
                                onClick={() => setValidityFilter(DocumentValidityStatus.VENCIDO)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${validityFilter === DocumentValidityStatus.VENCIDO ? 'bg-red-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                            >
                                Vencidos
                            </button>
                        </div>
                    </div>
                </div>
                <DocumentTree contract={contract} documents={filteredDocuments} onDocumentSelect={handleDocumentSelect} onUpdateDocumentDetails={onUpdateDocumentDetails} />
            </div>

            <div className="space-y-6">
                <ContractInfoCard contract={contract} onUpdateNotes={onUpdateNotes} />

                <div className="bg-gray-900/50 rounded-lg border border-gray-700/60">
                    <button
                        onClick={() => setIsLinksOpen(!isLinksOpen)}
                        className="w-full flex justify-between items-center p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-t-lg"
                        aria-expanded={isLinksOpen}
                        aria-controls={`contract-links-content-${contract.id}`}
                    >
                        <h4 className="text-md font-semibold text-gray-200">Vínculos del Contrato</h4>
                        <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-gray-400 transition-transform duration-300 ${isLinksOpen ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                    <div id={`contract-links-content-${contract.id}`} className={`transition-all duration-500 ease-in-out overflow-hidden ${isLinksOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="p-4 border-t border-gray-700/60 space-y-4">
                            {linkedProposal && (
                                <div className="flex items-start gap-3">
                                    <div className="flex-shrink-0 bg-gray-700/50 rounded-md p-2 text-purple-400 mt-0.5"><ProposalIcon /></div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Propuesta Vinculada</p>
                                        <p className="text-sm text-gray-200">{linkedProposal.name}</p>
                                    </div>
                                </div>
                            )}
                            {linkedContacts.length > 0 && (
                                <div className="flex items-start gap-3">
                                    <div className="flex-shrink-0 bg-gray-700/50 rounded-md p-2 text-teal-400 mt-0.5"><ContactIcon /></div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Contactos Vinculados</p>
                                        <ul className="text-sm text-gray-200 list-disc list-inside">
                                            {linkedContacts.map(c => <li key={c.id}>{c.name} ({c.role})</li>)}
                                        </ul>
                                    </div>
                                </div>
                            )}
                            {!linkedProposal && linkedContacts.length === 0 && (
                                <p className="text-sm text-gray-500 italic">No hay propuestas o contactos vinculados a este contrato.</p>
                            )}
                        </div>
                    </div>
                </div>

                <ChangeLog entries={contract.changeLog || []} />

                <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700/60">
                    <h4 className="font-semibold text-gray-200 mb-2 flex items-center gap-2">
                        <AiAssistantIcon />
                        Asistente IA
                    </h4>
                    <p className="text-xs text-gray-400 mb-3">Haz una pregunta sobre los documentos del contrato.</p>
                    <form onSubmit={handleAiSubmit}>
                        <textarea
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                            placeholder="Ej. ¿Hay alguna cláusula de terminación anticipada?"
                            className="w-full bg-gray-700/50 text-gray-200 rounded-md p-2 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                            rows={3}
                            disabled={isAiLoading}
                        />
                        <button
                            type="submit"
                            disabled={isAiLoading || !aiPrompt.trim()}
                            className="w-full mt-2 px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isAiLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Analizando...
                                </>
                            ) : "Preguntar a IA"}
                        </button>
                    </form>
                    {aiResponse && (
                        <div className="mt-4 p-3 bg-gray-800/70 rounded-md border border-gray-700">
                            <p className="text-sm text-gray-300 whitespace-pre-wrap">{aiResponse}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </>
  );
};

export default ContractManager;