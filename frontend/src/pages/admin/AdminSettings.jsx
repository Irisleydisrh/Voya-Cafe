import { useState, useEffect } from "react";
import { useQuery, useMutation } from "react-query";
import { Save } from "lucide-react";
import api from "../../utils/api";
import toast from "react-hot-toast";
export default function AdminSettings() {
  const { data: settings } = useQuery("settings", () => api.get("/settings").then(r => r.data));
  const [form, setForm] = useState({});

  useEffect(() => { if (settings) setForm(settings); }, [settings]);

  const saveMut = useMutation(
    (data) => api.put("/admin/settings", data),
    {
      onSuccess: (data) => { 
        toast.success("Configuración guardada"); 
        setForm(data.data || data); // update form with saved data
      },
      onError: () => toast.error("Error al guardar"),
    }
  );

  // Handler especial para el teléfono que normaliza el valor con +53
  const handlePhoneChange = (e) => {
    const value = e.target.value;
    // Asegurar que siempre tenga +53 al inicio
    let normalizedValue = value;
    if (!value.startsWith("+53")) {
      normalizedValue = "+53 " + value.replace(/[^0-9]/g, "");
    }
    setForm(f => ({...f, restaurant_phone: normalizedValue}));
  };

  const Field = ({ label, k, type = "text", placeholder = "" }) => (
    <div>
      <label className="block text-sm font-medium text-voya-brown mb-1">{label}</label>
      {type === "textarea" ? (
        <textarea className="input" rows={4} value={form[k] || ""} placeholder={placeholder}
          onChange={e => setForm(f => ({...f, [k]: e.target.value}))} />
      ) : (
        <input className="input" type={type} value={form[k] || ""} placeholder={placeholder}
          onChange={e => setForm(f => ({...f, [k]: e.target.value}))} />
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl text-voya-brown">Configuración</h1>
        <button onClick={() => saveMut.mutate(form)} disabled={saveMut.isLoading} className="btn-primary flex items-center gap-2">
          <Save size={16} /> {saveMut.isLoading ? "Guardando..." : "Guardar Cambios"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6 space-y-4">
          <h2 className="font-serif text-xl text-voya-brown">Información del Restaurante</h2>
          <Field label="Nombre" k="restaurant_name" />
          <Field label="Dirección" k="restaurant_address" />
          
          {/* Campo de teléfono especial con +53 fijo */}
          <div>
            <label className="block text-sm font-medium text-voya-brown mb-1.5">
              Teléfono
            </label>
            <input 
              type="tel" 
              className="input" 
              value={form.restaurant_phone || ""}
              onChange={handlePhoneChange}
              placeholder="+53 5XXXXXXX"
            />
          </div>
          
          <Field label="Email" k="restaurant_email" />
          <Field label="Número WhatsApp (sin +)" k="whatsapp_number" placeholder="5356147642" />
        </div>
        <div className="card p-6 space-y-4">
          <h2 className="font-serif text-xl text-voya-brown">Horarios y Redes</h2>
          <Field label="Horario Lunes-Viernes" k="hours_weekdays" placeholder="8:00 AM - 10:00 PM" />
          <Field label="Horario Fin de Semana" k="hours_weekend" placeholder="9:00 AM - 11:00 PM" />
          <Field label="URL de Instagram" k="instagram_url" />
          <Field label="Google Maps URL" k="google_maps_url" />
        </div>
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-serif text-xl text-voya-brown mb-4">Descripción del Restaurante</h2>
          <Field label="Texto de presentación" k="about_text" type="textarea" />
        </div>
      </div>
    </div>
  );
}
