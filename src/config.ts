
/**
 * Global Configuration
 * Handles environment-specific settings (Development vs Production)
 */

// Get the API URL from environment variables (Vite)
// On Vercel, you set VITE_API_URL to your Render backend URL (e.g., https://my-backend.onrender.com)
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8011';

export const IS_DEV = import.meta.env.DEV;

console.log(`[Config] API Base URL: ${API_BASE_URL}`);
