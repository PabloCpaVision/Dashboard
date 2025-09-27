import React, { useState } from 'react';
import { ContactPerson, Contract } from '../types';

const MailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const PhoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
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

interface ContactPersonsListProps {
  persons: ContactPerson[];
  contracts: Contract[];
  onAddContact: () => void;
  onLinkContact: (contactId: string) => void;
  onUpdateGeneralNote: (contactId: string, note: string) => void;
  onUpdateContractNote: (contactId: string, contractId: string, note: string) => void;
}

const ContactPersonsList: React.FC<ContactPersonsListProps> = ({ persons, contracts, onAddContact, onLinkContact, onUpdateGeneralNote, onUpdateContractNote }) => {
  const [editingState, setEditingState] = useState<{ contactId: string; field: 'general' | string } | null>(null);
  const [editText, setEditText] = useState('');

  const handleEditClick = (personId: string, field: 'general' | string, currentText: string) => {
    setEditingState({ contactId: personId, field });
    setEditText(currentText);
  };

  const handleCancel = () => {
    setEditingState(null);
    setEditText('');
  };

  const handleSave = () => {
    if (!editingState) return;
    const { contactId, field } = editingState;
    if (field === 'general') {
        onUpdateGeneralNote(contactId, editText);
    } else {
        onUpdateContractNote(contactId, field, editText);
    }
    handleCancel();
  };
  
  const isEditing = (personId: string, field: 'general' | string) => {
    return editingState?.contactId === personId && editingState?.field === field;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-gray-700 pb-2">
        <h3 className="text-lg font-semibold text-gray-200">Personas de Contacto</h3>
        <button
          onClick={onAddContact}
          className="bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 font-semibold py-2 px-3 rounded-md text-xs transition-colors"
          title="Agregar nueva persona de contacto"
        >
            + Nuevo Contacto
        </button>
      </div>
      
      {persons.length > 0 ? (
        <div className="space-y-3">
          {persons.map((person) => (
              <div key={person.id} className="bg-gray-900/50 p-3 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <p className="font-semibold text-white">{person.name}</p>
                        <p className="text-sm text-gray-400 italic">{person.role}</p>
                    </div>
                    <button 
                        onClick={() => onLinkContact(person.id)}
                        className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 bg-gray-800 hover:bg-gray-700 transition-colors px-2 py-1 rounded-md"
                        title="Vincular a contratos"
                    >
                        <LinkIcon />
                        Vincular
                    </button>
                </div>

                {/* General Note Section */}
                <div className="text-sm my-2 p-2 bg-gray-800/50 rounded-md">
                    <label className="text-xs font-semibold text-gray-400">Nota General</label>
                     {isEditing(person.id, 'general') ? (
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
                               {person.generalNote || 'Sin nota general...'}
                           </p>
                           <button onClick={() => handleEditClick(person.id, 'general', person.generalNote || '')} className="p-1 text-gray-500 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                <EditIcon/>
                           </button>
                        </div>
                    )}
                </div>

                <div className="space-y-1 text-sm mb-3">
                    <a href={`mailto:${person.email}`} className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors">
                        <MailIcon />
                        <span>{person.email}</span>
                    </a>
                    <a href={`tel:${person.phone}`} className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors">
                        <PhoneIcon />
                        <span>{person.phone}</span>
                    </a>
                </div>

                {person.linkedContracts && person.linkedContracts.length > 0 && (
                    <div className="border-t border-gray-700/50 pt-2 mt-2">
                        <p className="text-xs font-semibold text-gray-400 mb-1.5">Contratos Vinculados y Notas:</p>
                        <div className="space-y-2">
                            {person.linkedContracts.map(linked => {
                                const contract = contracts.find(c => c.id === linked.contractId);
                                if (!contract) return null;
                                
                                return (
                                <div key={linked.contractId} className="p-2 bg-gray-800/50 rounded-md text-sm group">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-green-300 bg-green-500/10 px-2 py-0.5 rounded-full font-medium">
                                            {contract.name}
                                        </span>
                                        {!isEditing(person.id, contract.id) && (
                                            <button onClick={() => handleEditClick(person.id, contract.id, linked.note || '')} className="p-1 text-gray-500 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <EditIcon/>
                                            </button>
                                        )}
                                    </div>
                                    <div className="mt-1.5 pl-1">
                                        {isEditing(person.id, contract.id) ? (
                                             <div>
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
                                            <p className="text-gray-300 italic whitespace-pre-wrap">
                                                {linked.note || 'Sin nota para este contrato...'}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                )
                            })}
                        </div>
                    </div>
                )}
              </div>
            ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500 italic mt-2">No hay personas de contacto registradas.</p>
      )}
    </div>
  );
};

export default ContactPersonsList;