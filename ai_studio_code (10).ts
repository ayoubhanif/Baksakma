import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBoksak } from '../hooks/useBoksak';
import { CURRENCIES } from '../constants';
import { TrashIcon } from '../components/icons';
import { Group } from '../types';

// This is a browser-only solution and requires the jspdf globals to be available from index.html
declare const jspdf: any;

const generatePDF = (group: Group) => {
  const { jsPDF } = jspdf;
  const doc = new jsPDF();
  
  // You might need to add a font that supports Dari characters.
  // For this example, we'll proceed, but characters might not render correctly without it.
  // doc.addFileToVFS('Vazirmatn-Regular.ttf', font);
  // doc.addFont('Vazirmatn-Regular.ttf', 'Vazirmatn', 'normal');
  // doc.setFont('Vazirmatn');
  
  // A simple workaround for RTL text in jsPDF
  const rtlText = (text: string, x: number, y: number) => {
      doc.text(text, x, y, { align: 'right' });
  };
  
  rtlText(`:گزارش گروه`, 200, 20);
  rtlText(group.name, 150, 20);

  const currencyName = CURRENCIES.find(c => c.code === group.currency)?.name || group.currency;
  const shareText = `${new Intl.NumberFormat('fa-IR').format(group.shareAmount)} ${currencyName}`;
  rtlText(`:مبلغ سهم`, 200, 30);
  rtlText(shareText, 150, 30);
  
  const startDate = new Date(group.startDate).toLocaleDateString('fa-IR');
  rtlText(`:تاریخ شروع`, 200, 40);
  rtlText(startDate, 150, 40);

  const head = [['پرداخت', 'نوبت', 'نام عضو']];
  const body = group.lotteryOrder.map((memberId, index) => {
    const member = group.members.find(m => m.id === memberId);
    const payment = group.payments.find(p => p.memberId === memberId && p.monthIndex === index);
    const paidStatus = payment?.paid ? 'شده' : 'نشده';
    return [paidStatus, index + 1, member?.name || 'نامعلوم'];
  });

  doc.autoTable({
    head: head,
    body: body,
    startY: 50,
    styles: { halign: 'right' },
    headStyles: { fillColor: [109, 40, 217] },
  });

  doc.save(`${group.name}_report.pdf`);
};


const GroupDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getGroup, addMemberToGroup, removeMemberFromGroup, runLottery, togglePayment, archiveGroup } = useBoksak();
  const [newMemberName, setNewMemberName] = useState('');

  const group = useMemo(() => id ? getGroup(id) : undefined, [id, getGroup]);

  if (!group) {
    return <div className="text-center text-red-500">گروه یافت نشد.</div>;
  }

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMemberName.trim()) {
      addMemberToGroup(group.id, newMemberName.trim());
      setNewMemberName('');
    }
  };
  
  const allSlotsFilled = group.members.length === group.memberCount;
  const lotteryDone = group.lotteryOrder.length > 0;
  const currencyName = CURRENCIES.find(c => c.code === group.currency)?.name || group.currency;

  const getMonthName = (index: number) => {
      const date = new Date(group.startDate);
      date.setMonth(date.getMonth() + index);
      return date.toLocaleDateString('fa-IR', { month: 'long', year: 'numeric' });
  };
  
  const canArchive = group.payments.every(p => p.paid);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center border-b pb-4 mb-4">
          <div>
            <h1 className="text-3xl font-bold text-primary">{group.name}</h1>
            <p className="text-gray-500">کد عضویت: <span className="font-mono bg-gray-100 p-1 rounded">{group.accessCode}</span></p>
          </div>
          <button
              onClick={() => generatePDF(group)}
              disabled={!lotteryDone}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              دریافت گزارش PDF
            </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div><p className="text-sm text-gray-500">مبلغ سهم</p><p className="font-semibold text-lg">{new Intl.NumberFormat('fa-IR').format(group.shareAmount)} {currencyName}</p></div>
            <div><p className="text-sm text-gray-500">تعداد اعضا</p><p className="font-semibold text-lg">{group.members.length} / {group.memberCount}</p></div>
            <div><p className="text-sm text-gray-500">تاریخ شروع</p><p className="font-semibold text-lg">{new Date(group.startDate).toLocaleDateString('fa-IR')}</p></div>
            <div><p className="text-sm text-gray-500">وضعیت</p><p className={`font-semibold text-lg ${group.isArchived ? 'text-gray-600' : 'text-green-600'}`}>{group.isArchived ? 'آرشیف شده' : 'فعال'}</p></div>
        </div>
      </div>
      
      {!group.isArchived && (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Members Management */}
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4">مدیریت اعضا</h2>
            {!lotteryDone ? (
                <form onSubmit={handleAddMember} className="flex gap-2 mb-4">
                    <input type="text" value={newMemberName} onChange={e => setNewMemberName(e.target.value)} placeholder="نام عضو جدید" disabled={allSlotsFilled} className="flex-grow px-3 py-2 border border-gray-300 rounded-md disabled:bg-gray-100" />
                    <button type="submit" disabled={allSlotsFilled} className="px-4 py-2 text-white bg-primary rounded-md hover:bg-primary-700 disabled:bg-gray-400">افزودن</button>
                </form>
            ) : <p className="text-sm text-blue-700 bg-blue-100 p-3 rounded-md mb-4">قرعه‌کشی انجام شده و لیست اعضا ثابت است.</p>}
            
            <ul className="space-y-2">
                {group.members.map((member, index) => (
                    <li key={member.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="font-medium">{index + 1}. {member.name}</span>
                        {!lotteryDone && (
                            <button onClick={() => removeMemberFromGroup(group.id, member.id)} className="text-red-500 hover:text-red-700">
                                <TrashIcon className="w-5 h-5"/>
                            </button>
                        )}
                    </li>
                ))}
            </ul>
        </div>

        {/* Lottery and Actions */}
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4">قرعه‌کشی و عملیات</h2>
            {!lotteryDone ? (
                <div>
                    <p className="mb-4 text-gray-600">پس از تکمیل لیست اعضا، دکمه زیر را برای اجرای قرعه‌کشی و تعیین نوبت‌ها فشار دهید. این عمل غیرقابل بازگشت است.</p>
                    <button onClick={() => runLottery(group.id)} disabled={!allSlotsFilled} className="w-full py-3 text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-400">
                        اجرای قرعه‌کشی
                    </button>
                    {!allSlotsFilled && <p className="text-sm text-yellow-700 mt-2">برای اجرای قرعه‌کشی، تمام اعضا باید اضافه شوند.</p>}
                </div>
            ) : (
                <div>
                    <h3 className="text-lg font-semibold mb-2">ترتیب نوبت‌ها</h3>
                    <ol className="list-decimal list-inside space-y-2">
                        {group.lotteryOrder.map((memberId, index) => {
                            const member = group.members.find(m => m.id === memberId);
                            return <li key={index} className="p-2 bg-primary-50 rounded">{member?.name}</li>
                        })}
                    </ol>
                </div>
            )}
            
            {lotteryDone && canArchive && (
                <div className="mt-6 border-t pt-4">
                    <h3 className="text-lg font-semibold text-orange-700 mb-2">پایان دوره</h3>
                    <p className="text-sm text-gray-600 mb-3">تمام پرداخت‌ها تکمیل شده است. می‌توانید این گروه را آرشیف کنید.</p>
                    <button onClick={() => {archiveGroup(group.id); navigate('/dashboard');}} className="w-full py-2 text-white bg-orange-500 rounded-md hover:bg-orange-600">آرشیف کردن گروه</button>
                </div>
            )}
        </div>
      </div>
      )}

      {/* Payment Tracking */}
      {lotteryDone && (
        <div className="bg-white p-6 rounded-lg shadow-md overflow-x-auto">
            <h2 className="text-xl font-bold mb-4">جدول پرداخت‌ها</h2>
            <table className="w-full text-sm text-center">
                <thead className="bg-primary-100">
                    <tr>
                        <th className="p-3 sticky right-0 bg-primary-100">نام عضو</th>
                        {Array.from({ length: group.memberCount }, (_, i) => (
                            <th key={i} className="p-3 min-w-[100px]">{getMonthName(i)}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {group.members.map(member => (
                        <tr key={member.id} className="border-b">
                            <td className="p-3 font-medium sticky right-0 bg-white">{member.name}</td>
                            {Array.from({ length: group.memberCount }, (_, i) => {
                                const payment = group.payments.find(p => p.memberId === member.id && p.monthIndex === i);
                                const isTurn = group.lotteryOrder[i] === member.id;
                                return (
                                    <td key={i} className={`p-3 ${isTurn ? 'bg-yellow-100' : ''}`}>
                                        <input
                                            type="checkbox"
                                            checked={payment?.paid || false}
                                            onChange={() => togglePayment(group.id, member.id, i)}
                                            disabled={group.isArchived}
                                            className="h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                        />
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="flex items-center space-x-4 space-x-reverse mt-4 text-sm">
                <div className="flex items-center"><span className="w-4 h-4 bg-yellow-100 inline-block ml-2 rounded"></span>نوبت دریافت</div>
            </div>
        </div>
      )}

    </div>
  );
};

export default GroupDetail;