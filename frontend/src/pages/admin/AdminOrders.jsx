import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { Printer, MessageCircle } from "lucide-react";
import api from "../../utils/api";
import toast from "react-hot-toast";
import ExportOrders from "../../components/admin/ExportOrders";
import PrintTicket from "../../components/admin/PrintTicket";

const STATUS_OPTIONS = ["pending", "confirmed", "preparing", "ready", "delivered", "cancelled"];
const STATUS_LABEL = { pending: "Pendiente", confirmed: "Confirmado", preparing: "Preparando", ready: "Listo", delivered: "Entregado", cancelled: "Cancelado" };

export default function AdminOrders() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [printOrder, setPrintOrder] = useState(null);

  const { data: orders, isLoading } = useQuery(
    ["orders", statusFilter, dateRange, searchQuery],
    async () => {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (dateRange.start) params.set("start_date", dateRange.start);
      if (dateRange.end) params.set("end_date", dateRange.end);
      if (searchQuery) params.set("search", searchQuery);
      const res = await api.get(`/admin/orders?${params}`).then(r => r.data);
      return res;
    }
  );

  // Corregido el endpoint de actualización de estado
  const updateStatus = useMutation(({ id, status }) => api.put(`/admin/orders/${id}/status`, { status }), {
    onSuccess: () => { 
      qc.invalidateQueries(["orders"]); 
      toast.success("Estado actualizado"); 
    },
    onError: () => toast.error("Error al actualizar estado")
  });

  // Función para abrir WhatsApp del cliente
  const openWhatsApp = (order, messageType) => {
    const phone = order.customer_phone?.replace(/\D/g, "");
    if (!phone) {
      toast.error("Cliente sin teléfono");
      return;
    }
    
    let message = "";
    const encode = (text) => encodeURIComponent(text);
    const itemsList = order.items?.map(i => `• ${i.item_name} x${i.quantity}`).join("\n") || "";
    
    switch (messageType) {
      case "confirmed":
        message = `¡Hola ${order.customer_name}! 👋\n\nTu pedido en VOYA Café ha sido *CONFIRMADO* ✅\n\n📋 *Pedido #${order.order_number}*\n${itemsList}\n\n💰 Total: $${parseFloat(order.total).toFixed(2)}\n\n¡Gracias por tu preferencia! ☕`;
        break;
      case "preparing":
        message = `¡Hola ${order.customer_name}! 👋\n\nTu pedido #${order.order_number} ya está en *PREPARACIÓN* 👨‍🍳\n\n${itemsList}\n\nTe avisaremos cuando esté listo ✅`;
        break;
      case "ready":
        message = `¡Hola ${order.customer_name}! 👋\n\n🎉 *Tu pedido #${order.order_number} está LISTO!* \n\n${itemsList}\n\n💰 Total: $${parseFloat(order.total).toFixed(2)}\n\n¡Pásalo a buscar! ☕`;
        break;
      case "delivered":
        message = `¡Hola ${order.customer_name}! 👋\n\n✅ Tu pedido #${order.order_number} ha sido *ENTREGADO*\n\n¡Gracias por tu preferencia! Que lo disfrutes ☕`;
        break;
      default:
        message = `¡Hola ${order.customer_name}! 👋\n\nTu pedido #${order.order_number} en VOYA Café:\n${itemsList}\n\n💰 Total: $${parseFloat(order.total).toFixed(2)}\n\nEstado: ${STATUS_LABEL[order.status]}\n\n¡Gracias! ☕`;
    }
    
    window.open(`https://wa.me/53${phone}?text=${encode(message)}`, "_blank");
  };

  const handleDateRangeChange = (field, value) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const clearFilters = () => {
    setStatusFilter("");
    setDateRange({ start: "", end: "" });
    setSearchQuery("");
  };

  const hasActiveFilters = statusFilter || dateRange.start || dateRange.end || searchQuery;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-voya-brown">Pedidos</h1>
        {orders?.length > 0 && <ExportOrders orders={orders} dateRange={dateRange} />}
      </div>

      {/* Filters */}
      <div className="card p-4 space-y-4">
        <div className="flex flex-wrap gap-4">
          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Buscar por cliente, teléfono..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input"
            />
          </div>
          
          {/* Date Range */}
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => handleDateRangeChange("start", e.target.value)}
              className="input w-auto"
              placeholder="Desde"
            />
            <span className="text-brown-400">-</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => handleDateRangeChange("end", e.target.value)}
              className="input w-auto"
              placeholder="Hasta"
            />
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-red-500 hover:underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Status tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setStatusFilter("")}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium border-2 transition-all ${!statusFilter ? "bg-voya-brown text-white border-voya-brown" : "border-beige-300 text-brown-600"}`}>
            Todos
          </button>
          {STATUS_OPTIONS.map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium border-2 transition-all ${statusFilter === s ? "bg-voya-brown text-white border-voya-brown" : "border-beige-300 text-brown-600"}`}>
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 rounded-xl bg-beige-100 animate-pulse" />)}</div>
      ) : !orders?.length ? (
        <div className="text-center py-16 text-brown-400">
          <p className="text-4xl mb-3">📋</p>
          <p>No hay pedidos {statusFilter ? `con estado "${STATUS_LABEL[statusFilter]}"` : ""}</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-brown-400">{orders.length} pedido(s) encontrado(s)</p>
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="card p-5">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <p className="font-mono font-bold text-voya-brown">{o.order_number}</p>
                    <p className="text-sm text-brown-500">{o.customer_name || "Sin nombre"} {o.customer_phone && `· ${o.customer_phone}`}</p>
                    <p className="text-xs text-brown-400">{new Date(o.created_at).toLocaleString("es")}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setPrintOrder(o)}
                      className="p-2 rounded-lg hover:bg-beige-100 text-voya-brown"
                      title="Imprimir ticket"
                    >
                      <Printer size={18} />
                    </button>
                    <p className="font-bold text-voya-green">${parseFloat(o.total || 0).toFixed(2)}</p>
                    <select 
                      value={o.status} 
                      onChange={e => updateStatus.mutate({ id: o.id, status: e.target.value })}
                      className="input py-1.5 text-sm w-auto"
                    >
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                    </select>
                  </div>
                </div>
                
                {/* Items del pedido */}
                <div className="mt-3 pt-3 border-t border-beige-200">
                  <p className="text-xs text-brown-400 mb-1">Items:</p>
                  <div className="flex flex-wrap gap-1">
                    {o.items?.map((item, idx) => (
                      <span key={idx} className="text-xs bg-beige-100 px-2 py-1 rounded">
                        {item.item_name} x{item.quantity}
                      </span>
                    ))}
                  </div>
                </div>
                
                {o.notes && <p className="text-xs text-brown-400 mt-2 italic">📝 {o.notes}</p>}
                
                {/* Botón WhatsApp */}
                <div className="mt-3 pt-3 border-t border-beige-200">
                  <button 
                    onClick={() => openWhatsApp(o, o.status)}
                    className="w-full py-2 rounded-xl bg-green-500 text-white text-sm font-medium hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageCircle size={16} /> Enviar actualización por WhatsApp
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      
      {printOrder && <PrintTicket order={printOrder} onClose={() => setPrintOrder(null)} />}
    </div>
  );
}