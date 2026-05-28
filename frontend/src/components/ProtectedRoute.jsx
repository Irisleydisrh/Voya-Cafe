import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuth, loading } = useAuth();
  
  // Mostrar loading mientras verifica la sesión
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-voya-beige">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-voya-green border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-voya-brown font-serif">Verificando sesión...</p>
        </div>
      </div>
    );
  }
  
  // Redirigir al login si no está autenticado
  if (!isAuth) {
    return <Navigate to="/admin/login" replace />;
  }
  
  return children;
}
