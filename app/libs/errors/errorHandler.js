/**
 * Error handling utilities for eOrdonnances
 * Centralized error logging and handling
 */

/**
 * Log error to console and external service (when implemented)
 * @param {Error} error - The error object
 * @param {Object} context - Additional context about the error
 */
export function logError(error, context = {}) {
  console.error(
    JSON.stringify({
      message: error.message,
      name: error.name,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString(),
    }),
  );
}

/**
 * Validate MongoDB ObjectId format
 * @param {string} id - ID to validate
 * @returns {boolean} True if valid
 */
export function isValidObjectId(id) {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

