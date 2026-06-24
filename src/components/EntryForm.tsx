import React, { useState, useEffect } from 'react';
import { DieselLog } from '../types';
import { PenTool, Calendar, Clock, User, Droplet, Gauge, Compass, Truck, Layers, Lock, Check } from 'lucide-react';

interface EntryFormProps {
  onAddLog: (log: DieselLog) => void;
}

interface EquipmentOption {
  type: string;
  name: string;
  owner: string;
}

// Complete Equipment Catalog from User specifications
const EQUIPMENT_CATALOG: EquipmentOption[] = [
  // Excavator
  { type: 'Excavator', name: 'Door-1 ZAXIS 470', owner: 'Tata Hitachi' },
  { type: 'Excavator', name: 'Door-2 ZAXIS 470', owner: 'Tata Hitachi' },
  { type: 'Excavator', name: 'Door-3 ZAXIS 470', owner: 'Tata Hitachi' },
  { type: 'Excavator', name: 'Door-4 ZAXIS 470', owner: 'Tata Hitachi' },
  { type: 'Excavator', name: 'Door-5 VOLVO 480', owner: 'SVP' },
  { type: 'Excavator', name: 'Door-6 VOLVO 480', owner: 'SVP' },
  { type: 'Excavator', name: 'Door-7 VOLVO 750', owner: 'SVP' },
  { type: 'Excavator', name: 'Door-8 VOLVO 480', owner: 'SVP' },
  { type: 'Excavator', name: 'Door-12 VOLVO 480', owner: 'SVP' },
  { type: 'Excavator', name: 'Door-13 VOLVO 480', owner: 'SVP' },
  { type: 'Excavator', name: 'Door-14 ZAXIS 470', owner: 'Tata Hitachi' },
  { type: 'Excavator', name: 'Door-15 ZAXIS 470', owner: 'Tata Hitachi' },
  { type: 'Excavator', name: 'SANY 240', owner: 'LIPL' },
  { type: 'Excavator', name: 'KOB SK 210-2', owner: 'LIPL' },
  
  // Dozer
  { type: 'Dozer', name: 'DOZ-1 SEM 818 F', owner: 'Gmmco' },
  { type: 'Dozer', name: 'DOZ-3 SEM 816 D', owner: 'Gmmco' },
  { type: 'Dozer', name: 'DOZ-4 SEM 818 F', owner: 'Gmmco' },
  
  // Grader
  { type: 'Grader', name: 'MG-1 SDLG G 9190', owner: 'SSE' },
  
  // JCB & Loader
  { type: 'JCB & Loader', name: 'MH31FE4739 (JCB)', owner: 'SVP' },
  { type: 'JCB & Loader', name: 'WL-1 MH40BJ5677 SDLG', owner: 'LIPL' },
  { type: 'JCB & Loader', name: 'WL-2 CG04LW1839 SDLG', owner: 'LIPL' },
  { type: 'JCB & Loader', name: 'WL-3 NL01AA3644 SDLG', owner: 'LIPL' },
  { type: 'JCB & Loader', name: 'WL-4 (01252632)', owner: 'LIPL' },
  
  // Drill Machine
  { type: 'Drill Machine', name: 'DM-1 Volvo 210 Drill', owner: 'SVP' },
  { type: 'Drill Machine', name: 'DM-1 Volvo 210 Compressor', owner: 'SVP' },
  { type: 'Drill Machine', name: 'DM-3 Volvo 200 Drill', owner: 'SVP' },
  { type: 'Drill Machine', name: 'DM-3 Volvo 200 Compressor', owner: 'SVP' },
  
  // Tipper
  { type: 'Tipper', name: 'Door-1 MH40CS3137', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-2 MH40CS3237', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-3 MH40CS3337', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-4 MH40CS3437', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-5 MH31FC7547', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-6 MH31FC7548', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-7 MH31FC7549', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-8 MH31FC7550', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-9 MH31FC7552', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-10 MH31FC7553', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-11 MH31FC7554', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-12 MH31FC7555', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-13 MH31FC7556', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-14 MH31FC7568', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-15 MH31FC7570', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-16 MH31FC7608', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-17 MH31FC7609', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-18 MH31FC7612', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-19 MH31FC7613', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-20 MH31FC7614', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-21 MH31FC7615', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-22 MH31FC7616', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-23 MH31FC7617', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-24 MH31FC7671', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-25 MH31FC7680', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-26 MH31FC7679', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-27 MH31FC7673', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-28 MH31FC7705', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-29 MH31FC7672', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-30 MH31FC7678', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-31 MH31FC7670', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-32 MH31FC7690', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-33 MH40CT1031', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-34 MH40CT1022', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-35 MH40CT2737', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-36 MH40CT2837', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-37 MH40CT2937', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-38 MH31FC7948', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-39 MH31FC7949', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-40 MH31FC7968', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-41 MH31FC8783', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-42 MH31FC8784', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-43 JH01EJ1652', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-44 JH01EJ3174', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-45 JH01EJ5732', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-46 JH01EJ7664', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-47 BR09GB5017', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-48 CG04NK1175', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-49 CG04NK1177', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-50 CG04NK1178', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-51 MH34BZ4962', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-52 MH34BZ4964', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-53 MH34BZ4965', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-54 MH34BZ4966', owner: 'SVP' },
  { type: 'Tipper', name: 'Door-55 KA01AM5892', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-56 KA01AM5897', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-57 KA01AM6008', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-58 KA01AM6010', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-59 KA01AM6011', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-60 KA01AM6013', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-61 KA01AM6015', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-62 KA01AM6016', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-63 KA01AM6017', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-64 KA01AM6018', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-65 KA01AM6019', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-66 KA01AM6021', owner: 'TUT' },
  { type: 'Tipper', name: 'Door-67 KA01AM6022', owner: 'TUT' },
  
  // Diesel Tanker
  { type: 'Diesel Tanker', name: 'DT-1 MH31CQ6800', owner: 'LIPL' },
  { type: 'Diesel Tanker', name: 'DT-2 MH35K3508', owner: 'LIPL' },
  { type: 'Diesel Tanker', name: 'DT-3 CG12S6354', owner: 'SSE' },
  { type: 'Diesel Tanker', name: 'DT-4 MH15DK4909', owner: 'Om' },
  
  // Water Tanker
  { type: 'Water Tanker', name: 'WT-1 MH40N630', owner: 'LIPL' },
  { type: 'Water Tanker', name: 'WT-2 MH40N631', owner: 'LIPL' },
  { type: 'Water Tanker', name: 'WT-3 MH40N633', owner: 'LIPL' },
  
  // Lmv & Utilities
  { type: 'Lmv & Utilities', name: 'CG12AU4433 (SERVICE VAN)', owner: 'SSE' },
  { type: 'Lmv & Utilities', name: 'CG12AU4433 (DG)', owner: 'SSE' },
  { type: 'Lmv & Utilities', name: 'CG12BA4310 (Camper)', owner: 'SSE' },
  { type: 'Lmv & Utilities', name: 'MH15EB2018 (Scarpio)', owner: 'SVP' },
  { type: 'Lmv & Utilities', name: 'MH31CQ9699', owner: 'LIPL' },
  { type: 'Lmv & Utilities', name: 'MH40Y499', owner: 'LIPL' },
  { type: 'Lmv & Utilities', name: 'MH31DS1999', owner: 'LIPL' },
  { type: 'Lmv & Utilities', name: 'MH40KR9993 (Bolero)', owner: 'LIPL' },
  { type: 'Lmv & Utilities', name: 'MH40Y2061', owner: 'SDC' },
  { type: 'Lmv & Utilities', name: 'CG04LG5777', owner: 'SVP' },
  { type: 'Lmv & Utilities', name: 'MH31EW9099 (Endeavour)', owner: 'LIPL' },
  { type: 'Lmv & Utilities', name: 'MH31FV9909 (Inova)', owner: 'LIPL' },
  
  // Other
  { type: 'Other', name: 'Other', owner: 'Other' },
  { type: 'Other', name: 'MH36AA0245', owner: 'Other' },
  { type: 'Other', name: 'RKT', owner: 'RKT' },
  { type: 'Other', name: 'PSI', owner: 'Other' },
  { type: 'Other', name: 'Surveyor Vehicle', owner: 'Other' },
  { type: 'Other', name: 'WCL Vehicle', owner: 'Other' },
  { type: 'Other', name: 'WCL', owner: 'Other' },
  { type: 'Other', name: 'Diesel Transfer', owner: 'Other' }
];

const OPERATORS = [
  'Tufansingh',
  'Sherusingh',
  'Hemant Kumar',
  'Surendra Raut',
  'Other / Custom Operator'
];

const UNIQUE_TYPES = Array.from(new Set(EQUIPMENT_CATALOG.map((item) => item.type)));
const UNIQUE_OWNERS = Array.from(new Set(EQUIPMENT_CATALOG.map((item) => item.owner)));

export default function EntryForm({ onAddLog }: EntryFormProps) {
  // Get current date formatted as DD/MM/YYYY
  const getCurrentDate = () => {
    const d = new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Get current time formatted as HH:MM:SS
  const getCurrentTime = () => {
    const d = new Date();
    const hrs = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    const secs = String(d.getSeconds()).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  // State values for core inputs
  const [operatorSelection, setOperatorSelection] = useState('Tufansingh');
  const [customOperator, setCustomOperator] = useState('');
  
  const [dieselQty, setDieselQty] = useState('');
  const [hmrReading, setHmrReading] = useState('');
  const [kmrReading, setKmrReading] = useState('');
  
  // Dependable/Dependent state values
  const [equipmentType, setEquipmentType] = useState('Excavator');
  const [equipment, setEquipment] = useState('Door-1 ZAXIS 470');
  const [owner, setOwner] = useState('Tata Hitachi');
  
  const [customEquipment, setCustomEquipment] = useState('');
  const [customOwner, setCustomOwner] = useState('');

  const [password, setPassword] = useState('');
  const [date, setDate] = useState(getCurrentDate());
  const [time, setTime] = useState(getCurrentTime());
  
  const [isSuccess, setIsSuccess] = useState(false);
  const [validationError, setValidationError] = useState('');

  // Dynamically filter available equipments based on selected type
  const availableEquipments = EQUIPMENT_CATALOG.filter(item => item.type === equipmentType);

  // Synchronize dependable selections on equipmentType change
  const handleTypeChange = (newType: string) => {
    setEquipmentType(newType);
    const filtered = EQUIPMENT_CATALOG.filter(item => item.type === newType);
    if (filtered.length > 0) {
      setEquipment(filtered[0].name);
      setOwner(filtered[0].owner);
    } else {
      setEquipment('Other (Enter Custom Equipment)');
      setOwner('Other');
    }
  };

  // Synchronize owner on equipment change
  const handleEquipmentChange = (newEquip: string) => {
    setEquipment(newEquip);
    if (newEquip === 'Other (Enter Custom Equipment)') {
      setOwner('Other');
      return;
    }
    const matched = EQUIPMENT_CATALOG.find(item => item.type === equipmentType && item.name === newEquip);
    if (matched) {
      setOwner(matched.owner);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    // Operator parsing
    const finalOperator = operatorSelection === 'Other / Custom Operator' 
      ? customOperator.trim() 
      : operatorSelection;

    if (!finalOperator) {
      setValidationError('Please specify the Operator / Driver name.');
      return;
    }

    // Equipment parsing
    const finalEquipment = equipment === 'Other (Enter Custom Equipment)'
      ? customEquipment.trim()
      : equipment;

    if (!finalEquipment) {
      setValidationError('Please specify the Equipment Name/No.');
      return;
    }

    // Owner parsing
    const finalOwner = owner === 'Other' || owner === 'Others'
      ? (customOwner.trim() || 'Others')
      : owner;

    if (!dieselQty || parseFloat(dieselQty) <= 0) {
      setValidationError('Please enter a valid diesel quantity greater than 0.');
      return;
    }

    const newLog: DieselLog = {
      password: password.trim() || undefined,
      date: date.trim(),
      time: time.trim(),
      personName: finalOperator,
      dieselQty: parseFloat(dieselQty),
      hmrReading: hmrReading ? parseFloat(hmrReading) : 0,
      kmrReading: kmrReading ? parseFloat(kmrReading) : 0,
      equipmentType,
      equipment: finalEquipment,
      owner: finalOwner,
    };

    onAddLog(newLog);
    setIsSuccess(true);
    
    // Reset form fields safely
    setOperatorSelection('Tufansingh');
    setCustomOperator('');
    setDieselQty('');
    setHmrReading('');
    setKmrReading('');
    setEquipmentType('Excavator');
    setEquipment('Door-1 ZAXIS 470');
    setOwner('Tata Hitachi');
    setCustomEquipment('');
    setCustomOwner('');
    setPassword('');
    setDate(getCurrentDate());
    setTime(getCurrentTime());

    setTimeout(() => {
      setIsSuccess(false);
    }, 3000);
  };

  return (
    <div className="bg-white border-2 border-[#1A1A1A] shadow-lg max-w-3xl mx-auto">
      {/* Header */}
      <div className="p-5 border-b-2 border-[#1A1A1A] bg-[#F7F3EF] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <PenTool className="w-5 h-5 text-[#1A1A1A]" />
          <h2 className="text-sm uppercase tracking-wider font-bold text-[#1A1A1A]">Fuel Entry Ledger</h2>
        </div>
        <span className="text-[10px] bg-[#1A1A1A] text-[#F7F3EF] font-bold px-2.5 py-0.5 uppercase tracking-widest font-mono">
          New Dispatch Log
        </span>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Error notification banner */}
        {validationError && (
          <div className="bg-red-50 border-2 border-red-200 text-red-800 p-3 text-xs font-mono uppercase tracking-wide">
            ⚠️ {validationError}
          </div>
        )}

        {/* Success notification banner */}
        {isSuccess && (
          <div className="bg-green-50 border-2 border-green-200 text-green-800 p-3 text-xs font-mono uppercase tracking-wide flex items-center space-x-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>Refueling entry recorded and dispatched to local ledger!</span>
          </div>
        )}

        {/* Date and Time Group */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 flex items-center space-x-1.5 font-mono">
              <Calendar className="w-3.5 h-3.5 text-[#1A1A1A]/60" />
              <span>Log Date (DD/MM/YYYY)</span>
            </label>
            <input
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              placeholder="DD/MM/YYYY"
              className="w-full text-xs px-3.5 py-2.5 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 flex items-center space-x-1.5 font-mono">
              <Clock className="w-3.5 h-3.5 text-[#1A1A1A]/60" />
              <span>Log Time (HH:MM:SS)</span>
            </label>
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="HH:MM:SS"
              className="w-full text-xs px-3.5 py-2.5 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-mono"
            />
          </div>
        </div>

        <div className="w-full h-[1px] bg-[#1A1A1A]/10"></div>

        {/* Core Entry Form Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Operator Dropdown Name */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 flex items-center space-x-1.5 font-mono">
              <User className="w-3.5 h-3.5 text-[#1A1A1A]/60" />
              <span>Operator Name *</span>
            </label>
            <select
              value={operatorSelection}
              onChange={(e) => setOperatorSelection(e.target.value)}
              className="w-full text-xs px-3.5 py-3 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-sans font-bold uppercase tracking-wider"
            >
              {OPERATORS.map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>
            {operatorSelection === 'Other / Custom Operator' && (
              <input
                type="text"
                value={customOperator}
                onChange={(e) => setCustomOperator(e.target.value)}
                placeholder="Enter operator name..."
                required
                className="w-full text-xs px-3.5 py-2.5 mt-2 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-serif font-bold text-sm"
              />
            )}
          </div>

          {/* Diesel Qty */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 flex items-center space-x-1.5 font-mono">
              <Droplet className="w-3.5 h-3.5 text-[#1A1A1A]/60" />
              <span>Diesel Quantity (Liters) *</span>
            </label>
            <input
              type="number"
              value={dieselQty}
              onChange={(e) => setDieselQty(e.target.value)}
              placeholder="e.g. 240"
              required
              step="any"
              className="w-full text-xs px-3.5 py-2.5 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-mono font-bold text-sm"
            />
          </div>

          {/* HMR Reading */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 flex items-center space-x-1.5 font-mono">
              <Gauge className="w-3.5 h-3.5 text-[#1A1A1A]/60" />
              <span>HMR Reading (Hours)</span>
            </label>
            <input
              type="number"
              value={hmrReading}
              onChange={(e) => setHmrReading(e.target.value)}
              placeholder="e.g. 10871.4"
              step="any"
              className="w-full text-xs px-3.5 py-2.5 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-mono"
            />
          </div>

          {/* KMR Reading */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 flex items-center space-x-1.5 font-mono">
              <Compass className="w-3.5 h-3.5 text-[#1A1A1A]/60" />
              <span>KMR Reading (Kilometers)</span>
            </label>
            <input
              type="number"
              value={kmrReading}
              onChange={(e) => setKmrReading(e.target.value)}
              placeholder="e.g. 156776.5"
              step="any"
              className="w-full text-xs px-3.5 py-2.5 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-mono"
            />
          </div>

          {/* Dependable Dropdown 1: Equipment Type */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 flex items-center space-x-1.5 font-mono">
              <Layers className="w-3.5 h-3.5 text-[#1A1A1A]/60" />
              <span>Select Equipment Type</span>
            </label>
            <select
              value={equipmentType}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full text-xs px-3.5 py-3 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-sans font-bold uppercase tracking-wider"
            >
              {UNIQUE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Dependable Dropdown 2: Equipment (Filtered list) */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 flex items-center space-x-1.5 font-mono">
              <Truck className="w-3.5 h-3.5 text-[#1A1A1A]/60" />
              <span>Equipment Name/No *</span>
            </label>
            <select
              value={equipment}
              onChange={(e) => handleEquipmentChange(e.target.value)}
              className="w-full text-xs px-3.5 py-3 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-sans font-bold text-[#1A1A1A]"
            >
              {availableEquipments.map((equip) => (
                <option key={equip.name} value={equip.name}>
                  {equip.name}
                </option>
              ))}
              <option value="Other (Enter Custom Equipment)">Other (Enter Custom Equipment)</option>
            </select>
            {equipment === 'Other (Enter Custom Equipment)' && (
              <input
                type="text"
                value={customEquipment}
                onChange={(e) => setCustomEquipment(e.target.value)}
                placeholder="Enter custom machinery name/ID..."
                required
                className="w-full text-xs px-3.5 py-2.5 mt-2 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-serif font-bold text-sm"
              />
            )}
          </div>

          {/* Dependable Dropdown 3: Select Owner (Auto-filled but customizable) */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 flex items-center space-x-1.5 font-mono">
              <User className="w-3.5 h-3.5 text-[#1A1A1A]/60" />
              <span>Select Owner</span>
            </label>
            <select
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              className="w-full text-xs px-3.5 py-3 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-sans font-bold uppercase tracking-wider"
            >
              {UNIQUE_OWNERS.map((ownerName) => (
                <option key={ownerName} value={ownerName}>
                  {ownerName}
                </option>
              ))}
              <option value="Other">Other / Custom Owner</option>
            </select>
            {(owner === 'Other' || owner === 'Others') && (
              <input
                type="text"
                value={customOwner}
                onChange={(e) => setCustomOwner(e.target.value)}
                placeholder="Enter custom fleet owner name..."
                required
                className="w-full text-xs px-3.5 py-2.5 mt-2 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-serif font-bold text-sm"
              />
            )}
          </div>

          {/* Security Pass / Password */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/70 flex items-center space-x-1.5 font-mono">
              <Lock className="w-3.5 h-3.5 text-[#1A1A1A]/60" />
              <span>Security Code / Password</span>
            </label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="e.g. c079be69"
              className="w-full text-xs px-3.5 py-2.5 border-2 border-[#1A1A1A] bg-white focus:outline-none focus:bg-[#F7F3EF] font-mono"
            />
          </div>
        </div>

        {/* Form Action Button */}
        <div className="pt-4 border-t border-[#1A1A1A]/10 flex justify-end">
          <button
            type="submit"
            className="w-full sm:w-auto bg-[#1A1A1A] hover:bg-[#1A1A1A]/85 text-[#F7F3EF] text-[10px] font-bold uppercase tracking-widest px-8 py-3.5 border-2 border-[#1A1A1A] cursor-pointer transition-all"
          >
            Submit Refueling Transaction
          </button>
        </div>
      </form>
    </div>
  );
}
