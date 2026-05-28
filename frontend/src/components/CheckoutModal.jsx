import { useState } from "react";
import { useCart } from "../context/CartContext";
import api from "../utils/api";
import { CheckCircle } from "lucide-react";
export default function CheckoutModal({ open, onClose }) {
  const { items, total, clearCart } = useCart();
  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "+53 ",
    order_type: "domicilio",
    notes: "",
  });
const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [errores, setErrores] = useState({});

  const validarNombre = (valor) => /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(valor);

  const handleChange = (campo, valor) => {
    let error = "";

    if (campo === "customer_name") {
      const limpio = valor.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, "");
      if (limpio && !validarNombre(limpio)) error = "Solo letras";
      setForm((f) => ({ ...f, [campo]: limpio }));
      setErrores((e) => ({ ...e, [campo]: error }));
      return;
    }

    setForm((f) => ({ ...f, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: error }));
  };

  const handlePhoneChange = (e) => {
    const inputValue = e.target.value;
    
    // Solo permite: +53, espacios y números
    let limpio = inputValue.replace(/[^+\d\s]/g, "");
    
    // Asegura que siempre empiece con +53
    if (!limpio.startsWith("+53")) {
      limpio = "+53 " + inputValue.replace(/[^0-9]/g, "");
    }
    
    // Limita a 10 dígitos después de +53 (2 dígitos prefijo + 8 números)
    const soloNumeros = limpio.replace(/[^0-9]/g, "");
    if (soloNumeros.length > 11) return;
    
    // No permite más de 8 dígitos después de +53
    const digitosSinPrefijo = soloNumeros.replace(/^53/, "");
    if (digitosSinPrefijo.length > 8) return;
    
    setForm((f) => ({ ...f, customer_phone: limpio }));
    if (errores.customer_phone) {
      setErrores((e) => ({ ...e, customer_phone: null }));
    }
  };

  const buildWhatsAppMsg = () => {
    const itemsText = items
      .map((i) => `${i.name} x${i.qty} - $${(i.price * i.qty).toFixed(2)}`)
      .join("%0A");
    const tipo =
      form.order_type === "domicilio" ? "Domicilio" : "Recoger en local";
    const msg = `*Nuevo Pedido VOYA Café*%0A%0A*Cliente:* ${form.customer_name}%0A*Teléfono:* ${form.customer_phone}%0A*Tipo:* ${tipo}%0A*Total:* $${total.toFixed(2)}%0A%0A*Items:*%0A${itemsText}${form.notes ? `%0A%0A*Notas:* ${form.notes}` : ""}`;
    return `https://wa.me/5356147642?text=${msg}`;
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-beige-200 bg-voya-beige rounded-t-2xl">
          <h2 className="font-serif text-xl text-voya-brown">Confirmar Pedido</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-beige-200 text-brown-400 hover:text-brown-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center">
            <CheckCircle size={64} className="text-voya-green mx-auto mb-4" />
            <h3 className="text-2xl font-serif text-voya-brown mb-2">
              ¡Pedido enviado!
            </h3>
            <p className="text-brown-500 mb-2">Tu número de pedido es:</p>
            <div className="inline-block bg-beige-100 px-4 py-2 rounded-lg font-mono text-xl font-bold text-voya-brown mb-6">
              {success}
            </div>
            <p className="text-brown-500 text-sm mb-4">
              Confírmalo por WhatsApp para acelerar la confirmación
            </p>
            <a
              href={buildWhatsAppMsg()}
              target="_blank"
              rel="noreferrer"
              className="block w-full py-3 bg-voya-green text-white rounded-xl text-center font-medium hover:bg-voya-green-dark transition-colors mb-3"
            >
              📱 Confirmar por WhatsApp
            </a>
            <button
              onClick={() => {
                setSuccess(null);
                onClose();
              }}
              className="text-brown-400 hover:text-voya-brown text-sm"
            >
              Cerrar
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="p-5 flex flex-col gap-4"
          >
            {/* Resumen del pedido */}
            <div className="bg-beige-50 rounded-xl p-4 space-y-1">
              <p className="font-medium text-voya-brown text-sm mb-2">
                Resumen ({items.length} items)
              </p>
              {items.map((i) => (
                <div
                  key={i.id}
                  className="flex justify-between text-sm text-brown-600"
                >
                  <span>
                    {i.name} x{i.qty}
                  </span>
                  <span className="font-medium">
                    ${(i.price * i.qty).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-voya-brown pt-2 mt-2 border-t border-beige-200">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Nombre */}
            <div>
              <label className="block text-sm text-brown-500 mb-1.5">
                Nombre *
              </label>
              <input
                placeholder="Tu nombre"
                value={form.customer_name}
                onChange={(e) =>
                  handleChange("customer_name", e.target.value)
                }
                className={`input ${errores.customer_name ? "border-red-400 focus:border-red-400" : ""}`}
              />
              {errores.customer_name && (
                <p className="text-red-500 text-xs mt-1">
                  {errores.customer_name}
                </p>
              )}
            </div>

            {/* Teléfono */}
            <div>
              <label className="block text-sm text-brown-500 mb-1.5">
                Teléfono *
              </label>
              <input
                type="tel"
                placeholder="+53 5XXXXXXXX"
                value={form.customer_phone}
                onChange={handlePhoneChange}
                className={`input ${errores.customer_phone ? "border-red-400 focus:border-red-400" : ""}`}
              />
              <p className="text-xs text-brown-400 mt-1">
                Teléfono cubano (8 dígitos después de +53)
              </p>
              {errores.customer_phone && (
                <p className="text-red-500 text-xs mt-1">
                  {errores.customer_phone}
                </p>
              )}
            </div>

            {/* Tipo de pedido */}
            <div>
              <label className="block text-sm text-brown-500 mb-1.5">
                Tipo de pedido
              </label>
              <select
                value={form.order_type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, order_type: e.target.value }))
                }
                className="input"
              >
                <option value="domicilio">🏠 Domicilio</option>
                <option value="pickup">📦 Recoger en el local</option>
              </select>
            </div>

            {/* Aviso Domicilio */}
            {form.order_type === "domicilio" && (
              <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <p className="font-semibold text-amber-800 text-sm">
                      Costo de envío no incluido
                    </p>
                    <p className="text-amber-700 text-xs mt-1 leading-relaxed">
                      El domicilio se cobra <strong>aparte</strong> del pedido. El costo se confirmará al confirmar tu pedido por WhatsApp.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Notas */}
            <div>
              <label className="block text-sm text-brown-500 mb-1.5">
                Notas
              </label>
              <textarea
                placeholder="Indicaciones, alergias..."
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
                rows={2}
                className="input resize-none"
              />
            </div>

            {/* Error submit */}
            {errores.submit && (
              <p className="text-red-500 text-sm text-center">
                {errores.submit}
              </p>
            )}

            {/* Botón submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-voya-green text-white rounded-xl font-medium text-base hover:bg-voya-green-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Enviando..." : "Confirmar Pedido"}
            </button>

            {/* WhatsApp */}
            <p className="text-center text-xs text-brown-400">
              Al confirmar, se abrirá WhatsApp para confirmar tu pedido
            </p>
          </form>
        )}
      </div>
    </div>
  );
}