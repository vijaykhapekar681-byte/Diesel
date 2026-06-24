import React, { useState } from 'react';
import { Settings as SettingsIcon, Link, FileSpreadsheet, RefreshCcw, HelpCircle, CheckCircle, Info } from 'lucide-react';
import { DEMO_SPREADSHEET_ID, DEMO_SHEET_NAME } from '../data';

interface SettingsProps {
  spreadsheetId: string;
  sheetName: string;
  autoRefreshInterval: number;
  onSaveSettings: (id: string, name: string, interval: number) => void;
  isDemoMode: boolean;
  onLoadDemo: () => void;
}

export default function Settings({
  spreadsheetId,
  sheetName,
  autoRefreshInterval,
  onSaveSettings,
  isDemoMode,
  onLoadDemo,
}: SettingsProps) {
  const [localUrl, setLocalUrl] = useState(
    spreadsheetId === DEMO_SPREADSHEET_ID ? '' : spreadsheetId
  );
  const [localSheetName, setLocalSheetName] = useState(sheetName);
  const [localInterval, setLocalInterval] = useState(autoRefreshInterval);
  const [showSavedMessage, setShowSavedMessage] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(localUrl.trim(), localSheetName.trim(), localInterval);
    setShowSavedMessage(true);
    setTimeout(() => {
      setShowSavedMessage(false);
    }, 3000);
  };

  const handleUseDemo = () => {
    setLocalUrl('');
    setLocalSheetName(DEMO_SHEET_NAME);
    onLoadDemo();
  };

  return (
    <div className="bg-white border-2 border-[#1A1A1A] shadow-lg">
      <div className="p-5 border-b-2 border-[#1A1A1A] bg-[#F7F3EF] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <SettingsIcon className="w-5 h-5 text-[#1A1A1A]" />
          <h2 className="text-sm uppercase tracking-wider font-bold text-[#1A1A1A]">Connection Config</h2>
        </div>
        {isDemoMode && (
          <span className="text-[10px] bg-[#1A1A1A] text-[#F7F3EF] font-bold px-2.5 py-0.5 uppercase tracking-widest">
            Sandbox Demo Active
          </span>
        )}
      </div>

      <div className="p-6 space-y-6">
        {/* Instructions */}
        <div className="bg-[#F7F3EF] border-2 border-dashed border-[#1A1A1A]/40 p-5 space-y-3">
          <div className="flex items-start space-x-3">
            <Info className="w-5 h-5 text-[#1A1A1A] shrink-0 mt-0.5" />
            <div className="text-xs text-[#1A1A1A] leading-relaxed">
              <span className="font-bold uppercase tracking-wide text-[10px]">How to bind Google Sheet feed:</span>
              <ol className="list-decimal pl-4 mt-2 space-y-1.5 font-serif">
                <li>Configure your spreadsheet share permissions to <span className="font-bold italic">"Anyone with the link can view"</span>.</li>
                <li>Copy the browser address bar link.</li>
                <li>Paste the path into the form below, specify the exact Tab title, and update configuration.</li>
              </ol>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Spreadsheet ID / URL */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <Link className="w-3.5 h-3.5" />
                <span>Google Spreadsheet Location</span>
              </span>
              {localUrl && localUrl !== DEMO_SPREADSHEET_ID && (
                <span className="text-[9px] text-green-700 font-mono uppercase tracking-wider font-bold">
                  ✓ Connection active
                </span>
              )}
            </label>
            <input
              type="text"
              value={localUrl}
              onChange={(e) => setLocalUrl(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              className="w-full text-xs px-3.5 py-3 border-2 border-[#1A1A1A] focus:outline-none focus:bg-[#F7F3EF] transition-all font-serif"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Sheet Tab Name */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] flex items-center space-x-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Tab/Sheet Title</span>
              </label>
              <input
                type="text"
                value={localSheetName}
                onChange={(e) => setLocalSheetName(e.target.value)}
                placeholder="Diesel Consume"
                className="w-full text-xs px-3.5 py-3 border-2 border-[#1A1A1A] focus:outline-none focus:bg-[#F7F3EF] transition-all font-serif"
              />
            </div>

            {/* Auto Refresh Interval */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] flex items-center space-x-1.5">
                <RefreshCcw className="w-3.5 h-3.5" />
                <span>Auto-Ingestion Rate</span>
              </label>
              <select
                value={localInterval}
                onChange={(e) => setLocalInterval(parseInt(e.target.value))}
                className="w-full text-xs px-3.5 py-3 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] transition-all font-mono"
              >
                <option value={0}>Manual Query</option>
                <option value={30}>Interval: 30 Seconds</option>
                <option value={60}>Interval: 1 Minute</option>
                <option value={300}>Interval: 5 Minutes</option>
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#1A1A1A]/10">
            <button
              type="button"
              onClick={handleUseDemo}
              className="text-[10px] text-[#1A1A1A]/70 hover:text-[#1A1A1A] font-bold uppercase tracking-widest cursor-pointer hover:underline order-2 sm:order-1 transition-all"
            >
              ← Back to Sandbox Demo
            </button>
            <div className="flex items-center space-x-3 w-full sm:w-auto order-1 sm:order-2 justify-end">
              {showSavedMessage && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-green-700">
                  Settings persisted
                </span>
              )}
              <button
                type="submit"
                className="w-full sm:w-auto bg-[#1A1A1A] hover:bg-[#1A1A1A]/85 text-[#F7F3EF] text-[10px] font-bold uppercase tracking-widest px-6 py-3 border-2 border-[#1A1A1A] cursor-pointer transition-all"
              >
                Save & Initialize Feed
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
