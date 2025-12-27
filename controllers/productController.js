import { ensureSheetConfigured } from '../utils/sheetSetup.js';
import { fetchAllProducts, fetchProductById } from '../services/productService.js';
import { sendSuccess, sendNotFound, sendInternalError } from '../utils/responseHelpers.js';
import { SHEET_NAME } from '../config/sheetConfig.js';
import logger from '../utils/logger.js';

// Get all products
async function getAllProducts(req, res) {
  try {
    await ensureSheetConfigured();
    const products = await fetchAllProducts();
    sendSuccess(res, products);
  } catch (error) {
    logger.error('Error fetching products', {
      sheetTab: SHEET_NAME,
      error: error.message,
      ...(error.response && {
        status: error.response.status,
        details: process.env.NODE_ENV !== 'production' ? error.response.data : undefined,
      }),
    });
    sendInternalError(res, 'Failed to fetch products', error.message);
  }
}

// Get single product by ID
async function getProductById(req, res) {
  try {
    await ensureSheetConfigured();
    const { id } = req.params;

    logger.debug('Fetching product by ID', { productId: id });

    const product = await fetchProductById(id);

    if (!product) {
      logger.warn('Product not found', { productId: id });
      return sendNotFound(res, 'Product not found');
    }

    logger.debug('Product found', { productId: id, productName: product.name });
    sendSuccess(res, product);
  } catch (error) {
    logger.error('Error fetching product', {
      productId: req.params.id,
      sheetTab: SHEET_NAME,
      error: error.message,
      ...(error.response && {
        status: error.response.status,
        details: process.env.NODE_ENV !== 'production' ? error.response.data : undefined,
      }),
    });
    sendInternalError(res, 'Failed to fetch product', error.message);
  }
}

export { getAllProducts, getProductById };
