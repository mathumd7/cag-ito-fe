// Real domain transactions are retrieved dynamically from backend extraction APIs.
// No mock/fake financial records are stored here.
import { BankTransaction } from '../types/bankTransaction.types';

export const mockTransactions: BankTransaction[] = [];
