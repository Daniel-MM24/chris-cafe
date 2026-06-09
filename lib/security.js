/**
 * Security utilities for input sanitization and XSS prevention
 */

/**
 * Sanitize HTML input to prevent XSS attacks
 * Note: In production, consider using a library like DOMPurify
 */
export function sanitizeHTML(input) {
  if (typeof input !== 'string') return input;
  
  // Remove potentially dangerous HTML tags and attributes
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Sanitize URL input to prevent malicious URLs
 */
export function sanitizeURL(input) {
  if (typeof input !== 'string') return input;
  
  try {
    const url = new URL(input);
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(url.protocol)) {
      return '';
    }
    return input;
  } catch {
    return '';
  }
}

/**
 * Validate and sanitize numeric input
 */
export function sanitizeNumber(input, defaultValue = 0) {
  const num = parseFloat(input);
  return isNaN(num) ? defaultValue : num;
}

/**
 * Sanitize string input by removing null bytes and trimming
 */
export function sanitizeString(input) {
  if (typeof input !== 'string') return '';
  return input.trim().replace(/\0/g, '');
}

/**
 * Validate email format
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone number (basic validation for Kenyan format)
 */
export function isValidPhoneNumber(phone) {
  // Remove spaces and special characters
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');
  // Check if it matches Kenyan phone format (starts with 0 or +254)
  const phoneRegex = /^(0[17]\d{8}|254[17]\d{8})$/;
  return phoneRegex.test(cleaned);
}

/**
 * Rate limiting in-memory store (for development)
 * In production, use Redis or a dedicated rate limiting service
 */
const rateLimitStore = new Map();

export function rateLimit(identifier, limit = 10, windowMs = 60000) {
  const now = Date.now();
  const windowStart = now - windowMs;
  
  if (!rateLimitStore.has(identifier)) {
    rateLimitStore.set(identifier, []);
  }
  
  const requests = rateLimitStore.get(identifier);
  // Remove requests outside the time window
  const validRequests = requests.filter(time => time > windowStart);
  
  if (validRequests.length >= limit) {
    return false; // Rate limit exceeded
  }
  
  validRequests.push(now);
  rateLimitStore.set(identifier, validRequests);
  return true; // Request allowed
}

/**
 * Clear rate limit data for a specific identifier
 */
export function clearRateLimit(identifier) {
  rateLimitStore.delete(identifier);
}
