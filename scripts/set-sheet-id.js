#!/usr/bin/env node

/**
 * Script to set Google Sheet ID in .env file
 * Usage: node scripts/set-sheet-id.js <sheet-id>
 */

import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, '../.env');
const sheetId = process.argv[2];

if (!sheetId) {
  console.error('Error: Please provide a spreadsheet ID');
  console.error('Usage: node scripts/set-sheet-id.js <sheet-id>');
  process.exit(1);
}

try {
  // Read existing .env or create new content
  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  // Remove existing GOOGLE_SHEET_ID if present
  envContent = envContent.replace(/^GOOGLE_SHEET_ID=.*$/m, '');

  // Add the sheet ID at the beginning
  envContent = `GOOGLE_SHEET_ID=${sheetId}\n${envContent.trim()}\n`;

  // Write to .env
  fs.writeFileSync(envPath, envContent, 'utf8');

  console.log('✅ Google Sheet ID added to .env successfully!');
  console.log(`   Spreadsheet ID: ${sheetId}\n`);
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}
