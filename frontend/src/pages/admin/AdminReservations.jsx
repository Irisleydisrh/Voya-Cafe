import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { Calendar, MessageCircle, Check, X } from "lucide-react";
import api from "../../utils/api";
import toast from "react-hot-toast";

const STATUS_LABEL = { pending: "Pendiente", confirmed: "Confirmada", cancelled: "Cancelada" };

export default function AdminReservations() {
  const qc = useQueryClient();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  const { data: reservations, isLoading, error } = useQuery(["reservations", date], () =>
    api.get(`/admin/reservations?date=${date}`).then(r => r.data),
    { retry: 1 }
  );

  const updateMut = useMutation(({ id, status }) => 
    api.put(`/admin/reservations/${id}/status`, { status }), 
    {
      onSuccess: () => { 
        qc.invalidateQueries(["reservations"]); 
        toast.success("Estado actualizado"); 
      },
      onError: () => toast.error("Error al actualizar estado")
    }
  );

  // Función para abrir WhatsApp del cliente
  const openWhatsApp = (reservation, messageType) => {
    const phone = reservation.customer_phone?.replace(/\D/g, "");
    if (!phone) {
      toast.error("Cliente sin teléfono");
      return;
    }
    
    let message = "";
    const encode = (text) => encodeURIComponent(text);
    
    switch (messageType) {
      case "confirm":
        message = `¡Hola ${reservation.customer_name}! 👋\n\nTu reservación en VOYA Café ha sido *CONFIRMADA* ✅\n\n📅 Fecha: ${reservation.reservation_date}\n🕐 Hora: ${reservation.reservation_time}\n👥 Personas: ${reservation.party_size}\n\n¡Te esperamos con una gran experiencia de café! ☕`;
        break;
      case "cancel":
        message = `¡Hola ${reservation.customer_name}! 👋\n\nLamentamos informarte que tu reservación en VOYA Café ha sido *CANCELADA* ❌\n\n📅 Fecha: ${reservation.reservation_date}\n🕐 Hora: ${reservation.reservation_time}\n\nTe invitamos a hacer una nueva reservación en otro horario.\n\n¡Saludos! ☕`;
        break;
      default:
        message = `¡Hola ${reservation.customer_name}! 👋\n\nTu reservación en VOYA Café está lista:\n📅 ${reservation.reservation_date} a las ${reservation.reservation_time}\n👥 ${reservation.party_size} personas\n\n¡Te esperamos! ☕`;
    }
    
    window.open(`https://wa.me/53${phone}?text=${encode(message)}`, "_blank");
  };

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="font-serif text-3xl text-voya-brown">Reservaciones</h1>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <p className="text-red-600">Error al cargar reservaciones</p>
          <button onClick={() => qc.invalidateQueries(["reservations"])} className="text-voya-green underline mt-2">
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl text-voya-brown">Reservaciones</h1>
      <div className="flex items-center gap-3">
        <Calendar size={18} className="text-voya-green" />
        <input type="date" className="input w-auto" value={date} onChange={e => setDate(e.target.value)} />
        <span className="text-sm text-brown-500">{reservations?.length || 0} reservaciones</span>
      </div>

      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin w-8 h-8 border-4 border-voya-green border-t-transparent rounded-full mx-auto"></div>
        </div>
      ) : !reservations?.length ? (
        <div className="text-center py-16 text-brown-400">
          <p className="text-4xl mb-3">📅</p>
          <p>No hay reservaciones para este día</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reservations.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-serif text-lg text-voya-brown">{r.customer_name}</p>
                  <p className="text-sm text-brown-500">{r.customer_phone}</p>
                </div>
                <span className={`badge ${r.status === "confirmed" ? "badge-green" : r.status === "cancelled" ? "badge-red" : "badge-brown"}`}>
                  {STATUS_LABEL[r.status]}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-sm text-brown-600 mb-4">
                <span>🕐 {r.reservation_time?.slice(0,5)}</span>
                <span>👥 {r.party_size} personas</span>
                {r.table_id && (
                  <span className="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-xs font-medium">
                    🪑 Mesa #{r.table_id}
                  </span>
                )}
              </div>
              {r.notes && <p className="text-xs text-brown-400 italic mb-3">📝 {r.notes}</p>}
              
              {/* Botones de acción */}
              <div className="flex gap-2 mb-2">
                <button onClick={() => updateMut.mutate({ id: r.id, status: "confirmed" })}
                  disabled={r.status === "confirmed"}
                  className="flex-1 py-2 rounded-xl bg-green-100 text-green-800 text-sm font-medium hover:bg-green-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-1">
                  <Check size={16} /> Confirmar
                </button>
                <button onClick={() => updateMut.mutate({ id: r.id, status: "cancelled" })}
                  disabled={r.status === "cancelled"}
                  className="flex-1 py-2 rounded-xl bg-red-100 text-red-700 text-sm font-medium hover:bg-red-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-1">
                  <X size={16} /> Cancelar
                </button>
              </div>
              
              {/* Botón WhatsApp */}
              <button onClick={() => openWhatsApp(r, r.status === "confirmed" ? "reminder" : "confirm")}
                className="w-full py-2 rounded-xl bg-green-500 text-white text-sm font-medium hover:bg-green-600 transition-colors flex items-center justify-center gap-2">
                <MessageCircle size={16} /> Enviar por WhatsApp
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}