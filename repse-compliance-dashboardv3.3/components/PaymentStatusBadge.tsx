import React from 'react';
import { InvoicePaymentStatus } from '../types';

interface PaymentStatusBadgeProps {
  status: InvoicePaymentStatus;
}

const statusStyles = {
  [InvoicePaymentStatus.PAID]: {
    base: 'bg-green-500/10 text-green-400',
    dot: 'bg-green-400',
  },
  [InvoicePaymentStatus.PENDING]: {
    base: 'bg-amber-500/10 text-amber-400',
    dot: 'bg-amber-400',
  },
};

const PaymentStatusBadge: React.FC<PaymentStatusBadgeProps> = ({ status }) => {
  const styles = statusStyles[status];
  
  if (!styles) {
    return null;
  }

  return (
    <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${styles.base}`}>
      <span className={`w-2 h-2 mr-1.5 rounded-full ${styles.dot}`}></span>
      {status}
    </span>
  );
};

export default PaymentStatusBadge;
