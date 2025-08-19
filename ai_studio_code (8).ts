import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppState, Group, Transaction, Member, Payment } from '../types';

const BOKSAK_STORAGE_KEY = 'boksakMaData';

const defaultState: AppState = {
  groups: [],
  transactions: [],
};

// --- Helper Functions ---
const generateAccessCode = () => Math.floor(100000 + Math.random() * 900000).toString();
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

const shuffleArray = <T>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

interface BoksakContextType {
  state: AppState;
  addGroup: (group: Omit<Group, 'id' | 'accessCode' | 'members' | 'lotteryOrder' | 'payments' | 'isArchived'>) => Group;
  getGroup: (id: string) => Group | undefined;
  addMemberToGroup: (groupId: string, memberName: string) => void;
  removeMemberFromGroup: (groupId: string, memberId: string) => void;
  runLottery: (groupId: string) => void;
  togglePayment: (groupId: string, memberId: string, monthIndex: number) => void;
  archiveGroup: (groupId: string) => void;
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (txId: string) => void;
}

const BoksakContext = createContext<BoksakContextType | undefined>(undefined);

export const useBoksak = () => {
    const context = useContext(BoksakContext);
    if (context === undefined) {
        throw new Error('useBoksak must be used within a BoksakProvider');
    }
    return context;
};

export const BoksakProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const storedData = window.localStorage.getItem(BOKSAK_STORAGE_KEY);
      return storedData ? JSON.parse(storedData) : defaultState;
    } catch (error) {
      console.error("Could not load data from localStorage", error);
      return defaultState;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(BOKSAK_STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Could not save data to localStorage", error);
    }
  }, [state]);

  const addGroup = (groupData: Omit<Group, 'id' | 'accessCode' | 'members' | 'lotteryOrder' | 'payments' | 'isArchived'>): Group => {
    const newGroup: Group = {
      ...groupData,
      id: generateId(),
      accessCode: generateAccessCode(),
      members: [],
      lotteryOrder: [],
      payments: [],
      isArchived: false,
    };
    setState(prevState => ({ ...prevState, groups: [...prevState.groups, newGroup] }));
    return newGroup;
  };
  
  const getGroup = (id: string) => state.groups.find(g => g.id === id);

  const addMemberToGroup = (groupId: string, memberName: string) => {
    setState(prevState => ({
      ...prevState,
      groups: prevState.groups.map(group => {
        if (group.id === groupId && group.members.length < group.memberCount) {
          const newMember: Member = {
            id: generateId(),
            name: memberName,
            joinDate: new Date().toISOString(),
          };
          return { ...group, members: [...group.members, newMember] };
        }
        return group;
      }),
    }));
  };

  const removeMemberFromGroup = (groupId: string, memberId: string) => {
    setState(prevState => ({
      ...prevState,
      groups: prevState.groups.map(group => {
        if (group.id === groupId) {
          return {
            ...group,
            members: group.members.filter(m => m.id !== memberId),
            lotteryOrder: group.lotteryOrder.filter(id => id !== memberId),
          };
        }
        return group;
      }),
    }));
  };

  const runLottery = (groupId: string) => {
    setState(prevState => ({
      ...prevState,
      groups: prevState.groups.map(group => {
        if (group.id === groupId && group.members.length === group.memberCount && group.lotteryOrder.length === 0) {
          const memberIds = group.members.map(m => m.id);
          const shuffledIds = shuffleArray(memberIds);
          const initialPayments: Payment[] = group.members.flatMap(member =>
            Array.from({ length: group.memberCount }, (_, i) => ({
              memberId: member.id,
              monthIndex: i,
              paid: false,
            }))
          );
          return { ...group, lotteryOrder: shuffledIds, payments: initialPayments };
        }
        return group;
      }),
    }));
  };

  const togglePayment = (groupId: string, memberId: string, monthIndex: number) => {
    setState(prevState => ({
        ...prevState,
        groups: prevState.groups.map(group => {
            if (group.id === groupId) {
                const updatedPayments = group.payments.map(payment => {
                    if (payment.memberId === memberId && payment.monthIndex === monthIndex) {
                        return {
                            ...payment,
                            paid: !payment.paid,
                            paymentDate: !payment.paid ? new Date().toISOString() : undefined,
                        };
                    }
                    return payment;
                });
                return { ...group, payments: updatedPayments };
            }
            return group;
        }),
    }));
  };

  const archiveGroup = (groupId: string) => {
    setState(prevState => ({
      ...prevState,
      groups: prevState.groups.map(group => {
        if (group.id === groupId) {
          return { ...group, isArchived: true };
        }
        return group;
      }),
    }));
  };

  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
      const newTransaction: Transaction = {
          ...tx,
          id: generateId(),
      };
      setState(prevState => ({...prevState, transactions: [...prevState.transactions, newTransaction]}));
  };
  
  const deleteTransaction = (txId: string) => {
      setState(prevState => ({
          ...prevState,
          transactions: prevState.transactions.filter(tx => tx.id !== txId),
      }));
  };

  const contextValue: BoksakContextType = { 
      state, 
      addGroup, 
      getGroup, 
      addMemberToGroup, 
      removeMemberFromGroup, 
      runLottery, 
      togglePayment, 
      archiveGroup,
      addTransaction,
      deleteTransaction
  };

  return React.createElement(BoksakContext.Provider, { value: contextValue }, children);
};