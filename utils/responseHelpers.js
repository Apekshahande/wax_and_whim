/**
 * Response helper utilities for standardized API responses
 */

/**
 * Send a successful response
 * @param {object} res - Express response object
 * @param {any} data - Data to send in response
 * @param {number} statusCode - HTTP status code (default: 200)
 */
export function sendSuccess(res, data, statusCode = 200) {
  res.status(statusCode).json({
    success: true,
    data,
  });
}

/**
 * Send an error response
 * @param {object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} error - Error message
 * @param {string} details - Optional error details (only in development)
 */
export function sendError(res, statusCode, error, details = null) {
  const response = {
    success: false,
    error,
  };

  // Only include details in development
  if (details && process.env.NODE_ENV !== 'production') {
    response.details = details;
  }

  res.status(statusCode).json(response);
}

/**
 * Send a not found error response
 * @param {object} res - Express response object
 * @param {string} message - Error message (default: 'Resource not found')
 */
export function sendNotFound(res, message = 'Resource not found') {
  sendError(res, 404, message);
}

/**
 * Send an internal server error response
 * @param {object} res - Express response object
 * @param {string} message - Error message (default: 'Internal server error')
 * @param {string} details - Optional error details
 */
export function sendInternalError(res, message = 'Internal server error', details = null) {
  sendError(res, 500, message, details);
}
