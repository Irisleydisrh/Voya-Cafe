import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, Eye, EyeOff, Loader2, ArrowLeft, AlertCircle } from "lucide-react";
import api from "../../utils/api";
import toast from "react-hot-toast";
import logo from "../../assets/voya_logo.jpg";
import PasswordStrength from "../../components/ui/PasswordStrength";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isValidToken, setIsValidToken] = useState(null);

  // Token validation is done on submit - backend validates
  useEffect(() => {
    if (!token) {
      setIsValidToken(false);
    } else {
      setIsValidToken(true); // Will be validated on submit
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validate passwords match
    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    // Validate password length
    if (newPassword.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/auth/reset-password", {
        token,
        newPassword,
      });

      const { token: jwtToken, user } = res.data;

      // Store token and user in localStorage
      localStorage.setItem("voya_token", jwtToken);
      localStorage.setItem("voya_user", JSON.stringify(user));

      // Set default auth header
      api.defaults.headers.common["Authorization"] = `Bearer ${jwtToken}`;

      toast.success("Contraseña actualizada correctamente");
      navigate("/admin");
    } catch (err) {
      console.error("Reset password error:", err);
      const errorMsg = err.response?.data?.error || "Error al restablecer la contraseña";
      setError(errorMsg);

      if (errorMsg.includes("expira") || errorMsg.includes("inválido") || errorMsg.includes("utilizado")) {
        setIsValidToken(false);
      }
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (isValidToken === null) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-voya-brown to-voya-brown-dark flex items-center justify-center">
        <div className="text-white">Cargando...</div>
      </main>
    );
  }

  // Invalid/expired token
  if (isValidToken === false) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-voya-brown to-voya-brown-dark flex items-center justify-center px-6">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <img src={logo} alt="VOYA" className="w-20 h-20 mx-auto mb-4" />
            <h1 className="font-serif text-3xl text-white">Enlace inválido</h1>
          </div>
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={32} className="text-red-600" />
            </div>
            <p className="text-gray-600 mb-2">
              El enlace ha expirado o es inválido.
            </p>
            <p className="text-gray-500 text-sm mb-6">
              Por favor, solicita uno nuevo desde la pantalla de login.
            </p>
            <button
              onClick={() => navigate("/admin/login")}
              className="btn-primary w-full"
            >
              Volver al login
            </button>
          </div>
        </motion.div>
      </main>
    );
  }

  // Valid token - show password reset form
  return (
    <main className="min-h-screen bg-gradient-to-br from-voya-brown to-voya-brown-dark flex items-center justify-center px-6">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <img src={logo} alt="VOYA" className="w-20 h-20 mx-auto mb-4" />
          <h1 className="font-serif text-3xl text-white">Nueva contraseña</h1>
          <p className="text-white/60 text-sm mt-1">VOYA Café</p>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-voya-brown mb-2 flex items-center gap-1">
                <Lock size={14} /> Nueva contraseña
              </label>
              <div className="relative">
                <input
                  className="input pr-12"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-brown-400"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="mt-2">
                <PasswordStrength password={newPassword} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-voya-brown mb-2">
                Confirmar contraseña
              </label>
              <input
                className="input"
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Cambiando contraseña...
                </>
              ) : (
                <>
                  <Lock size={18} />
                  Cambiar contraseña
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => navigate("/admin/login")}
              className="text-brown-400 text-sm hover:underline flex items-center justify-center gap-1 mx-auto"
            >
              <ArrowLeft size={14} />
              Volver al login
            </button>
          </div>
        </div>
      </motion.div>
    </main>
  );
}