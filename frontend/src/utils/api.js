import axios from "axios";

// API del backend - usa proxy de Vite (relative path)
const api = axios.create({ 
  baseURL: "/api",
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json"
  }
});

// Interceptor para manejar errores
api.interceptors.response.use(
  response => response,
  error => {
    // Si la respuesta no es JSON válido (ej: "Offline" del service worker)
    if (error.response && error.response.status === 503) {
      const errorMsg = "Error de conexión. Verifica tu conexión a internet.";
      console.error("API Error:", errorMsg);
      return Promise.reject(new Error(errorMsg));
    }
    console.error("API Error:", error.response ? error.response.data : error.message);
    return Promise.reject(error);
  }
);

export default api;
