import React, { useState } from 'react';
import { AntecedentType, Antecedent, Proposal } from '../types';
import { formatDate } from '../utils';

interface AddAntecedentFormProps {
  contractId: string;
  onAddAntecedent: (contractId: string, antecedent: Antecedent) => void;
  proposals: (Proposal & { status: string })[];
}

const AddAntecedentForm: React.FC<AddAntecedentFormProps> = ({ contractId, onAddAntecedent, proposals }) => {
  const [activeTab, setActiveTab] = useState<AntecedentType | 'Propuestas'>(AntecedentType.COMMENT);
  const [comment, setComment] = useState('');
  const [fileTitle, setFileTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let newAntecedent: Omit<Antecedent, 'id' | 'timestamp' | 'user'> | null = null;

    if (activeTab === AntecedentType.COMMENT && comment.trim()) {
      newAntecedent = {
        type: AntecedentType.COMMENT,
        title: 'Nuevo Comentario',
        content: comment.trim(),
      };
    } else if (activeTab === AntecedentType.FILE && file) {
      newAntecedent = {
        type: AntecedentType.FILE,
        title: fileTitle.trim() || file.name,
        url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' // Placeholder
      };
    }

    if (newAntecedent) {
      onAddAntecedent(contractId, {
        ...newAntecedent,
        id: `ant-${Date.now()}`,
        timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
        user: 'Usuario Admin', // Hardcoded user
      });
      // Reset form
      setComment('');
      setFileTitle('');
      setFile(null);
    }
  };
  
  const TABS: (AntecedentType | 'Propuestas')[] = [AntecedentType.COMMENT, AntecedentType.FILE, AntecedentType.EMAIL, AntecedentType.AUDIO, 'Propuestas'];

  return (
    <div className="p-4 bg-gray-900/30">
      <div className="flex items-center border-b border-gray-700/50 mb-3 flex-wrap">
        {TABS.map(tab => (
           <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-semibold -mb-px border-b-2 transition-colors ${activeTab === tab ? 'text-cyan-300 border-cyan-400' : 'text-gray-400 border-transparent hover:text-white hover:border-gray-500'}`}
           >
                {tab}
           </button>
        ))}
      </div>

      {activeTab === 'Propuestas' ? (
        <div className="py-2 max-h-80 overflow-y-auto">
            {proposals && proposals.length > 0 ? (
                <ul className="space-y-3">
                    {proposals.map(proposal => (
                        <li key={proposal.id} className="bg-gray-800/50 p-3 rounded-lg border border-gray-700/50">
                            <div className="flex justify-between items-start gap-3">
                                <div className="flex-1">
                                    <p className="font-semibold text-white">{proposal.name}</p>
                                    <div className="flex items-center gap-4 text-xs text-gray-400 mt-1 font-mono flex-wrap">
                                        <span>Creación: {formatDate(proposal.creationDate)}</span>
                                        {proposal.acceptanceDate && <span>Aceptación: {formatDate(proposal.acceptanceDate)}</span>}
                                    </div>
                                </div>
                                <span className={`flex-shrink-0 text-xs font-semibold px-2 py-1 rounded-full ${
                                    proposal.status === 'Aceptada' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                                }`}>
                                    {proposal.status}
                                </span>
                            </div>
                            <div className="mt-3 flex justify-between items-center">
                                <p className="text-cyan-400 font-semibold font-mono text-lg">
                                    {new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(proposal.amount)}
                                </p>
                                <a href={proposal.url} target="_blank" rel="noopener noreferrer" className="text-sm text-cyan-400 hover:underline hover:text-cyan-300 transition-colors">
                                    Ver Propuesta &rarr;
                                </a>
                            </div>
                            {proposal.generalNote && (
                                <p className="text-sm text-gray-400 italic mt-3 pt-3 border-t border-gray-700/50 whitespace-pre-wrap">
                                    {proposal.generalNote}
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="text-center p-4 text-sm text-gray-500 italic">
                    No hay propuestas registradas para este cliente.
                </div>
            )}
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
            {activeTab === AntecedentType.COMMENT && (
            <div>
                <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Escribe un comentario o nota..."
                className="block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm"
                rows={3}
                required
                />
            </div>
            )}
            {activeTab === AntecedentType.FILE && (
            <div className="space-y-2">
                <input
                type="text"
                value={fileTitle}
                onChange={(e) => setFileTitle(e.target.value)}
                placeholder="Título o descripción del archivo (opcional)"
                className="block w-full rounded-md border-0 bg-white/5 py-2 px-3 text-white shadow-sm ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm"
                />
                <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-500/20 file:text-cyan-300 hover:file:bg-cyan-500/30"
                required
                />
            </div>
            )}
            {(activeTab === AntecedentType.EMAIL || activeTab === AntecedentType.AUDIO) && (
                <div className="text-center p-4 text-sm text-gray-500 italic">
                    La funcionalidad para agregar {activeTab} estará disponible próximamente.
                </div>
            )}
            <div className="mt-3 flex justify-end">
                <button
                    type="submit"
                    disabled={(activeTab === AntecedentType.COMMENT && !comment.trim()) || (activeTab === AntecedentType.FILE && !file) || (activeTab !== AntecedentType.COMMENT && activeTab !== AntecedentType.FILE)}
                    className="px-4 py-2 text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Agregar al Historial
                </button>
            </div>
        </form>
      )}
    </div>
  );
};

export default AddAntecedentForm;