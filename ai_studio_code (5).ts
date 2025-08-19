import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { UsersIcon, ChartPieIcon, ShareIcon } from './icons';
import ShareModal from './ShareModal';

const Header: React.FC = () => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const activeLinkStyle = {
    backgroundColor: '#6D28D9',
    color: 'white'
  };

  return (
    <>
      <header className="bg-primary shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">بکسک‌ما</h1>
          <nav className="flex items-center space-x-1 sm:space-x-2 space-x-reverse">
            <NavLink 
              to="/dashboard" 
              style={({ isActive }) => isActive ? activeLinkStyle : {}}
              className="flex items-center space-x-2 space-x-reverse px-3 py-2 rounded-md text-sm font-medium text-white hover:bg-primary-700 transition-colors"
              title="گروه‌ها"
            >
              <UsersIcon className="w-5 h-5" />
              <span className="hidden sm:inline">گروه‌ها</span>
            </NavLink>
            <NavLink 
              to="/finance" 
              style={({ isActive }) => isActive ? activeLinkStyle : {}}
              className="flex items-center space-x-2 space-x-reverse px-3 py-2 rounded-md text-sm font-medium text-white hover:bg-primary-700 transition-colors"
               title="مالی"
            >
              <ChartPieIcon className="w-5 h-5" />
              <span className="hidden sm:inline">مالی</span>
            </NavLink>
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="flex items-center space-x-2 space-x-reverse px-3 py-2 rounded-md text-sm font-medium text-white hover:bg-primary-700 transition-colors"
              title="نصب و اشتراک‌گذاری"
            >
              <ShareIcon className="w-5 h-5" />
               <span className="hidden sm:inline">اشتراک</span>
            </button>
          </nav>
        </div>
      </header>
      <ShareModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} />
    </>
  );
};

export default Header;