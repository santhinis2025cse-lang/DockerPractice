import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api",
  withCredentials: true,
  // Cookie-only auth: withCredentials sends the HTTP-only login cookie.
  // Header-based auth can be enabled with:
  // headers: { Authorization: sessionStorage.getItem("pulseworks_token") },
});

export default api;
