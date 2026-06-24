import React from 'react';
import { User } from 'firebase/auth';
import { RefreshCw, Database, LogOut, FileSpreadsheet, Play } from 'lucide-react';

interface HeaderProps {
  user: User | null;
  isDemoMode: boolean;
  isLoading: boolean;
  onRefresh: () => void;
  onLogin: () => void;
  onLogout: () => void;
  autoRefreshInterval: number; // in seconds, 0 means manual
  lastRefreshed: Date | null;
}

export default function Header({
  user,
  isDemoMode,
  isLoading,
  onRefresh,
  onLogin,
  onLogout,
  autoRefreshInterval,
  lastRefreshed,
}: HeaderProps) {
  const formatTime = (date: Date | null) => {
    if (!date) return '--:--:--';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <header className="bg-[#F7F3EF] border-b-2 border-[#1A1A1A] sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Title and Logo */}
        <div className="flex items-baseline space-x-3">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-[0.25em] font-bold text-[#1A1A1A] opacity-60">
              Fuel Dynamics Feed
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif italic font-black text-[#1A1A1A] tracking-tight">
              DieselSync.
            </h1>
          </div>
        </div>

        {/* Integration Status & Actions */}
        <div className="flex items-center space-x-4">
          {/* Mode Badge */}
          {isDemoMode ? (
            <div className="flex items-center space-x-1.5 bg-amber-100 border border-[#1A1A1A] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
              <span className="w-1.5 h-1.5 bg-[#1A1A1A] rounded-full animate-pulse"></span>
              <span>Demo Mode</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1.5 bg-[#1A1A1A] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F7F3EF]">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"></span>
              <span>Live Connected</span>
            </div>
          )}

          {/* Refresh Action */}
          <div className="flex items-center space-x-3 text-xs text-[#1A1A1A] border-l border-[#1A1A1A]/20 pl-4">
            <span className="hidden md:inline font-mono text-[10px] uppercase tracking-wider opacity-60">
              Update: {formatTime(lastRefreshed)}
            </span>
            <button
              onClick={onRefresh}
              disabled={isLoading}
              title="Refresh spreadsheet data"
              className={`p-2 text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F7F3EF] border border-[#1A1A1A] cursor-pointer transition-all duration-150 flex items-center justify-center ${
                isLoading ? 'opacity-75' : ''
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Google Sign-In Profile / Action */}
          <div className="border-l border-[#1A1A1A]/20 pl-4">
            {user ? (
              <div className="flex items-center space-x-3">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="w-8 h-8 rounded-none border border-[#1A1A1A] object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-8 h-8 bg-[#1A1A1A] text-[#F7F3EF] flex items-center justify-center font-bold text-xs">
                    {user.displayName ? user.displayName.charAt(0) : 'U'}
                  </div>
                )}
                <div className="hidden lg:block text-left">
                  <p className="text-xs font-bold text-[#1A1A1A] leading-tight">
                    {user.displayName || 'Active User'}
                  </p>
                  <p className="text-[9px] text-[#1A1A1A]/60 font-mono leading-none">
                    {user.email}
                  </p>
                </div>
                <button
                  onClick={onLogout}
                  title="Sign Out"
                  className="p-2 text-[#1A1A1A]/60 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 cursor-pointer transition-all duration-150"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onLogin}
                className="flex items-center justify-center px-4 py-2 border-2 border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F7F3EF] transition-all duration-150 text-[10px] font-bold uppercase tracking-widest cursor-pointer whitespace-nowrap"
              >
                <div className="w-3.5 h-3.5 mr-2 shrink-0">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                    <path fill="currentColor" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="currentColor" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="currentColor" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="currentColor" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  </svg>
                </div>
                Sync Sheets
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
