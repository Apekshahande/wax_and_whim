// Centralized sheet configuration - single source of truth

export const SHEET_NAME = 'WAX_WHIM_PRODUCTS';

export const HEADERS = [
  'id',
  'name',
  'description',
  'price',
  'category',
  'image',
  'createdAt',
  'updatedAt',
];

// Column indices (0-based)
export const COLUMNS = {
  ID: 0,
  NAME: 1,
  DESCRIPTION: 2,
  PRICE: 3,
  CATEGORY: 4,
  IMAGE: 5,
  CREATED_AT: 6,
  UPDATED_AT: 7,
};

// Sheet range configuration
export const HEADER_ROW = 1;
export const DATA_START_ROW = 2; // Skip header row
export const COLUMN_RANGE = 'A:H'; // Columns A through H
