import React, { useRef, useState } from 'react';
import { Proposal, Contract } from '../types';
import { formatDate } from '../utils';

const ViewIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const LinkIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
  </svg>
);

const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);

const SaveIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const CancelIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);


interface AcceptedProposalsListProps {
  proposals: Proposal[];
  contracts: Contract[];
  onAddProposal: (file: File) => void;
  onLinkProposal: (proposalId: string) => void;
  onUpdateProposalNote: (proposalId: string, note: string) => void;
  selectedContractId: string;
}

const AcceptedProposalsList: React.FC<AcceptedProposalsListProps> = ({ proposals, contracts, onAddProposal, onLinkProposal, onUpdateProposalNote, selectedContractId }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingProposalId, setEditingProposalId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const handleAddClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAddProposal(file);
    }
    if (e.target) {
      e.target.value = ''; // Reset input to allow uploading the same file again
    }
  };

  const handleEditClick = (proposalId: string, currentNote: string) => {
    setEditingProposalId(proposalId);
    setEditText(currentNote);
  };

  const handleCancel = () => {
    setEditingProposalId(null);
    setEditText('');
  };

  const handleSave = () => {
    if (!editingProposalId) return;
    onUpdateProposalNote(editingProposalId, editText);
    handleCancel();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-gray-700 pb-2">
        <h3 className="text-lg font-semibold text-gray-200">Propuestas Aceptadas</h3>
        <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf"
            aria-hidden="true"
        />
        <button
            onClick={handleAddClick}
            className="bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 font-semibold py-2 px-3 rounded-md text-xs transition-colors"
            title="Cargar nueva propuesta aceptada"
        >
            + Cargar Propuesta
        </button>
      </div>

      {proposals.length > 0 ? (
        <div className="space-y-3">
          {proposals.map((proposal) => {
            const linkedContract = proposal.linkedContractId
              ? contracts.find(c => c.id === proposal.linkedContractId)
              : null;
            const isLinkedToSelectedContract = proposal.linkedContractId === selectedContractId && selectedContractId !== '';
            const isEditing = editingProposalId === proposal.id;

            return (
              <div
                key={proposal.id}
                className={`bg-gray-900/50 p-3 rounded-lg transition-all duration-200 ${isLinkedToSelectedContract ? 'ring-2 ring-cyan-400' : 'ring-1 ring-transparent hover:ring-gray-700'}`}
              >
                <div className="flex justify-between items-start gap-3">
                    <div className="flex-1">
                        <p className="font-semibold text-white">{proposal.name}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-400 mt-1 font-mono">
                            <span>Creación: {formatDate(proposal.creationDate)}</span>
                            <span>Aceptación: {formatDate(proposal.acceptanceDate)}</span>
                        </div>
                    </div>
                    <div className="flex-shrink-0 flex items-center gap-2">
                         <a 
                          href={proposal.url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="p-1.5 text-gray-400 hover:text-cyan-300 bg-gray-800 hover:bg-gray-700 rounded-md transition-colors"
                          title="Visualizar propuesta"
                        >
                            <ViewIcon />
                        </a>
                    </div>
                </div>
                
                <div className="mt-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div className="text-cyan-400 font-semibold font-mono text-lg">
                        {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(proposal.amount)}
                    </div>

                    {linkedContract ? (
                        <div className="flex items-center gap-2 text-xs text-green-300 bg-green-500/10 px-2.5 py-1 rounded-full font-medium">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                            </svg>
                            <span className="truncate" title={linkedContract.name}>{linkedContract.name}</span>
                        </div>
                    ) : (
                        <button
                          onClick={() => onLinkProposal(proposal.id)}
                          className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 bg-gray-800 hover:bg-gray-700 transition-colors px-2 py-1 rounded-md"
                          title="Vincular a contrato"
                        >
                          <LinkIcon />
                          Vincular a Contrato
                        </button>
                    )}
                </div>

                {/* General Note Section */}
                <div className="text-sm mt-3 pt-3 border-t border-gray-700/50">
                    <label className="text-xs font-semibold text-gray-400">Nota General</label>
                     {isEditing ? (
                        <div className="mt-1">
                            <textarea
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                className="w-full bg-gray-700 text-gray-200 rounded-md p-1.5 text-sm focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                                rows={2}
                                autoFocus
                            />
                            <div className="flex items-center justify-end gap-2 mt-1">
                                <button onClick={handleCancel} title="Cancelar" className="p-1 text-gray-400 hover:text-white"><CancelIcon/></button>
                                <button onClick={handleSave} title="Guardar" className="p-1 text-green-400 hover:text-green-300"><SaveIcon/></button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-start justify-between gap-2 mt-1 group">
                           <p className="text-gray-300 italic whitespace-pre-wrap flex-grow">
                               {proposal.generalNote || 'Sin nota general...'}
                           </p>
                           <button onClick={() => handleEditClick(proposal.id, proposal.generalNote || '')} className="p-1 text-gray-500 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                <EditIcon/>
                           </button>
                        </div>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-gray-500 italic mt-2">No hay propuestas aceptadas registradas.</p>
      )}
    </div>
  );
};

export default AcceptedProposalsList;