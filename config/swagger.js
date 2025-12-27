import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Wax and Whim API',
      version: '1.0.0',
      description: 'A RESTful API for managing candle products using Google Sheets as the database',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`,
        description: 'API Server',
      },
    ],
    components: {
      schemas: {
        Product: {
          type: 'object',
          required: ['id', 'name'],
          properties: {
            id: {
              type: 'string',
              description: 'Unique product identifier',
              example: 'product-123',
            },
            name: {
              type: 'string',
              description: 'Product name',
              example: 'Lavender Candle',
            },
            description: {
              type: 'string',
              description: 'Product description',
              example: 'A soothing lavender-scented candle',
            },
            price: {
              type: 'number',
              format: 'float',
              description: 'Product price',
              example: 24.99,
            },
            category: {
              type: 'string',
              description: 'Product category',
              example: 'Candles',
            },
            image: {
              type: 'string',
              description: 'Product image URL',
              example: 'https://example.com/image.jpg',
            },
            createdAt: {
              type: 'string',
              description: 'Creation timestamp',
              example: '2024-01-01T00:00:00Z',
            },
            updatedAt: {
              type: 'string',
              description: 'Last update timestamp',
              example: '2024-01-01T00:00:00Z',
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            data: {
              type: 'object',
              description: 'Response data',
            },
          },
        },
        ProductListResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            data: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Product',
              },
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            error: {
              type: 'string',
              description: 'Error message',
              example: 'Failed to fetch products',
            },
            details: {
              type: 'string',
              description: 'Additional error details (only in development)',
              example: 'Connection timeout',
            },
          },
        },
        HealthResponse: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'Wax and Whim API is running!',
            },
          },
        },
      },
    },
  },
  apis: ['./routes/*.js', './index.js'],
};

const swaggerSpec = swaggerJsdoc(options);

export { swaggerSpec, swaggerUi };
