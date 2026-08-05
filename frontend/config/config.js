const CONFIG = {
    // When running locally with frontend server on 3000, backend is on 8000.
    // In production, configure environment appropriately (e.g. Vercel env vars injecting here)
    API_BASE_URL: window.location.hostname === 'localhost' ? 'http://localhost:8000/api' : '/api'
};
