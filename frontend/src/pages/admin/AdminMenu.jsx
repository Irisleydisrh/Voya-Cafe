import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "react-query";
import api from "../../utils/api";
import toast from "react-hot-toast";

// Iconos
const Plus = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);
const Trash2 = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
);
const Edit = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
);
const X = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);

export default function AdminMenu() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [platos, setPlatos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [platoEditando, setPlatoEditando] = useState(null);
  const [dark, setDark] = useState(false);
  const [eliminarModal, setEliminarModal] = useState({ show: false, plato: null });
  const [activeTab, setActiveTab] = useState("platos"); // "platos" | "categorias"

  const [form, setForm] = useState({
    category_id: "",
    name: "",
    description: "",
    price: "",
    is_featured: false,
    is_available: true,
    is_vegetarian: false,
    is_vegan: false,
    is_gluten_free: false,
    is_spicy: false,
    prep_time_minutes: 15,
  });
  const [guardando, setGuardando] = useState(false);
  const [errores, setErrores] = useState({});
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null);

  // Category form state
  const [categoryForm, setCategoryForm] = useState({ name: "", icon: "", displayOrder: 0, active: true });
  const [editingCategory, setEditingCategory] = useState(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [deleteCategoryModal, setDeleteCategoryModal] = useState({ show: false, category: null });

  // ========== REACT QUERY - CATEGORÍAS ==========
  const { data: categoriasData, isLoading: cargandoCategorias } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const res = await api.get('/admin/categories');
      return res.data;
    }
  });

  // Mutations
  const createCategoryMutation = useMutation({
    mutationFn: async (data) => {
      console.log("🔄 Mutation createCategory called with:", JSON.stringify(data, null, 2));
      
      // Hacer la request directamente y loguear la respuesta
      const response = await api.post('/admin/categories', data);
      console.log("✅ API Response status:", response.status);
      console.log("✅ API Response data:", JSON.stringify(response.data, null, 2));
      
      return response.data;
    },
    onSuccess: (data) => {
      console.log("🎉 Mutation onSuccess called with:", JSON.stringify(data, null, 2));
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error) => {
      console.error("❌ Mutation onError called:", error);
      console.error("❌ Error response:", error.response?.data);
      console.error("❌ Error status:", error.response?.status);
      toast.error("Error: " + (error.response?.data?.error || error.message));
    }
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await api.put(`/admin/categories/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error) => {
      console.error("❌ Mutation updateCategory error:", error);
      toast.error("Error: " + (error.response?.data?.error || error.message));
    }
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/admin/categories/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error) => {
      console.error("❌ Mutation deleteCategory error:", error);
      toast.error("Error: " + (error.response?.data?.error || error.message));
    }
  });

  const categorias = categoriasData || [];
  // ========== FIN REACT QUERY ==========

  // Validaciones
  const validarNombre = (valor) => /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(valor);
  const validarPrecio = (valor) => valor === "" || (/^\d+$/.test(valor) && parseFloat(valor) >= 0);
  const validarTiempo = (valor) => valor === "" || (/^\d+$/.test(valor) && parseInt(valor) >= 0);

  const handleChange = (campo, valor) => {
    let valorValido = valor;
    let error = "";
    
    if (campo === "name") {
      // Solo letras y espacios (sin números ni guiones)
      valorValido = valor.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, "");
      if (valor && !validarNombre(valorValido)) {
        error = "Solo letras permitidas";
      }
    } else if (campo === "price") {
      // Solo números positivos (quitar cualquier cosa que no sea número)
      valorValido = valor.replace(/[^\d.]/g, "");
      if (valor && !validarPrecio(valorValido)) {
        error = "Solo números positivos";
      }
      if (parseFloat(valorValido) < 0) {
        error = "No puede ser negativo";
      }
    } else if (campo === "prep_time_minutes") {
      // Solo números positivos
      valorValido = valor.replace(/[^\d]/g, "");
      if (valor && !validarTiempo(valorValido)) {
        error = "Solo números positivos";
      }
      if (parseInt(valorValido) < 0) {
        error = "No puede ser negativo";
      }
    }
    
    setForm(f => ({...f, [campo]: valorValido}));
    setErrores(e => ({...e, [campo]: error}));
  };

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));

    // Actualizar token
    const token = localStorage.getItem("voya_token");
    if (token) {
      api.defaults.headers.common["Authorization"] = "Bearer " + token;
    }

    if (!token) {
      navigate("/admin/login");
      return;
    }

    // Cargar datos - verificar estructura exacta de la respuesta
    api.get("/admin/menu")
    .then(res => {
      console.log("Admin menu response:", res.data);
      // Aceptar tanto res.data.data como res.data (depending on backend response)
      const platosData = res.data.data || res.data;
      setPlatos(Array.isArray(platosData) ? platosData : []);
    })
    .catch(err => console.error("Error loading menu:", err))
    .finally(() => {
      setCargando(false);
    });
  }, [navigate]);

  const abrirNuevoPlato = () => {
    setPlatoEditando(null);
    setForm({
      category_id: "",
      name: "",
      description: "",
      price: "",
      is_featured: false,
      is_available: true,
      is_vegetarian: false,
      is_vegan: false,
      is_gluten_free: false,
      is_spicy: false,
      prep_time_minutes: 15,
    });
    setShowModal(true);
  };

  const abrirEditarPlato = (plato) => {
    setPlatoEditando(plato);
    setForm({
      category_id: plato.category_id || "",
      name: plato.name || "",
      description: plato.description || "",
      price: plato.price || "",
      is_featured: plato.is_featured || false,
      is_available: plato.is_available !== false,
      is_vegetarian: plato.is_vegetarian || false,
      is_vegan: plato.is_vegan || false,
      is_gluten_free: plato.is_gluten_free || false,
      is_spicy: plato.is_spicy || false,
      prep_time_minutes: plato.prep_time_minutes || 15,
    });
    setShowModal(true);
  };

  const guardarPlato = async (e) => {
    e.preventDefault();
    
    // Validar antes de enviar
    const nuevosErrores = {};
    if (!form.name.trim()) {
      nuevosErrores.name = "Nombre requerido";
    } else if (!validarNombre(form.name)) {
      nuevosErrores.name = "Solo letras permitidas";
    }
    if (!form.price) {
      nuevosErrores.price = "Precio requerido";
    } else if (parseFloat(form.price) < 0) {
      nuevosErrores.price = "No puede ser negativo";
    }
    if (form.prep_time_minutes && parseInt(form.prep_time_minutes) < 0) {
      nuevosErrores.prep_time_minutes = "No puede ser negativo";
    }
    
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      toast.error("Corrige los errores antes de guardar");
      return;
    }
    
    setGuardando(true);
    
    try {
      // Convertir tipos y nombres de campos para Prisma (snake_case -> camelCase)
      const formData = {
        categoryId: form.category_id ? parseInt(form.category_id) : null,
        name: form.name,
        description: form.description,
        price: form.price ? parseFloat(form.price) : 0,
        prepTimeMinutes: form.prep_time_minutes ? parseInt(form.prep_time_minutes) : 15,
        isFeatured: form.is_featured === true || form.is_featured === "true",
        isAvailable: form.is_available !== false && form.is_available !== "false",
        isVegetarian: form.is_vegetarian === true || form.is_vegetarian === "true",
        isVegan: form.is_vegan === true || form.is_vegan === "true",
        isGlutenFree: form.is_gluten_free === true || form.is_gluten_free === "true",
        isSpicy: form.is_spicy === true || form.is_spicy === "true",
      };
      
      console.log("📤 Enviando plato:", JSON.stringify(formData, null, 2));
      
      if (platoEditando) {
        await api.put("/admin/menu/" + platoEditando.id, formData);
        toast.success("Plato actualizado");
      } else {
        await api.post("/admin/menu", formData);
        toast.success("Plato creado");
      }
      
      const res = await api.get("/admin/menu");
      const platosData = res.data.data || res.data;
      setPlatos(Array.isArray(platosData) ? platosData : []);
      setShowModal(false);
      setPlatoEditando(null);
    } catch (err) {
      console.error("❌ Error al guardar plato:", err);
      const errorMsg = err.response?.data?.error || err.message;
      toast.error("Error al guardar: " + errorMsg);
    }
    
    setGuardando(false);
  };

  const confirmarEliminar = (plato) => {
    setEliminarModal({ show: true, plato });
  };
  
const eliminarPlato = async () => {
    if (!eliminarModal.plato) return;
    const id = eliminarModal.plato.id;
    
    console.log("🗑️ Intentando eliminar plato id:", id);
    
    try {
      console.log("📤 Enviando DELETE /admin/menu/" + id);
      const response = await api.delete("/admin/menu/" + id);
      console.log("✅ Plato eliminado, response:", response.data);
      
      // Recargar la lista
      const res = await api.get("/admin/menu");
      const platosData = res.data.data || res.data;
      setPlatos(Array.isArray(platosData) ? platosData : []);
      setEliminarModal({ show: false, plato: null });
      toast.success("Plato eliminado");
    } catch (err) {
      console.error("❌ Error al eliminar plato:", err);
      console.error("❌ err.response:", err.response);
      const errorMsg = err.response?.data?.error || err.message;
      toast.error("Error al eliminar: " + errorMsg);
    }
  };

  // Similar para eliminar categoría
  const eliminarCategoria = async () => {
    if (!deleteCategoryModal.category) return;
    const id = deleteCategoryModal.category.id;
    
    console.log("🗑️ Intentando eliminar categoría id:", id);
    
    try {
      console.log("📤 Enviando DELETE /admin/categories/" + id);
      await deleteCategoryMutation.mutateAsync(id);
      console.log("✅ Categoría eliminada");
      
      setDeleteCategoryModal({ show: false, category: null });
      toast.success("Categoría eliminada");
    } catch (err) {
      console.error("❌ Error al eliminar categoría:", err);
      console.error("❌ err.response:", err.response);
      const errorMsg = err.response?.data?.error || err.message;
      toast.error("Error al eliminar: " + errorMsg);
    }
  };

  // ========== CATEGORY CRUD FUNCTIONS ==========
  const abrirNuevaCategoria = () => {
    setEditingCategory(null);
    setCategoryForm({ name: "", icon: "", displayOrder: 0, active: true });
    setShowCategoryModal(true);
  };

  const abrirEditarCategoria = (categoria) => {
    setEditingCategory(categoria);
    setCategoryForm({
      name: categoria.name || "",
      icon: categoria.icon || "",
      displayOrder: categoria.sortOrder || categoria.displayOrder || 0,
      active: categoria.active !== false
    });
    setShowCategoryModal(true);
  };

  const guardarCategoria = async (e) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) {
      toast.error("El nombre es requerido");
      return;
    }

    console.log("📤 guardarCategoria called");
    console.log("📤 categoryForm:", JSON.stringify(categoryForm, null, 2));
    
    try {
      if (editingCategory) {
        console.log("📤 Mode: UPDATE, id:", editingCategory.id);
        await updateCategoryMutation.mutateAsync({
          id: editingCategory.id,
          data: categoryForm
        });
        toast.success("Categoría actualizada");
      } else {
        console.log("📤 Mode: CREATE");
        const result = await createCategoryMutation.mutateAsync(categoryForm);
        console.log("📤 Create result:", JSON.stringify(result, null, 2));
        toast.success("Categoría creada");
      }
      setShowCategoryModal(false);
      setEditingCategory(null);
      setCategoryForm({ name: "", icon: "", displayOrder: 0, active: true });
    } catch (err) {
      console.error("❌ guardarCategoria error:", err);
      console.error("❌ err.response:", err.response);
      console.error("❌ err.response?.data:", err.response?.data);
      console.error("❌ err.message:", err.message);
      const errorMsg = err.response?.data?.error || err.message;
      toast.error("Error al guardar: " + errorMsg);
    }
  };

  const confirmarEliminarCategoria = (categoria) => {
    setDeleteCategoryModal({ show: true, category: categoria });
  };

  // ========== END CATEGORY CRUD ==========

  const platosFiltrados = platos.filter(p => {
    // Filtrar por búsqueda
    const matchesBusqueda = 
      p.name.toLowerCase().includes(busqueda.toLowerCase()) ||
      (p.categoryName && p.categoryName.toLowerCase().includes(busqueda.toLowerCase()));
    
    // Filtrar por categoría seleccionada
    const matchesCategoria = categoriaSeleccionada === null || 
      p.categoryId === categoriaSeleccionada;
    
    return matchesBusqueda && matchesCategoria;
  });

  const bgMain = dark ? "#111827" : "#f9fafb";
  const bgCard = dark ? "#1f2937" : "#ffffff";
  const textMain = dark ? "#f3f4f6" : "#1f2937";
  const textSec = dark ? "#9ca3af" : "#6b7280";
  const border = dark ? "#374151" : "#e5e7eb";
  const inputBg = dark ? "#374151" : "#ffffff";

  if (cargando) return (
    <div style={{display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px"}}>
      <div style={{color: dark ? "#e5e7eb" : "#8B5523", fontSize: "1.125rem"}}>Cargando...</div>
    </div>
  );

  if (error) return (
    <div style={{padding: "2rem", textAlign: "center", color: "#ef4444"}}>
      <p style={{fontWeight: "bold"}}>Error: {error}</p>
    </div>
  );

  return (
    <div style={{padding: "1.5rem", background: bgMain, minHeight: "100vh"}}>
      {/* Tabs */}
      <div style={{display: "flex", gap: "0.5rem", marginBottom: "1.5rem", borderBottom: "2px solid " + border, paddingBottom: "0.5rem"}}>
        <button
          onClick={() => setActiveTab("platos")}
          style={{
            padding: "0.75rem 1.5rem",
            borderRadius: "0.5rem 0.5rem 0 0",
            border: "none",
            background: activeTab === "platos" ? "#5a7a3a" : "transparent",
            color: activeTab === "platos" ? "white" : textSec,
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "1rem"
          }}
        >
          🍽️ Platos
        </button>
        <button
          onClick={() => setActiveTab("categorias")}
          style={{
            padding: "0.75rem 1.5rem",
            borderRadius: "0.5rem 0.5rem 0 0",
            border: "none",
            background: activeTab === "categorias" ? "#5a7a3a" : "transparent",
            color: activeTab === "categorias" ? "white" : textSec,
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "1rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}
        >
          📁 Categorías
          <span style={{
            background: activeTab === "categorias" ? "white" : "#5a7a3a",
            color: activeTab === "categorias" ? "#5a7a3a" : "white",
            padding: "0.125rem 0.5rem",
            borderRadius: "9999px",
            fontSize: "0.75rem",
            fontWeight: "600"
          }}>
            {categorias.length}
          </span>
        </button>
      </div>

      {activeTab === "platos" ? (
        <>
          <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem"}}>
            <h1 style={{fontSize: "1.875rem", fontWeight: "700", color: dark ? "#e5e7eb" : "#8B5523", fontFamily: "Georgia, serif"}}>
              Gestión del Menú
            </h1>
            <button onClick={abrirNuevoPlato} style={{
              padding: "0.5rem 1rem", borderRadius: "9999px", background: "#5a7a3a", color: "white",
              border: "none", cursor: "pointer", fontWeight: "500", fontSize: "0.875rem"
            }}>
              + Nuevo Plato
            </button>
          </div>

          <div style={{position: "relative", marginBottom: "1rem"}}>
            <input
              placeholder="Buscar platos..."
              value={busqueda}
              onChange={e => setBusqueda(e.target.value)}
              style={{
                width: "100%", padding: "0.75rem", borderRadius: "0.5rem",
                border: "1px solid " + border, background: inputBg, color: textMain
              }}
            />
          </div>
        </>
      ) : (
        <>
          <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem"}}>
            <h1 style={{fontSize: "1.875rem", fontWeight: "700", color: dark ? "#e5e7eb" : "#8B5523", fontFamily: "Georgia, serif"}}>
              Gestión de Categorías
            </h1>
            <button onClick={abrirNuevaCategoria} style={{
              padding: "0.5rem 1rem", borderRadius: "9999px", background: "#5a7a3a", color: "white",
              border: "none", cursor: "pointer", fontWeight: "500", fontSize: "0.875rem", display: "flex", alignItems: "center", gap: "0.5rem"
            }}>
              <Plus /> Nueva Categoría
            </button>
          </div>

          {cargandoCategorias ? (
            <div style={{display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem"}}>
              <span style={{color: textSec}}>Cargando categorías...</span>
            </div>
          ) : (
            <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem"}}>
              {categorias.map(cat => (
                <div key={cat.id} style={{
                  background: bgCard, borderRadius: "0.75rem", padding: "1.25rem", border: "1px solid " + border,
                  display: "flex", alignItems: "center", gap: "1rem"
                }}>
                  <div style={{
                    width: "3rem", height: "3rem", borderRadius: "0.5rem", background: "#e8dcc8",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem"
                  }}>
                    {cat.icon || "📁"}
                  </div>
                  <div style={{flex: 1}}>
                    <p style={{fontWeight: "600", color: dark ? "#e5e7eb" : "#8B5523", fontSize: "1.125rem"}}>{cat.name}</p>
                    <div style={{display: "flex", gap: "0.5rem", alignItems: "center", marginTop: "0.25rem"}}>
                      <span style={{
                        fontSize: "0.75rem",
                        padding: "0.125rem 0.5rem",
                        borderRadius: "9999px",
                        background: cat.active ? "#d1fae5" : "#fee2e2",
                        color: cat.active ? "#065f46" : "#991b1b"
                      }}>
                        {cat.active ? "Activa" : "Inactiva"}
                      </span>
                      <span style={{fontSize: "0.75rem", color: textSec}}>Orden: {cat.sortOrder || 0}</span>
                    </div>
                  </div>
                  <div style={{display: "flex", gap: "0.5rem"}}>
                    <button onClick={() => abrirEditarCategoria(cat)} title="Editar" style={{
                      padding: "0.5rem", borderRadius: "0.5rem", border: "1px solid " + border,
                      background: "transparent", cursor: "pointer", color: "#5a7a3a"
                    }}>
                      <Edit />
                    </button>
                    <button onClick={() => confirmarEliminarCategoria(cat)} title="Eliminar" style={{
                      padding: "0.5rem", borderRadius: "0.5rem", border: "1px solid #dc2626",
                      background: "transparent", cursor: "pointer", color: "#dc2626"
                    }}>
                      <Trash2 />
                    </button>
                  </div>
                </div>
              ))}
              {categorias.length === 0 && (
                <div style={{gridColumn: "1 / -1", textAlign: "center", padding: "3rem", color: textSec}}>
                  <p>No hay categorías aún</p>
                  <button onClick={abrirNuevaCategoria} style={{
                    marginTop: "1rem", padding: "0.5rem 1rem", borderRadius: "9999px",
                    background: "#5a7a3a", color: "white", border: "none", cursor: "pointer"
                  }}>
                    Crear primera categoría
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Solo mostrar menú de platos cuando está en la pestaña de platos */}
      {activeTab === "platos" && (
      <div style={{display: "grid", gridTemplateColumns: "280px 1fr", gap: "1.5rem"}}>
        <div style={{background: bgCard, borderRadius: "0.75rem", padding: "1rem", border: "1px solid " + border}}>
          <h3 style={{fontSize: "0.875rem", fontWeight: "600", color: dark ? "#e5e7eb" : "#8B5523", marginBottom: "0.75rem"}}>
            Categorías
          </h3>
          <div style={{display: "flex", flexDirection: "column", gap: "0.5rem"}}>
            <button 
              onClick={() => setCategoriaSeleccionada(null)}
              style={{
                padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "none", 
                background: categoriaSeleccionada === null ? "#5a7a3a" : "#e8dcc8",
                color: categoriaSeleccionada === null ? "white" : "#8B5523", 
                cursor: "pointer", textAlign: "left", fontSize: "0.875rem", fontWeight: categoriaSeleccionada === null ? "600" : "400"
              }}>
              📋 Todas las categorías
            </button>
            {categorias.map(cat => (
              <button 
                key={cat.id} 
                onClick={() => setCategoriaSeleccionada(cat.id)}
                style={{
                  padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "none", 
                  background: categoriaSeleccionada === cat.id ? "#5a7a3a" : "#e8dcc8",
                  color: categoriaSeleccionada === cat.id ? "white" : "#8B5523", 
                  cursor: "pointer", textAlign: "left", fontSize: "0.875rem",
                  fontWeight: categoriaSeleccionada === cat.id ? "600" : "400"
                }}>
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem"}}>
          {platosFiltrados.map(plato => (
            <div key={plato.id} style={{
              background: bgCard, borderRadius: "0.75rem", padding: "1rem", border: "1px solid " + border,
              display: "flex", gap: "0.75rem"
            }}>
              <div style={{
                width: "4rem", height: "4rem", borderRadius: "0.5rem", background: "#e8dcc8",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem"
              }}>
                {plato.category_icon || "?"}
              </div>
              
              <div style={{flex: 1}}>
                <p style={{fontWeight: "600", color: dark ? "#e5e7eb" : "#8B5523"}}>{plato.name}</p>
                <p style={{fontSize: "0.75rem", color: textSec}}>{plato.category_name}</p>
                <p style={{fontSize: "1rem", fontWeight: "700", color: "#5a7a3a", marginTop: "0.25rem"}}>
                  ${Number(plato.price).toFixed(2)}
                </p>
                <div style={{display: "flex", gap: "0.5rem", marginTop: "0.5rem"}}>
                  <button onClick={() => abrirEditarPlato(plato)} style={{cursor: "pointer"}}>Editar</button>
                  <button onClick={() => confirmarEliminar(plato)} style={{color: "#dc2626", cursor: "pointer"}}>Eliminar</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      )}

      {showModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 50,
          display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
        }}>
          <div style={{
            background: bgCard, borderRadius: "1rem", width: "100%", maxWidth: "32rem", maxHeight: "90vh",
            overflow: "auto"
          }}>
            <div style={{padding: "1.5rem", borderBottom: "1px solid " + border}}>
              <h2 style={{fontSize: "1.25rem", fontWeight: "600", color: textMain}}>
                {platoEditando ? "Editar Plato" : "Nuevo Plato"}
              </h2>
            </div>
            
            <form onSubmit={guardarPlato} style={{padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem"}}>
              <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem"}}>
                <div>
                  <label style={{display: "block", fontSize: "0.875rem", marginBottom: "0.25rem", color: textMain}}>Categoria *</label>
                  <select style={{width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid " + border, background: inputBg, color: textMain}} required value={form.category_id}
                    onChange={e => setForm(f => ({...f, category_id: e.target.value}))}>
                    <option value="">Seleccionar</option>
                    {categorias.map(c => (
                      <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{display: "block", fontSize: "0.875rem", marginBottom: "0.25rem", color: textMain}}>Nombre *</label>
                  <input style={{width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: errores.name ? "2px solid #ef4444" : "1px solid " + border, background: inputBg, color: textMain}} required placeholder="Nombre" value={form.name}
                    onChange={e => handleChange("name", e.target.value)} />
                  {errores.name && <p style={{color: "#ef4444", fontSize: "0.75rem", marginTop: "0.25rem"}}>{errores.name}</p>}
                </div>
              </div>
              
              <div>
                <label style={{display: "block", fontSize: "0.875rem", marginBottom: "0.25rem", color: textMain}}>Descripcion</label>
                <textarea style={{width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid " + border, background: inputBg, color: textMain, minHeight: "80px"}} value={form.description}
                  onChange={e => setForm(f => ({...f, description: e.target.value}))} />
              </div>
              
              <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem"}}>
                <div>
                  <label style={{display: "block", fontSize: "0.875rem", marginBottom: "0.25rem", color: textMain}}>Precio *</label>
                  <input style={{width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: errores.price ? "2px solid #ef4444" : "1px solid " + border, background: inputBg, color: textMain}} type="text" required placeholder="0.00" value={form.price}
                    onChange={e => handleChange("price", e.target.value)} />
                  {errores.price && <p style={{color: "#ef4444", fontSize: "0.75rem", marginTop: "0.25rem"}}>{errores.price}</p>}
                </div>
                <div>
                  <label style={{display: "block", fontSize: "0.875rem", marginBottom: "0.25rem", color: textMain}}>Tiempo (min)</label>
                  <input style={{width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: errores.prep_time_minutes ? "2px solid #ef4444" : "1px solid " + border, background: inputBg, color: textMain}} type="text" value={form.prep_time_minutes}
                    onChange={e => handleChange("prep_time_minutes", e.target.value)} />
                  {errores.prep_time_minutes && <p style={{color: "#ef4444", fontSize: "0.75rem", marginTop: "0.25rem"}}>{errores.prep_time_minutes}</p>}
                </div>
              </div>
              
              <button type="submit" disabled={guardando} style={{
                width: "100%", padding: "0.75rem", borderRadius: "9999px",
                background: "#5a7a3a", color: "white", border: "none", cursor: guardando ? "not-allowed" : "pointer",
                fontWeight: "500"
              }}>
                {guardando ? "Guardando..." : (platoEditando ? "Actualizar" : "Crear Plato")}
              </button>
              
              <button type="button" onClick={() => setShowModal(false)} style={{
                width: "100%", padding: "0.75rem", borderRadius: "9999px",
                border: "2px solid #8B5523", color: "#8B5523", background: "none", cursor: "pointer"
              }}>
                Cancelar
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmación de eliminación */}
      {eliminarModal.show && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100,
          display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
        }}>
          <div style={{
            background: "white", borderRadius: "1rem", width: "100%", maxWidth: "400px",
            overflow: "hidden", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)"
          }}>
            {/* Header */}
            <div style={{
              background: "linear-gradient(135deg, #8B5523 0%, #5c3516 100%)",
              padding: "1.5rem", textAlign: "center"
            }}>
              <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>⚠️</div>
              <h2 style={{ fontSize: "1.5rem", fontWeight: "600", color: "white", margin: 0 }}>
                Eliminar Plato
              </h2>
            </div>
            
            {/* Content */}
            <div style={{ padding: "1.5rem", textAlign: "center" }}>
              <p style={{ color: "#5c3516", fontSize: "1.125rem", marginBottom: "0.5rem" }}>
                ¿Estás seguro de que deseas eliminar?
              </p>
              <p style={{ color: "#8B5523", fontSize: "1.25rem", fontWeight: "600", marginBottom: "1rem" }}>
                "{eliminarModal.plato?.name}"
              </p>
              <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>
                Esta acción no se puede deshacer.
              </p>
            </div>
            
            {/* Buttons */}
            <div style={{ padding: "0 1.5rem 1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <button 
                onClick={() => eliminarPlato()}
                style={{
                  width: "100%", padding: "0.875rem", borderRadius: "9999px",
                  background: "#dc2626", color: "white", border: "none", cursor: "pointer",
                  fontWeight: "600", fontSize: "1rem"
                }}>
                🗑️ Eliminar
              </button>
              <button 
                onClick={() => setEliminarModal({ show: false, plato: null })}
                style={{
                  width: "100%", padding: "0.875rem", borderRadius: "9999px",
                  border: "2px solid #8B5523", color: "#8B5523", background: "none", cursor: "pointer",
                  fontWeight: "600", fontSize: "1rem"
                }}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCategoryModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 50,
          display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
        }}>
          <div style={{
            background: bgCard, borderRadius: "1rem", width: "100%", maxWidth: "28rem",
            overflow: "hidden"
          }}>
            <div style={{padding: "1.5rem", borderBottom: "1px solid " + border}}>
              <h2 style={{fontSize: "1.25rem", fontWeight: "600", color: textMain}}>
                {editingCategory ? "Editar Categoría" : "Nueva Categoría"}
              </h2>
            </div>

            <form onSubmit={guardarCategoria} style={{padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem"}}>
              <div>
                <label style={{display: "block", fontSize: "0.875rem", marginBottom: "0.25rem", color: textMain}}>Nombre *</label>
                <input
                  style={{width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid " + border, background: inputBg, color: textMain}}
                  required
                  placeholder="Nombre de la categoría"
                  value={categoryForm.name}
                  onChange={e => setCategoryForm(f => ({...f, name: e.target.value}))}
                />
              </div>

              <div>
                <label style={{display: "block", fontSize: "0.875rem", marginBottom: "0.25rem", color: textMain}}>Icono (emoji)</label>
                <input
                  style={{width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid " + border, background: inputBg, color: textMain}}
                  placeholder="Ej: ☕, 🍰, 🥗"
                  value={categoryForm.icon}
                  onChange={e => setCategoryForm(f => ({...f, icon: e.target.value}))}
                />
              </div>

              <div>
                <label style={{display: "block", fontSize: "0.875rem", marginBottom: "0.25rem", color: textMain}}>Orden</label>
                <input
                  type="number"
                  style={{width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid " + border, background: inputBg, color: textMain}}
                  placeholder="0"
                  value={categoryForm.displayOrder}
                  onChange={e => setCategoryForm(f => ({...f, displayOrder: parseInt(e.target.value) || 0}))}
                />
              </div>

              <div style={{display: "flex", alignItems: "center", gap: "0.5rem"}}>
                <input
                  type="checkbox"
                  id="active"
                  checked={categoryForm.active}
                  onChange={e => setCategoryForm(f => ({...f, active: e.target.checked}))}
                  style={{width: "1.25rem", height: "1.25rem"}}
                />
                <label htmlFor="active" style={{color: textMain, fontSize: "0.875rem"}}>Categoría activa</label>
              </div>

              <button type="submit" disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending} style={{
                width: "100%", padding: "0.75rem", borderRadius: "9999px",
                background: "#5a7a3a", color: "white", border: "none", cursor: "pointer",
                fontWeight: "500"
              }}>
                {createCategoryMutation.isPending || updateCategoryMutation.isPending
                  ? "Guardando..."
                  : (editingCategory ? "Actualizar" : "Crear Categoría")}
              </button>

              <button type="button" onClick={() => setShowCategoryModal(false)} style={{
                width: "100%", padding: "0.75rem", borderRadius: "9999px",
                border: "2px solid #8B5523", color: "#8B5523", background: "none", cursor: "pointer"
              }}>
                Cancelar
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Category Delete Confirmation Modal */}
      {deleteCategoryModal.show && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 100,
          display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem"
        }}>
          <div style={{
            background: "white", borderRadius: "1rem", width: "100%", maxWidth: "400px",
            overflow: "hidden", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)"
          }}>
            <div style={{
              background: "linear-gradient(135deg, #8B5523 0%, #5c3516 100%)",
              padding: "1.5rem", textAlign: "center"
            }}>
              <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>⚠️</div>
              <h2 style={{ fontSize: "1.5rem", fontWeight: "600", color: "white", margin: 0 }}>
                Eliminar Categoría
              </h2>
            </div>

            <div style={{ padding: "1.5rem", textAlign: "center" }}>
              <p style={{ color: "#5c3516", fontSize: "1.125rem", marginBottom: "0.5rem" }}>
                ¿Estás seguro de que deseas eliminar la categoría?
              </p>
              <p style={{ color: "#8B5523", fontSize: "1.25rem", fontWeight: "600", marginBottom: "1rem" }}>
                "{deleteCategoryModal.category?.name}"
              </p>
              <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>
                Los platos en esta categoría perderán su categoría asociada.
              </p>
            </div>

            <div style={{ padding: "0 1.5rem 1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <button
                onClick={eliminarCategoria}
                disabled={deleteCategoryMutation.isPending}
                style={{
                  width: "100%", padding: "0.875rem", borderRadius: "9999px",
                  background: "#dc2626", color: "white", border: "none", cursor: "pointer",
                  fontWeight: "600", fontSize: "1rem"
                }}>
                {deleteCategoryMutation.isPending ? "Eliminando..." : "🗑️ Eliminar"}
              </button>
              <button
                onClick={() => setDeleteCategoryModal({ show: false, category: null })}
                style={{
                  width: "100%", padding: "0.875rem", borderRadius: "9999px",
                  border: "2px solid #8B5523", color: "#8B5523", background: "none", cursor: "pointer",
                  fontWeight: "600", fontSize: "1rem"
                }}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}