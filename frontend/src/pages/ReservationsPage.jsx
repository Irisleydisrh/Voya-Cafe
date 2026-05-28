import { useState, useEffect, useRef } from "react";
import CubaPhoneInput from "../components/ui/CubaPhoneInput";

// Horarios de 8:00 AM a 11:00 PM cada 30 minutos
const generateTimeSlots = () => {
  const slots = [];
  for (let hour = 8; hour <= 23; hour++) {
    const hour24 = hour.toString().padStart(2, '0');
    slots.push(`${hour24}:00`);
    if (hour < 23) {
      slots.push(`${hour24}:30`);
    }
  }
  return slots;
};

const timeSlots = generateTimeSlots();

export default function ReservationsPage() {
  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "+53 ",
    party_size: 2,
    reservation_date: "",
    reservation_time: "",
    notes: "",
    assigned_table: null
  });
  const [errors, setErrors] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showFullModal, setShowFullModal] = useState(false);
  
  const formRef = useRef(null);

  // Validación del formulario
  const validateForm = () => {
    const newErrors = {};
    
    // Nombre: solo letras y espacios
    if (!form.customer_name.trim()) {
      newErrors.customer_name = "El nombre es requerido";
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(form.customer_name)) {
      newErrors.customer_name = "Solo letras permitidas";
    } else if (form.customer_name.length < 3) {
      newErrors.customer_name = "Mínimo 3 caracteres";
    }
    
    // Teléfono: +53 fijo seguido de 8 dígitos
    const telefonoLimpio = form.customer_phone.replace(/\s/g, "");
    if (!telefonoLimpio || telefonoLimpio === "+53") {
      newErrors.customer_phone = "Teléfono requerido";
    } else {
      const digitos = telefonoLimpio.replace("+53", "");
      if (digitos.length !== 8) {
        newErrors.customer_phone = "Debe tener 8 dígitos";
      }
    }
    
    // Fecha: requerida
    if (!form.reservation_date) {
      newErrors.reservation_date = "Selecciona una fecha";
    }
    
    // Hora: requerida
    if (!form.reservation_time) {
      newErrors.reservation_time = "Selecciona un horario";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Manejar cambio en inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Si es el campo teléfono, aplicar validación cubana
    if (name === "customer_phone") {
      // Solo permite: +53, espacios y números
      let limpio = value.replace(/[^+\d\s]/g, "");
      // Asegura que siempre empiece con +53
      if (!limpio.startsWith("+53")) {
        limpio = "+53 " + value.replace(/[^0-9]/g, "");
      }
      // Limita a 10 dígitos después de +53 (8 números + prefijo)
      const soloNumeros = limpio.replace(/[^0-9]/g, "");
      if (soloNumeros.length > 11) return; // +53 (2) + 8 dígitos
      if (limpio && soloNumeros.replace("53", "").length > 8) {
        return; // No permite más de 8 dígitos
      }
      
      // Limpiar error cuando el usuario escribe
      setForm({ ...form, [name]: limpio });
      if (errors.customer_phone) {
        setErrors({ ...errors, customer_phone: null });
      }
      return;
    }
    
    setForm({ ...form, [name]: value });
    // Limpiar error cuando el usuario escribe
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  // Seleccionar fecha
  const handleDateChange = (date) => {
    setSelectedDate(date);
    const dateStr = date.toISOString().split("T")[0];
    setForm({ ...form, reservation_date: dateStr, reservation_time: "" });
    setSelectedTime("");
  };

  // Seleccionar hora
  const handleTimeChange = (time) => {
    setSelectedTime(time);
    setForm({ ...form, reservation_time: time });
  };

  // Enviar formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      // Scroll al primer error
      const firstError = Object.keys(errors)[0];
      if (firstError) {
        const element = document.querySelector(`[name="${firstError}"]`);
        if (element) element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    setLoading(true);
    setErrors({});
    
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: form.customer_name,
          customer_phone: form.customer_phone,
          party_size: parseInt(form.party_size),
          reservation_date: form.reservation_date,
          reservation_time: form.reservation_time,
          notes: form.notes
        })
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'RESTAURANTE_LLENO') {
          setErrors({ submit: '😞 Lo sentimos. No hay mesas disponibles para esa fecha y hora.' });
          setShowFullModal(true);
        } else {
          setErrors({ submit: data.error || 'Error al guardar la reservación. Intenta de nuevo.' });
        }
        return;
      }

      // Reserva exitosa - guardar mesa asignada si hay
      if (data.table_id) {
        setForm({ ...form, assigned_table: data.table_id });
      }
      setSuccess(true);
      setShowSuccessModal(true);
      
    } catch (err) {
      setErrors({ submit: 'Error de conexión. Intenta de nuevo.' });
    } finally {
      setLoading(false);
    }
  };

  // Generar días del calendario
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getMonthDays = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const days = [];
    
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate());
      days.push({ date, isPast });
    }
    return days;
  };

  if (showFullModal) {
    return (
      <main style={{ minHeight: "100vh", background: "#f5f0e8", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <div style={{ textAlign: "center", maxWidth: "400px", background: "white", padding: "40px", borderRadius: "16px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}>
          <div style={{ fontSize: "64px", marginBottom: "16px" }}>😔</div>
          <h2 style={{ fontSize: "28px", fontFamily: "Georgia, serif", color: "#8B5523", marginBottom: "16px" }}>Restaurante Lleno</h2>
          <p style={{ color: "#5c3516", marginBottom: "24px" }}>
            Lo sentimos. No hay mesas disponibles para la fecha y cantidad de personas seleccionadas.
          </p>
          <p style={{ color: "#5a7a3a", fontSize: "14px", marginBottom: "24px" }}>
            Prueba con otra fecha u horario diferente.
          </p>
          <button 
            onClick={() => { setShowFullModal(false); setSuccess(false); }} 
            style={{ padding: "12px 24px", background: "#5a7a3a", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "16px" }}
          >
            Intentar otra fecha
          </button>
        </div>
      </main>
    );
  }

  if (success && showSuccessModal) {
    return (
      <main style={{ minHeight: "100vh", background: "#f5f0e8", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <div style={{ textAlign: "center", maxWidth: "400px", background: "white", padding: "40px", borderRadius: "16px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}>
          <div style={{ fontSize: "64px", marginBottom: "16px" }}>🎉</div>
          <h2 style={{ fontSize: "28px", fontFamily: "Georgia, serif", color: "#8B5523", marginBottom: "16px" }}>¡Reservación Recibida!</h2>
          <p style={{ color: "#5c3516", marginBottom: "8px" }}>Gracias, <strong>{form.customer_name}</strong>.</p>
          <p style={{ color: "#5c3516", marginBottom: "24px", fontSize: "14px" }}>
            📱 Toca el botón para confirmar por WhatsApp
          </p>
          <p style={{ color: "#5a7a3a", fontWeight: 500, marginBottom: "12px" }}>
            📅 {form.reservation_date} a las {form.reservation_time} • 👥 {form.party_size} {form.party_size === 1 ? "persona" : "personas"}
          </p>
          {form.assigned_table && (
            <p style={{ color: "#8B5523", fontWeight: 600, marginBottom: "24px", padding: "8px 16px", background: "#FFF3E0", borderRadius: "8px", display: "inline-block" }}>
              🪑 Tu mesa: #{form.assigned_table}
            </p>
          )}
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <a 
              href={`https://wa.me/+5356147642?text=${encodeURIComponent(`¡Hola! 👋

Quiero confirmar mi reservación en VOYA Café:

📅 *Fecha:* ${form.reservation_date}
🕐 *Hora:* ${form.reservation_time}
👥 *Personas:* ${form.party_size}
${form.assigned_table ? `🪑 *Mesa:* ${form.assigned_table}` : ''}

🙋‍♂️ *Nombre:* ${form.customer_name}

¡Gracias! 😊`)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "14px 28px", background: "#25D366", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "16px", textDecoration: "none", fontWeight: 600 }}
            >
              📱 Confirmar por WhatsApp
            </a>
            <button 
              onClick={() => window.location.reload()} 
              style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "14px 28px", background: "#8B7355", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "16px", fontWeight: 600 }}
            >
              🔄 Nueva Reservación
            </button>
          </div>
        </div>
      </main>
    );
  }

  const monthDays = getMonthDays();
  const today = new Date();

  return (
    <main style={{ minHeight: "100vh", background: "#f5f0e8", paddingBottom: "80px" }}>
      <div style={{ background: "#e8dcc8", padding: "40px 20px", textAlign: "center", borderBottom: "1px solid #d4c4b0" }}>
        <h1 style={{ fontSize: "36px", fontFamily: "Georgia, serif", color: "#8B5523", marginBottom: "8px" }}>Reserva tu Mesa</h1>
        <p style={{ color: "#5c3516" }}>Asegura tu lugar para una experiencia especial</p>
      </div>
      
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))", gap: "24px" }}>
          {/* Selector de fecha */}
          <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
            <h3 style={{ fontSize: "20px", fontFamily: "Georgia, serif", color: "#8B5523", marginBottom: "16px" }}>
              📅 Selecciona tu fecha
            </h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px", textAlign: "center", marginBottom: "16px" }}>
              {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map(d => (
                <span key={d} style={{ fontSize: "12px", color: "#8B5523", fontWeight: 500 }}>{d}</span>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px" }}>
              {monthDays.map(({ date, isPast }, i) => {
                const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
                const isToday = date.toDateString() === today.toDateString();
                return (
                  <button
                    key={i}
                    disabled={isPast}
                    onClick={() => handleDateChange(date)}
                    style={{
                      padding: "10px",
                      border: isSelected ? "2px solid #5a7a3a" : isToday ? "2px solid #8B5523" : "1px solid #e0d5c5",
                      borderRadius: "8px",
                      background: isSelected ? "#5a7a3a" : isPast ? "#f5f5f5" : "white",
                      color: isSelected ? "white" : isPast ? "#ccc" : "#5c3516",
                      cursor: isPast ? "not-allowed" : "pointer",
                      fontSize: "14px",
                      fontWeight: isToday ? 600 : 400,
                      transition: "all 0.2s ease"
                    }}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
            {errors.reservation_date && (
              <p style={{ color: "#dc2626", fontSize: "12px", marginTop: "8px" }}>{errors.reservation_date}</p>
            )}
            
            {/* Selector de hora */}
            {selectedDate && (
              <div style={{ marginTop: "24px" }}>
                <h4 style={{ fontSize: "16px", color: "#8B5523", marginBottom: "12px" }}>🕐 Horario</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
                  {timeSlots.map(time => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => handleTimeChange(time)}
                      style={{
                        padding: "10px 8px",
                        border: selectedTime === time ? "2px solid #5a7a3a" : "1px solid #e0d5c5",
                        borderRadius: "8px",
                        background: selectedTime === time ? "#5a7a3a" : "#faf8f4",
                        color: selectedTime === time ? "white" : "#5c3516",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: selectedTime === time ? 600 : 400,
                        transition: "all 0.2s ease"
                      }}
                    >
                      {time}
                    </button>
                  ))}
                </div>
                {errors.reservation_time && (
                  <p style={{ color: "#dc2626", fontSize: "12px", marginTop: "8px" }}>{errors.reservation_time}</p>
                )}
              </div>
            )}
          </div>

          {/* Formulario */}
          <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
            <h3 style={{ fontSize: "20px", fontFamily: "Georgia, serif", color: "#8B5523", marginBottom: "20px" }}>
              📋 Detalles de la reservación
            </h3>
            
            <form ref={formRef} onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#8B5523", marginBottom: "6px" }}>
                  👤 Nombre *
                </label>
                <input
                  name="customer_name"
                  value={form.customer_name}
                  onChange={handleChange}
                  placeholder="Tu nombre completo"
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: errors.customer_name ? "2px solid #dc2626" : "1px solid #d4c4b0",
                    borderRadius: "8px",
                    fontSize: "14px"
                  }}
                />
                {errors.customer_name && (
                  <p style={{ color: "#dc2626", fontSize: "12px", marginTop: "4px" }}>{errors.customer_name}</p>
                )}
              </div>

<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#8B5523", marginBottom: "6px" }}>
                    📞 Teléfono *
                  </label>
                  <CubaPhoneInput
                    name="customer_phone"
                    value={form.customer_phone}
                    onChange={handleChange}
                    error={errors.customer_phone}
                    placeholder="+53 5XXXXXXX"
                  />
                </div>
                </div>

              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#8B5523", marginBottom: "6px" }}>
                  👥 Personas *
                </label>
                <select
                  name="party_size"
                  value={form.party_size}
                  onChange={handleChange}
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #d4c4b0",
                    borderRadius: "8px",
                    fontSize: "14px",
                    background: "white"
                  }}
                >
                  {[1,2,3,4,5,6,7,8,9,10].map(n => (
                    <option key={n} value={n}>{n} {n === 1 ? "persona" : "personas"}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#8B5523", marginBottom: "6px" }}>
                  📝 Notas especiales
                </label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Alergias, celebraciones..."
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #d4c4b0",
                    borderRadius: "8px",
                    fontSize: "14px",
                    resize: "vertical"
                  }}
                />
              </div>

              {errors.submit && (
                <p style={{ color: "#dc2626", fontSize: "14px", textAlign: "center" }}>{errors.submit}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "16px",
                  background: loading ? "#888" : "#5a7a3a",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: 600,
                  cursor: loading ? "not-allowed" : "pointer",
                  transition: "background 0.3s ease"
                }}
              >
                {loading ? "Enviando..." : "✓ Confirmar Reservación"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
