# Wax and Whim API

Node.js/Express backend using Google Sheets as a database for candle products.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure `.env`:

```env
GOOGLE_SHEET_ID=your_sheet_id
GOOGLE_SERVICE_ACCOUNT_CREDS=base64_encoded_credentials
PORT=3000
```

3. Run setup script (optional):

```bash
npm run setup-sheet
```

4. Start server:

```bash
npm start
```

## API Endpoints

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product

## Response Format

```json
{
  "success": true,
  "data": [...]
}
```
