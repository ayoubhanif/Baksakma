import React, { useState } from 'react';
import { XMarkIcon } from './icons';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose }) => {
  const [copyButtonText, setCopyButtonText] = useState('کپی کردن لینک');
  const appUrl = 'https://boksakma.app'; // Placeholder URL

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(appUrl).then(() => {
      setCopyButtonText('کپی شد!');
      setTimeout(() => setCopyButtonText('کپی کردن لینک'), 2000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
      setCopyButtonText('خطا در کپی');
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 left-3 text-gray-400 hover:text-gray-600">
          <XMarkIcon className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold text-primary mb-4 text-center">نصب و اشتراک‌گذاری</h2>
        <p className="text-gray-600 mb-4">
          این یک اپلیکیشن پیشرونده وب (PWA) است. شما می‌توانید آن را برای دسترسی آسان، مستقیماً روی صفحه اصلی گوشی خود نصب کنید.
        </p>

        <div className="space-y-3 text-sm bg-primary-50 p-4 rounded-md">
            <h3 className="font-bold text-md text-primary-700">راهنمای نصب:</h3>
            <ol className="list-decimal list-inside space-y-2 pr-4">
                <li>اپلیکیشن را در مرورگر <strong>Google Chrome</strong> باز کنید.</li>
                <li>روی دکمه منو (سه نقطه) در گوشه بالای مرورگر ضربه بزنید.</li>
                <li>گزینه <strong>«افزودن به صفحه اصلی»</strong> (Add to Home screen) را انتخاب کنید.</li>
                <li>نصب را تایید کنید. آیکون اپلیکیشن به صفحه اصلی شما اضافه خواهد شد.</li>
            </ol>
        </div>

        <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700">آدرس اپلیکیشن (برای اشتراک‌گذاری)</label>
            <div className="mt-1 flex rounded-md shadow-sm">
                <input 
                    type="text" 
                    readOnly 
                    value={appUrl} 
                    className="flex-1 block w-full rounded-none rounded-r-md px-3 py-2 border border-gray-300 bg-gray-50 text-gray-700 focus:outline-none sm:text-sm"
                />
                <button 
                    onClick={handleCopy}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-l-md text-white bg-primary hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                >
                    {copyButtonText}
                </button>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              توجه: این یک آدرس نمونه است. اپلیکیشن پس از انتشار عمومی، از طریق این آدرس در دسترس خواهد بود.
            </p>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;