import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { Star, Check, Trash2, Plus } from "lucide-react";
import api from "../../utils/api";
import toast from "react-hot-toast";

export default function AdminReviews() {
  const qc = useQueryClient();

  // Modal de eliminación
  const [deleteModal, setDeleteModal] = useState({ show: false, review: null, isPending: false });

  // Cargar reseñas desde el endpoint admin
  const { data: reseñas, isLoading, error, refetch } = useQuery("admin-reviews", 
    () => api.get("/admin/reviews").then(r => r.data),
    { refetchInterval: 10000 } // Actualiza cada 10 segundos
  );

  // Mutación para aprobar
  const approveMut = useMutation((id) => api.put(`/admin/reviews/${id}/approve`, {}), {
    onSuccess: () => {
      toast.success("Reseña aprobada");
      qc.invalidateQueries("admin-reviews");
    },
    onError: () => toast.error("Error al aprobar")
  });

  // Mutación para eliminar
  const deleteMut = useMutation((id) => api.delete(`/admin/reviews/${id}`), {
    onSuccess: () => {
      toast.success("Reseña eliminada");
      qc.invalidateQueries("admin-reviews");
      setDeleteModal({ show: false, review: null, isPending: false });
    },
    onError: () => {
      toast.error("Error al eliminar");
      setDeleteModal(prev => ({ ...prev, isPending: false }));
    }
  });

  // Abrir modal de confirmación
  const handleDeleteClick = (review) => {
    setDeleteModal({ show: true, review, isPending: false });
  };

  // Confirmar eliminación
  const handleConfirmDelete = () => {
    if (deleteModal.review) {
      setDeleteModal(prev => ({ ...prev, isPending: true }));
      deleteMut.mutate(deleteModal.review.id);
    }
  };

  // Cerrar modal
  const handleCloseDeleteModal = () => {
    setDeleteModal({ show: false, review: null, isPending: false });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-voya-beige">
        <div className="animate-spin w-8 h-8 border-4 border-voya-green border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-voya-beige">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error al cargar reseñas</p>
          <button onClick={() => refetch()} className="btn-primary">Reintentar</button>
        </div>
      </div>
    );
  }

  // Separar reseñas pendientes de las aprobadas
  const pendientes = reseñas?.filter(r => !r.approved) || [];
  const aprobadas = reseñas?.filter(r => r.approved) || [];

  return (
    <div className="space-y-6 p-6 bg-voya-beige min-h-screen">
      <h1 className="font-serif text-3xl text-voya-brown">Gestión de Reseñas</h1>
      
      {/* Reseñas Pendientes */}
      <div className="card p-6">
        <h2 className="font-serif text-xl text-voya-brown mb-4 flex items-center gap-2">
          <span className="w-3 h-3 bg-amber-500 rounded-full animate-pulse"></span>
          Reseñas Pendientes
          {pendientes.length > 0 && (
            <span className="bg-amber-500 text-white text-xs px-2 py-1 rounded-full">{pendientes.length}</span>
          )}
        </h2>
        
        {pendientes.length === 0 ? (
          <p className="text-brown-400 text-sm">No hay reseñas pendientes</p>
        ) : (
          <div className="space-y-4">
            {pendientes.map(reseña => (
              <div key={reseña.id} className="border border-amber-200 bg-amber-50 rounded-xl p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-voya-brown">{reseña.customerName}</span>
                      <div className="flex">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} size={16} className={s <= reseña.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />
                        ))}
                      </div>
                    </div>
                    <p className="text-brown-600 text-sm mb-2">{reseña.comment}</p>
                    <p className="text-xs text-brown-400">
                      {reseña.menuItem?.name || (reseña.menuItemId ? `Plato #${reseña.menuItemId}` : "Reseña general")}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button 
                      onClick={() => approveMut.mutate(reseña.id)}
                      disabled={approveMut.isLoading}
                      className="flex items-center gap-1 px-3 py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 disabled:opacity-50"
                    >
                      <Check size={16} /> Aprobar
                    </button>
                    <button 
                      onClick={() => deleteMut.mutate(reseña.id)}
                      disabled={deleteMut.isLoading}
                      className="flex items-center gap-1 px-3 py-2 bg-red-100 text-red-600 rounded-lg text-sm hover:bg-red-200 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reseñas Aprobadas */}
      <div className="card p-6">
        <h2 className="font-serif text-xl text-voya-brown mb-4 flex items-center gap-2">
          <Check size={20} className="text-green-500" />
          Reseñas Aprobadas
          {aprobadas.length > 0 && (
            <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">{aprobadas.length}</span>
          )}
        </h2>
        
        {aprobadas.length === 0 ? (
          <p className="text-brown-400 text-sm">No hay reseñas aprobadas todavía</p>
        ) : (
          <div className="space-y-4">
            {aprobadas.map(reseña => (
              <div key={reseña.id} className="border border-beige-200 bg-white rounded-xl p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-voya-brown">{reseña.customerName}</span>
                      <div className="flex">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} size={16} className={s <= reseña.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />
                        ))}
                      </div>
                      <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded">Aprobada</span>
                    </div>
                    <p className="text-brown-600 text-sm mb-2">{reseña.comment}</p>
                    <p className="text-xs text-brown-400">
                      {reseña.menuItem?.name || (reseña.menuItemId ? `Plato #${reseña.menuItemId}` : "Reseña general")}
                    </p>
                  </div>
                  <button 
                    onClick={() => handleDeleteClick(reseña)}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de confirmación de eliminación */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            {/* Header con gradiente marrón */}
            <div className="bg-gradient-to-r from-voya-brown to-voya-brown-dark px-6 py-5 text-center">
              <div className="text-4xl mb-2">🗑️</div>
              <h3 className="text-xl font-serif text-white font-semibold">Eliminar Reseña</h3>
            </div>
            
            {/* Contenido */}
            <div className="p-6 text-center">
              <p className="text-brown-600 mb-2">¿Estás seguro de que deseas eliminar esta reseña?</p>
              <p className="text-lg font-semibold text-voya-brown mb-1">
                "{deleteModal.review?.customerName}"
              </p>
              <p className="text-sm text-brown-500 mb-2">
                {deleteModal.review?.comment?.substring(0, 50)}...
              </p>
              <p className="text-xs text-red-500">Esta acción no se puede deshacer</p>
            </div>
            
            {/* Botones */}
            <div className="px-6 pb-6 flex flex-col gap-3">
              <button
                onClick={handleConfirmDelete}
                disabled={deleteModal.isPending}
                className="w-full py-3 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white rounded-xl font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {deleteModal.isPending ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Eliminando...
                  </>
                ) : (
                  <>
                    <Trash2 size={18} /> Eliminar
                  </>
                )}
              </button>
              <button
                onClick={handleCloseDeleteModal}
                disabled={deleteModal.isPending}
                className="w-full py-3 border-2 border-voya-brown text-voya-brown hover:bg-beige-50 rounded-xl font-semibold transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}