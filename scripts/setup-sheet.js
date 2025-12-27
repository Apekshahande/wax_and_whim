#!/usr/bin/env node

/**
 * Script to create and configure Google Sheet if it doesn't exist
 * Usage: node scripts/setup-sheet.js
 */

import {
  getSheetsClient,
  getSpreadsheetId,
  getServiceAccountEmail,
} from '../config/googleSheets.js';
import { SHEET_NAME, HEADERS, HEADER_ROW, COLUMN_RANGE } from '../config/sheetConfig.js';
import { quoteSheetName } from '../utils/sheetUtils.js';

async function setupSheet() {
  try {
    const sheets = await getSheetsClient();
    let spreadsheetId = getSpreadsheetId();

    // Check if spreadsheet exists
    let spreadsheet;
    let needsCreation = false;

    if (spreadsheetId) {
      try {
        spreadsheet = await sheets.spreadsheets.get({
          spreadsheetId,
        });
        console.log(`✅ Spreadsheet found: ${spreadsheet.data.properties.title}`);
      } catch (error) {
        if (error.response?.status === 404) {
          console.log('⚠️  Spreadsheet ID not found, will create a new one');
          needsCreation = true;
          spreadsheetId = null;
        } else {
          throw error;
        }
      }
    } else {
      needsCreation = true;
    }

    // Create spreadsheet if needed
    if (needsCreation) {
      console.log('\n📝 Creating new spreadsheet...');
      const createResponse = await sheets.spreadsheets.create({
        resource: {
          properties: {
            title: 'Wax and Whim Products',
          },
          sheets: [
            {
              properties: {
                title: SHEET_NAME,
              },
            },
          ],
        },
      });

      spreadsheetId = createResponse.data.spreadsheetId;
      spreadsheet = createResponse.data;

      console.log(`✅ Created new spreadsheet!`);
      console.log(`   Spreadsheet ID: ${spreadsheetId}`);
      console.log(`   URL: https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`);
      console.log(`\n💡 Add this to your .env file:`);
      console.log(`   GOOGLE_SHEET_ID=${spreadsheetId}\n`);
    }

    // Check if the sheet tab exists
    const existingSheets = spreadsheet.data.sheets || [];
    const sheetExists = existingSheets.some(sheet => sheet.properties.title === SHEET_NAME);

    let sheetId;
    if (!sheetExists) {
      console.log(`\n📝 Creating sheet tab "${SHEET_NAME}"...`);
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
      console.log(`✅ Sheet tab created!`);
    } else {
      sheetId = existingSheets.find(s => s.properties.title === SHEET_NAME).properties.sheetId;
      console.log(`✅ Sheet tab "${SHEET_NAME}" already exists`);
    }

    // Check if headers exist
    console.log(`\n📋 Checking headers...`);
    const quotedSheetName = quoteSheetName(SHEET_NAME);
    const headerRange = `${quotedSheetName}!A${HEADER_ROW}:${COLUMN_RANGE.split(':')[1]}${HEADER_ROW}`;

    const headerResponse = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: headerRange,
    });

    const existingHeaders = headerResponse.data.values?.[0] || [];
    const headersMatch = JSON.stringify(existingHeaders) === JSON.stringify(HEADERS);

    if (!headersMatch) {
      console.log(`📝 Adding headers...`);
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: headerRange,
        valueInputOption: 'RAW',
        resource: {
          values: [HEADERS],
        },
      });
      console.log(`✅ Headers added: ${HEADERS.join(', ')}`);
    } else {
      console.log(`✅ Headers already exist`);
    }

    // Format header row (bold, background color)
    console.log(`\n🎨 Formatting header row...`);
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      resource: {
        requests: [
          {
            repeatCell: {
              range: {
                sheetId,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: HEADERS.length,
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: {
                    red: 0.2,
                    green: 0.6,
                    blue: 0.9,
                  },
                  textFormat: {
                    foregroundColor: {
                      red: 1.0,
                      green: 1.0,
                      blue: 1.0,
                    },
                    bold: true,
                  },
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)',
            },
          },
        ],
      },
    });
    console.log(`✅ Header row formatted`);

    console.log(`\n✅ Setup complete!`);
    console.log(`\n📊 Summary:`);
    console.log(`   Spreadsheet ID: ${spreadsheetId}`);
    console.log(`   Sheet Tab: ${SHEET_NAME}`);
    console.log(`   Headers: ${HEADERS.join(', ')}`);
    console.log(
      `\n🔗 Open your sheet: https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`
    );
    const serviceAccountEmail = getServiceAccountEmail();
    if (serviceAccountEmail) {
      console.log(`\n💡 Don't forget to share the sheet with:`);
      console.log(`   ${serviceAccountEmail}`);
      console.log(`   (Viewer permissions are sufficient)\n`);
    }
  } catch (error) {
    console.error('\nError:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Details:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

setupSheet();
