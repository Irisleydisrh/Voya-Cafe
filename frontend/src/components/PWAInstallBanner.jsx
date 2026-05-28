import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";

export default function PWAInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Only run on client
    if (typeof window === "undefined") return;

    // Check if already installed
    const isInstalled = window.matchMedia("(display-mode: standalone)").matches;
    if (isInstalled) return;

    // Listen for beforeinstallprompt
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      
      // Show banner after a delay (don't show immediately)
      setTimeout(() => {
        setShowBanner(true);
      }, 3000);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === "accepted") {
      setShowBanner(false);
    }
    
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    // Don't show again for this session
    sessionStorage.setItem("pwa_banner_dismissed", "true");
  };

  // Don't show if already dismissed this session
  if (sessionStorage.getItem("pwa_banner_dismissed")) return null;

  if (!showBanner || !deferredPrompt) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-80">
      <div className="bg-white rounded-xl shadow-2xl p-4 border-2 border-voya-green animate-slide-up">
        <button 
          onClick={handleDismiss}
          className="absolute top-2 right-2 p-1 text-gray-400 hover:text-gray-600"
        >
          <X size={16} />
        </button>
        
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 bg-voya-green rounded-xl flex items-center justify-center flex-shrink-0">
            <Download className="text-white" size={24} />
          </div>
          
          <div className="flex-1">
            <h3 className="font-semibold text-voya-brown text-sm">Instalar VOYA Café</h3>
            <p className="text-xs text-gray-500 mt-1">
              Añade la app a tu pantalla de inicio para acceso rápido
            </p>
            
            <button 
              onClick={handleInstall}
              className="mt-3 w-full bg-voya-green text-white text-sm font-medium py-2 px-4 rounded-lg hover:bg-green-600 transition-colors"
            >
              Instalar App
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}