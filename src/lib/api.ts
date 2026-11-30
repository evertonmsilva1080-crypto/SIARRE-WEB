const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || '/api'

/** Shared API base URL. In development, /api is forwarded by Vite to Spring Boot. */
export const API_BASE_URL = configuredApiBaseUrl.replace(/\/+$/, '')
