import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import api from "../../utils/api";
import { Users, Layers, Plus, Save, Trash2, X, Clock, Circle, AlertTriangle, Calendar, MessageCircle } from "lucide-react";

const DAYS_OF_WEEK = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

const generateTimeSlots = () => {
  const slots = [];
  for (let hour = 8; hour <= 23; hour++) {
    slots.push(`${hour.toString().padStart(2, "0")}:00`);
    if (hour < 23) {
      slots.push(`${hour.toString().padStart(2, "0")}:30`);
    }
  }
  return slots;
};

const timeSlots = generateTimeSlots();

export default function AdminReservationConfig() {
  const queryClient = useQueryClient();
  const [selectedDay, setSelectedDay] = useState(new Date().getDay());
  const [tab, setTab] = useState("capacidad"); // 'capacidad', 'mesas', or 'reservas'
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: "", capacity: 4, maxCapacity: 40 });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [tableToDelete, setTableToDelete] = useState(null);

  // Capacity queries
  const { data: configs, isLoading: loadingCap } = useQuery({
    queryKey: ["capacity"],
    queryFn: async () => {
      const res = await api.get("/admin/capacity");
      return res.data;
    },
  });

  // Tables queries
  const { data: tables, isLoading: loadingMesas } = useQuery({
    queryKey: ["tables"],
    queryFn: async () => {
      const res = await api.get("/admin/tables");
      return res.data;
    },
  });

  // Today's reservations query
  const today = new Date().toISOString().split("T")[0];
  const { data: todayReservations } = useQuery({
    queryKey: ["today-reservations"],
    queryFn: async () => {
      const res = await api.get(`/admin/reservations?date=${today}`);
      return res.data;
    },
    refetchInterval: 30000,
  });

  // Calculate today's reservation stats
  const pendingCount = todayReservations?.filter((r) => r.status === "pending").length || 0;
  const confirmedCount = todayReservations?.filter((r) => r.status === "confirmed").length || 0;
  const totalTodayCount = pendingCount + confirmedCount;

  // Capacity mutations
  const updateCapMutation = useMutation({
    mutationFn: async ({ id, maxCapacity, isActive }) => {
      const res = await api.put(`/admin/capacity/${id}`, { maxCapacity, isActive });
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries(["capacity"]),
  });

  const createCapMutation = useMutation({
    mutationFn: async (data) => {
      const res = await api.post("/admin/capacity", data);
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries(["capacity"]),
  });

  // Table mutations
  const createMesaMutation = useMutation({
    mutationFn: async (data) => {
      const res = await api.post("/admin/tables", data);
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries(["tables"]),
  });

  const updateMesaMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await api.put(`/admin/tables/${id}`, data);
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries(["tables"]),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/admin/tables/${id}/status`, { status });
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries(["tables"]),
  });

  const deleteMesaMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/admin/tables/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries(["tables"]),
  });

  const dayConfigs = configs?.filter((c) => c.dayOfWeek === selectedDay) || [];

  const handleCapUpdate = (id) => {
    const config = dayConfigs.find((c) => c.id === id);
    if (config) {
      updateCapMutation.mutate({ id, maxCapacity: parseInt(formData.maxCapacity), isActive: config.isActive });
    }
  };

  const handleCapToggle = (id, isActive) => {
    const config = dayConfigs.find((c) => c.id === id);
    if (config) {
      updateCapMutation.mutate({ id, maxCapacity: config.maxCapacity, isActive });
    }
  };

  const handleCreateMissingCaps = () => {
    const existingSlots = dayConfigs.map((c) => c.timeSlot);
    const missing = timeSlots.filter((t) => !existingSlots.includes(t));
    missing.forEach((timeSlot) => {
      createCapMutation.mutate({ dayOfWeek: selectedDay, timeSlot, maxCapacity: 40, isActive: true });
    });
  };

  const handleCreateMesa = () => {
    if (formData.name) {
      createMesaMutation.mutate({ name: formData.name, capacity: formData.capacity });
      setFormData({ name: "", capacity: 4, maxCapacity: 40 });
    }
  };

  const handleUpdateMesa = (id) => {
    const table = tables?.find((t) => t.id === id);
    if (table) {
      updateMesaMutation.mutate({ id, data: { name: formData.name, capacity: formData.capacity } });
      setEditingId(null);
    }
  };

  const handleDeleteMesa = (id) => {
    setTableToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (tableToDelete) {
      deleteMesaMutation.mutate(tableToDelete);
      setShowDeleteModal(false);
      setTableToDelete(null);
    }
  };

  const handleStatusChange = (id, status) => {
    updateStatusMutation.mutate({ id, status });
  };

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Clock className="text-voya-green" size={28} />
        <h1 className="text-2xl font-serif text-voya-brown">Configuración de Reservas</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("capacidad")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
            tab === "capacidad"
              ? "bg-voya-green text-white"
              : "bg-beige-100 text-brown-600 hover:bg-beige-200"
          }`}
        >
          <Users size={18} /> Capacidad por Hora
        </button>
        <button
          onClick={() => setTab("mesas")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
            tab === "mesas"
              ? "bg-voya-green text-white"
              : "bg-beige-100 text-brown-600 hover:bg-beige-200"
          }`}
        >
          <Layers size={18} /> Mesas
        </button>
        <button
          onClick={() => setTab("reservas")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
            tab === "reservas"
              ? "bg-voya-green text-white"
              : "bg-beige-100 text-brown-600 hover:bg-beige-200"
          }`}
        >
          <Calendar size={18} /> Reservas de Hoy
          {totalTodayCount > 0 && (
            <span className="ml-1 px-2 py-0.5 text-xs font-bold bg-orange-400 text-white rounded-full">
              {totalTodayCount}
            </span>
          )}
        </button>
      </div>

      {/* CAPACIDAD TAB */}
      {tab === "capacidad" && (
        <>
          {/* Selector de día */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-beige-200 mb-6">
            <p className="text-sm text-brown-500 mb-3">Día de la semana:</p>
            <div className="flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((day, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedDay(idx)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    selectedDay === idx
                      ? "bg-voya-green text-white"
                      : "bg-beige-100 text-brown-600 hover:bg-beige-200"
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Horarios */}
          <div className="bg-white rounded-xl shadow-sm border border-beige-200">
            <div className="p-4 border-b border-beige-200 flex items-center justify-between">
              <h2 className="font-semibold text-voya-brown">
                Horarios - {DAYS_OF_WEEK[selectedDay]}
              </h2>
              <button onClick={handleCreateMissingCaps} className="text-sm text-voya-green hover:underline">
                + Agregar faltantes
              </button>
            </div>

            {dayConfigs.length === 0 ? (
              <div className="p-8 text-center text-brown-400">
                <p>No hay configuraciones</p>
                <button onClick={handleCreateMissingCaps} className="mt-2 text-voya-green hover:underline">
                  Crear todas
                </button>
              </div>
            ) : (
              <div className="divide-y divide-beige-100 max-h-96 overflow-y-auto">
                {dayConfigs
                  .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot))
                  .map((config) => (
                    <div key={config.id} className="p-3 flex items-center gap-4">
                      <Clock size={14} className="text-brown-400 w-16" />
                      <span className="w-20 font-medium">{config.timeSlot}</span>
                      
                      {editingId === config.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={formData.maxCapacity}
                            onChange={(e) => setFormData({ ...formData, maxCapacity: e.target.value })}
                            className="w-16 p-1 border rounded text-center"
                            min={1}
                            max={100}
                          />
                          <button onClick={() => handleCapUpdate(config.id)} className="p-1 bg-voya-green text-white rounded">
                            <Save size={14} />
                          </button>
                          <button onClick={() => setEditingId(null)} className="p-1 bg-gray-200 rounded">
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingId(config.id);
                            setFormData({ ...formData, maxCapacity: config.maxCapacity });
                          }}
                          className="px-2 py-1 bg-beige-100 rounded hover:bg-beige-200"
                        >
                          {config.maxCapacity} personas
                        </button>
                      )}

                      <button
                        onClick={() => handleCapToggle(config.id, !config.isActive)}
                        className={`ml-auto px-2 py-1 rounded text-xs font-medium ${
                          config.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {config.isActive ? "Activo" : "Inactivo"}
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* MESAS TAB */}
      {tab === "mesas" && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-beige-200">
              <p className="text-2xl font-bold text-voya-brown">{tables?.length || 0}</p>
              <p className="text-sm text-brown-500">Total</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-beige-200">
              <p className="text-2xl font-bold text-green-600">
                {tables?.filter((t) => t.status === "free").length || 0}
              </p>
              <p className="text-sm text-brown-500">Libres</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-beige-200">
              <p className="text-2xl font-bold text-orange-500">
                {tables?.filter((t) => t.status === "reserved").length || 0}
              </p>
              <p className="text-sm text-brown-500">Reservadas</p>
            </div>
          </div>

          {/* Agregar mesa */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-beige-200 mb-6">
            <div className="flex items-center gap-3">
              <input
                type="text"
                placeholder="Nombre (ej: Mesa 9)"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="flex-1 p-2 border border-beige-300 rounded-lg"
              />
              <select
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                className="p-2 border border-beige-300 rounded-lg"
              >
                {[2, 4, 6, 8, 10, 12, 15, 20].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <button
                onClick={handleCreateMesa}
                disabled={!formData.name}
                className="flex items-center gap-2 px-4 py-2 bg-voya-green text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
              >
                <Plus size={18} /> Agregar
              </button>
            </div>
          </div>

          {/* Lista de mesas */}
          <div className="bg-white rounded-xl shadow-sm border border-beige-200">
            <div className="p-4 border-b border-beige-200">
              <h2 className="font-semibold text-voya-brown">Mesas del restaurante</h2>
            </div>
            <div className="divide-y divide-beige-100 max-h-96 overflow-y-auto">
              {tables?.map((table) => (
                <div key={table.id} className="p-3 flex items-center gap-4">
                  <Circle
                    size={10}
                    className={`${
                      table.status === "free"
                        ? "fill-green-500 text-green-500"
                        : table.status === "reserved"
                        ? "fill-orange-500 text-orange-500"
                        : "fill-gray-400 text-gray-400"
                    }`}
                  />

                  {editingId === table.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-32 p-1 border rounded"
                      />
                      <select
                        value={formData.capacity}
                        onChange={(e) =>
                          setFormData({ ...formData, capacity: parseInt(e.target.value) })
                        }
                        className="p-1 border rounded"
                      >
                        {[2, 4, 6, 8, 10, 12, 15, 20].map((n) => (
                          <option key={n} value={n}>{n}</option>
                        ))}
                      </select>
                      <button onClick={() => handleUpdateMesa(table.id)} className="p-1 bg-voya-green text-white rounded">
                        <Save size={14} />
                      </button>
                      <button onClick={() => setEditingId(null)} className="p-1 bg-gray-200 rounded">
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="w-32 font-medium">{table.name}</span>
                      <span className="text-brown-500">{table.capacity}</span>
                    </div>
                  )}

                  <div className="flex-1 flex gap-1 ml-2">
                    <button
                      onClick={() => handleStatusChange(table.id, "free")}
                      className={`px-2 py-1 rounded text-xs ${
                        table.status === "free"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500 hover:bg-green-100"
                      }`}
                    >
                      Libre
                    </button>
                    <button
                      onClick={() => handleStatusChange(table.id, "reserved")}
                      className={`px-2 py-1 rounded text-xs ${
                        table.status === "reserved"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-gray-100 text-gray-500 hover:bg-orange-100"
                      }`}
                    >
                      Reservada
                    </button>
                    <button
                      onClick={() => handleStatusChange(table.id, "occupied")}
                      className={`px-2 py-1 rounded text-xs ${
                        table.status === "occupied"
                          ? "bg-gray-200 text-gray-700"
                          : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }`}
                    >
                      Ocupada
                    </button>
                  </div>

                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setEditingId(table.id);
                        setFormData({ name: table.name, capacity: table.capacity });
                      }}
                      className="p-1 text-blue-500"
                    >
                      ✏️
                    </button>
                    <button onClick={() => handleDeleteMesa(table.id)} className="p-1 text-red-400 hover:text-red-600">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* RESERVAS DE HOY TAB */}
      {tab === "reservas" && (
        <>
          {/* Stats cards */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-beige-200">
              <div className="flex items-center gap-2 mb-1">
                <Calendar size={18} className="text-voya-green" />
                <p className="text-sm text-brown-500">Total</p>
              </div>
              <p className="text-2xl font-bold text-voya-brown">{totalTodayCount}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-beige-200">
              <div className="flex items-center gap-2 mb-1">
                <Clock size={18} className="text-yellow-500" />
                <p className="text-sm text-brown-500">Pendientes</p>
              </div>
              <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-beige-200">
              <div className="flex items-center gap-2 mb-1">
                <MessageCircle size={18} className="text-green-500" />
                <p className="text-sm text-brown-500">Confirmadas</p>
              </div>
              <p className="text-2xl font-bold text-green-600">{confirmedCount}</p>
            </div>
          </div>

          {/* Reservations list */}
          <div className="bg-white rounded-xl shadow-sm border border-beige-200">
            <div className="p-4 border-b border-beige-200 flex items-center justify-between">
              <h2 className="font-semibold text-voya-brown flex items-center gap-2">
                <Calendar size={18} />
                Reservas de Hoy - {today}
              </h2>
              <span className="text-sm text-brown-400">
                Actualizando cada 30 segundos...
              </span>
            </div>

            {!todayReservations || todayReservations.length === 0 ? (
              <div className="p-8 text-center text-brown-400">
                <Calendar size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-lg">No hay reservaciones para hoy</p>
              </div>
            ) : (
              <div className="divide-y divide-beige-100 max-h-[500px] overflow-y-auto">
                {todayReservations
                  .sort((a, b) => a.time.localeCompare(b.time))
                  .map((reservation) => (
                    <div key={reservation.id} className="p-4 flex items-center gap-4 hover:bg-beige-50">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-voya-brown">
                            {reservation.name}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            reservation.status === "confirmed"
                              ? "bg-green-100 text-green-700"
                              : reservation.status === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-500"
                          }`}>
                            {reservation.status === "confirmed" ? "Confirmada" :
                             reservation.status === "pending" ? "Pendiente" :
                             reservation.status === "cancelled" ? "Cancelada" : reservation.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-brown-500">
                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {reservation.time}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users size={14} />
                            {reservation.partySize} personas
                          </span>
                          {reservation.phone && (
                            <span className="flex items-center gap-1">
                              📞 {reservation.phone}
                            </span>
                          )}
                        </div>
                        {reservation.notes && (
                          <p className="text-sm text-brown-400 mt-1 italic">
                            "{reservation.notes}"
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Modal de confirmação de eliminación */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 text-center">
            <div className="mb-4">
              <AlertTriangle size={48} className="text-red-500 mx-auto" />
            </div>
            <h3 className="text-xl font-serif text-voya-brown mb-2">¿Eliminar mesa?</h3>
            <p className="text-brown-500 mb-6">
              Esta acción no se puede deshacer. La mesa será eliminada permanentemente.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteMesaMutation.isPending}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 disabled:opacity-50"
              >
                {deleteMesaMutation.isPending ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}