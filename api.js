const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();

if (!configuredApiUrl) {
    throw new Error('VITE_API_BASE_URL is missing in .env file');
}

export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, '');