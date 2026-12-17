import axios from 'axios';

/** Calls the API on the same address as the web app. In development, Vite passes these requests on to it. */
export const apiClient = axios.create({ baseURL: '/api' });
