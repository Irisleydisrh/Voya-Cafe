import { useState } from "react";

/**
 * Componente reutilizable para campo de teléfono cubano
 * - Prefijo +53 fijo
 * - Solo acepta números después del prefijo
 * - Máximo 8 dígitos
 */
export default function CubaPhoneInput({ 
  name,
  value = "+53 ",
  onChange,
  placeholder = "+53 5XXXXXXX",
  error = null,
  label = "Teléfono",
  required = false,
  className = "",
  style = {}
}) {
  const handleChange = (e) => {
    const inputValue = e.target.value;
    
    // Solo permite: +53, espacios y números
    let limpio = inputValue.replace(/[^+\d\s]/g, "");
    
    // Asegura que siempre empiece con +53
    if (!limpio.startsWith("+53")) {
      limpio = "+53 " + inputValue.replace(/[^0-9]/g, "");
    }
    
    // Limita a 10 dígitos después de +53 (2 dígitos prefijo + 8 números)
    const soloNumeros = limpio.replace(/[^0-9]/g, "");
    if (soloNumeros.length > 11) return; // +53 (2) + 8 dígitos
    
    // No permite más de 8 dígitos después de +53
    const digitosSinPrefijo = soloNumeros.replace(/^53/, "");
    if (digitosSinPrefijo.length > 8) return;
    
    // Notificar al componente padre
    onChange({ target: { name, value: limpio } });
  };

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-voya-brown mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        type="tel"
        name={name}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        className={`input ${error ? "border-red-400 focus:border-red-400" : ""}`}
        style={style}
      />
      {error && (
        <p className="text-red-500 text-xs mt-1">{error}</p>
      )}
    </div>
  );
}