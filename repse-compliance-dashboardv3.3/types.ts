export enum DocumentStatus {
  COMPLETED = 'Cumplido',
  PENDING = 'Pendiente',
  OVERDUE = 'Vencido',
}

export enum InvoicePaymentStatus {
  PAID = 'Pagada',
  PENDING = 'Por Pagar',
}

export enum RelatedDocumentType {
  ANEXO = 'Anexo',
  ADDENDA = 'Addenda',
  TERMINACION = 'Terminación',
  CONTRATO_FIRMADO = 'Contrato Firmado',
}

export enum DocumentValidityStatus {
  VIGENTE = 'Vigente',
  VENCIDO = 'Vencido',
}

export enum AntecedentType {
  COMMENT = 'Comentario',
  FILE = 'Archivo',
  EMAIL = 'Correo',
  AUDIO = 'Audio',
  RFP = 'RFP',
}

export interface Antecedent {
  id: string;
  type: AntecedentType;
  title: string;
  content?: string;
  url?: string;
  timestamp: string;
  user: string;
}

export interface RelatedDocument {
  id: string;
  type: RelatedDocumentType;
  name: string;
  date: string;
  startDate: string;
  endDate: string;
  renewalInfo?: {
    isAutomatic: boolean;
    period: string; // e.g., "1 año", "6 meses"
  };
}

export interface Document {
  id: string;
  name: string;
  status: DocumentStatus;
  dueDate: string;
  lastUpdated: string;
  notes?: string;
}

export interface Payment {
  date: string;
  amount: number;
}

export interface Invoice {
  id:string;
  number: string;
  paymentStatus: InvoicePaymentStatus;
  issueDate: string;
  serviceStartDate: string;
  serviceEndDate: string;
  amount: number;
  documents: Document[];
  payments?: Payment[];
  notes?: string;
}

export interface ChangeLogEntry {
  id: string;
  documentId: string;
  timestamp: string;
  user: string;
  fieldChanged: 'nombre' | 'tipo' | 'fecha de inicio' | 'fecha de fin';
  oldValue: string;
  newValue: string;
}

export interface Contract {
  id: string;
  name: string;
  objective?: string;
  startDate: string;
  endDate: string;
  location?: string;
  coordinates?: { lat: number; lng: number };
  invoices: Invoice[];
  relatedDocuments?: RelatedDocument[];
  changeLog?: ChangeLogEntry[];
  antecedents?: Antecedent[];
  notes?: string;
  documents?: Document[]; // Allow contracts to have compliance documents directly
}

export interface LinkedContractInfo {
  contractId: string;
  note?: string;
}

export interface ContactPerson {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  generalNote?: string;
  linkedContracts?: LinkedContractInfo[];
}

export interface Proposal {
  id: string;
  name: string;
  creationDate: string;
  acceptanceDate?: string;
  amount: number;
  url: string;
  linkedContractId?: string;
  generalNote?: string;
}

export interface Client {
  id: string;
  name: string;
  contracts: Contract[];
  contactPersons?: ContactPerson[];
  acceptedProposals?: Proposal[];
  rejectedProposals?: Proposal[];
}

export interface UploadLogEntry {
  id: string;
  fileName: string;
  user: string;
  timestamp: string;
  status: 'Exitosa' | 'Fallida';
  clientId: string;
  clientName: string;
  contractId: string;
  contractName: string;
  invoiceId: string;
  invoiceNumber: string;
  url?: string;
  notes?: string;
  source?: 'SAT' | 'Manual';
}