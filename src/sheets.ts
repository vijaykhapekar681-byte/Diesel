import { DieselLog } from './types';

/**
 * Extracts a Google Spreadsheet ID from a URL or returns the input if it is already an ID.
 */
export function extractSpreadsheetId(input: string): string {
  const cleanInput = input.trim();
  if (!cleanInput) return '';
  
  // Standard Google Spreadsheet URL format
  const match = cleanInput.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  
  return cleanInput;
}

/**
 * Parses clean numeric value from a sheet cell string
 */
function parseNumber(val: any): number {
  if (val === undefined || val === null) return 0;
  const str = String(val).replace(/,/g, '').trim();
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

/**
 * Dynamically maps spreadsheet rows to DieselLog objects based on headers or column index fallbacks.
 */
export function parseSheetData(rows: any[][]): DieselLog[] {
  if (!rows || rows.length <= 1) return [];

  const headers = rows[0].map(h => String(h).trim().toLowerCase());
  const dataRows = rows.slice(1);

  // Find column indices
  const getIndex = (keys: string[], defaultIdx: number): number => {
    const idx = headers.findIndex(h => keys.some(key => h.includes(key)));
    return idx !== -1 ? idx : defaultIdx;
  };

  const passwordIdx = getIndex(['password', 'pass'], 0);
  const dateIdx = getIndex(['date', 'tarikh'], 1);
  const timeIdx = getIndex(['time', 'samay'], 2);
  const personIdx = getIndex(['person', 'name', 'naam', 'driver'], 3);
  const dieselIdx = getIndex(['diesel', 'qty', 'quantity', 'liters'], 4);
  const hmrIdx = getIndex(['hmr', 'hour'], 5);
  const kmrIdx = getIndex(['kmr', 'reading', 'distance'], 6);
  const typeIdx = getIndex(['type', 'equipment type'], 7);
  const equipIdx = getIndex(['equipment', 'gadi', 'vehicle'], 8);
  const ownerIdx = getIndex(['owner', 'select owner'], 9);

  return dataRows
    .filter(row => row.length > 0 && row.some(cell => cell !== null && cell !== ''))
    .map(row => {
      return {
        password: row[passwordIdx] !== undefined ? String(row[passwordIdx]).trim() : '',
        date: row[dateIdx] !== undefined ? String(row[dateIdx]).trim() : '',
        time: row[timeIdx] !== undefined ? String(row[timeIdx]).trim() : '',
        personName: row[personIdx] !== undefined ? String(row[personIdx]).trim() : '',
        dieselQty: parseNumber(row[dieselIdx]),
        hmrReading: parseNumber(row[hmrIdx]),
        kmrReading: parseNumber(row[kmrIdx]),
        equipmentType: row[typeIdx] !== undefined ? String(row[typeIdx]).trim() : 'Unknown',
        equipment: row[equipIdx] !== undefined ? String(row[equipIdx]).trim() : 'Unknown',
        owner: row[ownerIdx] !== undefined ? String(row[ownerIdx]).trim() : 'Unknown',
      };
    });
}

/**
 * Fetches sheet data from Google Sheets API using the user's OAuth access token.
 */
export async function fetchSpreadsheetData(
  spreadsheetId: string,
  rangeName: string = 'Diesel Consume',
  accessToken: string
): Promise<DieselLog[]> {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  if (!cleanId) {
    throw new Error('Invalid Google Spreadsheet ID or URL provided.');
  }

  // Fetch from Google Sheets API v4
  // We specify rangeName. A range can be the sheet name itself, which fetches the entire sheet
  const encodedRange = encodeURIComponent(rangeName);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${cleanId}/values/${encodedRange}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Accept': 'application/json'
    }
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    const message = errBody?.error?.message || `HTTP ${response.status} Error`;
    
    if (response.status === 403) {
      throw new Error(`Permission Denied: Please verify that you have shared read access, and that the sheet exists. Details: ${message}`);
    } else if (response.status === 404) {
      throw new Error(`Sheet Not Found: Double check the Sheet URL and the Sheet/Tab name ("${rangeName}").`);
    } else {
      throw new Error(`Sheets API Error: ${message}`);
    }
  }

  const data = await response.json();
  if (!data.values || data.values.length === 0) {
    throw new Error(`No data found in sheet "${rangeName}". Please make sure it has rows and headers.`);
  }

  return parseSheetData(data.values);
}
