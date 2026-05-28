import { useState } from "react";
import { Download, FileSpreadsheet, FileText, X } from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function ExportOrders({ orders, dateRange }) {
  const [showModal, setShowModal] = useState(false);

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text("VOYA Café - Reporte de Pedidos", 14, 22);
    doc.setFontSize(10);
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString("es")}`, 14, 30);
    if (dateRange?.start && dateRange?.end) {
      doc.text(`Período: ${dateRange.start} - ${dateRange.end}`, 14, 36);
    }

    // Summary
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total || 0), 0);
    const pendingOrders = orders.filter(o => o.status === "pending").length;
    
    doc.setFontSize(12);
    doc.text(`Total de pedidos: ${totalOrders}`, 14, 48);
    doc.text(`Ingresos totales: $${totalRevenue.toFixed(2)}`, 14, 54);
    doc.text(`Pedidos pendientes: ${pendingOrders}`, 14, 60);

    // Table
    const tableData = orders.map(order => [
      order.order_number,
      order.customer_name || "Cliente",
      order.status,
      `$${parseFloat(order.total || 0).toFixed(2)}`,
      order.created_at ? new Date(order.created_at).toLocaleDateString("es") : "-"
    ]);

    autoTable(doc, {
      startY: 70,
      head: [["Pedido", "Cliente", "Estado", "Total", "Fecha"]],
      body: tableData,
      theme: "grid",
      headStyles: { fillColor: [74, 124, 89] },
      alternateRowStyles: { fillColor: [245, 240, 230] },
    });

    doc.save(`voya-pedidos-${new Date().toISOString().split("T")[0]}.pdf`);
    setShowModal(false);
  };

  const exportToExcel = () => {
    const data = orders.map(order => ({
      "Pedido": order.order_number,
      "Cliente": order.customer_name || "Cliente",
      "Teléfono": order.customer_phone || "",
      "Email": order.customer_email || "",
      "Estado": order.status,
      "Tipo": order.order_type,
      "Total": parseFloat(order.total || 0),
      "Notas": order.notes || "",
      "Fecha": order.created_at ? new Date(order.created_at).toISOString() : "",
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Pedidos");

    // Headers
    const headers = ["Pedido", "Cliente", "Teléfono", "Email", "Estado", "Tipo", "Total", "Notas", "Fecha"];
    ws.A1 = { t: "s", v: "Pedido" };
    ws.B1 = { t: "s", v: "Cliente" };
    ws.C1 = { t: "s", v: "Teléfono" };
    ws.D1 = { t: "s", v: "Email" };
    ws.E1 = { t: "s", v: "Estado" };
    ws.F1 = { t: "s", v: "Tipo" };
    ws.G1 = { t: "s", v: "Total" };
    ws.H1 = { t: "s", v: "Notas" };
    ws.I1 = { t: "s", v: "Fecha" };

    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, `voya-pedidos-${new Date().toISOString().split("T")[0]}.xlsx`);
    setShowModal(false);
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center gap-2 px-4 py-2 bg-voya-green text-white rounded-lg hover:bg-voya-green-dark transition-colors"
      >
        <Download size={18} /> Exportar
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-serif text-xl text-voya-brown">Exportar Pedidos</h3>
              <button onClick={() => setShowModal(false)} className="text-brown-400 hover:text-brown-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={exportToPDF}
                className="w-full flex items-center gap-3 p-4 border-2 border-beige-200 rounded-xl hover:border-voya-green hover:bg-voya-beige transition-colors"
              >
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <FileText className="text-red-500" size={20} />
                </div>
                <div className="text-left">
                  <p className="font-medium text-voya-brown">Exportar como PDF</p>
                  <p className="text-sm text-brown-400">Formato ideal para imprimir</p>
                </div>
              </button>

              <button
                onClick={exportToExcel}
                className="w-full flex items-center gap-3 p-4 border-2 border-beige-200 rounded-xl hover:border-voya-green hover:bg-voya-beige transition-colors"
              >
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <FileSpreadsheet className="text-green-600" size={20} />
                </div>
                <div className="text-left">
                  <p className="font-medium text-voya-brown">Exportar como Excel</p>
                  <p className="text-sm text-brown-400">Para análisis y reportes</p>
                </div>
              </button>
            </div>

            <p className="text-center text-sm text-brown-400 mt-4">
              {orders.length} pedidos
              {dateRange?.start && dateRange?.end && ` • ${dateRange.start} - ${dateRange.end}`}
            </p>
          </div>
        </div>
      )}
    </>
  );
}