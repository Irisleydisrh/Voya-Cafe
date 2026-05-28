import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";

export default function MenuPage() {
  const [platos, setPlatos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const { addItem } = useCart();

  useEffect(() => {
    fetch("/api/menu")
      .then(res => res.json())
      .then(data => {
        setPlatos(data.data || []);
        setCargando(false);
      })
      .catch(err => {
        setError(err.message);
        setCargando(false);
      });
  }, []);

  const handleAddToCart = (plato) => {
    addItem({
      id: plato.id,
      name: plato.name,
      price: plato.price,
      description: plato.description
    });
  };

  if (cargando) return <div className="pt-24 pb-12 text-center text-voya-brown">Cargando menú...</div>;
  if (error) return <div className="pt-24 pb-12 text-center text-red-500">Error: {error}</div>;

  const porCategoria = platos.reduce((acc, plato) => {
    const cat = plato.categoryName || "Otros";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(plato);
    return acc;
  }, {});

  return (
    <div className="pt-20 pb-12 max-w-6xl mx-auto px-4">
      <h1 className="text-4xl md:text-5xl font-serif text-center mb-4 text-voya-brown dark:text-beige-100">
        Nuestro Menú
      </h1>
      <p className="text-center text-voya-brown/70 dark:text-beige-200 mb-10">
        {platos.length} platos disponibles
      </p>

      {Object.entries(porCategoria).map(([categoria, items]) => (
        <div key={categoria} className="mb-12">
          <h2 className="text-2xl font-serif text-voya-green dark:text-voya-green-light mb-6 border-b border-voya-brown/20 pb-2">
            {categoria}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map(plato => (
              <div key={plato.id} className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-md border border-beige-200 dark:border-gray-700 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-voya-brown dark:text-beige-100">{plato.name}</h3>
                  {plato.isFeatured && <span className="text-xs bg-voya-green text-white px-2 py-1 rounded-full">Especial</span>}
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 flex-1">{plato.description}</p>
                <div className="flex justify-between items-center mt-auto">
                  <div>
                    <span className="text-xl font-bold text-voya-green dark:text-voya-green-light">${plato.price}</span>
                    {plato.prepTimeMinutes && <span className="text-sm text-gray-400 ml-2">⏱ {plato.prepTimeMinutes} min</span>}
                  </div>
                  <button 
                    onClick={() => handleAddToCart(plato)}
                    className="bg-voya-green text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-voya-green-dark transition-colors"
                  >
                    + Agregar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}