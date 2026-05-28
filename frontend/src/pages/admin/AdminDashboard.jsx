import { useQuery } from "react-query";
import { ShoppingBag, Calendar, DollarSign } from "lucide-react";
import api from "../../utils/api";
import { motion } from "framer-motion";
import RevenueChart, { OrdersByStatus } from "../../components/admin/RevenueCharts";

export default function AdminDashboard() {
  const today = new Date().toISOString().split("T")[0];

  // Obtener stats del día actual desde endpoints de admin
  const { data: stats } = useQuery(["stats", today], () => 
    api.get(`/admin/orders/stats/summary?date=${today}`).then(r => r.data),
    { refetchInterval: 30000 } // Actualiza cada 30 segundos
  );

  // Obtener pedidos recientes del día desde admin
  const { data: orders } = useQuery(["recent-orders", today], () => 
    api.get(`/admin/orders?start_date=${today}&end_date=${today}`).then(r => r.data),
    { refetchInterval: 30000 }
  );

  // Obtener reservas del día desde admin
  const { data: reservations } = useQuery(["today-res", today], () => 
    api.get(`/admin/reservations?date=${today}`).then(r => r.data),
    { refetchInterval: 30000 }
  );

  // Calcular métricas
  const pendingOrders = stats?.orders?.find(o => o.status === "pending")?.total || 0;
  const ordersCount = stats?.orders?.reduce((s, o) => s + (o.total || 0), 0) || 0;
  const totalRevenue = parseFloat(stats?.revenue?.total || 0);

  const cards = [
    { title: "Pedidos Hoy", value: ordersCount, icon: <ShoppingBag size={24} />, color: "bg-voya-green" },
    { title: "Pendientes", value: pendingOrders, icon: <ShoppingBag size={24} />, color: "bg-amber-500" },
    { title: "Ingresos Hoy", value: `$${totalRevenue.toFixed(2)}`, icon: <DollarSign size={24} />, color: "bg-voya-brown" },
    { title: "Reservas Hoy", value: reservations?.length || 0, icon: <Calendar size={24} />, color: "bg-blue-500" },
  ];

  const statusColor = { pending: "badge-brown", confirmed: "badge-green", preparing: "bg-blue-100 text-blue-800", ready: "bg-purple-100 text-purple-800", delivered: "bg-gray-100 text-gray-700", cancelled: "badge-red" };
  const statusLabel = { pending: "Pendiente", confirmed: "Confirmado", preparing: "Preparando", ready: "Listo", delivered: "Entregado", cancelled: "Cancelado" };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-voya-brown">Dashboard</h1>
        <p className="text-brown-500 text-sm mt-1">{new Date().toLocaleDateString("es", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="card p-5">
            <div className={`w-10 h-10 ${card.color} rounded-xl flex items-center justify-center text-white mb-3`}>
              {card.icon}
            </div>
            <p className="text-2xl font-bold text-voya-brown">{card.value}</p>
            <p className="text-brown-500 text-sm">{card.title}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <OrdersByStatus />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-serif text-xl text-voya-brown mb-4">Pedidos de Hoy</h2>
          {!orders?.length ? (
            <p className="text-brown-400 text-sm">Sin pedidos hoy</p>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 5).map((o) => (
                <div key={o.id} className="flex items-center justify-between py-2 border-b border-beige-100 last:border-0">
                  <div>
                    <p className="font-medium text-sm text-voya-brown">{o.order_number}</p>
                    <p className="text-xs text-brown-400">{o.customer_name || "Sin nombre"}</p>
                  </div>
                  <div className="text-right">
                    <span className={`badge ${statusColor[o.status] || "badge-brown"} block mb-1`}>{statusLabel[o.status]}</span>
                    <p className="text-sm font-bold text-voya-green">${parseFloat(o.total || 0).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-serif text-xl text-voya-brown mb-4">Platos Más Pedidos</h2>
          {!stats?.topItems?.length ? (
            <p className="text-brown-400 text-sm">Sin datos aún</p>
          ) : (
            <div className="space-y-3">
              {stats.topItems.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-voya-beige flex items-center justify-center text-voya-brown font-bold text-sm">{i + 1}</span>
                  <span className="flex-1 text-sm text-brown-700">{item.item_name}</span>
                  <span className="badge badge-green">{item.total_ordered} pedidos</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}