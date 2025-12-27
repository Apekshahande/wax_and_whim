import { SHEET_NAME, DATA_START_ROW, COLUMN_RANGE } from '../config/sheetConfig.js';

/**
 * Quote sheet name if it contains special characters or spaces
 * @param {string} sheetName - The sheet name to quote
 * @returns {string} - Quoted sheet name if needed
 */
export function quoteSheetName(sheetName) {
  if (sheetName.includes(' ') || sheetName.includes('_')) {
    return `'${sheetName}'`;
  }
  return sheetName;
}

/**
 * Build a Google Sheets range string
 * @param {string} sheetName - The sheet name
 * @param {number} startRow - Starting row number (1-based)
 * @param {string} endCol - Ending column (e.g., 'H')
 * @returns {string} - Range string (e.g., "'Sheet Name'!A2:H")
 */
export function buildRange(sheetName, startRow, endCol) {
  const quotedName = quoteSheetName(sheetName);
  return `${quotedName}!A${startRow}:${endCol}`;
}

/**
 * Get the default data range for the products sheet
 * @returns {string} - Range string for data rows
 */
export function getDataRange() {
  return buildRange(SHEET_NAME, DATA_START_ROW, COLUMN_RANGE.split(':')[1]);
}

/**
 * Validate spreadsheet ID
 * @param {string} spreadsheetId - The spreadsheet ID to validate
 * @returns {boolean} - True if valid, false otherwise
 */
export function validateSpreadsheetId(spreadsheetId) {
  return !!spreadsheetId && spreadsheetId.trim().length > 0;
}
