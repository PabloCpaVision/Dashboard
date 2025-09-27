import { Client, DocumentStatus, InvoicePaymentStatus, UploadLogEntry, RelatedDocumentType, AntecedentType } from './types';

export const MOCK_CLIENTS: Client[] = [
  {
    id: 'client-1',
    name: 'Constructora Acme S.A. de C.V.',
    contracts: [
      {
        id: 'con-1a',
        name: 'Contrato Obra Edificio Reforma 2024',
        startDate: '2024-06-01',
        endDate: '2025-05-31',
        antecedents: [
          {
            id: 'ant-1',
            type: AntecedentType.COMMENT,
            title: 'Llamada de seguimiento',
            content: 'Se realizó llamada con el Lic. Torres para revisar el alcance del Anexo 2. Se acordó enviar una versión actualizada a más tardar el viernes.',
            timestamp: '2024-06-12 10:30:00',
            user: 'Usuario Admin'
          },
          {
            id: 'ant-2',
            type: AntecedentType.RFP,
            title: 'RFP Original',
            url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            timestamp: '2024-05-05 15:00:00',
            user: 'Sistema'
          },
          {
            id: 'ant-3',
            type: AntecedentType.EMAIL,
            title: 'Confirmación de materiales',
            content: 'De: ana.torres@acme.com\nPara: usuario@empresa.com\n\nEstimados, \nConfirmamos la recepción de la Addenda 001 y estamos de acuerdo con el cambio de materiales propuesto. \n\nSaludos.',
            timestamp: '2024-06-16 09:15:00',
            user: 'Ana Torres'
          }
        ],
        relatedDocuments: [
            { 
              id: 'rd-0', 
              type: RelatedDocumentType.CONTRATO_FIRMADO, 
              name: 'Contrato Original Firmado', 
              date: '2024-06-01',
              startDate: '2024-06-01',
              endDate: '2025-05-31',
              renewalInfo: {
                isAutomatic: true,
                period: '1 año'
              }
            },
            { id: 'rd-1', type: RelatedDocumentType.ANEXO, name: 'Anexo 1 - Especificaciones Técnicas', date: '2024-06-05', startDate: '2024-06-05', endDate: '2025-05-31' },
            { id: 'rd-2', type: RelatedDocumentType.ANEXO, name: 'Anexo 2 - Planos Arquitectónicos', date: '2024-06-10', startDate: '2024-06-10', endDate: '2025-05-31' },
            { id: 'rd-3', type: RelatedDocumentType.ADDENDA, name: 'Addenda 001 - Cambio de Materiales', date: '2024-06-15', startDate: '2024-06-15', endDate: '2025-05-31' },
            { 
              id: 'rd-4', 
              type: RelatedDocumentType.ANEXO, 
              name: 'Anexo 3 - Calendario de Obra', 
              date: '2024-06-20',
              startDate: '2024-06-20',
              endDate: '2024-12-31'
            },
            { 
              id: 'rd-5', 
              type: RelatedDocumentType.ANEXO, 
              name: 'Anexo 4 - Pólizas de Seguro', 
              date: '2024-06-25',
              startDate: '2024-07-01',
              endDate: '2025-06-30',
              renewalInfo: {
                isAutomatic: true,
                period: 'Anual'
              }
            },
            { id: 'rd-6', type: RelatedDocumentType.ADDENDA, name: 'Addenda 002 - Extensión de Plazo', date: '2024-06-30', startDate: '2024-06-30', endDate: '2026-05-31' },
            { id: 'rd-7', type: RelatedDocumentType.ANEXO, name: 'Anexo 5 - Licencia de Construcción', date: '2024-07-05', startDate: '2024-07-05', endDate: '2025-07-04' },
            { id: 'rd-8', type: RelatedDocumentType.ANEXO, name: 'Anexo 6 - Lista de Subcontratistas', date: '2024-07-10', startDate: '2024-07-10', endDate: '2025-05-31' },
            { id: 'rd-9', type: RelatedDocumentType.ADDENDA, name: 'Addenda 003 - Ajuste Presupuestal', date: '2024-07-15', startDate: '2024-07-15', endDate: '2025-05-31' },
            { id: 'rd-10', type: RelatedDocumentType.ANEXO, name: 'Anexo 7 - Protocolos de Seguridad', date: '2024-07-20', startDate: '2024-07-20', endDate: '2025-05-31' },
            { id: 'rd-11', type: RelatedDocumentType.ANEXO, name: 'Anexo 8 - Fichas Técnicas de Equipos', date: '2024-07-25', startDate: '2024-07-25', endDate: '2025-05-31' },
            { id: 'rd-12', type: RelatedDocumentType.ADDENDA, name: 'Addenda 004 - Modificación de Cláusula', date: '2024-07-30', startDate: '2024-07-30', endDate: '2025-05-31' },
            { id: 'rd-13', type: RelatedDocumentType.ANEXO, name: 'Anexo 9 - Reporte Fotográfico Inicial', date: '2024-08-05', startDate: '2024-08-05', endDate: '2025-05-31' },
            { id: 'rd-14', type: RelatedDocumentType.ANEXO, name: 'Anexo 10 - Plan de Calidad', date: '2024-08-10', startDate: '2024-08-10', endDate: '2025-05-31' },
            { id: 'rd-15', type: RelatedDocumentType.ADDENDA, name: 'Addenda 005 - Inclusión de Penalizaciones', date: '2024-08-15', startDate: '2024-08-15', endDate: '2025-05-31' },
            { 
              id: 'rd-16', 
              type: RelatedDocumentType.TERMINACION, 
              name: 'Acta de Terminación y Finiquito', 
              date: '2024-08-20',
              startDate: '2025-05-31',
              endDate: '2025-05-31'
            },
        ],
        invoices: [
          {
            id: 'inv-1a',
            number: 'FAC-2024-001',
            paymentStatus: InvoicePaymentStatus.PAID,
            // FIX: Added missing properties to conform to Invoice type
            issueDate: '2024-07-01',
            serviceStartDate: '2024-07-01',
            serviceEndDate: '2024-07-31',
            amount: 150000,
            payments: [{ date: '2024-07-10', amount: 150000 }],
            notes: 'Pago recibido a tiempo. Cliente solicitó la documentación completa antes del día 15.',
            documents: [
              { id: 'doc-1a1', name: 'Constancia de Situación Fiscal (CSF)', status: DocumentStatus.COMPLETED, dueDate: '2024-08-01', lastUpdated: '2024-07-15' },
              { id: 'doc-1a2', name: 'Opinión de Cumplimiento SAT (32-D)', status: DocumentStatus.COMPLETED, dueDate: '2024-08-01', lastUpdated: '2024-07-15' },
              { id: 'doc-1a3', name: 'Opinión de Cumplimiento IMSS', status: DocumentStatus.PENDING, dueDate: '2024-08-01', lastUpdated: '2024-06-30', notes: 'En proceso de trámite, se espera para fin de semana.' },
              { id: 'doc-1a4', name: 'Opinión de Cumplimiento INFONAVIT', status: DocumentStatus.COMPLETED, dueDate: '2024-08-01', lastUpdated: '2024-07-16' },
              { id: 'doc-1a5', name: 'Registro REPSE', status: DocumentStatus.COMPLETED, dueDate: '2025-01-01', lastUpdated: '2024-01-10' },
            ],
          },
          {
            id: 'inv-1b',
            number: 'FAC-2024-002',
            paymentStatus: InvoicePaymentStatus.PENDING,
            // FIX: Added missing properties to conform to Invoice type
            issueDate: '2024-08-01',
            serviceStartDate: '2024-08-01',
            serviceEndDate: '2024-08-31',
            amount: 175000,
            documents: [
              { id: 'doc-1b1', name: 'Constancia de Situación Fiscal (CSF)', status: DocumentStatus.COMPLETED, dueDate: '2024-09-01', lastUpdated: '2024-08-10' },
              { id: 'doc-1b2', name: 'Opinión de Cumplimiento SAT (32-D)', status: DocumentStatus.OVERDUE, dueDate: '2024-09-01', lastUpdated: '2024-07-20', notes: 'El portal del SAT presentó fallas. Reintentar mañana.' },
              { id: 'doc-1b3', name: 'Opinión de Cumplimiento IMSS', status: DocumentStatus.OVERDUE, dueDate: '2024-09-01', lastUpdated: '2024-07-20' },
              { id: 'doc-1b4', name: 'Opinión de Cumplimiento INFONAVIT', status: DocumentStatus.PENDING, dueDate: '2024-09-01', lastUpdated: '2024-08-05' },
            ],
          },
        ],
      },
      {
        id: 'con-1b',
        name: 'Contrato de Remodelación Oficinas 2025',
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        invoices: [
          {
            id: 'inv-1c',
            number: 'FAC-2025-001',
            paymentStatus: InvoicePaymentStatus.PAID,
            issueDate: '2025-01-15',
            serviceStartDate: '2025-01-01',
            serviceEndDate: '2025-01-31',
            amount: 95000,
            payments: [{ date: '2025-01-20', amount: 95000 }],
            documents: [
              { id: 'doc-1c1', name: 'Constancia de Situación Fiscal (CSF)', status: DocumentStatus.COMPLETED, dueDate: '2025-02-15', lastUpdated: '2025-01-10' },
              { id: 'doc-1c2', name: 'Opinión de Cumplimiento SAT (32-D)', status: DocumentStatus.COMPLETED, dueDate: '2025-02-15', lastUpdated: '2025-01-10' },
            ]
          }
        ]
      }
    ],
    contactPersons: [
        {
            id: 'cp-1',
            name: 'Lic. Ana Torres',
            role: 'Gerente de Proyectos',
            email: 'ana.torres@acme.com',
            phone: '55-1122-3344',
            generalNote: 'Contacto principal para la obra. Muy receptiva.',
            linkedContracts: [
                { contractId: 'con-1a', note: 'Revisar avances con ella semanalmente.' }
            ]
        }
    ],
    acceptedProposals: [
        {
            id: 'prop-1',
            name: 'Propuesta Inicial Reforma',
            creationDate: '2024-05-10',
            acceptanceDate: '2024-05-20',
            amount: 1500000,
            url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            linkedContractId: 'con-1a',
            generalNote: 'Propuesta base para el edificio. Se ajustaron costos en una segunda revisión.'
        }
    ],
    rejectedProposals: [
        {
            id: 'prop-1-rejected',
            name: 'Propuesta Paisajismo Exterior',
            creationDate: '2024-04-15',
            amount: 250000,
            url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            generalNote: 'Cliente consideró el costo demasiado alto y fue rechazada.'
        }
    ]
  },
  {
    id: 'client-2',
    name: 'Servicios Industriales del Norte S. de R.L.',
    contracts: [
      {
        id: 'con-2a',
        name: 'Mantenimiento Anual Planta A',
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        invoices: [
          {
            id: 'inv-2a',
            number: 'SIN-JUL-2024-A',
            paymentStatus: InvoicePaymentStatus.PAID,
            issueDate: '2024-07-15',
            serviceStartDate: '2024-07-01',
            serviceEndDate: '2024-07-31',
            amount: 85000,
            payments: [{ date: '2024-07-25', amount: 85000 }],
            documents: [
              { id: 'doc-2a1', name: 'Constancia de Situación Fiscal (CSF)', status: DocumentStatus.COMPLETED, dueDate: '2024-08-15', lastUpdated: '2024-07-20' },
              { id: 'doc-2a2', name: 'Opinión de Cumplimiento SAT (32-D)', status: DocumentStatus.COMPLETED, dueDate: '2024-08-15', lastUpdated: '2024-07-20' },
              { id: 'doc-2a3', name: 'Opinión de Cumplimiento IMSS', status: DocumentStatus.COMPLETED, dueDate: '2024-08-15', lastUpdated: '2024-07-21' },
              { id: 'doc-2a4', name: 'Opinión de Cumplimiento INFONAVIT', status: DocumentStatus.COMPLETED, dueDate: '2024-08-15', lastUpdated: '2024-07-21' },
            ],
          },
        ]
      },
      {
        id: 'con-2b',
        name: 'Contrato de Mantenimiento Planta B',
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        invoices: [
           {
            id: 'inv-2b',
            number: 'SIN-ENE-2025-B',
            paymentStatus: InvoicePaymentStatus.PAID,
            issueDate: '2025-01-15',
            serviceStartDate: '2025-01-01',
            serviceEndDate: '2025-01-31',
            amount: 120000,
            payments: [{ date: '2025-01-28', amount: 120000 }],
            documents: [
              { id: 'doc-2b1', name: 'Opinión de Cumplimiento SAT (32-D)', status: DocumentStatus.COMPLETED, dueDate: '2025-02-15', lastUpdated: '2025-01-14' },
              { id: 'doc-2b2', name: 'Opinión de Cumplimiento IMSS', status: DocumentStatus.COMPLETED, dueDate: '2025-02-15', lastUpdated: '2025-01-14' },
            ],
          },
          {
            id: 'inv-2c',
            number: 'SIN-FEB-2025-B',
            paymentStatus: InvoicePaymentStatus.PENDING,
            issueDate: '2025-02-15',
            serviceStartDate: '2025-02-01',
            serviceEndDate: '2025-02-28',
            amount: 125000,
            documents: [
              { id: 'doc-2c1', name: 'Opinión de Cumplimiento SAT (32-D)', status: DocumentStatus.PENDING, dueDate: '2025-03-15', lastUpdated: '2025-02-10' },
              { id: 'doc-2c2', name: 'Opinión de Cumplimiento IMSS', status: DocumentStatus.OVERDUE, dueDate: '2025-03-15', lastUpdated: '2025-01-20' },
            ],
          },
        ]
      }
    ],
    contactPersons: [
        {
            id: 'cp-2',
            name: 'Ing. Carlos Mendoza',
            role: 'Jefe de Mantenimiento',
            email: 'c.mendoza@sindelnorte.com',
            phone: '81-9988-7766',
            generalNote: 'Solicita reportes fotográficos detallados.',
            linkedContracts: []
        }
    ],
  },
    {
    id: 'client-3',
    name: 'Logística Global Express S.A.P.I. de C.V.',
    contracts: [
      {
        id: 'con-3a',
        name: 'Servicio de Transporte Q3 2024',
        startDate: '2024-07-01',
        endDate: '2024-09-30',
        invoices: [
          {
            id: 'inv-3a',
            number: 'LGE-Q3-05',
            paymentStatus: InvoicePaymentStatus.PENDING,
            // FIX: Added missing properties to conform to Invoice type
            issueDate: '2024-07-20',
            serviceStartDate: '2024-07-01',
            serviceEndDate: '2024-07-31',
            amount: 210000,
            notes: 'Pendiente de pago. Contactar a Roberto Jimenez (Cuentas por Pagar) para seguimiento.',
            documents: [
              { id: 'doc-3a1', name: 'Constancia de Situación Fiscal (CSF)', status: DocumentStatus.COMPLETED, dueDate: '2024-08-20', lastUpdated: '2024-07-18' },
              { id: 'doc-3a2', name: 'Opinión de Cumplimiento SAT (32-D)', status: DocumentStatus.PENDING, dueDate: '2024-08-20', lastUpdated: '2024-07-01' },
              { id: 'doc-3a3', name: 'Opinión de Cumplimiento IMSS', status: DocumentStatus.OVERDUE, dueDate: '2024-08-20', lastUpdated: '2024-06-15', notes: 'Cliente reporta que ya fue enviado, pendiente de recibir.' },
            ],
          },
           {
            id: 'inv-3b',
            number: 'LGE-Q3-06',
            paymentStatus: InvoicePaymentStatus.PAID,
            // FIX: Added missing properties to conform to Invoice type
            issueDate: '2024-08-20',
            serviceStartDate: '2024-08-01',
            serviceEndDate: '2024-08-31',
            amount: 220000,
            payments: [{ date: '2024-08-25', amount: 220000 }],
            documents: [],
          },
        ]
      },
      {
        id: 'con-3b',
        name: 'Servicio de Almacenamiento Q1 2025',
        startDate: '2025-01-01',
        endDate: '2025-03-31',
        invoices: [
            {
                id: 'inv-3c',
                number: 'LGE-Q1-01-ALM',
                paymentStatus: InvoicePaymentStatus.PENDING,
                issueDate: '2025-01-25',
                serviceStartDate: '2025-01-01',
                serviceEndDate: '2025-01-31',
                amount: 85000,
                documents: [
                    { id: 'doc-3c1', name: 'Constancia de Situación Fiscal (CSF)', status: DocumentStatus.COMPLETED, dueDate: '2025-02-25', lastUpdated: '2025-01-20' },
                    { id: 'doc-3c2', name: 'Opinión de Cumplimiento SAT (32-D)', status: DocumentStatus.PENDING, dueDate: '2025-02-25', lastUpdated: '2025-01-10' },
                ]
            }
        ]
      }
    ],
    contactPersons: [
        {
            id: 'cp-3',
            name: 'Sofia Vargas',
            role: 'Coordinadora de Logística',
            email: 'svargas@lge.com',
            phone: '33-4455-6677',
            generalNote: 'Es estricta con los horarios de entrega.',
            linkedContracts: [
                { contractId: 'con-3a', note: 'Confirmar recepción de documentos con ella.' }
            ]
        },
        {
            id: 'cp-4',
            name: 'Roberto Jimenez',
            role: 'Cuentas por Pagar',
            email: 'rjimenez@lge.com',
            phone: '33-4455-6688',
            generalNote: 'Siempre pide la addenda de la factura.',
            linkedContracts: [
                 { contractId: 'con-3a', note: 'Enviar facturas directamente a él.' }
            ]
        }
    ],
    acceptedProposals: [
        {
            id: 'prop-2',
            name: 'Cotización Transporte Urgente Q3',
            creationDate: '2024-06-15',
            acceptanceDate: '2024-06-18',
            amount: 210000,
            url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            linkedContractId: 'con-3a',
            generalNote: 'Se aprobó con tarifa preferencial por volumen.'
        },
        {
            id: 'prop-3',
            name: 'Propuesta Logística Almacenamiento',
            creationDate: '2024-07-01',
            acceptanceDate: '2024-07-05',
            amount: 85000,
            url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            linkedContractId: 'con-3b',
            generalNote: 'Pendiente de vincular a un nuevo contrato de almacenamiento.'
        }
    ]
  },
];


export const MOCK_UPLOAD_LOG: UploadLogEntry[] = [
    {
        id: 'log-1',
        fileName: 'Opinion_SAT_Acme.pdf',
        user: 'Sistema SAT',
        timestamp: '2024-08-02 11:45:00',
        status: 'Exitosa',
        clientId: 'client-1',
        clientName: 'Constructora Acme S.A. de C.V.',
        contractId: 'con-1a',
        contractName: 'Contrato Obra Edificio Reforma 2024',
        invoiceId: 'inv-1b',
        invoiceNumber: 'FAC-2024-002',
        url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        notes: 'El portal del SAT presentó fallas. Reintentar mañana.',
        source: 'SAT'
    },
    {
        id: 'log-2',
        fileName: 'IMSS_LGE_Q3.pdf',
        user: 'Usuario Admin',
        timestamp: '2024-08-01 09:15:30',
        status: 'Exitosa',
        clientId: 'client-3',
        clientName: 'Logística Global Express S.A.P.I. de C.V.',
        contractId: 'con-3a',
        contractName: 'Servicio de Transporte Q3 2024',
        invoiceId: 'inv-3a',
        invoiceNumber: 'LGE-Q3-05',
        url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        notes: 'Cliente reporta que ya fue enviado, pendiente de recibir.',
        source: 'Manual'
    }
];