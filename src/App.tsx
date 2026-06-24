import React, { useState, useEffect, useCallback, useRef } from 'react';
import { User } from 'firebase/auth';
import { initAuth, googleSignIn, logout, getAccessToken } from './firebase';
import { fetchSpreadsheetData, extractSpreadsheetId } from './sheets';
import { DEMO_DIESEL_LOGS, DEMO_SPREADSHEET_ID, DEMO_SHEET_NAME } from './data';
import { DieselLog } from './types';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import EntryForm from './components/EntryForm';
import { FileSpreadsheet, LayoutDashboard, Settings as SettingsIcon, PlusCircle, AlertCircle, RefreshCw, LogIn, ExternalLink } from 'lucide-react';

export default function App() {
  // --- Auth State ---
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // --- Custom Local Logs State (Allows persistent custom entries) ---
  const [customLogs, setCustomLogs] = useState<DieselLog[]>(() => {
    try {
      const stored = localStorage.getItem('diesel_custom_logs');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Error parsing custom logs from storage', e);
      return [];
    }
  });

  // --- Sheet Connection State ---
  const [spreadsheetId, setSpreadsheetId] = useState<string>(() => {
    return localStorage.getItem('diesel_spreadsheet_id') || DEMO_SPREADSHEET_ID;
  });
  const [sheetName, setSheetName] = useState<string>(() => {
    return localStorage.getItem('diesel_sheet_name') || DEMO_SHEET_NAME;
  });
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<number>(() => {
    return parseInt(localStorage.getItem('diesel_auto_refresh') || '0', 10);
  });

  // --- App Flow & Data State ---
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    const customId = localStorage.getItem('diesel_spreadsheet_id');
    return !customId || customId === DEMO_SPREADSHEET_ID;
  });
  const [logs, setLogs] = useState<DieselLog[]>(() => [...customLogs, ...DEMO_DIESEL_LOGS]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(new Date());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'settings' | 'entry'>('dashboard');

  // Keep a ref of the current interval to clean up easily
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);

  // --- Initial Auth Check ---
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        // We only set needsAuth to true if they have configured a custom sheet and we need to fetch it
        const customId = localStorage.getItem('diesel_spreadsheet_id');
        if (customId && customId !== DEMO_SPREADSHEET_ID) {
          setNeedsAuth(true);
        }
      }
    );
    return () => unsubscribe();
  }, []);

  // --- Data Loading Logic ---
  const loadData = useCallback(async (tokenToUse?: string) => {
    const activeToken = tokenToUse || accessToken;
    const cleanId = extractSpreadsheetId(spreadsheetId);

    // If it's Demo Mode or we have no custom ID, default to local DEMO data
    if (isDemoMode || !cleanId || cleanId === DEMO_SPREADSHEET_ID) {
      setLogs([...customLogs, ...DEMO_DIESEL_LOGS]);
      setError(null);
      setLastRefreshed(new Date());
      setIsDemoMode(true);
      return;
    }

    // Custom sheet requires authentication
    if (!activeToken) {
      setNeedsAuth(true);
      setError('Please connect your Google account to fetch data from your custom sheet.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const fetchedLogs = await fetchSpreadsheetData(cleanId, sheetName, activeToken);
      // Merge with custom logs at the front
      setLogs([...customLogs, ...fetchedLogs]);
      setLastRefreshed(new Date());
      setIsDemoMode(false);
      setError(null);
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError(err.message || 'An unexpected error occurred while loading sheet data.');
      // Fallback to demo logs so the UI doesn't crash
      setLogs([...customLogs, ...DEMO_DIESEL_LOGS]);
      setIsDemoMode(true);
    } finally {
      setIsLoading(false);
    }
  }, [spreadsheetId, sheetName, accessToken, isDemoMode, customLogs]);

  // --- Fetch Data when spreadsheetId, sheetName, isDemoMode or accessToken changes ---
  useEffect(() => {
    loadData();
  }, [loadData]);

  // --- Auto-Refresh Scheduler ---
  useEffect(() => {
    // Clear existing timer
    if (refreshTimerRef.current) {
      clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }

    // Set up new interval timer if enabled (greater than 0) and not in Demo Mode
    if (autoRefreshInterval > 0 && !isDemoMode) {
      refreshTimerRef.current = setInterval(() => {
        loadData();
      }, autoRefreshInterval * 1000);
    }

    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
      }
    };
  }, [autoRefreshInterval, isDemoMode, loadData]);

  // --- Authentication Handlers ---
  const handleLogin = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        setNeedsAuth(false);
        // Force immediate reload of the data with the new token
        await loadData(result.accessToken);
      }
    } catch (err: any) {
      console.error('Sign in failed:', err);
      setError('Failed to authenticate with Google. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setAccessToken(null);
      // Reset to Demo mode on logout to maintain privacy
      setIsDemoMode(true);
      setLogs([...customLogs, ...DEMO_DIESEL_LOGS]);
      setError(null);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  // --- Settings Handlers ---
  const handleSaveSettings = async (newId: string, newName: string, newInterval: number) => {
    const cleanedId = extractSpreadsheetId(newId);
    
    if (!cleanedId) {
      // If cleared/empty, fall back to Demo Mode
      localStorage.removeItem('diesel_spreadsheet_id');
      localStorage.removeItem('diesel_sheet_name');
      localStorage.setItem('diesel_auto_refresh', '0');
      setSpreadsheetId(DEMO_SPREADSHEET_ID);
      setSheetName(DEMO_SHEET_NAME);
      setAutoRefreshInterval(0);
      setIsDemoMode(true);
      setError(null);
      return;
    }

    // Save to Local Storage
    localStorage.setItem('diesel_spreadsheet_id', cleanedId);
    localStorage.setItem('diesel_sheet_name', newName);
    localStorage.setItem('diesel_auto_refresh', String(newInterval));

    setSpreadsheetId(cleanedId);
    setSheetName(newName);
    setAutoRefreshInterval(newInterval);
    setIsDemoMode(false);

    // If we have custom sheet but no access token, ask for login
    if (!accessToken) {
      setNeedsAuth(true);
      setError('Please sign in to Google to authorize access to your custom spreadsheet.');
    }
  };

  const handleLoadDemo = () => {
    localStorage.removeItem('diesel_spreadsheet_id');
    localStorage.removeItem('diesel_sheet_name');
    localStorage.setItem('diesel_auto_refresh', '0');
    setSpreadsheetId(DEMO_SPREADSHEET_ID);
    setSheetName(DEMO_SHEET_NAME);
    setAutoRefreshInterval(0);
    setIsDemoMode(true);
    setLogs([...customLogs, ...DEMO_DIESEL_LOGS]);
    setError(null);
  };

  // --- Custom Log Adder Handler ---
  const handleAddLog = (newLog: DieselLog) => {
    const updatedCustom = [newLog, ...customLogs];
    setCustomLogs(updatedCustom);
    localStorage.setItem('diesel_custom_logs', JSON.stringify(updatedCustom));
    setLogs((prev) => [newLog, ...prev]);
    // Redirect user to see their entry highlighted at the top of the table/charts!
    setActiveTab('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F7F3EF] text-[#1A1A1A] flex flex-col font-sans selection:bg-[#1A1A1A] selection:text-[#F7F3EF]">
      {/* Top Header */}
      <Header
        user={user}
        isDemoMode={isDemoMode}
        isLoading={isLoading}
        onRefresh={() => loadData()}
        onLogin={handleLogin}
        onLogout={handleLogout}
        autoRefreshInterval={autoRefreshInterval}
        lastRefreshed={lastRefreshed}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Banner/Notification System */}
        {error && (
          <div className="bg-[#F7F3EF] border-2 border-[#1A1A1A] p-5 flex items-start space-x-4 shadow-md">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-xs font-bold uppercase tracking-widest text-[#1A1A1A]">Connection Warning</h4>
              <p className="text-xs text-[#1A1A1A]/80 leading-relaxed mt-1 font-serif">{error}</p>
              {needsAuth && (
                <button
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className="mt-3 text-[10px] bg-[#1A1A1A] hover:bg-[#1A1A1A]/80 text-[#F7F3EF] font-bold uppercase tracking-widest px-4 py-2 border-2 border-[#1A1A1A] transition-all cursor-pointer flex items-center space-x-1.5"
                >
                  <LogIn className="w-3 h-3" />
                  <span>{isLoggingIn ? 'Connecting...' : 'Authorize Sheets Access'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {isDemoMode && !error && (
          <div className="bg-[#1A1A1A] text-[#F7F3EF] p-6 border-l-4 border-amber-500 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-md">
            <div className="flex items-start space-x-3.5">
              <FileSpreadsheet className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 md:mt-0" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest text-white">Using Simulated Fleet Database</h4>
                <p className="text-xs text-gray-300 mt-1 font-serif leading-relaxed max-w-3xl">
                  This interface is rendering high-fidelity mock data mimicking the Google Sheet configuration. Authenticate your own spreadsheet to see real-time automatic ingestion.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('settings')}
              className="text-[10px] font-bold uppercase tracking-widest bg-amber-500 text-black border border-amber-500 hover:bg-transparent hover:text-amber-400 px-4 py-2.5 cursor-pointer transition-all shrink-0 self-start md:self-center"
            >
              Configure Live Sheet
            </button>
          </div>
        )}

        {/* Tab Controls */}
        <div className="flex items-center space-x-1 border-b-2 border-[#1A1A1A]/20">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center space-x-1.5 px-5 py-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'border-[#1A1A1A] text-[#1A1A1A]'
                : 'border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/10'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="font-sans">Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('entry')}
            className={`flex items-center space-x-1.5 px-5 py-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-all cursor-pointer ${
              activeTab === 'entry'
                ? 'border-[#1A1A1A] text-[#1A1A1A]'
                : 'border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/10'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span className="font-sans font-bold">New Entry</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center space-x-1.5 px-5 py-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'border-[#1A1A1A] text-[#1A1A1A]'
                : 'border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A] hover:border-[#1A1A1A]/10'
            }`}
          >
            <SettingsIcon className="w-4 h-4" />
            <span className="font-sans">Connection Config</span>
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="transition-all duration-200">
          {activeTab === 'dashboard' ? (
            <Dashboard logs={logs} />
          ) : activeTab === 'entry' ? (
            <EntryForm onAddLog={handleAddLog} />
          ) : (
            <Settings
              spreadsheetId={spreadsheetId}
              sheetName={sheetName}
              autoRefreshInterval={autoRefreshInterval}
              onSaveSettings={handleSaveSettings}
              isDemoMode={isDemoMode}
              onLoadDemo={handleLoadDemo}
            />
          )}
        </div>
      </main>

      {/* Elegant Editorial Footer */}
      <footer className="bg-white border-t-2 border-[#1A1A1A] py-8 mt-16 text-[10px] text-[#1A1A1A]/60 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="uppercase tracking-widest font-bold">
            &copy; 2026 DIESEL APP SYSTEM. SECURED BY FIREBASE.
          </p>
          <div className="flex items-center space-x-4">
            <span className="uppercase tracking-widest text-[#1A1A1A]/40">v1.1.0-STABLE</span>
            <span className="text-[#1A1A1A]/20">|</span>
            <a
              href="https://docs.google.com/spreadsheets/d/1tYtQ-TddhvQucBmNxCPIimcj8hA4o9vaCz0VZLyLiHA"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1A1A1A] transition-colors flex items-center space-x-1 uppercase tracking-widest font-bold"
            >
              <span>View Source Sheet</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
