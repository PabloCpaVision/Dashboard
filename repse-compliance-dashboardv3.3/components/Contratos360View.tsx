

import React, { useState, useMemo, useEffect } from 'react';
import { Client, Contract, Antecedent, RelatedDocument, RelatedDocumentType, ContactPerson, DocumentValidityStatus, Proposal } from '../types';
import { GoogleGenAI } from "@google/genai";
import ContractControlCard from './ContractControlCard';
import AntecedentsTimeline from './AntecedentsTimeline';
import DocumentTree from './DocumentTree';
import DocumentViewerModal from './DocumentViewerModal';
import ContactPersonsList from './ContactPersonsList';
import { formatDate, getDocumentValidityStatus } from '../utils';

interface EnrichedContract extends Contract {
  clientName: string;
  clientId: string;
}

interface AiModalState {
    isOpen: boolean;
    contract: EnrichedContract | null;
}

interface Contratos360ViewProps {
  clients: Client[];
  onBack: () => void;
  onAddAntecedent: (contractId: string, antecedent: Antecedent) => void;
  onUpdateDocumentDetails: (contractId: string, documentId: string, details: Partial<Pick<RelatedDocument, 'name' | 'type' | 'startDate' | 'endDate'>>) => void;
  onUpdateGeneralNote: (clientId: string, contactId: string, note: string) => void;
  onUpdateContractNote: (clientId: string, contactId: string, contractId: string, note: string) => void;
  onRequestAddContact: (clientId: string) => void;
  onRequestLinkContact: (clientId: string, contactId: string) => void;
}

const AiAssistantIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
);

const Contratos360View: React.FC<Contratos360ViewProps> = ({ 
    clients, 
    onBack, 
    onAddAntecedent, 
    onUpdateDocumentDetails,
    onUpdateGeneralNote,
    onUpdateContractNote,
    onRequestAddContact,
    onRequestLinkContact,
}) => {
  const [selectedContractId, setSelectedContractId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeView, setActiveView] = useState<'antecedents' | 'hierarchy'>('antecedents');
  const [viewingDocument, setViewingDocument] = useState<(RelatedDocument & { isEditable: boolean }) | null>(null);
  const [openClientIds, setOpenClientIds] = useState<Record<string, boolean>>({});
  const [openClientContacts, setOpenClientContacts] = useState<Record<string, boolean>>({});

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [selectedDocumentDetail, setSelectedDocumentDetail] = useState<RelatedDocument | Contract | null>(null);

  const [aiModalState, setAiModalState] = useState<AiModalState>({ isOpen: false, contract: null });
  const [modalAiPrompt, setModalAiPrompt] = useState('');
  const [modalAiResponse, setModalAiResponse] = useState<string | null>(null);
  const [isModalAiLoading, setIsModalAiLoading] = useState(false);


  const allContracts = useMemo((): EnrichedContract[] => {
    return clients.flatMap(client =>
      client.contracts.map(contract => ({
        ...contract,
        clientName: client.name,
        clientId: client.id,
      }))
    ).sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  }, [clients]);
  
  const filteredContracts = useMemo(() => {
    if (!searchTerm.trim()) {
      return allContracts;
    }
    const lowercasedFilter = searchTerm.toLowerCase();
    return allContracts.filter(contract =>
      contract.name.toLowerCase().includes(lowercasedFilter) ||
      contract.clientName.toLowerCase().includes(lowercasedFilter)
    );
  }, [allContracts, searchTerm]);

  // FIX: Refactored contract grouping logic to be more robust and prevent potential type errors
  // where an empty object might be assigned to a Client. This now uses `reduce` for a cleaner
  // and safer implementation.
  const contractsByClient = useMemo(() => {
    const clientMap = new Map(clients.map(c => [c.id, c]));
    
    const groupedContracts = filteredContracts.reduce((acc, contract) => {
      let group = acc.get(contract.clientId);
      if (!group) {
        const client = clientMap.get(contract.clientId);
        if (client) {
          group = { client, contracts: [] };
          acc.set(contract.clientId, group);
        }
      }
      if (group) {
        group.contracts.push(contract);
      }
      return acc;
    }, new Map<string, { client: Client; contracts: EnrichedContract[] }>());

    return Array.from(groupedContracts.values());
  }, [filteredContracts, clients]);

  useEffect(() => {
    const initialOpenState: Record<string, boolean> = {};
    contractsByClient.forEach(group => {
      initialOpenState[group.client.id] = true;
    });
    setOpenClientIds(initialOpenState);
  }, [contractsByClient]);

  useEffect(() => {
    if (selectedContractId) {
        setActiveView('antecedents');
        setAiPrompt('');
        setAiResponse(null);
        setIsAiLoading(false);
        setSelectedDocumentDetail(null);
    }
  }, [selectedContractId]);

  useEffect(() => {
    if (selectedDocumentDetail) {
      setAiPrompt('');
      setAiResponse(null);
    }
  }, [selectedDocumentDetail]);

  const toggleClientAccordion = (clientId: string) => {
    setOpenClientIds(prev => ({
        ...prev,
        [clientId]: !prev[clientId],
    }));
  };

  const toggleClientContacts = (clientId: string) => {
    setOpenClientContacts(prev => ({
        ...prev,
        [clientId]: !prev[clientId],
    }));
  }

  const selectedContract = useMemo(() => {
    if (!selectedContractId) return null;
    return allContracts.find(c => c.id === selectedContractId) || null;
  }, [allContracts, selectedContractId]);

  const selectedClient = useMemo(() => {
      if (!selectedContract) return null;
      return clients.find(c => c.id === selectedContract.clientId);
  }, [clients, selectedContract]);
  
  const allClientProposals = useMemo(() => {
    if (!selectedClient) return [];
    const accepted = (selectedClient.acceptedProposals || []).map(p => ({ ...p, status: 'Aceptada' }));
    const rejected = (selectedClient.rejectedProposals || []).map(p => ({ ...p, status: 'Rechazada' }));
    return [...accepted, ...rejected].sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime());
  }, [selectedClient]);

  const handleOpenDocumentViewer = (docId: string) => {
    if (!selectedContract) return;

    const relatedDoc = selectedContract.relatedDocuments?.find(d => d.id === docId);
    if (relatedDoc) {
        setViewingDocument({ ...relatedDoc, isEditable: true });
    } else if (docId === selectedContract.id) {
        const mainContractAsDoc: RelatedDocument = {
            id: selectedContract.id,
            name: selectedContract.name,
            date: selectedContract.startDate,
            startDate: selectedContract.startDate,
            endDate: selectedContract.endDate,
            type: RelatedDocumentType.CONTRATO_FIRMADO, 
        };
        setViewingDocument({ ...mainContractAsDoc, isEditable: true });
    }
  };

  const handleShowDocumentDetails = (docId: string) => {
      if (!selectedContract) return;
      
      const relatedDoc = selectedContract.relatedDocuments?.find(d => d.id === docId);
      if(relatedDoc) {
          setSelectedDocumentDetail(relatedDoc);
      } else if (docId === selectedContract.id) {
          setSelectedDocumentDetail(selectedContract);
      }
  }

  const handleSaveDocument = (documentId: string, details: { name: string; type: RelatedDocumentType; startDate: string; endDate: string }) => {
      if (selectedContract) {
          onUpdateDocumentDetails(selectedContract.id, documentId, details);
          if (viewingDocument) {
              setViewingDocument({ ...viewingDocument, ...details });
          }
          if (selectedDocumentDetail && selectedDocumentDetail.id === documentId) {
             setSelectedDocumentDetail(prev => prev ? {...prev, ...details} : null);
          }
      }
  };

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || isAiLoading || !selectedContract || !selectedDocumentDetail) return;

    setIsAiLoading(true);
    setAiResponse(null);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        
        const documentContext = `Tipo: ${'type' in selectedDocumentDetail ? selectedDocumentDetail.type : 'Contrato Principal'}, Vigencia: ${selectedDocumentDetail.startDate} a ${selectedDocumentDetail.endDate}.`;
        
        const antecedentsContext = (selectedContract.antecedents || [])
            .map(ant => `- ${ant.type} por ${ant.user}: ${ant.title}`)
            .join('\n');

        const fullPrompt = `
            Eres un asistente legal experto en la revisión de documentos y antecedentes contractuales.
            Analiza la siguiente información del contrato "${selectedContract.name}" y el documento específico seleccionado:

            Documento Seleccionado: "${selectedDocumentDetail.name}"
            Detalles del Documento: ${documentContext}

            Antecedentes Generales del Contrato (Comentarios, Emails, etc.):
            ${antecedentsContext.length > 0 ? antecedentsContext : "No hay antecedentes generales registrados."}

            Ahora, responde a la siguiente pregunta del usuario de forma concisa y clara, basándote PRIMERO en la información del documento seleccionado y LUEGO en el contexto general del contrato si es necesario:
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

  const handleStartAiSession = (contractId: string) => {
    const contract = allContracts.find(c => c.id === contractId);
    if (contract) {
        setAiModalState({ isOpen: true, contract });
        setModalAiPrompt('');
        setModalAiResponse(null);
        setIsModalAiLoading(false);
    }
  };

  const handleCloseAiModal = () => {
    setAiModalState({ isOpen: false, contract: null });
  }

  const handleModalAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalAiPrompt.trim() || isModalAiLoading || !aiModalState.contract) return;

    setIsModalAiLoading(true);
    setModalAiResponse(null);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        
        const contract = aiModalState.contract;

        const documentContext = (contract.relatedDocuments || [])
            .map(doc => `- ${doc.type}: ${doc.name} (Vigencia: ${doc.startDate} a ${doc.endDate})`)
            .join('\n');
        
        const antecedentsContext = (contract.antecedents || [])
            .map(ant => `- ${ant.type} por ${ant.user} (${ant.timestamp}): ${ant.title}`)
            .join('\n');

        const fullPrompt = `
            Eres un asistente legal experto en la revisión de documentos y antecedentes contractuales.
            Analiza la siguiente información del contrato "${contract.name}" para el cliente "${contract.clientName}".

            Contexto General del Contrato:
            - Objeto: ${contract.objective || 'No especificado.'}
            - Vigencia: ${contract.startDate} a ${contract.endDate}

            Documentos Relacionados (Anexos, Addendas, etc.):
            ${documentContext.length > 0 ? documentContext : "No hay documentos adicionales."}

            Antecedentes (Comentarios, Emails, etc.):
            ${antecedentsContext.length > 0 ? antecedentsContext : "No hay antecedentes registrados."}

            Ahora, responde a la siguiente pregunta del usuario de forma concisa y clara, utilizando toda la información disponible:
            "${modalAiPrompt}"
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: fullPrompt,
        });

        setModalAiResponse(response.text);

    } catch (error) {
        console.error("Error al contactar la IA de Gemini:", error);
        setModalAiResponse("Lo siento, ocurrió un error al procesar tu solicitud. Por favor, intenta de nuevo.");
    } finally {
        setIsModalAiLoading(false);
    }
  };


  return (
    <div className="space-y-6">
      {/* AI Assistant Modal */}
      {aiModalState.isOpen && aiModalState.contract && (
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity"
            onClick={handleCloseAiModal}
            aria-modal="true"
            role="dialog"
          >
            <div 
              className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl m-4 border border-gray-700 flex flex-col max-h-[90vh]"
              onClick={e => e.stopPropagation()}
            >
              <header className="p-4 border-b border-gray-700 flex-shrink-0">
                  <h2 className="text-xl font-semibold text-white">Asistente IA del Contrato</h2>
                  <p className="text-sm text-gray-400 truncate" title={aiModalState.contract.name}>{aiModalState.contract.name}</p>
              </header>
              
              <main className="p-6 flex-grow overflow-y-auto">
                  <div className="space-y-4">
                      {modalAiResponse ? (
                          <div className="p-4 bg-gray-900/70 rounded-md border border-gray-700">
                              <p className="text-sm text-gray-300 whitespace-pre-wrap">{modalAiResponse}</p>
                          </div>
                      ) : isModalAiLoading ? (
                          <div className="flex items-center justify-center gap-3 p-4 text-gray-400">
                              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Analizando el contrato y sus documentos...
                          </div>
                      ) : (
                          <div className="text-center text-gray-500 py-10">
                              <AiAssistantIcon />
                              <p className="mt-2">Pregunta cualquier cosa sobre este contrato y todos sus documentos asociados.</p>
                          </div>
                      )}
                  </div>
              </main>
              
              <footer className="p-4 border-t border-gray-700 flex-shrink-0">
                  <form onSubmit={handleModalAiSubmit} className="flex items-center gap-3">
                      <input
                          type="text"
                          value={modalAiPrompt}
                          onChange={(e) => setModalAiPrompt(e.target.value)}
                          placeholder="Ej. ¿Cuándo vence el anexo de Pólizas de Seguro?"
                          className="block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm"
                          disabled={isModalAiLoading}
                          autoFocus
                      />
                      <button
                          type="submit"
                          disabled={isModalAiLoading || !modalAiPrompt.trim()}
                          className="px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                          Preguntar
                      </button>
                  </form>
              </footer>
            </div>
          </div>
      )}
       <DocumentViewerModal
          document={viewingDocument}
          onClose={() => setViewingDocument(null)}
          onSave={handleSaveDocument}
      />
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-gray-700/50">
        <div>
          <button onClick={onBack} className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-2 mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver al Dashboard Principal
          </button>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Centro de Control de Contratos 360
          </h1>
          <p className="mt-1 text-gray-400">
            Administración y antecedentes de todos los contratos.
          </p>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {/* Left Column: Contract List */}
        <aside className="lg:col-span-1 xl:col-span-1 space-y-4">
            <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
                <input
                    type="text"
                    placeholder="Buscar contrato o cliente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full rounded-md border-0 bg-white/5 py-2.5 pl-10 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm sm:leading-6 transition-all duration-150"
                    aria-label="Buscar contratos"
                />
            </div>
            <div className="bg-gray-800/40 rounded-xl border border-gray-700/50 p-2 h-[calc(100vh-250px)] overflow-y-auto">
                 {contractsByClient.length > 0 ? (
                    <div className="space-y-2">
                      {contractsByClient.map(({ client, contracts }) => (
                        <div key={client.id} className="bg-gray-900/30 rounded-lg">
                          <button
                            onClick={() => toggleClientAccordion(client.id)}
                            className="w-full flex justify-between items-center p-3 text-left hover:bg-gray-800/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-t-lg"
                            aria-expanded={openClientIds[client.id]}
                          >
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-200 text-sm">{client.name}</span>
                                <span className="px-2 py-0.5 text-xs font-semibold leading-none text-cyan-200 bg-cyan-500/30 rounded-full">
                                    {contracts.length}
                                </span>
                            </div>
                            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-gray-400 transition-transform duration-300 ${openClientIds[client.id] ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </button>
                           <div className={`transition-all duration-300 ease-in-out overflow-hidden ${openClientIds[client.id] ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                              <div className="p-2 space-y-2 border-t border-gray-700/50">
                                {contracts.map(contract => {
                                  const allDocuments = contract.invoices.flatMap(inv => inv.documents);
                                  return (
                                    <ContractControlCard
                                      key={contract.id}
                                      contract={contract}
                                      isActive={selectedContractId === contract.id}
                                      onSelect={() => setSelectedContractId(contract.id)}
                                      onStartAiSession={handleStartAiSession}
                                      documents={allDocuments}
                                    />
                                  );
                                })}
                                {/* Contact Person Section for this client */}
                                <div className="border-t border-gray-700/60 mt-2 pt-2">
                                     <button
                                        onClick={() => toggleClientContacts(client.id)}
                                        className="w-full flex justify-between items-center p-2 text-left hover:bg-gray-800/50 focus:outline-none rounded-md"
                                        aria-expanded={openClientContacts[client.id]}
                                    >
                                        <span className="font-semibold text-gray-300 text-xs">Personas de Contacto</span>
                                        <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${openClientContacts[client.id] ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                    <div className={`transition-all duration-300 ease-in-out overflow-hidden ${openClientContacts[client.id] ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                        <div className="p-1">
                                            <ContactPersonsList
                                                persons={client.contactPersons || []}
                                                contracts={client.contracts}
                                                onAddContact={() => onRequestAddContact(client.id)}
                                                onLinkContact={(contactId) => onRequestLinkContact(client.id, contactId)}
                                                onUpdateGeneralNote={(contactId, note) => onUpdateGeneralNote(client.id, contactId, note)}
                                                onUpdateContractNote={(contactId, contractIdToUpdate, note) => onUpdateContractNote(client.id, contactId, contractIdToUpdate, note)}
                                            />
                                        </div>
                                    </div>
                                </div>
                              </div>
                           </div>
                        </div>
                      ))}
                    </div>
                ) : (
                    <div className="text-center py-10 px-4">
                        <p className="text-sm text-gray-500">No se encontraron contratos.</p>
                    </div>
                )}
            </div>
        </aside>

        {/* Right Column: Main Content */}
        <section className="lg:col-span-2 xl:col-span-3 flex flex-col">
          {selectedContract ? (
            <div className="h-full flex flex-col">
                <div className="flex-shrink-0 flex items-center border-b border-gray-700/50 mb-4 flex-wrap">
                    <button 
                        onClick={() => setActiveView('antecedents')}
                        className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${activeView === 'antecedents' ? 'text-cyan-300 border-cyan-400' : 'text-gray-400 border-transparent hover:text-white'}`}
                        aria-current={activeView === 'antecedents'}
                    >
                        Línea de Tiempo de Antecedentes
                    </button>
                    <button 
                        onClick={() => setActiveView('hierarchy')}
                        className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${activeView === 'hierarchy' ? 'text-cyan-300 border-cyan-400' : 'text-gray-400 border-transparent hover:text-white'}`}
                        aria-current={activeView === 'hierarchy'}
                    >
                        Jerarquía de Documentos
                    </button>
                </div>
                
                <div className="flex-grow">
                    {activeView === 'antecedents' ? (
                        <AntecedentsTimeline 
                            contract={selectedContract}
                            onAddAntecedent={onAddAntecedent}
                            proposals={allClientProposals}
                        />
                    ) : ( // activeView === 'hierarchy'
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
                            <div className="bg-gray-800/40 rounded-xl border border-gray-700/50 h-full flex flex-col">
                                <div className="p-4 border-b border-gray-700/50 flex-shrink-0">
                                    <h3 className="text-lg font-semibold text-white">Jerarquía de Documentos</h3>
                                    <p className="text-sm text-gray-400 truncate">{selectedContract.name}</p>
                                </div>
                                <div className="flex-grow p-6 overflow-y-auto">
                                    <DocumentTree
                                        contract={selectedContract}
                                        documents={selectedContract.relatedDocuments || []}
                                        onDocumentSelect={handleShowDocumentDetails}
                                        onUpdateDocumentDetails={onUpdateDocumentDetails}
                                    />
                                </div>
                            </div>
                             <div className="bg-gray-800/40 rounded-xl border border-gray-700/50 h-full flex flex-col">
                                {selectedDocumentDetail ? (
                                    <div className="flex flex-col h-full">
                                        <header className="p-4 border-b border-gray-700/50 flex-shrink-0">
                                            <h3 className="text-lg font-semibold text-white truncate">{selectedDocumentDetail.name}</h3>
                                            <p className="text-sm text-gray-400">{('type' in selectedDocumentDetail && selectedDocumentDetail.type) ? selectedDocumentDetail.type : 'Contrato Principal'}</p>
                                        </header>
                                        <main className="flex-grow p-4 overflow-y-auto space-y-4 text-sm">
                                            <div>
                                                <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase mb-1">Fechas Clave</p>
                                                <div className="space-y-1 text-gray-300 font-mono">
                                                    {'date' in selectedDocumentDetail && <p>Firma/Creación: {formatDate(selectedDocumentDetail.date)}</p>}
                                                    <p>Inicio Vigencia: {formatDate(selectedDocumentDetail.startDate)}</p>
                                                    <p>Fin Vigencia: {formatDate(selectedDocumentDetail.endDate)}</p>
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase mb-1">Estado</p>
                                                <p className={`font-semibold ${getDocumentValidityStatus(selectedDocumentDetail.endDate) === DocumentValidityStatus.VIGENTE ? 'text-green-400' : 'text-red-400'}`}>{getDocumentValidityStatus(selectedDocumentDetail.endDate)}</p>
                                            </div>

                                            {('renewalInfo' in selectedDocumentDetail && selectedDocumentDetail.renewalInfo) && (
                                                <div>
                                                        <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase mb-1">Renovación</p>
                                                        <p className="text-gray-300">{selectedDocumentDetail.renewalInfo.isAutomatic ? `Automática (${selectedDocumentDetail.renewalInfo.period})` : 'No automática'}</p>
                                                </div>
                                            )}
                                            
                                            <div>
                                                <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase mb-1">Descripción / Objeto</p>
                                                <p className="text-gray-300 italic whitespace-pre-wrap">
                                                    {('objective' in selectedDocumentDetail && selectedDocumentDetail.objective) || ('notes' in selectedDocumentDetail && selectedDocumentDetail.notes) || 'No hay descripción disponible.'}
                                                </p>
                                            </div>

                                            {/* AI Assistant Section */}
                                            <div className="border-t border-gray-700/50 pt-4">
                                                <h4 className="text-xs font-semibold text-gray-400 tracking-wider uppercase mb-2 flex items-center gap-2">
                                                    <AiAssistantIcon />
                                                    Asistente IA sobre este Documento
                                                </h4>
                                                <form onSubmit={handleAiSubmit}>
                                                    <textarea
                                                        value={aiPrompt}
                                                        onChange={(e) => setAiPrompt(e.target.value)}
                                                        placeholder="Ej. ¿Qué implicaciones tiene este documento en el plazo total?"
                                                        className="w-full bg-gray-700/50 text-gray-200 rounded-md p-2 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                                                        rows={3}
                                                        disabled={isAiLoading}
                                                    />
                                                    <button
                                                        type="submit"
                                                        disabled={isAiLoading || !aiPrompt.trim()}
                                                        className="w-full mt-2 px-4 py-2 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                                    >
                                                        {isAiLoading ? (
                                                            <>
                                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                                </svg>
                                                                Analizando...
                                                            </>
                                                        ) : "Preguntar a IA"}
                                                    </button>
                                                </form>
                                                {aiResponse && (
                                                    <div className="mt-3 p-3 bg-gray-900/70 rounded-md border border-gray-700">
                                                        <p className="text-sm text-gray-300 whitespace-pre-wrap">{aiResponse}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </main>
                                        <footer className="p-4 border-t border-gray-700/50 flex-shrink-0">
                                            <button 
                                                onClick={() => handleOpenDocumentViewer(selectedDocumentDetail.id)}
                                                className="w-full px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors"
                                            >
                                                Ver Documento Completo
                                            </button>
                                        </footer>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center h-full text-center text-gray-500 p-6">
                                        <div>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M10 21h7a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v11m0 5l4.879-4.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242z" /></svg>
                                            <h3 className="mt-4 text-lg font-medium text-gray-300">Detalles del Documento</h3>
                                            <p className="mt-1 text-sm">Seleccione un documento del árbol de jerarquía para ver su información aquí.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-gray-800/40 rounded-xl border-2 border-dashed border-gray-700/50 text-center p-8">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-300">Panel de Contenido</h3>
              <p className="mt-1 text-sm text-gray-500">Seleccione un contrato de la lista para ver su historial o la jerarquía de sus documentos.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Contratos360View;