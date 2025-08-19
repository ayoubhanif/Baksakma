import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useBoksak } from '../hooks/useBoksak';
import { CURRENCIES } from '../constants';
import { Group } from '../types';
import { PlusIcon, UsersIcon } from '../components/icons';

const GroupCard: React.FC<{ group: Group }> = ({ group }) => {
  const progress = group.memberCount > 0 ? (group.members.length / group.memberCount) * 100 : 0;
  
  return (
    <Link to={`/group/${group.id}`} className="block bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border-r-4 border-primary">
      <div className="flex justify-between items-start">
        <h3 className="text-xl font-bold text-primary-700">{group.name}</h3>
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${group.isArchived ? 'bg-gray-200 text-gray-700' : 'bg-green-100 text-green-800'}`}>
          {group.isArchived ? 'آرشیف شده' : 'فعال'}
        </span>
      </div>
      <p className="text-gray-600 mt-2">
        {new Intl.NumberFormat('fa-IR').format(group.shareAmount)} {CURRENCIES.find(c => c.code === group.currency)?.name} / ماهانه
      </p>
      <div className="mt-4">
        <div className="flex justify-between items-center text-sm text-gray-500 mb-1">
          <span>اعضا</span>
          <span>{group.members.length} از {group.memberCount}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div className="bg-primary h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
        </div>
      </div>
    </Link>
  );
};

const CreateGroupForm: React.FC<{ onGroupCreated: (group: Group) => void }> = ({ onGroupCreated }) => {
  const { addGroup } = useBoksak();
  const [name, setName] = useState('');
  const [memberCount, setMemberCount] = useState(2);
  const [shareAmount, setShareAmount] = useState(1000);
  const [currency, setCurrency] = useState('AFN');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && memberCount > 1 && shareAmount > 0) {
      const newGroup = addGroup({ name, memberCount, shareAmount, startDate, currency });
      onGroupCreated(newGroup);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
      <h2 className="text-xl font-bold text-gray-700 mb-4 border-b pb-2">ایجاد گروه جدید</h2>
      <div>
        <label htmlFor="groupName" className="block text-sm font-medium text-gray-700">نام گروه</label>
        <input type="text" id="groupName" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
      </div>
      <div>
        <label htmlFor="memberCount" className="block text-sm font-medium text-gray-700">تعداد اعضا</label>
        <input type="number" id="memberCount" value={memberCount} onChange={e => setMemberCount(parseInt(e.target.value))} min="2" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
      </div>
      <div>
        <label htmlFor="shareAmount" className="block text-sm font-medium text-gray-700">مبلغ سهم ماهانه</label>
        <input type="number" id="shareAmount" value={shareAmount} onChange={e => setShareAmount(parseFloat(e.target.value))} min="1" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
      </div>
      <div>
        <label htmlFor="currency" className="block text-sm font-medium text-gray-700">واحد پولی</label>
        <select id="currency" value={currency} onChange={e => setCurrency(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm">
          {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">تاریخ شروع</label>
        <input type="date" id="startDate" value={startDate} onChange={e => setStartDate(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
      </div>
      <button type="submit" className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
        <PlusIcon className="w-5 h-5 ml-2" />
        ایجاد گروه
      </button>
    </form>
  );
};

const Dashboard: React.FC = () => {
  const { state } = useBoksak();
  const navigate = useNavigate();

  const handleGroupCreated = (group: Group) => {
    navigate(`/group/${group.id}`);
  };
  
  const activeGroups = state.groups.filter(g => !g.isArchived);
  const archivedGroups = state.groups.filter(g => g.isArchived);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center"><UsersIcon className="w-7 h-7 ml-2 text-primary"/> گروه‌های من</h2>
        {state.groups.length === 0 ? (
          <p className="text-center text-gray-500 bg-white p-8 rounded-lg shadow">شما هنوز گروهی ایجاد نکرده‌اید. از فرم کنار برای ایجاد اولین گروه خود استفاده کنید.</p>
        ) : (
          <div className="space-y-4">
            {activeGroups.length > 0 && activeGroups.map(group => <GroupCard key={group.id} group={group} />)}
            {archivedGroups.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-600 mt-6 mb-2">گروه‌های آرشیف شده</h3>
                 {archivedGroups.map(group => <GroupCard key={group.id} group={group} />)}
              </div>
            )}
          </div>
        )}
      </div>
      <div>
        <CreateGroupForm onGroupCreated={handleGroupCreated} />
      </div>
    </div>
  );
};

export default Dashboard;