import express from 'express';
import { getAllProducts, getProductById } from '../controllers/productController.js';

const router = express.Router();

/**
 * @openapi
 * /api/products:
 *   get:
 *     summary: Get all products
 *     description: Retrieves a list of all products from the Google Sheet
 *     tags:
 *       - Products
 *     responses:
 *       200:
 *         description: Successful response with array of products
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProductListResponse'
 *             example:
 *               success: true
 *               data:
 *                 - id: 'product-1'
 *                   name: 'Lavender Candle'
 *                   description: 'A soothing lavender-scented candle'
 *                   price: 24.99
 *                   category: 'Candles'
 *                   image: 'https://example.com/image.jpg'
 *                   createdAt: '2024-01-01T00:00:00Z'
 *                   updatedAt: '2024-01-01T00:00:00Z'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               error: 'Failed to fetch products'
 */
router.get('/', getAllProducts);

/**
 * @openapi
 * /api/products/{id}:
 *   get:
 *     summary: Get a single product by ID
 *     description: Retrieves a specific product by its unique identifier
 *     tags:
 *       - Products
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique product identifier
 *         example: 'product-123'
 *     responses:
 *       200:
 *         description: Successful response with product details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *             example:
 *               success: true
 *               data:
 *                 id: 'product-123'
 *                 name: 'Lavender Candle'
 *                 description: 'A soothing lavender-scented candle'
 *                 price: 24.99
 *                 category: 'Candles'
 *                 image: 'https://example.com/image.jpg'
 *                 createdAt: '2024-01-01T00:00:00Z'
 *                 updatedAt: '2024-01-01T00:00:00Z'
 *       404:
 *         description: Product not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               error: 'Product not found'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               error: 'Failed to fetch product'
 */
router.get('/:id', getProductById);

export default router;
