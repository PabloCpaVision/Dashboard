
import React from 'react';
import { DocumentStatus } from '../types';

interface DocumentTypeIconProps {
  name: string;
  status: DocumentStatus;
  size?: 'sm' | 'md';
}

const statusColorMap: Record<DocumentStatus, string> = {
  [DocumentStatus.COMPLETED]: 'text-green-400',
  [DocumentStatus.PENDING]: 'text-yellow-400',
  [DocumentStatus.OVERDUE]: 'text-red-400',
};

const DocumentTypeIcon: React.FC<DocumentTypeIconProps> = ({ name, status, size = 'md' }) => {
  const lowerCaseName = name.toLowerCase();
  const colorClass = statusColorMap[status] || 'text-gray-400';
  const sizeClass = size === 'sm' ? 'h-5 w-5' : 'h-6 w-6';

  const getIcon = () => {
    if (lowerCaseName.includes('fiscal')) {
      // Icon for Fiscal/Tax ID
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18M18.75 3v18M9 6.75h6.75M9 11.25h6.75M9 15.75h6.75" />
        </svg>
      );
    }
    if (lowerCaseName.includes('sat')) {
        // Icon for Tax Authority Compliance
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }
    if (lowerCaseName.includes('imss')) {
        // Icon for Social Security
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
      );
    }
    if (lowerCaseName.includes('infonavit')) {
        // Icon for Housing Fund
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
        </svg>
      );
    }
    if (lowerCaseName.includes('repse')) {
      // Icon for REPSE Registration
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zm0 0c0 1.657 1.007 3 2.25 3S21 13.657 21 12a9 9 0 10-2.636 6.364M16.5 12V8.25" />
        </svg>
      );
    }
    
    // Default document icon
    return (
      <svg xmlns="http://www.w3.org/2000/svg" className={sizeClass} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    );
  };
  
  const icon = getIcon();

  return (
    <div className={`${colorClass} flex-shrink-0`} title={name}>
      {icon}
    </div>
  );
};

export default DocumentTypeIcon;
