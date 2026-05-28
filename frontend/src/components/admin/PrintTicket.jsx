import { useRef } from "react";
import { motion } from "framer-motion";
import { Printer, X } from "lucide-react";

export default function PrintTicket({ order, onClose }) {
  const printRef = useRef();

  const handlePrint = () => {
    const printContent = printRef.current;
    const printWindow = window.open("", "_blank");
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Ticket VOYA Café - ${order.order_number}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Courier New', monospace; padding: 20px; width: 280px; }
            .header { text-align: center; margin-bottom: 20px; }
            .logo { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
            .divider { border-top: 1px dashed #333; margin: 15px 0; }
            .item { display: flex; justify-content: space-between; margin: 5px 0; }
            .item-name { flex: 1; }
            .item-price { margin-left: 10px; }
            .total { font-size: 18px; font-weight: bold; margin-top: 15px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; }
            .date { color: #666; margin-top: 5px; }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="bg-white rounded-2xl max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-beige-200 bg-voya-beige">
          <h3 className="font-serif text-lg text-voya-brown">Ticket de Pedido</h3>
          <button onClick={onClose} className="text-brown-400 hover:text-brown-600">
            <X size={20} />
          </button>
        </div>

        {/* Preview */}
        <div className="p-6">
          <div ref={printRef} className="bg-white border border-gray-200 p-4 rounded-lg font-mono text-sm">
            <div className="header">
              <div className="logo">☕ VOYA Café</div>
              <p className="text-xs text-gray-500">Pedido #${order.order_number}</p>
            </div>
            
            <div className="divider" />
            
            <div className="items">
              {order.items?.map((item, i) => (
                <div key={i} className="item">
                  <span className="item-name">{item.quantity}x {item.item_name}</span>
                  <span className="item-price">${parseFloat(item.subtotal).toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            <div className="divider" />
            
            <div className="item">
              <span>Subtotal</span>
              <span>${parseFloat(order.subtotal).toFixed(2)}</span>
            </div>
            
            <div className="total">
              <div className="item">
                <span>TOTAL</span>
                <span>${parseFloat(order.total).toFixed(2)}</span>
              </div>
            </div>
            
            <div className="divider" />
            
            <div className="footer">
              <p>¡Gracias por tu preferencia! 🙏</p>
              <p className="date">{new Date(order.created_at).toLocaleString("es")}</p>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-beige-200 flex gap-3">
          <button onClick={onClose} className="flex-1 btn-outline">
            Cerrar
          </button>
          <button onClick={handlePrint} className="flex-1 btn-primary flex items-center justify-center gap-2">
            <Printer size={18} /> Imprimir
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}