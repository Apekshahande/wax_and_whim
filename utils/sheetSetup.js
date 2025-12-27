import { getSheetsClient, getSpreadsheetId } from '../config/googleSheets.js';
import { SHEET_NAME, HEADERS, HEADER_ROW, COLUMN_RANGE } from '../config/sheetConfig.js';
import { quoteSheetName } from './sheetUtils.js';
import logger from './logger.js';

// Ensure sheet exists and is configured
export async function ensureSheetConfigured() {
  try {
    const sheets = await getSheetsClient();
    const spreadsheetId = getSpreadsheetId();

    if (!spreadsheetId) {
      throw new Error('Spreadsheet ID not configured. Run: npm run setup-sheet');
    }

    // Check if spreadsheet exists
    let spreadsheet;
    try {
      spreadsheet = await sheets.spreadsheets.get({
        spreadsheetId,
      });
    } catch (error) {
      if (error.response?.status === 404) {
        throw new Error(`Spreadsheet not found. Please run: npm run setup-sheet`);
      }
      throw error;
    }

    // Check if the sheet tab exists
    const existingSheets = spreadsheet.data.sheets || [];
    const sheetExists = existingSheets.some(sheet => sheet.properties.title === SHEET_NAME);

    let sheetId;
    if (!sheetExists) {
      logger.info(`📝 Creating sheet tab "${SHEET_NAME}"...`);
      const addSheetResponse = await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        resource: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: SHEET_NAME,
                },
              },
            },
          ],
        },
      });
      sheetId = addSheetResponse.data.replies[0].addSheet.properties.sheetId;
      logger.info(`✅ Sheet tab created!`);
    } else {
      sheetId = existingSheets.find(s => s.properties.title === SHEET_NAME).properties.sheetId;
    }

    // Check if headers exist
    const quotedSheetName = quoteSheetName(SHEET_NAME);
    const headerRange = `${quotedSheetName}!A${HEADER_ROW}:${COLUMN_RANGE.split(':')[1]}${HEADER_ROW}`;

    let headerResponse;
    try {
      headerResponse = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: headerRange,
      });
    } catch (error) {
      // If range doesn't exist, we need to add headers
      headerResponse = { data: { values: null } };
    }

    const existingHeaders = headerResponse.data.values?.[0] || [];
    const headersMatch = JSON.stringify(existingHeaders) === JSON.stringify(HEADERS);

    if (!headersMatch) {
      logger.info(`📝 Adding headers...`);
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: headerRange,
        valueInputOption: 'RAW',
        resource: {
          values: [HEADERS],
        },
      });
      logger.info(`✅ Headers configured`);
    }

    return true;
  } catch (error) {
    logger.error('Error ensuring sheet is configured', { error: error.message });
    throw error;
  }
}
