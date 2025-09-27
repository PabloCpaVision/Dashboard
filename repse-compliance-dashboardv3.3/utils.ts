import { DocumentValidityStatus } from './types';

export const formatDate = (isoDate: string): string => {
  if (!isoDate || !isoDate.includes('-')) {
    return isoDate;
  }
  const parts = isoDate.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    const [year, month, day] = parts;
    return `${day}-${month}-${year}`;
  }
  return isoDate;
};

export const formatDateForInput = (isoDate: string): string => {
  if (!isoDate) return '';
  return isoDate.split('T')[0];
};

export const formatTimestamp = (timestamp: string): string => {
  if (!timestamp) return timestamp;
  const parts = timestamp.split(' ');
  if (parts.length > 0) {
    parts[0] = formatDate(parts[0]);
  }
  return parts.join(' ');
};

export const getDocumentValidityStatus = (endDate?: string): DocumentValidityStatus => {
  if (!endDate) {
    return DocumentValidityStatus.VIGENTE;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // The date string is 'YYYY-MM-DD'. To avoid timezone issues where this might be interpreted as UTC midnight,
  // we parse the components and create a date in the local timezone.
  const parts = endDate.split('-');
  if (parts.length !== 3) {
    return DocumentValidityStatus.VIGENTE; // Invalid format, assume valid
  }
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // month is 0-indexed
  const day = parseInt(parts[2], 10);
  
  if (isNaN(year) || isNaN(month) || isNaN(day)) {
    return DocumentValidityStatus.VIGENTE; // Invalid date parts
  }

  const documentEndDate = new Date(year, month, day);

  if (documentEndDate < today) {
    return DocumentValidityStatus.VENCIDO;
  }
  return DocumentValidityStatus.VIGENTE;
};