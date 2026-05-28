import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, Mail, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import logo from "../../assets/voya_logo.jpg";
import PasswordStrength from "../../components/ui/PasswordStrength";
import ForgotPasswordModal from "../../components/admin/ForgotPasswordModal";

export default function AdminLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const [inputsReady, setInputsReady] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Ayudante: inputs readOnly al inicio evita que Chrome autocomplete
  useEffect(() => {
    const timer = setTimeout(() => setInputsReady(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Leer valor REAL del DOM (captura autofill del navegador)
      const email = emailRef.current?.value || form.email;
      const password = passwordRef.current?.value || form.password;
      await login(email, password);
      navigate("/admin");
      toast.success("Bienvenido al panel admin");
    } catch (err) {
      toast.error("Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-voya-brown to-voya-brown-dark flex items-center justify-center px-6">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src={logo} alt="VOYA" className="w-20 h-20 mx-auto mb-4" />
          <h1 className="font-serif text-3xl text-white">Panel Admin</h1>
          <p className="text-white/60 text-sm mt-1">VOYA Café</p>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-voya-brown mb-2 flex items-center gap-1">
                <Mail size={14} /> Email
              </label>
              <input ref={emailRef} className="input" type="email" required placeholder="tú@ejemplo.com" autoComplete="off"
                readOnly={!inputsReady}
                onFocus={(e) => { e.target.readOnly = false; if (!inputsReady) setInputsReady(true); }}
                value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-voya-brown mb-2 flex items-center gap-1">
                <Lock size={14} /> Contraseña
              </label>
              <div className="relative">
                <input ref={passwordRef} className="input pr-12" type={showPwd ? "text" : "password"} required placeholder="••••••••" autoComplete="off"
                  readOnly={!inputsReady}
                  onFocus={(e) => { e.target.readOnly = false; if (!inputsReady) setInputsReady(true); }}
                  value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-brown-400">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="mt-2">
                <PasswordStrength password={form.password} />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
              {loading ? "Ingresando..." : "Ingresar al Panel"}
            </button>
          </form>
          <p className="text-center text-brown-400 text-sm mt-4">
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </p>
        </div>
      </motion.div>
      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
      />
    </main>
  );
}
