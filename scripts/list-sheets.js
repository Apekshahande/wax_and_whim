#!/usr/bin/env node

/**
 * Script to list all sheet tabs in the Google Spreadsheet
 * Usage: node scripts/list-sheets.js
 */

import { getSheetsClient, getSpreadsheetId } from '../config/googleSheets.js';

async function listSheets() {
  try {
    const sheets = await getSheetsClient();
    const spreadsheetId = getSpreadsheetId();

    if (!spreadsheetId) {
      console.error('Error: GOOGLE_SHEET_ID not set in .env');
      process.exit(1);
    }

    console.log(`\n📋 Fetching sheet information for: ${spreadsheetId}\n`);

    const spreadsheet = await sheets.spreadsheets.get({
      spreadsheetId,
    });

    const sheetList = spreadsheet.data.sheets || [];

    if (sheetList.length === 0) {
      console.log('No sheets found in this spreadsheet');
      process.exit(1);
    }

    console.log('📊 Available sheet tabs:');
    console.log('─'.repeat(50));
    sheetList.forEach((sheet, index) => {
      const title = sheet.properties.title;
      const sheetId = sheet.properties.sheetId;
      const rowCount = sheet.properties.gridProperties?.rowCount || 'N/A';
      const colCount = sheet.properties.gridProperties?.columnCount || 'N/A';
      console.log(`${index + 1}. "${title}"`);
      console.log(`   Sheet ID: ${sheetId}`);
      console.log(`   Dimensions: ${rowCount} rows × ${colCount} columns`);
      console.log('');
    });

    console.log('💡 Use the exact sheet name (with quotes if needed) in your code');
  } catch (error) {
    console.error('\nError:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Details:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

listSheets();
