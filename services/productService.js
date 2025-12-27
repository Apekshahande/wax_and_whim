import { getSheetsClient, getSpreadsheetId } from '../config/googleSheets.js';
import { COLUMNS } from '../config/sheetConfig.js';
import { getDataRange, validateSpreadsheetId } from '../utils/sheetUtils.js';
import logger from '../utils/logger.js';

/**
 * Map a row from Google Sheets to a product object
 * @param {Array} row - Array of cell values from the sheet
 * @param {number} index - Optional row index for fallback ID generation
 * @returns {object} - Product object
 */
export function mapRowToProduct(row, index = null) {
  return {
    id: row[COLUMNS.ID] || (index !== null ? `product-${index + 2}` : ''),
    name: row[COLUMNS.NAME] || '',
    description: row[COLUMNS.DESCRIPTION] || '',
    price: parseFloat(row[COLUMNS.PRICE]) || 0,
    category: row[COLUMNS.CATEGORY] || '',
    image: row[COLUMNS.IMAGE] || '',
    createdAt: row[COLUMNS.CREATED_AT] || '',
    updatedAt: row[COLUMNS.UPDATED_AT] || '',
  };
}

/**
 * Fetch all products from Google Sheets
 * @returns {Promise<Array>} - Array of product objects
 */
export async function fetchAllProducts() {
  const sheets = await getSheetsClient();
  const spreadsheetId = getSpreadsheetId();

  if (!validateSpreadsheetId(spreadsheetId)) {
    throw new Error('Google Sheet ID not configured');
  }

  const range = getDataRange();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });

  const rows = response.data.values || [];
  logger.debug('Fetched products from Google Sheet', {
    rowCount: rows.length,
  });

  return rows.map((row, index) => mapRowToProduct(row, index));
}

/**
 * Fetch a single product by ID from Google Sheets
 * @param {string} productId - The product ID to find
 * @returns {Promise<object|null>} - Product object or null if not found
 */
export async function fetchProductById(productId) {
  const sheets = await getSheetsClient();
  const spreadsheetId = getSpreadsheetId();

  if (!validateSpreadsheetId(spreadsheetId)) {
    throw new Error('Google Sheet ID not configured');
  }

  const range = getDataRange();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });

  const rows = response.data.values || [];
  const productRow = rows.findIndex(row => row[COLUMNS.ID] === productId);

  if (productRow === -1) {
    return null;
  }

  return mapRowToProduct(rows[productRow]);
}
