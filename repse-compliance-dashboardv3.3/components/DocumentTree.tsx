import React, { useMemo } from 'react';
import { Contract, RelatedDocument, RelatedDocumentType } from '../types';
import DocumentNode from './DocumentNode';
import { getDocumentValidityStatus } from '../utils';

const renderAmendmentNodes = (docs: RelatedDocument[], isLastBranch: boolean, onDocumentSelect: (docId: string) => void, onUpdateDocumentDetails: (documentId: string, details: Partial<Pick<RelatedDocument, 'startDate' | 'endDate'>>) => void) => {
  return (
    <ul className="pl-10">
      {docs.map((doc, index) => {
        const isLast = index === docs.length - 1;
        return (
          <li key={doc.id} className="relative py-4">
            {/* Vertical line segment */}
            <span className={`absolute left-[-18px] top-0 w-0.5 bg-gray-700/50 ${isLast && isLastBranch ? 'h-10' : 'h-full'}`} aria-hidden="true"></span>
            {/* Horizontal line segment */}
            <span className="absolute left-[-18px] top-10 w-4 h-0.5 bg-gray-700/50" aria-hidden="true"></span>
            <div className={doc.type === RelatedDocumentType.ANEXO ? 'pl-8' : ''}>
              <DocumentNode 
                id={doc.id} 
                type={doc.type} 
                name={doc.name} 
                date={doc.date} 
                onClick={onDocumentSelect}
                startDate={doc.startDate}
                endDate={doc.endDate}
                renewalInfo={doc.renewalInfo}
                status={getDocumentValidityStatus(doc.endDate)}
                onUpdateDocumentDetails={onUpdateDocumentDetails}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
};

interface DocumentTreeProps {
  contract: Contract;
  documents: RelatedDocument[];
  onDocumentSelect: (docId: string) => void;
  onUpdateDocumentDetails: (contractId: string, documentId: string, details: Partial<Pick<RelatedDocument, 'name' | 'type' | 'startDate' | 'endDate'>>) => void;
}

const DocumentTree: React.FC<DocumentTreeProps> = ({ contract, documents, onDocumentSelect, onUpdateDocumentDetails }) => {
  const { signedContracts, amendments, terminations } = useMemo(() => {
    const signedContracts = documents.filter(d => d.type === RelatedDocumentType.CONTRATO_FIRMADO);
    const amendments = documents.filter(d => d.type === RelatedDocumentType.ANEXO || d.type === RelatedDocumentType.ADDENDA).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const terminations = documents.filter(d => d.type === RelatedDocumentType.TERMINACION);
    return { signedContracts, amendments, terminations };
  }, [documents]);

  const mainBranches = [
      ...signedContracts,
      ...terminations
  ].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());


  return (
    <div className="relative pl-6">
      <ul className="relative">
        {/* Main vertical trunk */}
        {mainBranches.length > 0 && <div className="absolute left-[-22px] top-10 bottom-10 w-0.5 bg-gray-700/50" aria-hidden="true"></div>}

        <li className="relative pb-4">
          <DocumentNode 
            id={contract.id} 
            type="CONTRATO" 
            name={contract.name} 
            date={contract.startDate} 
            onClick={onDocumentSelect}
            startDate={contract.startDate}
            endDate={contract.endDate}
            status={getDocumentValidityStatus(contract.endDate)}
            onUpdateDocumentDetails={(docId, details) => onUpdateDocumentDetails(contract.id, docId, details)}
          />
        </li>

        {mainBranches.map((doc, branchIndex) => {
          const isLastBranch = branchIndex === mainBranches.length - 1;
          
          return (
            <li key={doc.id} className="relative py-4">
              {/* Horizontal line segment from main trunk */}
              <span className="absolute left-[-22px] top-10 w-5 h-0.5 bg-gray-700/50" aria-hidden="true"></span>
              <DocumentNode 
                id={doc.id} 
                type={doc.type} 
                name={doc.name} 
                date={doc.date} 
                onClick={onDocumentSelect}
                startDate={doc.startDate}
                endDate={doc.endDate}
                renewalInfo={doc.renewalInfo}
                status={getDocumentValidityStatus(doc.endDate)}
                onUpdateDocumentDetails={(docId, details) => onUpdateDocumentDetails(contract.id, docId, details)}
              />
              
              {/* Render amendments only for signed contracts */}
              {doc.type === RelatedDocumentType.CONTRATO_FIRMADO && amendments.length > 0 && renderAmendmentNodes(amendments, isLastBranch, onDocumentSelect, (docId, details) => onUpdateDocumentDetails(contract.id, docId, details))}
            </li>
          );
        })}

        {mainBranches.length === 0 && (
             <p className="text-sm text-gray-500 italic pt-4">No hay documentos relacionados para mostrar en la jerarquía.</p>
        )}
      </ul>
    </div>
  );
};

export default DocumentTree;