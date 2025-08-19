export interface Member {
  id: string;
  name: string;
  joinDate: string;
}

export interface Payment {
  memberId: string;
  monthIndex: number; // 0-based month index from start date
  paid: boolean;
  paymentDate?: string;
}

export interface Group {
  id: string;
  name: string;
  memberCount: number;
  shareAmount: number;
  startDate: string;
  currency: string;
  accessCode: string;
  members: Member[];
  lotteryOrder: string[]; // array of member IDs
  payments: Payment[];
  isArchived: boolean;
}

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  currency: string;
  date: string;
}

export type AppState = {
  groups: Group[];
  transactions: Transaction[];
};