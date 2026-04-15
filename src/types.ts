export type TransactionStatus = 'Pending' | 'Advance Sent' | 'Paid' | 'Completed';

export interface Transaction {
  id: string;
  clientName: string;
  invoiceAmount: number;
  advanceAmount: number;
  feeAmount: number;
  remainingAmount: number;
  dueDate: string;
  status: TransactionStatus;
  createdAt: string;
}

export interface BusinessInfo {
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  kycStatus: 'None' | 'Pending' | 'Approved';
}

export interface BankAccount {
  holderName: string;
  bankName: string;
  accountNumber: string;
  isConnected: boolean;
}
