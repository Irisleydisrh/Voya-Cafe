import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import logo from "../assets/voya_logo.jpg";

const links = [
  { to: "/", label: "Inicio" },
  { to: "/menu", label: "Menú" },
  { to: "/nosotros", label: "Nosotros" },
  { to: "/reservaciones", label: "Reservar" },
  { to: "/resenas", label: "Reseñas" },
];

export default function Navbar({ onCartOpen }) {
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { count } = useCart();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <nav className="sticky top-0 z-40 bg-beige-50 border-b border-beige-200">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="VOYA" className="h-10 w-10 object-contain" />
          <span className="font-serif text-xl font-semibold text-voya-brown">VOYA Café</span>
        </Link>
        
        <div className="hidden md:flex items-center gap-6">
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className={`text-sm font-medium ${location.pathname === l.to ? "text-voya-green" : "text-voya-brown"}`}>
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button onClick={onCartOpen} className="relative p-2 rounded-full hover:bg-beige-200">
            <span style={{ fontSize: "20px" }}>🛒</span>
            {count > 0 && (
              <span style={{ position: "absolute", top: "-4px", right: "-4px", width: "20px", height: "20px", background: "#5a7a3a", color: "white", fontSize: "12px", fontWeight: "bold", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {count}
              </span>
            )}
          </button>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2">
            <span style={{ fontSize: "24px" }}>{mobileOpen ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>
      
      {mobileOpen && (
        <div className="md:hidden bg-beige-50 border-t border-beige-200 px-4 py-3">
          {links.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
              className="block py-2 text-voya-brown">
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
