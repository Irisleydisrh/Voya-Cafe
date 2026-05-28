import { useState } from "react";
import { useCart } from "../context/CartContext";
import CheckoutModal from "./CheckoutModal";

export default function CartDrawer({ open, onClose }) {
  const { items, removeItem, updateQty, total, count } = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const buildWhatsAppMsg = () => {
    const itemsText = items
      .map((i) => `${i.name} x${i.qty} - $${(i.price * i.qty).toFixed(2)}`)
      .join("%0A");
    const msg = `*Nuevo Pedido VOYA Café*%0A%0A*Total:* $${total.toFixed(2)}%0A%0A*Items:*%0A${itemsText}`;
    return `https://wa.me/5356147642?text=${msg}`;
  };

  if (!open) return null;

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/40 z-[50]"
      />

      {/* Drawer */}
      <aside className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[51] flex flex-col shadow-[-4px_0_20px_rgba(0,0,0,0.15)]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-beige-200 bg-voya-beige">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🛒</span>
            <h2 className="text-xl text-voya-brown font-serif">Mi Pedido</h2>
            <span className="bg-voya-green text-white text-xs px-2 py-0.5 rounded-full">
              {count} items
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-beige-200 text-brown-400 hover:text-brown-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="text-center py-10 px-5 text-brown-500">
              <span className="text-5xl block mb-4 opacity-30">🛒</span>
              <p className="font-medium">Tu pedido está vacío</p>
              <p className="text-sm mt-1">Explora nuestro menú y agrega algo delicioso</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 bg-beige-50 rounded-xl p-3 mb-3"
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-14 h-14 rounded-lg object-cover"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-voya-brown text-sm truncate">
                    {item.name}
                  </p>
                  <p className="text-voya-green font-semibold text-sm">
                    ${(item.price * item.qty).toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQty(item.id, item.qty - 1)}
                    className="w-7 h-7 rounded-full border-none bg-beige-200 cursor-pointer flex items-center justify-center text-voya-brown font-bold text-sm hover:bg-beige-300 transition-colors"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-bold text-sm">
                    {item.qty}
                  </span>
                  <button
                    onClick={() => updateQty(item.id, item.qty + 1)}
                    className="w-7 h-7 rounded-full border-none bg-beige-200 cursor-pointer flex items-center justify-center text-voya-brown font-bold text-sm hover:bg-beige-300 transition-colors"
                  >
                    +
                  </button>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="ml-1 border-none bg-transparent text-red-400 cursor-pointer hover:text-red-600 text-sm"
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-5 border-t border-beige-200 bg-voya-beige">
            <div className="flex justify-between text-lg font-bold text-voya-brown mb-4">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <button
              onClick={() => setCheckoutOpen(true)}
              className="w-full py-3.5 bg-voya-green text-white border-none rounded-lg text-base font-medium cursor-pointer mb-3 hover:bg-voya-green-dark transition-colors"
            >
              Confirmar Pedido
            </button>
            <a
              href={buildWhatsAppMsg()}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 border-2 border-green-500 rounded-full text-green-500 font-medium hover:bg-green-500 hover:text-white transition-all no-underline"
            >
              <span>📱</span> Pedir por WhatsApp
            </a>
          </div>
        )}
      </aside>
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </>
  );
}