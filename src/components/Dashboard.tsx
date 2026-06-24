import React, { useState, useMemo } from 'react';
import { DieselLog, DashboardFilters, DashboardStats } from '../types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import {
  Search,
  X,
  Filter,
  Download,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  User,
  Activity,
  Droplet,
  Gauge,
  Compass,
} from 'lucide-react';

interface DashboardProps {
  logs: DieselLog[];
}

export default function Dashboard({ logs }: DashboardProps) {
  // --- Filter State ---
  const [filters, setFilters] = useState<DashboardFilters>({
    startDate: '',
    endDate: '',
    equipmentType: 'All',
    owner: 'All',
    personName: 'All',
    searchQuery: '',
  });

  // --- Pagination State ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // --- Search & Filter Option Extractors ---
  const uniqueFilterOptions = useMemo(() => {
    const equipmentTypes = new Set<string>();
    const owners = new Set<string>();
    const drivers = new Set<string>();

    logs.forEach((log) => {
      if (log.equipmentType) equipmentTypes.add(log.equipmentType);
      if (log.owner) owners.add(log.owner);
      if (log.personName) drivers.add(log.personName);
    });

    return {
      equipmentTypes: Array.from(equipmentTypes).sort(),
      owners: Array.from(owners).sort(),
      drivers: Array.from(drivers).sort(),
    };
  }, [logs]);

  // --- Parse date for filtering & sorting ---
  const parseLogDate = (dateStr: string): Date => {
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      const date = new Date(year, month, day);
      if (!isNaN(date.getTime())) return date;
    }
    return new Date(dateStr);
  };

  // --- Filter Logic ---
  const filteredLogs = useMemo(() => {
    let result = [...logs];

    // Search query filter
    if (filters.searchQuery.trim()) {
      const query = filters.searchQuery.toLowerCase();
      result = result.filter(
        (log) =>
          (log.personName && log.personName.toLowerCase().includes(query)) ||
          (log.equipment && log.equipment.toLowerCase().includes(query)) ||
          (log.password && log.password.toLowerCase().includes(query)) ||
          (log.owner && log.owner.toLowerCase().includes(query))
      );
    }

    // Equipment Type filter
    if (filters.equipmentType !== 'All') {
      result = result.filter((log) => log.equipmentType === filters.equipmentType);
    }

    // Owner filter
    if (filters.owner !== 'All') {
      result = result.filter((log) => log.owner === filters.owner);
    }

    // Driver filter
    if (filters.personName !== 'All') {
      result = result.filter((log) => log.personName === filters.personName);
    }

    // Date Range filter
    if (filters.startDate) {
      const start = new Date(filters.startDate);
      result = result.filter((log) => parseLogDate(log.date) >= start);
    }
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      end.setHours(23, 59, 59, 999);
      result = result.filter((log) => parseLogDate(log.date) <= end);
    }

    // Sort by Date & Time descending (Newest first)
    return result.sort((a, b) => {
      const dateA = parseLogDate(a.date);
      const dateB = parseLogDate(b.date);
      if (dateA.getTime() !== dateB.getTime()) {
        return dateB.getTime() - dateA.getTime();
      }
      return b.time.localeCompare(a.time);
    });
  }, [logs, filters]);

  // --- Stats Computation ---
  const stats = useMemo<DashboardStats>(() => {
    let totalDiesel = 0;
    let totalHmrHours = 0;
    let totalKmrDistance = 0;
    const equipmentTypeCounts: Record<string, number> = {};
    const ownerCounts: Record<string, number> = {};

    filteredLogs.forEach((log) => {
      totalDiesel += log.dieselQty;
      totalHmrHours += log.hmrReading;
      totalKmrDistance += log.kmrReading;

      if (log.equipmentType) {
        equipmentTypeCounts[log.equipmentType] =
          (equipmentTypeCounts[log.equipmentType] || 0) + log.dieselQty;
      }

      if (log.owner) {
        ownerCounts[log.owner] = (ownerCounts[log.owner] || 0) + log.dieselQty;
      }
    });

    return {
      totalDiesel,
      totalHmrHours,
      totalKmrDistance,
      totalLogs: filteredLogs.length,
      avgDieselPerLog: filteredLogs.length ? totalDiesel / filteredLogs.length : 0,
      equipmentTypeCounts,
      ownerCounts,
    };
  }, [filteredLogs]);

  // --- Chart Data Preparation ---
  const timelineChartData = useMemo(() => {
    const dailyMap = new Map<string, { date: string; displayDate: string; diesel: number }>();

    filteredLogs.forEach((log) => {
      const key = log.date;
      const current = dailyMap.get(key) || {
        date: key,
        displayDate: key.slice(0, 5),
        diesel: 0,
      };
      current.diesel += log.dieselQty;
      dailyMap.set(key, current);
    });

    return Array.from(dailyMap.values()).sort((a, b) => {
      return parseLogDate(a.date).getTime() - parseLogDate(b.date).getTime();
    });
  }, [filteredLogs]);

  const equipmentChartData = useMemo(() => {
    return Object.entries(stats.equipmentTypeCounts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [stats.equipmentTypeCounts]);

  const ownerChartData = useMemo(() => {
    return Object.entries(stats.ownerCounts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [stats.ownerCounts]);

  // Editorial Aesthetic Colors
  const COLORS = ['#1A1A1A', '#C39F76', '#5C716E', '#A95B5B', '#4E6172', '#D58D49'];

  // --- Pagination Logic ---
  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / itemsPerPage));
  const paginatedLogs = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredLogs.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredLogs, currentPage, itemsPerPage]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleFilterChange = (key: keyof DashboardFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      equipmentType: 'All',
      owner: 'All',
      personName: 'All',
      searchQuery: '',
    });
    setCurrentPage(1);
  };

  const handleExportCSV = () => {
    if (filteredLogs.length === 0) return;
    
    const headers = [
      'Password',
      'Date',
      'Time',
      'Person Name',
      'Diesel Qty (Liters)',
      'HMR Reading',
      'KMR Reading',
      'Equipment Type',
      'Equipment',
      'Owner',
    ];
    
    const rows = filteredLogs.map((log) => [
      log.password || '',
      log.date,
      log.time,
      log.personName,
      log.dieselQty,
      log.hmrReading,
      log.kmrReading,
      log.equipmentType,
      log.equipment,
      log.owner,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Diesel_Sync_Report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* --- Bento-Style KPIs Grid --- */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-0 border-2 border-[#1A1A1A] bg-white divide-y md:divide-y-0 md:divide-x-2 divide-[#1A1A1A] shadow-md">
        {/* Total Diesel */}
        <div className="p-6 flex flex-col justify-between min-h-[140px]">
          <div className="flex items-center justify-between text-[#1A1A1A]/60 mb-3">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] font-mono">Liters Total</span>
            <Droplet className="w-4 h-4 text-[#1A1A1A]" />
          </div>
          <div>
            <h3 className="text-3xl font-black text-[#1A1A1A] tracking-tight font-sans">
              {stats.totalDiesel.toLocaleString(undefined, { maximumFractionDigits: 1 })}
            </h3>
            <p className="text-[10px] uppercase tracking-wider text-[#1A1A1A]/60 font-bold mt-1">Liters Consumed</p>
          </div>
        </div>

        {/* Total HMR Hours */}
        <div className="p-6 flex flex-col justify-between min-h-[140px]">
          <div className="flex items-center justify-between text-[#1A1A1A]/60 mb-3">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] font-mono">Engine Hours</span>
            <Gauge className="w-4 h-4 text-[#1A1A1A]" />
          </div>
          <div>
            <h3 className="text-3xl font-black text-[#1A1A1A] tracking-tight font-sans">
              {stats.totalHmrHours.toLocaleString(undefined, { maximumFractionDigits: 1 })}
            </h3>
            <p className="text-[10px] uppercase tracking-wider text-[#1A1A1A]/60 font-bold mt-1">Total HMR Hours</p>
          </div>
        </div>

        {/* Total KMR Distance */}
        <div className="p-6 flex flex-col justify-between min-h-[140px]">
          <div className="flex items-center justify-between text-[#1A1A1A]/60 mb-3">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] font-mono">Distance Run</span>
            <Compass className="w-4 h-4 text-[#1A1A1A]" />
          </div>
          <div>
            <h3 className="text-3xl font-black text-[#1A1A1A] tracking-tight font-sans">
              {stats.totalKmrDistance.toLocaleString(undefined, { maximumFractionDigits: 1 })}
            </h3>
            <p className="text-[10px] uppercase tracking-wider text-[#1A1A1A]/60 font-bold mt-1">Total KMR (km)</p>
          </div>
        </div>

        {/* Total Logs */}
        <div className="p-6 flex flex-col justify-between min-h-[140px]">
          <div className="flex items-center justify-between text-[#1A1A1A]/60 mb-3">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] font-mono">Transactions</span>
            <Activity className="w-4 h-4 text-[#1A1A1A]" />
          </div>
          <div>
            <h3 className="text-3xl font-black text-[#1A1A1A] tracking-tight font-sans">
              {stats.totalLogs}
            </h3>
            <p className="text-[10px] uppercase tracking-wider text-[#1A1A1A]/60 font-bold mt-1">Refuel Events</p>
          </div>
        </div>

        {/* Average Fuel Per Refuel */}
        <div className="p-6 flex flex-col justify-between min-h-[140px] col-span-2 md:col-span-1">
          <div className="flex items-center justify-between text-[#1A1A1A]/60 mb-3">
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] font-mono">Fill Mean</span>
            <User className="w-4 h-4 text-[#1A1A1A]" />
          </div>
          <div>
            <h3 className="text-3xl font-black text-[#1A1A1A] tracking-tight font-sans">
              {stats.avgDieselPerLog.toLocaleString(undefined, { maximumFractionDigits: 1 })}
            </h3>
            <p className="text-[10px] uppercase tracking-wider text-[#1A1A1A]/60 font-bold mt-1">Avg Liters/Event</p>
          </div>
        </div>
      </div>

      {/* --- Filter Controls Panel --- */}
      <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-5 shadow-md">
        <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
          <div className="flex items-center space-x-2 text-[#1A1A1A] font-bold">
            <Filter className="w-4 h-4 text-[#1A1A1A]" />
            <span className="text-xs uppercase tracking-wider">Feed Refinement Engine</span>
          </div>
          <button
            onClick={handleResetFilters}
            className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/60 hover:text-[#1A1A1A] transition-colors cursor-pointer underline"
          >
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Text Search */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-3.5 text-[#1A1A1A]/50" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
              placeholder="Query driver, owner, or equipment..."
              className="w-full text-xs pl-9 pr-8 py-3 bg-[#F7F3EF]/30 border-2 border-[#1A1A1A] focus:outline-none focus:bg-white font-serif transition-all"
            />
            {filters.searchQuery && (
              <button
                onClick={() => handleFilterChange('searchQuery', '')}
                className="absolute right-3 top-3.5 text-[#1A1A1A]/50 hover:text-[#1A1A1A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Equipment Type Filter */}
          <div>
            <select
              value={filters.equipmentType}
              onChange={(e) => handleFilterChange('equipmentType', e.target.value)}
              className="w-full text-xs px-3 py-3 bg-white border-2 border-[#1A1A1A] focus:outline-none focus:bg-[#F7F3EF] font-sans font-bold uppercase tracking-wider appearance-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {uniqueFilterOptions.equipmentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Owner Filter */}
          <div>
            <select
              value={filters.owner}
              onChange={(e) => handleFilterChange('owner', e.target.value)}
              className="w-full text-xs px-3 py-3 bg-white border-2 border-[#1A1A1A] focus:outline-none focus:bg-[#F7F3EF] font-sans font-bold uppercase tracking-wider appearance-none cursor-pointer"
            >
              <option value="All">All Owners</option>
              {uniqueFilterOptions.owners.map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div className="relative">
            <Calendar className="w-3.5 h-3.5 absolute left-3 top-3.5 text-[#1A1A1A]/50 pointer-events-none" />
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="w-full text-xs pl-9 pr-2 py-2.5 bg-white border-2 border-[#1A1A1A] focus:outline-none font-mono cursor-pointer"
            />
          </div>

          {/* End Date */}
          <div className="relative">
            <Calendar className="w-3.5 h-3.5 absolute left-3 top-3.5 text-[#1A1A1A]/50 pointer-events-none" />
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="w-full text-xs pl-9 pr-2 py-2.5 bg-white border-2 border-[#1A1A1A] focus:outline-none font-mono cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* --- Visualization Charts --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline Line/Area Chart */}
        <div className="bg-white border-2 border-[#1A1A1A] p-6 lg:col-span-2 shadow-md">
          <div className="flex items-baseline justify-between mb-5 border-b border-[#1A1A1A]/10 pb-3">
            <div>
              <span className="text-[9px] font-bold uppercase tracking-[0.25em] font-mono text-[#1A1A1A]/50">
                Temporal Analysis
              </span>
              <h3 className="text-lg font-serif font-black italic text-[#1A1A1A]">Fuel Consumption Trend</h3>
            </div>
            <span className="text-[9px] font-mono uppercase tracking-wider border border-[#1A1A1A] px-2.5 py-0.5 font-bold">
              Timeline
            </span>
          </div>

          <div className="h-64">
            {timelineChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="editorialDiesel" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1A1A1A" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#1A1A1A" stopOpacity={0.00} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="0 0" stroke="#1A1A1A" strokeOpacity={0.1} vertical={false} />
                  <XAxis dataKey="displayDate" stroke="#1A1A1A" strokeOpacity={0.6} fontSize={10} tickLine={false} />
                  <YAxis stroke="#1A1A1A" strokeOpacity={0.6} fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#F7F3EF',
                      borderRadius: '0px',
                      border: '2px solid #1A1A1A',
                      boxShadow: '4px 4px 0px 0px rgba(26,26,26,0.1)',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="diesel"
                    name="Liters"
                    stroke="#1A1A1A"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#editorialDiesel)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#1A1A1A]/60 font-serif italic">
                No timeline records match current bounds.
              </div>
            )}
          </div>
        </div>

        {/* Equipment Type Pie Chart */}
        <div className="bg-white border-2 border-[#1A1A1A] p-6 shadow-md">
          <div className="flex items-baseline justify-between mb-5 border-b border-[#1A1A1A]/10 pb-3">
            <div>
              <span className="text-[9px] font-bold uppercase tracking-[0.25em] font-mono text-[#1A1A1A]/50">
                Distribution Profile
              </span>
              <h3 className="text-lg font-serif font-black italic text-[#1A1A1A]">Fuel by Category</h3>
            </div>
            <span className="text-[9px] font-mono uppercase tracking-wider border border-[#1A1A1A] px-2.5 py-0.5 font-bold">
              Class
            </span>
          </div>

          <div className="h-44 flex items-center justify-center relative">
            {equipmentChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={equipmentChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {equipmentChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${Number(value).toLocaleString()} L`, 'Consumed']}
                    contentStyle={{
                      backgroundColor: '#F7F3EF',
                      borderRadius: '0px',
                      border: '2px solid #1A1A1A',
                      boxShadow: '4px 4px 0px 0px rgba(26,26,26,0.1)',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-[#1A1A1A]/60 font-serif italic">No class distribution matches.</div>
            )}
            
            {equipmentChartData.length > 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-2">
                <span className="text-[9px] text-[#1A1A1A]/50 font-bold uppercase tracking-wider">Top class</span>
                <span className="text-xs font-bold text-[#1A1A1A] font-mono uppercase tracking-tight mt-0.5">
                  {equipmentChartData.sort((a,b) => b.value - a.value)[0]?.name || '--'}
                </span>
              </div>
            )}
          </div>

          {/* Custom Legends for Pie */}
          <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 mt-4 pt-4 border-t border-[#1A1A1A]/10 text-xs">
            {equipmentChartData.map((item, index) => (
              <div key={item.name} className="flex items-center space-x-1.5">
                <span
                  className="w-2.5 h-2.5 shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                ></span>
                <span className="text-[#1A1A1A]/70 text-[11px] truncate" title={item.name}>
                  {item.name}: <strong className="text-[#1A1A1A] font-mono">{Math.round(item.value)}L</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Owner Bar Chart */}
        <div className="bg-white border-2 border-[#1A1A1A] p-6 lg:col-span-3 shadow-md">
          <div className="flex items-baseline justify-between mb-5 border-b border-[#1A1A1A]/10 pb-3">
            <div>
              <span className="text-[9px] font-bold uppercase tracking-[0.25em] font-mono text-[#1A1A1A]/50">
                Shareholder Division
              </span>
              <h3 className="text-lg font-serif font-black italic text-[#1A1A1A]">Volume Share by Fleet Owner</h3>
            </div>
            <span className="text-[9px] font-mono uppercase tracking-wider border border-[#1A1A1A] px-2.5 py-0.5 font-bold">
              Entity
            </span>
          </div>

          <div className="h-56">
            {ownerChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ownerChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="0 0" stroke="#1A1A1A" strokeOpacity={0.1} vertical={false} />
                  <XAxis dataKey="name" stroke="#1A1A1A" strokeOpacity={0.6} fontSize={10} tickLine={false} />
                  <YAxis stroke="#1A1A1A" strokeOpacity={0.6} fontSize={10} tickLine={false} />
                  <Tooltip
                    formatter={(value) => [`${Number(value).toLocaleString()} L`, 'Total Liters']}
                    contentStyle={{
                      backgroundColor: '#F7F3EF',
                      borderRadius: '0px',
                      border: '2px solid #1A1A1A',
                      boxShadow: '4px 4px 0px 0px rgba(26,26,26,0.1)',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                    }}
                  />
                  <Bar dataKey="value" barSize={32}>
                    {ownerChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[(index + 1) % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#1A1A1A]/60 font-serif italic">
                No owner division fits the current search scope.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- Data Records Table --- */}
      <div className="bg-white border-2 border-[#1A1A1A] shadow-md overflow-hidden">
        <div className="p-6 border-b-2 border-[#1A1A1A] bg-[#F7F3EF] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-base font-serif font-black italic text-[#1A1A1A]">Heavy Machinery Ledger</h2>
            <p className="text-[10px] font-mono text-[#1A1A1A]/60 uppercase tracking-wider mt-1">
              Displaying {filteredLogs.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} -{' '}
              {Math.min(currentPage * itemsPerPage, filteredLogs.length)} of {filteredLogs.length} active logs
            </p>
          </div>
          <button
            onClick={handleExportCSV}
            disabled={filteredLogs.length === 0}
            className="flex items-center justify-center space-x-2 border-2 border-[#1A1A1A] text-[#1A1A1A] bg-white hover:bg-[#1A1A1A] hover:text-[#F7F3EF] text-[10px] font-bold uppercase tracking-widest px-4 py-2.5 cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV Report</span>
          </button>
        </div>

        {/* Responsive Table Wrapper */}
        <div className="overflow-x-auto">
          {filteredLogs.length > 0 ? (
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b-2 border-[#1A1A1A] text-[9px] font-bold font-mono text-[#1A1A1A]/60 uppercase bg-[#F7F3EF]/30">
                  <th className="px-5 py-4">Security Pass</th>
                  <th className="px-4 py-4">Timestamp</th>
                  <th className="px-4 py-4">Machinery Operator</th>
                  <th className="px-4 py-4 text-right">Fuel Ingest (L)</th>
                  <th className="px-4 py-4 text-right">HMR Hour Reading</th>
                  <th className="px-4 py-4 text-right">KMR Meter Reading</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Equipment No.</th>
                  <th className="px-5 py-4">Assigned Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A]/10 text-xs text-[#1A1A1A]">
                {paginatedLogs.map((log, idx) => {
                  const getTypeStyle = (type: string) => {
                    const cleanType = type.toLowerCase();
                    if (cleanType.includes('excavator')) {
                      return 'bg-amber-100 text-[#1A1A1A] border-[#1A1A1A]';
                    }
                    if (cleanType.includes('dozer')) {
                      return 'bg-blue-100 text-[#1A1A1A] border-[#1A1A1A]';
                    }
                    if (cleanType.includes('tipper')) {
                      return 'bg-emerald-100 text-[#1A1A1A] border-[#1A1A1A]';
                    }
                    return 'bg-gray-100 text-[#1A1A1A] border-gray-300';
                  };

                  return (
                    <tr
                      key={idx}
                      className="hover:bg-[#F7F3EF]/40 transition-colors font-medium"
                    >
                      {/* Password */}
                      <td className="px-5 py-4 text-[#1A1A1A]/50 font-mono truncate max-w-[110px]" title={log.password}>
                        {log.password || '---'}
                      </td>
                      {/* Date & Time */}
                      <td className="px-4 py-4 font-mono">
                        <div>{log.date}</div>
                        <div className="text-[10px] text-[#1A1A1A]/50 mt-0.5">{log.time}</div>
                      </td>
                      {/* Driver Name */}
                      <td className="px-4 py-4 font-serif font-bold text-[#1A1A1A] text-sm">{log.personName}</td>
                      {/* Diesel Qty */}
                      <td className="px-4 py-4 text-right font-black text-[#1A1A1A] font-mono text-sm bg-amber-500/5">
                        {log.dieselQty.toLocaleString()} L
                      </td>
                      {/* HMR Reading */}
                      <td className="px-4 py-4 text-right font-bold font-mono text-[#1A1A1A]/80">
                        {log.hmrReading > 0 ? log.hmrReading.toLocaleString(undefined, { minimumFractionDigits: 1 }) : '0'}
                      </td>
                      {/* KMR Reading */}
                      <td className="px-4 py-4 text-right font-bold font-mono text-[#1A1A1A]/80">
                        {log.kmrReading > 0 ? log.kmrReading.toLocaleString(undefined, { minimumFractionDigits: 1 }) : '0'}
                      </td>
                      {/* Equipment Type */}
                      <td className="px-4 py-4">
                        <span
                          className={`px-2 py-0.5 border-2 text-[8px] font-bold uppercase tracking-wider ${getTypeStyle(
                            log.equipmentType
                          )}`}
                        >
                          {log.equipmentType}
                        </span>
                      </td>
                      {/* Equipment ID / Name */}
                      <td className="px-4 py-4 font-serif font-bold text-[#1A1A1A]">{log.equipment}</td>
                      {/* Owner */}
                      <td className="px-5 py-4 font-bold text-[#1A1A1A]/70 uppercase tracking-wide text-[10px]">{log.owner}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="p-16 text-center text-xs text-[#1A1A1A]/60 font-serif italic bg-[#F7F3EF]/10">
              No machine operations logged within the selected criteria. Try revising the parameters.
            </div>
          )}
        </div>

        {/* Table Pagination Footer */}
        {filteredLogs.length > 0 && (
          <div className="p-4 border-t-2 border-[#1A1A1A] flex items-center justify-between bg-[#F7F3EF]/30">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-4 py-2 border-2 border-[#1A1A1A] text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F7F3EF] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all flex items-center space-x-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#1A1A1A]/70 font-bold">
              Ledger Sheet <strong className="text-[#1A1A1A]">{currentPage}</strong> of{' '}
              <strong className="text-[#1A1A1A]">{totalPages}</strong>
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border-2 border-[#1A1A1A] text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F7F3EF] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all flex items-center space-x-1"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

