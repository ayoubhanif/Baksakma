import React, { useState, useMemo } from 'react';
import { useBoksak } from '../hooks/useBoksak';
import { TransactionType, Transaction } from '../types';
import { CURRENCIES } from '../constants';
import { PlusIcon, TrashIcon, ArrowUpIcon, ArrowDownIcon } from '../components/icons';

const FinanceTracker: React.FC = () => {
  const { state, addTransaction, deleteTransaction } = useBoksak();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('AFN');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description && amount) {
      addTransaction({
        type,
        description,
        amount: parseFloat(amount),
        currency,
        date,
      });
      setDescription('');
      setAmount('');
    }
  };

  const { totalIncome, totalExpense, balance } = useMemo(() => {
    let income = 0;
    let expense = 0;
    state.transactions.forEach(tx => {
      // Note: This is a simplified summary. A real app would need currency conversion.
      // For now, we assume all are in the default currency for the summary.
      if (tx.currency === 'AFN') {
          if (tx.type === TransactionType.INCOME) income += tx.amount;
          else expense += tx.amount;
      }
    });
    return { totalIncome: income, totalExpense: expense, balance: income - expense };
  }, [state.transactions]);
  
  const sortedTransactions = [...state.transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());


  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Transaction Form & Summary */}
      <div className="lg:col-span-1 space-y-6">
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
          <h2 className="text-xl font-bold text-gray-700 mb-4 border-b pb-2">ثبت معامله جدید</h2>
          
          <div className="flex gap-2">
            <button type="button" onClick={() => setType(TransactionType.INCOME)} className={`w-full py-2 rounded-md transition-colors ${type === TransactionType.INCOME ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>درآمد</button>
            <button type="button" onClick={() => setType(TransactionType.EXPENSE)} className={`w-full py-2 rounded-md transition-colors ${type === TransactionType.EXPENSE ? 'bg-red-600 text-white' : 'bg-gray-200'}`}>مصرف</button>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">شرح</label>
            <input type="text" id="description" value={description} onChange={e => setDescription(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
          </div>
          <div className="flex gap-2">
            <div className="flex-grow">
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700">مبلغ</label>
              <input type="number" id="amount" value={amount} onChange={e => setAmount(e.target.value)} min="0" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
            </div>
            <div>
              <label htmlFor="txCurrency" className="block text-sm font-medium text-gray-700">واحد پول</label>
              <select id="txCurrency" value={currency} onChange={e => setCurrency(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
            </div>
          </div>
           <div>
            <label htmlFor="txDate" className="block text-sm font-medium text-gray-700">تاریخ</label>
            <input type="date" id="txDate" value={date} onChange={e => setDate(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
          </div>
          <button type="submit" className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
            <PlusIcon className="w-5 h-5 ml-2"/>
            ثبت
          </button>
        </form>

        <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
            <h3 className="text-xl font-bold text-gray-700">خلاصه (افغانی)</h3>
            <div className="flex justify-between items-center text-green-600">
                <span>مجموع درآمد:</span>
                <span className="font-bold">{new Intl.NumberFormat('fa-IR').format(totalIncome)}</span>
            </div>
            <div className="flex justify-between items-center text-red-600">
                <span>مجموع مصرف:</span>
                <span className="font-bold">{new Intl.NumberFormat('fa-IR').format(totalExpense)}</span>
            </div>
            <hr/>
            <div className={`flex justify-between items-center font-bold text-xl ${balance >= 0 ? 'text-blue-700' : 'text-red-700'}`}>
                <span>موجودی:</span>
                <span>{new Intl.NumberFormat('fa-IR').format(balance)}</span>
            </div>
        </div>
      </div>

      {/* Transaction List */}
      <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold text-gray-700 mb-4">تاریخچه معاملات</h2>
        <div className="space-y-3 max-h-[70vh] overflow-y-auto">
            {sortedTransactions.length === 0 ? (
                <p className="text-center text-gray-500 py-8">هیچ معامله‌ای ثبت نشده است.</p>
            ) : (
                sortedTransactions.map(tx => (
                    <div key={tx.id} className="flex items-center justify-between p-3 rounded-md border">
                        <div className="flex items-center gap-4">
                            <div className={`p-2 rounded-full ${tx.type === TransactionType.INCOME ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                {tx.type === TransactionType.INCOME ? <ArrowUpIcon className="w-5 h-5"/> : <ArrowDownIcon className="w-5 h-5"/>}
                            </div>
                            <div>
                                <p className="font-medium">{tx.description}</p>
                                <p className="text-sm text-gray-500">{new Date(tx.date).toLocaleDateString('fa-IR')}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                             <p className={`font-bold ${tx.type === TransactionType.INCOME ? 'text-green-600' : 'text-red-600'}`}>
                                {tx.type === TransactionType.EXPENSE ? '-' : ''}
                                {new Intl.NumberFormat('fa-IR').format(tx.amount)} 
                                <span className="text-sm font-normal text-gray-600 mr-1">{CURRENCIES.find(c => c.code === tx.currency)?.name}</span>
                            </p>
                            <button onClick={() => deleteTransaction(tx.id)} className="text-gray-400 hover:text-red-600">
                                <TrashIcon className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>
    </div>
  );
};

export default FinanceTracker;