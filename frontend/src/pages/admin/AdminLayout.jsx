import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { LayoutDashboard, UtensilsCrossed, ShoppingBag, Star, Settings, Eye, LogOut, Menu, Sun, Moon, Clock } from "lucide-react";
import { useState } from "react";
import logo from "../../assets/voya_logo.jpg";

const navItems = [
  { to: "/admin", icon: <LayoutDashboard size={18} />, label: "Dashboard", end: true },
  { to: "/admin/menu", icon: <UtensilsCrossed size={18} />, label: "Menú" },
  { to: "/admin/pedidos", icon: <ShoppingBag size={18} />, label: "Pedidos" },
  { to: "/admin/resenas", icon: <Star size={18} />, label: "Reseñas" },
  { to: "/admin/configuracion", icon: <Settings size={18} />, label: "Configuración" },
  { to: "/admin/capacidad", icon: <Clock size={18} />, label: "Reservas" },
  { to: "/admin/preview", icon: <Eye size={18} />, label: "Vista Previa" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { dark, toggleDark } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/admin/login"); };

  const sidebarBg = dark ? "bg-gray-900" : "bg-voya-brown";
  const textWhite = "text-white";
  const bgMain = dark ? "bg-gray-900" : "bg-gray-50";

  const Sidebar = () => (
    <aside className={`w-64 ${sidebarBg} min-h-screen flex flex-col`}>
      <div className="p-6 border-b border-white/10 flex items-center gap-3">
        <img src={logo} alt="VOYA" className="w-10 h-10" />
        <div>
          <p className="font-serif text-white font-semibold">VOYA Café</p>
          <p className="text-white/50 text-xs">Panel Admin</p>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive ? "bg-white/15 text-white shadow-inner" : "text-white/70 hover:bg-white/10 hover:text-white"
              }`
            }>
            {item.icon} {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10 space-y-2">
        <button 
          onClick={toggleDark} 
          className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all text-sm`}
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />} 
          {dark ? "Modo Claro" : "Modo Oscuro"}
        </button>
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-voya-green flex items-center justify-center text-white font-bold text-sm">
            {user?.name?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{user?.name}</p>
            <p className="text-white/50 text-xs truncate">{user?.role}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all text-sm">
          <LogOut size={16} /> Cerrar sesión
        </button>
      </div>
    </aside>
  );

  return (
    <div className={`flex min-h-screen ${bgMain}`}>
      {/* Desktop sidebar */}
      <div className="hidden lg:block flex-shrink-0"><Sidebar /></div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div onClick={() => setSidebarOpen(false)} className="absolute inset-0 bg-black/50" />
          <div className="relative z-10"><Sidebar /></div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className={`lg:hidden ${sidebarBg} text-white px-4 py-3 flex items-center justify-between`}>
          <button onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
          <span className="font-serif">Panel Admin</span>
          <button onClick={toggleDark} className="p-1">
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </header>
        <main className={`flex-1 p-6 overflow-auto ${dark ? 'bg-gray-900' : ''}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}