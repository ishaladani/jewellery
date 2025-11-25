// Configuration file for API endpoints
const API_BASE_URL = 'https://api.AIRIS99.OptigoApps.com';

// Export the configuration for use in other files
if (typeof module !== 'undefined' && module.exports) {
    // Node.js environment
    module.exports = { API_BASE_URL };
} else {
    // Browser environment - make it globally available
    window.API_BASE_URL = API_BASE_URL;
}