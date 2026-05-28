export default function AdminPreview() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-3xl text-voya-brown">Vista Previa del Sitio</h1>
        <p className="text-brown-500 text-sm">Así ve el cliente tu restaurante</p>
      </div>
      <div className="rounded-2xl overflow-hidden shadow-xl border-4 border-voya-beige" style={{ height: "calc(100vh - 180px)" }}>
        <div className="bg-voya-beige px-4 py-2 flex items-center gap-2 border-b border-beige-300">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <div className="flex-1 bg-white rounded-md px-3 py-1 text-xs text-brown-500 ml-2">
            🔒 voyacafe.com
          </div>
        </div>
        <iframe src="/" title="Vista Previa" className="w-full h-full border-0" />
      </div>
    </div>
  );
}
