import { useState } from "react";
import { Search, MessageCircle, Clock, CheckCircle, Truck } from "lucide-react";
import { useQuery } from "react-query";
import api from "../utils/api";
import SEO from "../components/SEO";

const statusConfig = {
  pending: { label: "Pendiente", icon: Clock, color: "text-amber-600" },
  confirmed: { label: "Confirmado", icon: CheckCircle, color: "text-blue-600" },
  preparing: { label: "En Proceso", icon: Truck, color: "text-purple-600" },
  ready: { label: "Listo", icon: CheckCircle, color: "text-green-600" },
  delivered: { label: "Entregado", icon: CheckCircle, color: "text-green-700" },
  cancelled: { label: "Cancelado", icon: Clock, color: "text-red-600" },
};

export default function OrderStatusPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [searched, setSearched] = useState(false);
  
  const { data: settings } = useQuery("settings", () => api.get("/settings").then(r => r.data));
  const phone = settings?.restaurant_phone || settings?.whatsapp_number || "+5356147642";
  
  const handleSearch = (e) => {
    e.preventDefault();
    setSearched(true);
  };
  
  const handleWhatsApp = () => {
    const message = `Hola, quiero consultar el estado de mi pedido. Mi número de orden es: ${orderNumber}`;
    const url = `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };
  
  return (
    <main className="min-h-screen bg-beige-50 pb-20 pt-10">
      <SEO title="Consultar Pedido" description="Consulta el estado de tu pedido en VOYA Café" />
      
      <div className="max-w-2xl mx-auto px-6">
        <div className="text-center mb-10">
          <h1 className="font-serif text-4xl text-voya-brown mb-3">📦 Consultar Pedido</h1>
          <p className="text-brown-500">Ingresa tu número de orden para ver el estado</p>
        </div>
        
        <form onSubmit={handleSearch} className="card p-6 mb-6">
          <label className="block text-voya-brown font-medium mb-2">Número de Orden</label>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brown-400" size={20} />
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                placeholder="Ej: ORD-001"
                className="input pl-12"
                required
              />
            </div>
            <button type="submit" className="btn-primary">
              Buscar
            </button>
          </div>
        </form>
        
        {searched && orderNumber && (
          <div className="card p-6 text-center">
            <p className="text-brown-600 mb-4">
              Para consultar el estado de tu pedido <strong>#{orderNumber}</strong>, 
              puedes enviarnos un mensaje directo por WhatsApp:
            </p>
            
            <button
              onClick={handleWhatsApp}
              className="inline-flex items-center gap-3 bg-green-500 hover:bg-green-600 
                         text-white px-6 py-3 rounded-full font-medium transition-colors"
            >
              <MessageCircle size={24} />
              Consultar por WhatsApp
            </button>
            
            <p className="text-brown-400 text-sm mt-4">
             Nuestro equipo te responderá con el estado de tu pedido: Pendiente, En Proceso o Entregado
            </p>
          </div>
        )}
        
        <div className="card p-6 mt-6">
          <h3 className="font-serif text-xl text-voya-brown mb-4">📋 Estados de Pedido</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {Object.entries(statusConfig).map(([key, { label, icon: Icon, color }]) => (
              <div key={key} className="flex items-center gap-3 p-3 bg-beige-50 rounded-lg">
                <Icon size={20} className={color} />
                <span className="text-brown-600 text-sm">{label}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="text-center mt-8 text-brown-500">
          <p>¿No tienes tu número de orden?</p>
          <p className="text-sm mt-2">El número de orden te fue enviado cuando realizaste tu pedido</p>
        </div>
      </div>
    </main>
  );
}