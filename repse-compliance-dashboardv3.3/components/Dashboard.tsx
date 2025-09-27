
import React, { useState, useMemo, useEffect } from 'react';
import { MOCK_CLIENTS, MOCK_UPLOAD_LOG } from '../constants';
import { Client, Contract, DocumentStatus, Proposal, InvoicePaymentStatus, ContactPerson, LinkedContractInfo, UploadLogEntry, RelatedDocumentType, ChangeLogEntry, RelatedDocument, Antecedent } from '../types';
import { GoogleGenAI } from "@google/genai";
import FilterDropdown from './FilterDropdown';
import InvoiceSummaryTable from './InvoiceSummaryTable';
import StatusSummary from './StatusSummary';
import DocumentTable from './DocumentTable';
import DocumentTypeFilter from './DocumentTypeFilter';
import ContractManager from './ContractManager';
import ContractSummaryCard from './ContractSummaryCard';
import AddContractModal from './AddContractModal';
import ContactPersonsList from './ContactPersonsList';
import AcceptedProposalsList from './AcceptedProposalsList';
import ConfirmationModal from './ConfirmationModal';
import LinkProposalModal from './LinkProposalModal';
import AllClientsSummary from './AllClientsSummary';
import FileUploadDropzone from './FileUploadDropzone';
import CiecLogin from './CiecLogin';
import MissingDocumentsSummary from './MissingDocumentsSummary';
import ClientContractsView from './ClientContractsView';
import ClientInvoicesView from './ClientInvoicesView';
import ClientPendingInvoicesView from './ClientPendingInvoicesView';
import ContractDetailView from './ContractDetailView';
import AddContactModal from './AddContactModal';
import LinkContactModal from './LinkContactModal';
import InvoiceNotes from './InvoiceNotes';
import UploadLogView from './UploadLogView';
import AssociateUploadModal from './AssociateUploadModal';
import Contratos360View from './Contratos360View';

type View = 'dashboard' | 'clientContracts' | 'clientInvoices' | 'clientPendingInvoices' | 'contractDetail' | 'bitacora';
type AppView = 'mainDashboard' | 'contratos360';

const Dashboard: React.FC = () => {
  const [clients, setClients] = useState<Client[]>(MOCK_CLIENTS);
  
  // State for view management
  const [currentAppView, setCurrentAppView] = useState<AppView>('mainDashboard');
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [previousView, setPreviousView] = useState<View | null>(null);
  const [viewingClientId, setViewingClientId] = useState<string | null>(null);
  const [viewingContractId, setViewingContractId] = useState<string | null>(null);

  const [uploadLog, setUploadLog] = useState<UploadLogEntry[]>(MOCK_UPLOAD_LOG);

  // State for selections
  const [selectedClientId, setSelectedClientId] = useState<string>('all');
  const [selectedContractId, setSelectedContractId] = useState<string>('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);

  // State for filters
  const [activeStatusFilter, setActiveStatusFilter] = useState<DocumentStatus | 'all'>('all');
  const [docTypeFilter, setDocTypeFilter] = useState<string | 'all'>('all');
  const [invoicePaymentFilter, setInvoicePaymentFilter] = useState<InvoicePaymentStatus | 'all'>('all');
  
  // State for UI
  const [isAddContractModalOpen, setAddContractModalOpen] = useState(false);
  const [isAddContactPersonModalOpen, setAddContactPersonModalOpen] = useState(false);
  const [isContractsVisible, setContractsVisible] = useState(false);
  const [isContactsVisible, setContactsVisible] = useState(true);
  const [isProposalsVisible, setProposalsVisible] = useState(true);
  const [isMissingDocsVisible, setMissingDocsVisible] = useState(true);
  const [isToolsVisible, setIsToolsVisible] = useState(true);
  const [deleteModalState, setDeleteModalState] = useState<{isOpen: boolean, contractId: string | null}>({ isOpen: false, contractId: null });
  const [linkProposalModalState, setLinkProposalModalState] = useState<{isOpen: boolean, proposalId: string | null}>({ isOpen: false, proposalId: null });
  const [linkContactModalState, setLinkContactModalState] = useState<{isOpen: boolean, contactId: string | null}>({ isOpen: false, contactId: null });
  const [associationModalState, setAssociationModalState] = useState<{ isOpen: boolean; files: File[] | null }>({ isOpen: false, files: null });
  const [isVisualizationVisible, setIsVisualizationVisible] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isContractManagerVisible, setContractManagerVisible] = useState(true);
  const [isInvoiceSummaryVisible, setInvoiceSummaryVisible] = useState(true);


  // Effects to reset selections
  useEffect(() => {
    if (selectedClientId === 'all') {
      setSelectedContractId('');
      setSelectedInvoiceId(null);
      setContractsVisible(false);
      return;
    }
      const client = clients.find(c => c.id === selectedClientId);
      const firstContractId = client?.contracts[0]?.id || '';
      setSelectedContractId(firstContractId);
      setSelectedInvoiceId(null);
      setContractsVisible(false); // Collapse contracts when client changes
  }, [selectedClientId, clients]);

  useEffect(() => {
      setSelectedInvoiceId(null);
      setActiveStatusFilter('all');
      setDocTypeFilter('all');
      setInvoicePaymentFilter('all');
      setContractManagerVisible(true);
      setInvoiceSummaryVisible(true);
  }, [selectedContractId]);
  
  useEffect(() => {
    if (selectedInvoiceId) {
      setActiveStatusFilter('all');
      setDocTypeFilter('all');
    }
  }, [selectedInvoiceId])

  // Derived data
  const selectedClient = useMemo(() => clients.find(c => c.id === selectedClientId), [clients, selectedClientId]);
  const viewingClient = useMemo(() => clients.find(c => c.id === viewingClientId), [clients, viewingClientId]);
  const selectedContract = useMemo(() => selectedClient?.contracts.find(c => c.id === selectedContractId), [selectedClient, selectedContractId]);
  const selectedInvoice = useMemo(() => selectedContract?.invoices.find(i => i.id === selectedInvoiceId), [selectedContract, selectedInvoiceId]);
  const proposalToLink = useMemo(() => 
    selectedClient?.acceptedProposals?.find(p => p.id === linkProposalModalState.proposalId),
    [selectedClient, linkProposalModalState.proposalId]
  );
  const contactToLink = useMemo(() =>
    selectedClient?.contactPersons?.find(p => p.id === linkContactModalState.contactId),
    [selectedClient, linkContactModalState.contactId]
  );
  
  const clientOptions = useMemo(() => [
      { value: 'all', label: 'Todos los clientes' },
      ...clients.map(client => ({ value: client.id, label: client.name }))
  ], [clients]);

  const filteredInvoices = useMemo(() => {
    if (!selectedContract) return [];
    if (invoicePaymentFilter === 'all') {
      return selectedContract.invoices;
    }
    return selectedContract.invoices.filter(invoice => invoice.paymentStatus === invoicePaymentFilter);
  }, [selectedContract, invoicePaymentFilter]);

  const clientsForMissingDocs = useMemo(() => {
    if (selectedClientId === 'all') {
      return clients;
    }
    return selectedClient ? [selectedClient] : [];
  }, [clients, selectedClientId, selectedClient]);

  const missingDocumentsCount = useMemo(() => {
    return clientsForMissingDocs
      .flatMap(client => client.contracts)
      .flatMap(contract => contract.invoices)
      .flatMap(invoice => invoice.documents)
      .filter(doc => doc.status === DocumentStatus.PENDING || doc.status === DocumentStatus.OVERDUE)
      .length;
  }, [clientsForMissingDocs]);


  const handleSelectInvoice = (invoiceId: string) => {
    setSelectedInvoiceId(invoiceId);
  };
  
  const handleBackToInvoices = () => {
    setSelectedInvoiceId(null);
  };

  const handleAddNewContract = (contractName: string) => {
    if (!selectedClientId || !contractName.trim() || selectedClientId === 'all') return;

    const today = new Date();
    const oneYearFromNow = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());

    // FIX: Added missing properties `startDate` and `endDate` to conform to the Contract type.
    const newContract: Contract = {
        id: `con-${Date.now()}`,
        name: contractName.trim(),
        startDate: today.toISOString().split('T')[0],
        endDate: oneYearFromNow.toISOString().split('T')[0],
        invoices: [],
        relatedDocuments: [],
    };

    setClients(prevClients => 
        prevClients.map(client => {
            if (client.id === selectedClientId) {
                return {
                    ...client,
                    contracts: [...client.contracts, newContract],
                };
            }
            return client;
        })
    );

    setAddContractModalOpen(false);
    // Select the newly created contract
    setSelectedContractId(newContract.id);
    setContractsVisible(true); // Expand to show the new contract
  };

  const handleAddNewContactPerson = (contactData: Omit<ContactPerson, 'id'>) => {
    if (!selectedClientId || selectedClientId === 'all') return;

    const newContact: ContactPerson = {
        id: `cp-${Date.now()}`,
        ...contactData,
    };

    setClients(prevClients => 
        prevClients.map(client => {
            if (client.id === selectedClientId) {
                const updatedContacts = [...(client.contactPersons || []), newContact];
                return {
                    ...client,
                    contactPersons: updatedContacts,
                };
            }
            return client;
        })
    );
    setAddContactPersonModalOpen(false);
};

  const handleDeleteRequest = (contractId: string) => {
    setDeleteModalState({ isOpen: true, contractId });
  };

  const handleConfirmDelete = () => {
    if (!deleteModalState.contractId || !selectedClientId) return;

    setClients(prevClients =>
      prevClients.map(client => {
        if (client.id === selectedClientId) {
          return {
            ...client,
            contracts: client.contracts.filter(c => c.id !== deleteModalState.contractId),
          };
        }
        return client;
      })
    );

    if (selectedContractId === deleteModalState.contractId) {
      setSelectedContractId('');
    }

    setDeleteModalState({ isOpen: false, contractId: null });
  };

  const handleCancelDelete = () => {
    setDeleteModalState({ isOpen: false, contractId: null });
  };

  const handleAddProposal = (file: File) => {
    if (!selectedClientId || !file || selectedClientId === 'all') return;

    const newProposal: Proposal = {
        id: `prop-${Date.now()}`,
        name: file.name.replace(/\.[^/.]+$/, ""), // Remove file extension
        creationDate: new Date().toISOString().split('T')[0],
        acceptanceDate: new Date().toISOString().split('T')[0], // Assume acceptance on upload date
        amount: 0, // Default amount for new uploads
        url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' // Placeholder URL
    };

    setClients(prevClients =>
        prevClients.map(client => {
            if (client.id === selectedClientId) {
                const updatedProposals = [...(client.acceptedProposals || []), newProposal];
                return {
                    ...client,
                    acceptedProposals: updatedProposals,
                };
            }
            return client;
        })
    );
  };

  const handleLinkProposalRequest = (proposalId: string) => {
    setLinkProposalModalState({ isOpen: true, proposalId });
  };

  const handleCancelLinkProposal = () => {
    setLinkProposalModalState({ isOpen: false, proposalId: null });
  };

  const handleConfirmLinkProposal = (proposalId: string, contractId: string) => {
    setClients(prevClients =>
      prevClients.map(client => {
        if (client.id === selectedClientId) {
          const updatedProposals = (client.acceptedProposals || []).map(p => {
            if (p.id === proposalId) {
              return { ...p, linkedContractId: contractId };
            }
            return p;
          });
          return { ...client, acceptedProposals: updatedProposals };
        }
        return client;
      })
    );
    handleCancelLinkProposal();
  };
  
  const handleLinkContactRequest = (contactId: string) => {
    setLinkContactModalState({ isOpen: true, contactId });
  };

  const handleCancelLinkContact = () => {
      setLinkContactModalState({ isOpen: false, contactId: null });
  };

  const handleConfirmLinkContact = (contactId: string, selectedContractIds: string[]) => {
      setClients(prevClients =>
          prevClients.map(client => {
              if (client.id === selectedClientId) {
                  const updatedContacts = (client.contactPersons || []).map(p => {
                      if (p.id === contactId) {
                          const existingLinkedContracts = p.linkedContracts || [];
                          const newLinkedContracts = selectedContractIds.map(id => {
                              const existing = existingLinkedContracts.find(lc => lc.contractId === id);
                              return existing || { contractId: id, note: '' };
                          });
                          return { ...p, linkedContracts: newLinkedContracts };
                      }
                      return p;
                  });
                  return { ...client, contactPersons: updatedContacts };
              }
              return client;
          })
      );
      handleCancelLinkContact();
  };

  const handleUpdateGeneralNote = (contactId: string, note: string) => {
     setClients(prevClients =>
          prevClients.map(client => {
              if (client.id === selectedClientId) {
                  const updatedContacts = (client.contactPersons || []).map(p => {
                      if (p.id === contactId) {
                          return { ...p, generalNote: note };
                      }
                      return p;
                  });
                  return { ...client, contactPersons: updatedContacts };
              }
              return client;
          })
      );
  };
  
  const handleUpdateContractNote = (contactId: string, contractIdToUpdate: string, note: string) => {
     setClients(prevClients =>
          prevClients.map(client => {
              if (client.id === selectedClientId) {
                  const updatedContacts = (client.contactPersons || []).map(p => {
                      if (p.id === contactId) {
                          const updatedLinkedContracts = (p.linkedContracts || []).map(lc => {
                              if (lc.contractId === contractIdToUpdate) {
                                  return { ...lc, note: note };
                              }
                              return lc;
                          });
                          return { ...p, linkedContracts: updatedLinkedContracts };
                      }
                      return p;
                  });
                  return { ...client, contactPersons: updatedContacts };
              }
              return client;
          })
      );
  };

  const handleUpdateProposalNote = (proposalId: string, note: string) => {
    setClients(prevClients =>
        prevClients.map(client => {
            if (client.id === selectedClientId) {
                const updatedProposals = (client.acceptedProposals || []).map(p => {
                    if (p.id === proposalId) {
                        return { ...p, generalNote: note };
                    }
                    return p;
                });
                return { ...client, acceptedProposals: updatedProposals };
            }
            return client;
        })
    );
  };

  const handleUpdateContractNotes = (contractId: string, note: string) => {
      setClients(prevClients =>
          prevClients.map(client => {
              if (client.id !== selectedClientId) return client;
              
              const updatedContracts = client.contracts.map(c => {
                  if (c.id === contractId) {
                      return { ...c, notes: note };
                  }
                  return c;
              });

              return { ...client, contracts: updatedContracts };
          })
      );
  };

  const handleUpdateInvoiceNote = (invoiceId: string, note: string) => {
    if (!selectedClientId || !selectedContractId) return;

    setClients(prevClients =>
        prevClients.map(client => {
            if (client.id !== selectedClientId) return client;

            const updatedContracts = client.contracts.map(contract => {
                if (contract.id !== selectedContractId) return contract;

                const updatedInvoices = contract.invoices.map(invoice => {
                    if (invoice.id === invoiceId) {
                        return { ...invoice, notes: note };
                    }
                    return invoice;
                });
                return { ...contract, invoices: updatedInvoices };
            });
            return { ...client, contracts: updatedContracts };
        })
    );
  };
  
  const handleUpdateDocumentNote = (
    clientId: string,
    contractId: string,
    invoiceId: string,
    documentId: string,
    note: string
  ) => {
    setClients(prevClients => 
        prevClients.map(client => {
            if (client.id !== clientId) return client;
            
            const updatedContracts = client.contracts.map(contract => {
                if (contract.id !== contractId) return contract;

                const updatedInvoices = contract.invoices.map(invoice => {
                    if (invoice.id !== invoiceId) return invoice;

                    const updatedDocuments = invoice.documents.map(doc => {
                        if (doc.id === documentId) {
                            return { ...doc, notes: note };
                        }
                        return doc;
                    });
                    return { ...invoice, documents: updatedDocuments };
                });
                return { ...contract, invoices: updatedInvoices };
            });
            return { ...client, contracts: updatedContracts };
        })
    );
  };

  const handleUpdateDocumentDetails = (
    contractId: string,
    documentId: string,
    details: Partial<Pick<RelatedDocument, 'name' | 'type' | 'startDate' | 'endDate'>>
  ) => {
    setClients(prevClients => {
        const newClients = JSON.parse(JSON.stringify(prevClients));
        const client = newClients.find((c: Client) => c.contracts.some(con => con.id === contractId));
        if (!client) return prevClients;

        const contract = client.contracts.find((c: Contract) => c.id === contractId);
        if (!contract) return prevClients;

        const newLogEntries: ChangeLogEntry[] = [];
        const timestamp = new Date().toISOString();

        // This logic handles both main contract and related documents
        let targetDoc: Contract | RelatedDocument | undefined;
        let isMainContract = false;

        if (contract.id === documentId) {
            targetDoc = contract;
            isMainContract = true;
        } else {
            targetDoc = contract.relatedDocuments?.find((d: RelatedDocument) => d.id === documentId);
        }

        if (!targetDoc) return prevClients;

        if (details.name && targetDoc.name !== details.name) {
            newLogEntries.push({ id: `log-${Date.now()}-name`, documentId, timestamp, user: 'Usuario Admin', fieldChanged: 'nombre', oldValue: targetDoc.name, newValue: details.name });
            targetDoc.name = details.name;
        }
        if ('type' in targetDoc && details.type && targetDoc.type !== details.type) {
            newLogEntries.push({ id: `log-${Date.now()}-type`, documentId, timestamp, user: 'Usuario Admin', fieldChanged: 'tipo', oldValue: targetDoc.type, newValue: details.type });
            targetDoc.type = details.type;
        }
        if (details.startDate && targetDoc.startDate !== details.startDate) {
            newLogEntries.push({ id: `log-${Date.now()}-start`, documentId, timestamp, user: 'Usuario Admin', fieldChanged: 'fecha de inicio', oldValue: targetDoc.startDate, newValue: details.startDate });
            targetDoc.startDate = details.startDate;
        }
        if (details.endDate && targetDoc.endDate !== details.endDate) {
            newLogEntries.push({ id: `log-${Date.now()}-end`, documentId, timestamp, user: 'Usuario Admin', fieldChanged: 'fecha de fin', oldValue: targetDoc.endDate, newValue: details.endDate });
            targetDoc.endDate = details.endDate;
        }
        
        if (newLogEntries.length > 0) {
            contract.changeLog = [...(contract.changeLog || []), ...newLogEntries];
            if (!isMainContract && contract.relatedDocuments) {
                 contract.relatedDocuments = contract.relatedDocuments.sort((a: RelatedDocument, b: RelatedDocument) => new Date(a.date).getTime() - new Date(b.date).getTime());
            }
        }
        
        return newClients;
    });
  };

  const handleAddAntecedent = (contractId: string, antecedent: Antecedent) => {
    setClients(prevClients => 
        prevClients.map(client => ({
            ...client,
            contracts: client.contracts.map(contract => {
                if (contract.id === contractId) {
                    const updatedAntecedents = [...(contract.antecedents || []), antecedent];
                    return { ...contract, antecedents: updatedAntecedents };
                }
                return contract;
            })
        }))
    );
  };

  const handleViewClientContracts = (clientId: string) => {
    setViewingClientId(clientId);
    setCurrentView('clientContracts');
  };

  const handleViewClientInvoices = (clientId: string) => {
    setViewingClientId(clientId);
    setCurrentView('clientInvoices');
  };

  const handleViewClientPendingInvoices = (clientId: string) => {
    setViewingClientId(clientId);
    setCurrentView('clientPendingInvoices');
  };

  const handleViewContractDetail = (contractId: string) => {
    setPreviousView(currentView);
    setViewingContractId(contractId);
    setCurrentView('contractDetail');
  };

  const handleBackFromContractDetail = () => {
    setCurrentView(previousView || 'dashboard');
    setViewingContractId(null);
    setPreviousView(null);
  };

  const handleBackToDashboard = () => {
    setViewingClientId(null);
    setCurrentView('dashboard');
    setSelectedClientId('all');
  };
  
  const handleNavigateToContratos360 = () => {
    setCurrentAppView('contratos360');
  };

  const handleBackFromContratos360 = () => {
    setCurrentAppView('mainDashboard');
  };

  const handleFileUpload = (files: File[]) => {
    if (files.length > 0) {
      setAssociationModalState({ isOpen: true, files });
    }
  };

  const handleConfirmAssociation = (
    files: File[], 
    clientId: string, 
    contractId: string, 
    invoiceId: string
  ) => {
    const client = clients.find(c => c.id === clientId);
    const contract = client?.contracts.find(c => c.id === contractId);
    const invoice = contract?.invoices.find(i => i.id === invoiceId);

    if (!client || !contract || !invoice) {
        console.error("Association failed: client, contract, or invoice not found.");
        return;
    }

    // Heuristic to find the note from the original pending/overdue document.
    const findNoteForFile = (fileName: string): string | undefined => {
        const pendingOrOverdueDocs = invoice.documents.filter(
            doc => doc.status === DocumentStatus.PENDING || doc.status === DocumentStatus.OVERDUE
        );

        if (pendingOrOverdueDocs.length === 0) return undefined;
        
        // Simple matching logic: find a significant keyword from the document name within the file name.
        const normalizedFileName = fileName.toLowerCase().replace(/_/g, ' ').replace(/\.[^/.]+$/, "");

        for (const doc of pendingOrOverdueDocs) {
            const docKeywords = doc.name.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(' ');
            if (docKeywords.some(keyword => keyword.length > 2 && normalizedFileName.includes(keyword))) {
                return doc.notes;
            }
        }
        return undefined;
    };

    const newLogEntries: UploadLogEntry[] = files.map(file => ({
      id: `log-${Date.now()}-${Math.random()}`,
      fileName: file.name,
      user: 'Usuario Admin', // Hardcoded user
      timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
      status: 'Exitosa', // Hardcoded status
      clientId,
      clientName: client.name,
      contractId,
      contractName: contract.name,
      invoiceId,
      invoiceNumber: invoice.number,
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', // Placeholder URL
      notes: findNoteForFile(file.name),
    }));

    setUploadLog(prevLog => [...prevLog, ...newLogEntries]);

    setAssociationModalState({ isOpen: false, files: null });
  };

  const handleGenerateVisualization = async () => {
    setIsGeneratingImage(true);
    setGeneratedImageUrl(null);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const prompt = "A high-fidelity 3D render of a holographic sphere floating in a dark, futuristic environment. The sphere represents the overall compliance status. The surface of the sphere is made of glowing crystalline segments. 85% of the segments are a vibrant green (representing 'completed' documents), 10% are a cautionary yellow (for 'pending'), and 5% are an urgent red (for 'overdue'). Inside the sphere, a large, glowing number '85%' is visible, indicating the total compliance percentage. The image should be sleek, professional, and have a high-tech, data visualization aesthetic. Photorealistic, cinematic lighting, high detail, 16:9 aspect ratio.";

        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '16:9',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
            setGeneratedImageUrl(imageUrl);
        } else {
            console.error("No image was generated.");
        }

    } catch (error) {
        console.error("Error generating visualization:", error);
    } finally {
        setIsGeneratingImage(false);
    }
  };


  if (currentAppView === 'contratos360') {
    return <Contratos360View clients={clients} onBack={handleBackFromContratos360} onAddAntecedent={handleAddAntecedent} onUpdateDocumentDetails={handleUpdateDocumentDetails} />;
  }

  if (currentView === 'bitacora') {
    return <UploadLogView logEntries={uploadLog} onBack={handleBackToDashboard} />
  }

  if (currentView === 'contractDetail' && viewingClient && viewingContractId) {
    return <ContractDetailView 
              client={viewingClient} 
              contractId={viewingContractId} 
              onBack={handleBackFromContractDetail}
              previousViewName={previousView}
              onUpdateDocumentDetails={handleUpdateDocumentDetails}
            />;
  }

  if (currentView === 'clientContracts' && viewingClient) {
    return <ClientContractsView client={viewingClient} onBack={handleBackToDashboard} onUpdateDocumentDetails={handleUpdateDocumentDetails} />;
  }
  
  if (currentView === 'clientInvoices' && viewingClient) {
    return <ClientInvoicesView client={viewingClient} onBack={handleBackToDashboard} onViewContract={handleViewContractDetail} />;
  }

  if (currentView === 'clientPendingInvoices' && viewingClient) {
    return <ClientPendingInvoicesView client={viewingClient} onBack={handleBackToDashboard} onViewContract={handleViewContractDetail} />;
  }


  return (
    <div className="space-y-8">
      <AddContractModal
        isOpen={isAddContractModalOpen}
        onClose={() => setAddContractModalOpen(false)}
        onAdd={handleAddNewContract}
      />
       <AddContactModal
        isOpen={isAddContactPersonModalOpen}
        onClose={() => setAddContactPersonModalOpen(false)}
        onAdd={handleAddNewContactPerson}
      />
      <ConfirmationModal
        isOpen={deleteModalState.isOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Confirmar Eliminación"
        message="¿Estás seguro de que quieres eliminar este contrato? Esta acción no se puede deshacer."
      />
      {selectedClient && (
        <>
          <LinkProposalModal
            isOpen={linkProposalModalState.isOpen}
            onClose={handleCancelLinkProposal}
            onConfirm={handleConfirmLinkProposal}
            proposal={proposalToLink || null}
            contracts={selectedClient.contracts}
          />
          <LinkContactModal
              isOpen={linkContactModalState.isOpen}
              onClose={handleCancelLinkContact}
              onConfirm={handleConfirmLinkContact}
              contact={contactToLink || null}
              contracts={selectedClient.contracts}
          />
        </>
      )}
      <AssociateUploadModal
        isOpen={associationModalState.isOpen}
        onClose={() => setAssociationModalState({ isOpen: false, files: null })}
        onConfirm={handleConfirmAssociation}
        files={associationModalState.files}
        clients={clients}
      />


      <header className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-gray-700/50">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard de Cumplimiento</h1>
          <p className="mt-1 text-gray-400">Administra documentos y facturas de tus clientes.</p>
        </div>
        <div className="flex items-center gap-4">
            <button 
              onClick={() => setCurrentView('bitacora')}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-cyan-300 bg-cyan-500/10 rounded-lg hover:bg-cyan-500/20 transition-colors"
              title="Ver bitácora de cargas"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3h9M7 16h6M7 12h6M7 8h6" />
              </svg>
              Bitácora de Carga
            </button>
            <button 
              onClick={handleNavigateToContratos360}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-purple-300 bg-purple-500/10 rounded-lg hover:bg-purple-500/20 transition-colors"
              title="Ir a Contratos 360"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m0 18a9 9 0 00-9-9" />
              </svg>
              Contratos 360
            </button>
        </div>
      </header>
      
      <section>
          <button
              onClick={() => setIsVisualizationVisible(!isVisualizationVisible)}
              className="w-full flex justify-between items-center text-left text-lg font-semibold text-gray-300 mb-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md p-1 -m-1"
              aria-expanded={isVisualizationVisible}
              aria-controls="visualization-content"
          >
              <span>Visualización de Cumplimiento 3D (Concepto)</span>
              <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-5 w-5 transition-transform duration-300 ${isVisualizationVisible ? 'rotate-180' : ''}`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
              >
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
          </button>
          <div
              id="visualization-content"
              className={`bg-gray-800/40 rounded-xl shadow-lg border border-gray-700/50 overflow-hidden transition-all duration-500 ease-in-out ${isVisualizationVisible ? 'max-h-[1000px] opacity-100 p-6' : 'max-h-0 opacity-0 p-0'}`}
          >
              <div className="space-y-4">
                  <p className="text-gray-400">Genere una visualización conceptual de un gráfico 3D que represente el estado de cumplimiento general. Este concepto visualiza el porcentaje de cumplimiento a través de una esfera holográfica donde los colores indican la proporción de documentos cumplidos, pendientes y vencidos.</p>
                  <button
                      onClick={handleGenerateVisualization}
                      disabled={isGeneratingImage}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                      {isGeneratingImage ? (
                          <>
                              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Generando Imagen...
                          </>
                      ) : "Generar Visualización de Concepto"}
                  </button>

                  {generatedImageUrl && (
                      <div className="mt-4 border-t border-gray-700 pt-4">
                          <h3 className="text-md font-semibold text-gray-200 mb-2">Concepto Generado:</h3>
                          <img src={generatedImageUrl} alt="Concepto de visualización de cumplimiento 3D" className="rounded-lg shadow-lg w-full" />
                      </div>
                  )}
              </div>
          </div>
      </section>

      {/* Client & Contract Selection Section */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-1">
                 <FilterDropdown
                    label="Cliente"
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                    options={clientOptions}
                    placeholder="Seleccione un cliente"
                />
                <div className="mt-4">
                  <button 
                      onClick={() => setMissingDocsVisible(!isMissingDocsVisible)}
                      className="w-full flex justify-between items-center text-left text-lg font-semibold text-gray-300 mb-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md p-1 -m-1"
                      aria-expanded={isMissingDocsVisible}
                      aria-controls="missing-docs-content"
                  >
                      <div className="flex items-center gap-3">
                        <span>Documentos Faltantes {selectedClient ? `(${selectedClient.name})` : '(Global)'}</span>
                        {missingDocumentsCount > 0 && (
                          <span className="px-2.5 py-1 text-xs font-semibold leading-none text-red-200 bg-red-500/40 rounded-full">
                              {missingDocumentsCount}
                          </span>
                        )}
                      </div>
                      <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          className={`h-5 w-5 transition-transform duration-300 ${isMissingDocsVisible ? 'rotate-180' : ''}`} 
                          viewBox="0 0 20 20" 
                          fill="currentColor"
                      >
                          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                  </button>
                  <div
                      id="missing-docs-content"
                      className={`transition-all duration-500 ease-in-out overflow-hidden ${isMissingDocsVisible ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}
                  >
                      <div className="pt-2">
                           <MissingDocumentsSummary clients={clientsForMissingDocs} onUpdateNote={handleUpdateDocumentNote} />
                      </div>
                  </div>
                </div>
            </div>
            <div className="lg:col-span-2">
                <button 
                    onClick={() => setIsToolsVisible(!isToolsVisible)}
                    className="w-full flex justify-between items-center text-left text-lg font-semibold text-gray-300 mb-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md p-1 -m-1"
                    aria-expanded={isToolsVisible}
                    aria-controls="tools-content"
                >
                    <span>Herramientas y Carga Rápida</span>
                    <svg 
                        xmlns="http://www.w3.org/2000/svg" 
                        className={`h-5 w-5 transition-transform duration-300 ${isToolsVisible ? 'rotate-180' : ''}`} 
                        viewBox="0 0 20 20" 
                        fill="currentColor"
                    >
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
                <div
                    id="tools-content"
                    className={`transition-all duration-500 ease-in-out overflow-hidden ${isToolsVisible ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}
                >
                    <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FileUploadDropzone onFileUpload={handleFileUpload} />
                        <CiecLogin />
                    </div>
                </div>
            </div>
        </div>
        
        {selectedClientId !== 'all' && selectedClient && (
            <div className="space-y-6">
                 {/* Client Details Section */}
                <div className="bg-gray-800/40 border border-gray-700/50 rounded-xl p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
                       {/* Contact Persons Accordion */}
                        <div>
                            <button 
                                onClick={() => setContactsVisible(!isContactsVisible)}
                                className="w-full flex justify-between items-center text-left text-lg font-semibold text-gray-300 mb-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md p-1 -m-1"
                                aria-expanded={isContactsVisible}
                                aria-controls="contacts-content"
                            >
                                <div className="flex items-center gap-2">
                                    <span>Personas de Contacto</span>
                                    {selectedClient.contactPersons && selectedClient.contactPersons.length > 0 && (
                                        <span className="px-2.5 py-1 text-xs font-semibold leading-none text-cyan-200 bg-cyan-500/30 rounded-full">
                                            {selectedClient.contactPersons.length}
                                        </span>
                                    )}
                                </div>
                                <svg 
                                    xmlns="http://www.w3.org/2000/svg" 
                                    className={`h-5 w-5 transition-transform duration-300 ${isContactsVisible ? 'rotate-180' : ''}`} 
                                    viewBox="0 0 20 20" 
                                    fill="currentColor"
                                >
                                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                            <div
                                id="contacts-content"
                                className={`transition-all duration-500 ease-in-out overflow-hidden ${isContactsVisible ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}
                            >
                                <div className="pt-2">
                                    <ContactPersonsList
                                        persons={selectedClient.contactPersons || []}
                                        contracts={selectedClient.contracts || []}
                                        onAddContact={() => setAddContactPersonModalOpen(true)}
                                        onLinkContact={handleLinkContactRequest}
                                        onUpdateGeneralNote={handleUpdateGeneralNote}
                                        onUpdateContractNote={handleUpdateContractNote}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Accepted Proposals Accordion */}
                        <div>
                            <button 
                                onClick={() => setProposalsVisible(!isProposalsVisible)}
                                className="w-full flex justify-between items-center text-left text-lg font-semibold text-gray-300 mb-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md p-1 -m-1"
                                aria-expanded={isProposalsVisible}
                                aria-controls="proposals-content"
                            >
                                <div className="flex items-center gap-2">
                                    <span>Propuestas Aceptadas</span>
                                    {selectedClient.acceptedProposals && selectedClient.acceptedProposals.length > 0 && (
                                        <span className="px-2.5 py-1 text-xs font-semibold leading-none text-cyan-200 bg-cyan-500/30 rounded-full">
                                            {selectedClient.acceptedProposals.length}
                                        </span>
                                    )}
                                </div>
                                 <svg 
                                    xmlns="http://www.w3.org/2000/svg" 
                                    className={`h-5 w-5 transition-transform duration-300 ${isProposalsVisible ? 'rotate-180' : ''}`} 
                                    viewBox="0 0 20 20" 
                                    fill="currentColor"
                                >
                                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                            <div
                                id="proposals-content"
                                className={`transition-all duration-500 ease-in-out overflow-hidden ${isProposalsVisible ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}
                            >
                                 <div className="pt-2">
                                    <AcceptedProposalsList 
                                        proposals={selectedClient.acceptedProposals || []}
                                        contracts={selectedClient.contracts || []}
                                        onAddProposal={handleAddProposal}
                                        onLinkProposal={handleLinkProposalRequest}
                                        onUpdateProposalNote={handleUpdateProposalNote}
                                        selectedContractId={selectedContractId}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contracts Section */}
                <div>
                  <button 
                      onClick={() => setContractsVisible(!isContractsVisible)}
                      className="w-full flex justify-between items-center text-left text-lg font-semibold text-gray-300 mb-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md p-1 -m-1"
                      aria-expanded={isContractsVisible}
                      aria-controls="contracts-grid"
                  >
                      <div className="flex items-center gap-2">
                          <span>Contratos de {selectedClient.name}</span>
                          {selectedClient.contracts && selectedClient.contracts.length > 0 && (
                              <span className="px-2.5 py-1 text-xs font-semibold leading-none text-cyan-200 bg-cyan-500/30 rounded-full">
                                  {selectedClient.contracts.length}
                              </span>
                          )}
                      </div>
                      <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          className={`h-5 w-5 transition-transform duration-300 ${isContractsVisible ? 'rotate-180' : ''}`} 
                          viewBox="0 0 20 20" 
                          fill="currentColor"
                      >
                          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                  </button>

                  <div
                      id="contracts-grid"
                      className={`transition-all duration-500 ease-in-out overflow-hidden ${isContractsVisible ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}
                  >
                      {selectedClient.contracts.length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-2">
                              {selectedClient.contracts.map(contract => (
                                  <ContractSummaryCard 
                                      key={contract.id}
                                      contract={contract}
                                      onSelect={setSelectedContractId}
                                      isActive={selectedContractId === contract.id}
                                      onDeleteRequest={handleDeleteRequest}
                                  />
                              ))}
                          </div>
                      ) : (
                          <div className="text-center py-10 px-6 bg-gray-800/40 rounded-lg mt-2">
                              <p className="text-gray-400">Este cliente no tiene contratos registrados.</p>
                          </div>
                      )}
                  </div>
                </div>
            </div>
        )}
      </section>

      {/* Main Content */}
      {selectedClientId === 'all' ? (
        <AllClientsSummary clients={clients} onSelectClient={setSelectedClientId} onViewContracts={handleViewClientContracts} onViewInvoices={handleViewClientInvoices} onViewPendingInvoices={handleViewClientPendingInvoices}/>
      ) : (
        <div className="bg-gray-800/40 rounded-xl shadow-lg border border-gray-700/50 overflow-hidden">
          {selectedContract && selectedClient ? (
            <>
              {selectedInvoice ? (
                // Invoice Detail View
                <div className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                      <div>
                          <button onClick={handleBackToInvoices} className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-2">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                              </svg>
                              Volver a Facturas
                          </button>
                          <h2 className="text-2xl font-semibold text-white mt-1">
                              Detalles de Documentos <span className="text-gray-400 font-normal">- Factura {selectedInvoice.number}</span>
                          </h2>
                      </div>
                  </div>

                  <StatusSummary documents={selectedInvoice.documents} activeFilter={activeStatusFilter} onFilterChange={setActiveStatusFilter} />
                  
                  <InvoiceNotes invoice={selectedInvoice} onUpdateNote={handleUpdateInvoiceNote} />

                  <div className="bg-gray-900/50 p-4 rounded-lg">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                      <h3 className="text-lg font-semibold text-gray-200">Lista de Documentos</h3>
                      <DocumentTypeFilter documents={selectedInvoice.documents} activeFilter={docTypeFilter} onFilterChange={setDocTypeFilter} />
                    </div>
                    <DocumentTable documents={selectedInvoice.documents} activeFilter={activeStatusFilter} docTypeFilter={docTypeFilter}/>
                  </div>
                </div>
              ) : (
                // Invoice List View with Accordions
                <div>
                    {/* Invoice Summary Accordion */}
                    <div>
                        <button
                            onClick={() => setInvoiceSummaryVisible(!isInvoiceSummaryVisible)}
                            className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-800/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                            aria-expanded={isInvoiceSummaryVisible}
                            aria-controls="invoice-summary-content"
                        >
                            <h3 className="text-xl font-semibold text-white">Resumen de facturas y documentos</h3>
                             <div className="ml-4">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className={`h-6 w-6 text-gray-400 transition-transform duration-300 ${isInvoiceSummaryVisible ? 'rotate-180' : ''}`}
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                >
                                    <path
                                    fillRule="evenodd"
                                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                    clipRule="evenodd"
                                    />
                                </svg>
                            </div>
                        </button>
                        <div
                            id="invoice-summary-content"
                            className={`transition-all duration-500 ease-in-out overflow-hidden ${isInvoiceSummaryVisible ? 'max-h-[5000px] opacity-100' : 'max-h-0 opacity-0'}`}
                        >
                            <div className="border-t border-gray-700">
                                <div className="p-6">
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                        <div>
                                            <h2 className="text-2xl font-semibold text-white">{selectedContract.name}</h2>
                                            <p className="text-gray-400 mt-1">Filtra las facturas por su estado de pago.</p>
                                        </div>
                                        <div className="flex-shrink-0 flex items-center gap-2 p-1 bg-gray-900/50 rounded-lg">
                                            <button
                                                onClick={() => setInvoicePaymentFilter('all')}
                                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${invoicePaymentFilter === 'all' ? 'bg-cyan-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                                            >
                                                Todas
                                            </button>
                                            <button
                                                onClick={() => setInvoicePaymentFilter(InvoicePaymentStatus.PAID)}
                                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${invoicePaymentFilter === InvoicePaymentStatus.PAID ? 'bg-green-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                                            >
                                                Pagadas
                                            </button>
                                            <button
                                                onClick={() => setInvoicePaymentFilter(InvoicePaymentStatus.PENDING)}
                                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 ${invoicePaymentFilter === InvoicePaymentStatus.PENDING ? 'bg-yellow-500 text-white shadow' : 'text-gray-300 hover:bg-gray-700'}`}
                                            >
                                                Por Pagar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <InvoiceSummaryTable invoices={filteredInvoices} onSelectInvoice={handleSelectInvoice} />
                            </div>
                        </div>
                    </div>
                  
                    {/* Contract Manager Accordion */}
                    <div className="border-t border-gray-700">
                        <button
                            onClick={() => setContractManagerVisible(!isContractManagerVisible)}
                            className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-800/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                            aria-expanded={isContractManagerVisible}
                            aria-controls="contract-manager-content"
                        >
                            <h3 className="text-xl font-semibold text-white">Administrador de Documentos del Contrato</h3>
                            <div className="ml-4">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className={`h-6 w-6 text-gray-400 transition-transform duration-300 ${isContractManagerVisible ? 'rotate-180' : ''}`}
                                viewBox="0 0 20 20"
                                fill="currentColor"
                            >
                                <path
                                fillRule="evenodd"
                                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                clipRule="evenodd"
                                />
                            </svg>
                            </div>
                        </button>
                        <div
                            id="contract-manager-content"
                            className={`transition-all duration-500 ease-in-out overflow-hidden ${isContractManagerVisible ? 'max-h-[5000px] opacity-100' : 'max-h-0 opacity-0'}`}
                        >
                            <ContractManager 
                                contract={selectedContract} 
                                client={selectedClient} 
                                onAddContract={() => setAddContractModalOpen(true)}
                                onUpdateNotes={handleUpdateContractNotes}
                                onUpdateDocumentDetails={handleUpdateDocumentDetails}
                                onNavigateToContratos360={handleNavigateToContratos360}
                                isCollapsible={true}
                            />
                        </div>
                    </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 px-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <h3 className="mt-2 text-lg font-medium text-gray-300">Seleccione un Contrato</h3>
              <p className="mt-1 text-sm text-gray-500">Elija un cliente y un contrato para ver los detalles de cumplimiento.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
