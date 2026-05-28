import { useState } from "react";
import { useQuery } from "react-query";
import { motion } from "framer-motion";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import api from "../../utils/api";

const COLORS = ["#4A7C59", "#8B4513", "#D4A574", "#6B8E23"];

export default function RevenueChart({ timeRange = "week" }) {
  const [range, setRange] = useState(timeRange);
  const { data, isLoading } = useQuery(
    ["revenue", range],
    () => api.get(`/admin/orders/stats/revenue?range=${range}`).then(r => r.data),
    { staleTime: 5 * 60 * 1000 }
  );

  const chartData = data?.data || [];

  const totalRevenue = chartData.reduce((sum, item) => sum + (item.revenue || 0), 0);
  const avgOrder = chartData.length > 0 ? totalRevenue / chartData.length : 0;

  if (isLoading) {
    return <div className="h-64 flex items-center justify-center"><div className="animate-pulse bg-beige-200 w-full h-full rounded-lg" /></div>;
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-serif text-xl text-voya-brown">Ingresos</h3>
          <p className="text-2xl font-bold text-voya-green">${totalRevenue.toFixed(2)}</p>
          <p className="text-sm text-brown-400">Promedio: ${avgOrder.toFixed(2)}/pedido</p>
        </div>
        <div className="flex gap-2">
          {[
            { value: "day", label: "Hoy" },
            { value: "week", label: "Semana" },
            { value: "month", label: "Mes" },
          ].map(opt => (
            <button
              key={opt.value}
              onClick={() => setRange(opt.value)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                range === opt.value
                  ? "bg-voya-green text-white"
                  : "bg-beige-100 text-brown-600 hover:bg-voya-beige"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          {range === "day" ? (
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5DCC5" />
              <XAxis dataKey="hour" stroke="#8B7355" fontSize={12} />
              <YAxis stroke="#8B7355" fontSize={12} />
              <Tooltip
                contentStyle={{ background: "#FFF8F0", border: "1px solid #E5DCC5", borderRadius: "8px" }}
                formatter={(value) => [`$${value.toFixed(2)}`, "Ingresos"]}
              />
              <Bar dataKey="revenue" fill="#4A7C59" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5DCC5" />
              <XAxis dataKey={range === "week" ? "day" : "month"} stroke="#8B7355" fontSize={12} />
              <YAxis stroke="#8B7355" fontSize={12} />
              <Tooltip
                contentStyle={{ background: "#FFF8F0", border: "1px solid #E5DCC5", borderRadius: "8px" }}
                formatter={(value) => [`$${value.toFixed(2)}`, "Ingresos"]}
              />
              <Line type="monotone" dataKey="revenue" stroke="#4A7C59" strokeWidth={3} dot={{ fill: "#4A7C59", strokeWidth: 2 }} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function OrdersByStatus() {
  const { data } = useQuery("orders-by-status", () => api.get("/admin/orders/stats/by-status").then(r => r.data));

  const chartData = data?.data?.map(item => ({
    name: item.status_label || item.status,
    value: item.total,
  })) || [];

  if (!chartData.length) return null;

  return (
    <div className="card p-6">
      <h3 className="font-serif text-xl text-voya-brown mb-4">Pedidos por Estado</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={70}
              paddingAngle={2}
              dataKey="value"
            >
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-3 justify-center mt-2">
        {chartData.map((item, i) => (
          <div key={item.name} className="flex items-center gap-1 text-sm">
            <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="text-brown-600">{item.name}: {item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}