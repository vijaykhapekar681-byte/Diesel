export interface DieselLog {
  password?: string;
  date: string; // DD/MM/YYYY
  time: string; // HH:MM:SS
  personName: string;
  dieselQty: number; // Liters
  hmrReading: number; // Hours
  kmrReading: number; // Kilometers
  equipmentType: string; // e.g., Excavator, Dozer, Tipper
  equipment: string; // e.g., Door-14 ZAXIS 470
  owner: string; // e.g., Tata Hitachi, Gmmco
}

export interface DashboardFilters {
  startDate: string;
  endDate: string;
  equipmentType: string;
  owner: string;
  personName: string;
  searchQuery: string;
}

export interface DashboardStats {
  totalDiesel: number;
  totalHmrHours: number;
  totalKmrDistance: number;
  totalLogs: number;
  avgDieselPerLog: number;
  equipmentTypeCounts: Record<string, number>;
  ownerCounts: Record<string, number>;
}
