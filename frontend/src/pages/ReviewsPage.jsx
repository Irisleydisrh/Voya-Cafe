import { useState } from "react";
import { useQuery } from "react-query";
import { Star } from "lucide-react";
import toast from "react-hot-toast";

export default function ReviewsPage() {
  const [nuevaResenia, setNuevaResenia] = useState({ 
    rating: 5, 
    comment: "",
    customer_name: "",
    customer_email: ""
  });
  const [enviando, setEnviando] = useState(false);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [filtroEstrellas, setFiltroEstrellas] = useState(0);
  const [errores, setErrores] = useState({});

  // Cargar reseñas aprobadas con auto-refresh cada 15s
  const { data: reseñas = [], isLoading: cargando, error, refetch } = useQuery(
    "public-reviews",
    () => fetch("/api/reviews?all=true").then(r => {
      if (!r.ok) throw new Error("Error al cargar reseñas");
      return r.json();
    }),
    { 
      refetchInterval: 15000,
      staleTime: 5000,
    }
  );

  const validarFormulario = () => {
    const nuevosErrores = {};
    
    // Validar nombre: solo letras y espacios, mínimo 2 caracteres
    const nombre = nuevaResenia.customer_name.trim();
    const soloLetrasRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    
    if (!nombre) {
      nuevosErrores.customer_name = "El nombre es requerido";
    } else if (!soloLetrasRegex.test(nombre)) {
      nuevosErrores.customer_name = "Solo se permiten letras";
    } else if (nombre.length < 2) {
      nuevosErrores.customer_name = "El nombre debe tener al menos 2 letras";
    }
    
    if (!nuevaResenia.comment.trim()) {
      nuevosErrores.comment = "El comentario es requerido";
    } else if (nuevaResenia.comment.trim().length < 5) {
      nuevosErrores.comment = "El comentario debe tener al menos 5 caracteres";
    }
    
    // Validar email si se proporciona
    if (nuevaResenia.customer_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nuevaResenia.customer_email)) {
      nuevosErrores.customer_email = "Email inválido";
    }
    
    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  // Handler para el input de nombre que filtra caracteres no válidos
  const handleNombreChange = (e) => {
    const valor = e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, "");
    setNuevaResenia({ ...nuevaResenia, customer_name: valor });
    if (errores.customer_name) {
      setErrores({ ...errores, customer_name: null });
    }
  };

  const enviarResenia = async () => {
    if (!validarFormulario()) {
      return;
    }
    
    setEnviando(true);
    try {
      // Construir payload SIN dish_id (no enviar la propiedad en absoluto)
      const payload = {
        rating: nuevaResenia.rating,
        comment: nuevaResenia.comment.trim(),
        customer_name: nuevaResenia.customer_name.trim()
      };
      
      // Solo agregar email si tiene contenido
      if (nuevaResenia.customer_email.trim()) {
        payload.customer_email = nuevaResenia.customer_email.trim();
      }
      
      console.log("📤 Enviando payload (sin dish_id):", JSON.stringify(payload));
      
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      
      console.log("📥 Response status:", response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.log("📥 Error response:", errorData);
        throw new Error(errorData.error || "Error al enviar");
      }
      
      const data = await response.json();
      console.log("📥 Success:", data);
      
      setNuevaResenia({ rating: 5, comment: "", customer_name: "", customer_email: "" });
      setMostrarFormulario(false);
      setErrores({});
      toast.success("¡Reseña enviada! Ahora espera aprobación del admin.");
      
      // Refrescar reseñas aprobadas
      refetch();
    } catch (err) {
      console.error("❌ Error:", err);
      toast.error(err.message || "Error al enviar la reseña");
    }
    setEnviando(false);
  };

  // Filtrar reseñas por estrellas
  const reseñasFiltradas = filtroEstrellas > 0 
    ? reseñas.filter(r => r.rating === filtroEstrellas)
    : reseñas;

  // Contador de reseñas por estrellas
  const contarPorEstrellas = (estrella) => reseñas.filter(r => r.rating === estrella).length;

  if (cargando) return <div className="pt-24 pb-12 text-center text-voya-brown">Cargando reseñas...</div>;
  if (error) return <div className="pt-24 pb-12 text-center text-red-500">Error: {error}</div>;

  const promedio = reseñas.length > 0
    ? (reseñas.reduce((sum, r) => sum + r.rating, 0) / reseñas.length).toFixed(1)
    : 0;

  return (
    <div className="pt-20 pb-12 max-w-4xl mx-auto px-4">
      <h1 className="text-4xl md:text-5xl font-serif text-center mb-4 text-voya-brown">
        Reseñas de Clientes
      </h1>
      
      {/* Promedio y distribución */}
      <div className="bg-white rounded-2xl shadow-md p-6 mb-8 border border-beige-200">
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Promedio grande */}
          <div className="text-center">
            <div className="text-6xl font-bold text-voya-green">{promedio}</div>
            <div className="flex justify-center gap-1 mb-2">
              {[1,2,3,4,5].map(s => (
                <Star key={s} size={24} className={s <= Math.round(promedio) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} />
              ))}
            </div>
            <p className="text-gray-500 text-sm">{reseñas.length} reseñas</p>
          </div>

          {/* Distribución por estrellas */}
          <div className="flex-1 space-y-2">
            {[5,4,3,2,1].map(estrella => (
              <button 
                key={estrella}
                onClick={() => setFiltroEstrellas(filtroEstrellas === estrella ? 0 : estrella)}
                className={`w-full flex items-center gap-2 p-2 rounded-lg transition-colors ${filtroEstrellas === estrella ? 'bg-voya-green text-white' : 'hover:bg-beige-50'}`}
              >
                <div className="flex items-center gap-1 w-16">
                  <span className={filtroEstrellas === estrella ? "text-white" : "text-yellow-400"}>{estrella}</span>
                  <Star size={14} className={filtroEstrellas === estrella ? "text-white fill-white" : "text-yellow-400 fill-yellow-400"} />
                </div>
                <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${filtroEstrellas === estrella ? 'bg-white' : 'bg-yellow-400'}`}
                    style={{ width: `${reseñas.length > 0 ? (contarPorEstrellas(estrella) / reseñas.length) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className={`text-sm w-8 ${filtroEstrellas === estrella ? 'text-white' : 'text-gray-500'}`}>
                  {contarPorEstrellas(estrella)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Filtro activo */}
        {filtroEstrellas > 0 && (
          <div className="mt-4 pt-4 border-t border-beige-200 flex items-center justify-between">
            <span className="text-sm text-brown-500">
              Mostrando reseñas con {filtroEstrellas} estrellas
            </span>
            <button 
              onClick={() => setFiltroEstrellas(0)}
              className="text-sm text-voya-green hover:underline"
            >
              Ver todas
            </button>
          </div>
        )}
      </div>

      {/* Botón para agregar reseña */}
      {!mostrarFormulario && (
        <div className="text-center mb-8">
          <button 
            onClick={() => setMostrarFormulario(true)}
            className="bg-voya-green text-white px-6 py-3 rounded-xl font-medium hover:bg-green-600 transition-colors inline-flex items-center gap-2"
          >
            <Star size={20} /> Escribir una reseña
          </button>
        </div>
      )}

      {/* Formulario de nueva reseña */}
      {mostrarFormulario && (
        <div className="bg-white rounded-xl p-6 shadow-md border border-beige-200 mb-8">
          <h3 className="font-serif text-xl text-voya-brown mb-4">Comparte tu experiencia en VOYA Café</h3>
          
          {/* Nombre */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-voya-brown mb-1">
              Tu Nombre *
            </label>
            <input
              type="text"
              value={nuevaResenia.customer_name}
              onChange={handleNombreChange}
              placeholder="Ej: Juan Perez"
              className={`w-full p-3 border rounded-lg ${errores.customer_name ? 'border-red-500' : 'border-beige-300'}`}
              maxLength={50}
            />
            {errores.customer_name && (
              <p className="text-red-500 text-sm mt-1">{errores.customer_name}</p>
            )}
          </div>
          
          {/* Email (opcional) */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-voya-brown mb-1">
              Tu Email <span className="text-gray-400">(opcional)</span>
            </label>
            <input
              type="email"
              value={nuevaResenia.customer_email}
              onChange={(e) => {
                setNuevaResenia({ ...nuevaResenia, customer_email: e.target.value });
                if (errores.customer_email) setErrores({ ...errores, customer_email: null });
              }}
              placeholder="tu@email.com"
              className={`w-full p-3 border rounded-lg ${errores.customer_email ? 'border-red-500' : 'border-beige-300'}`}
            />
            {errores.customer_email && (
              <p className="text-red-500 text-sm mt-1">{errores.customer_email}</p>
            )}
          </div>
          
          {/* Rating */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-voya-brown mb-1">
              Tu calificación
            </label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button 
                  key={star} 
                  type="button"
                  onClick={() => setNuevaResenia({ ...nuevaResenia, rating: star })}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star 
                    size={36} 
                    className={star <= nuevaResenia.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
                  />
                </button>
              ))}
            </div>
          </div>
          
          {/* Comentario */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-voya-brown mb-1">
              Tu experiencia *
            </label>
            <textarea
              value={nuevaResenia.comment}
              onChange={(e) => {
                setNuevaResenia({ ...nuevaResenia, comment: e.target.value });
                if (errores.comment) setErrores({ ...errores, comment: null });
              }}
              placeholder="¿Qué te pareció tu experiencia en VOYA Café? Cuéntanos más..."
              className={`w-full p-3 border rounded-lg resize-none ${errores.comment ? 'border-red-500' : 'border-beige-300'}`}
              rows={4}
            />
            {errores.comment && (
              <p className="text-red-500 text-sm mt-1">{errores.comment}</p>
            )}
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={enviarResenia}
              disabled={enviando}
              className="bg-voya-green text-white px-6 py-2 rounded-lg font-medium hover:bg-green-600 disabled:opacity-50 transition-colors"
            >
              {enviando ? "Enviando..." : "Publicar Reseña"}
            </button>
            <button 
              onClick={() => { 
                setMostrarFormulario(false); 
                setNuevaResenia({ rating: 5, comment: "", customer_name: "", customer_email: "" }); 
                setErrores({});
              }}
              className="text-brown-500 px-6 py-2 hover:underline"
            >
              Cancelar
            </button>
          </div>
          <p className="text-xs text-brown-400 mt-2">Tu reseña será visible después de ser aprobada</p>
        </div>
      )}

      {/* Lista de reseñas filtradas */}
      {reseñasFiltradas.length === 0 ? (
        <p className="text-center py-12 text-gray-500">
          {filtroEstrellas > 0 
            ? `No hay reseñas con ${filtroEstrellas} estrellas` 
            : "Aún no hay reseñas. ¡Sé el primero en compartir tu experiencia!"}
        </p>
      ) : (
        <div className="space-y-4">
          {reseñasFiltradas.map(reseña => (
            <div key={reseña.id} className="bg-white rounded-xl p-6 shadow-sm border border-beige-200">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="font-semibold text-voya-brown">{reseña.customerName}</span>
                  <div className="flex gap-0.5 mt-1">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} size={16} className={s <= reseña.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-gray-700">{reseña.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}