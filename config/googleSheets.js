import { google } from 'googleapis';
import dotenv from 'dotenv';
import logger from '../utils/logger.js';

dotenv.config();

// Cache credentials to avoid parsing on every request
let cachedCredentials = null;

// Get service account credentials from environment
function getServiceAccountCredentials() {
  // Return cached credentials if available
  if (cachedCredentials) {
    return cachedCredentials;
  }

  const base64Creds = process.env.GOOGLE_SERVICE_ACCOUNT_CREDS;

  if (!base64Creds) {
    throw new Error(
      'Google Service Account credentials not found. Please set GOOGLE_SERVICE_ACCOUNT_CREDS in your .env file.'
    );
  }

  try {
    // Decode from Base64 and parse JSON
    const jsonString = Buffer.from(base64Creds, 'base64').toString('utf8');
    const credentials = JSON.parse(jsonString);

    // Cache credentials
    cachedCredentials = credentials;

    return credentials;
  } catch (error) {
    logger.error('Error parsing credentials from env', { error: error.message });
    throw new Error('Invalid credentials format in GOOGLE_SERVICE_ACCOUNT_CREDS');
  }
}

// Initialize Google Sheets API client
export async function getSheetsClient() {
  try {
    const credentials = getServiceAccountCredentials();

    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const authClient = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: authClient });

    return sheets;
  } catch (error) {
    logger.error('Error initializing Google Sheets client', { error: error.message });
    throw error;
  }
}

// Get spreadsheet ID from environment variable or use default
export function getSpreadsheetId() {
  return process.env.GOOGLE_SHEET_ID || '';
}

// Log Google Sheets configuration (call this once on startup)
export function logGoogleSheetsConfig() {
  const credentials = getServiceAccountCredentials();
  const spreadsheetId = getSpreadsheetId();

  logger.info('📋 Google Sheets Configuration', {
    serviceAccount: credentials.client_email || 'N/A',
    projectId: credentials.project_id || 'N/A',
    spreadsheetId: spreadsheetId || 'Not configured',
  });

  if (!spreadsheetId) {
    logger.warn('⚠️  Spreadsheet ID not configured in .env (GOOGLE_SHEET_ID)');
    logger.warn('💡 Run: npm run setup-sheet to create and configure a new sheet');
  }
}

// Get service account email from credentials
export function getServiceAccountEmail() {
  try {
    const credentials = getServiceAccountCredentials();
    return credentials.client_email || '';
  } catch (error) {
    return '';
  }
}
