import { useState, useEffect, useRef } from "react";
import { useQuery } from "react-query";
import api from "../utils/api";
import logo from "../assets/voya_logo.jpg";
import img1 from "../assets/SaveClip.App_650394375_17892920340428436_1387053391283006403_n.jpg";
import img2 from "../assets/SaveClip.App_638867250_17889639102428436_9102613436165711441_n.jpg";
import img3 from "../assets/612228549_18066777422625081_3368132320180374470_n.jpg";
import img4 from "../assets/640292325_17889639111428436_6837291427838606583_n.jpg";
import img5 from "../assets/625986929_17887225005428436_6403675962549670189_n.jpg";
import img6 from "../assets/626508029_17879728398464412_5360616274110587487_n.jpg";

const instagramPosts = [
  { id: 1, image: img1, likes: 324 },
  { id: 2, image: img2, likes: 256 },
  { id: 3, image: img3, likes: 189 },
  { id: 4, image: img4, likes: 312 },
  { id: 5, image: img5, likes: 145 },
  { id: 6, image: img6, likes: 278 },
];

const values = [
  { emoji: "☕", title: "El Mejor Café", text: "Granos seleccionados, tostado artesanal" },
  { emoji: "🍵", title: "Bebidas Especiales", text: "Lattes, smoothies y tés artesanales" },
  { emoji: "🥐", title: "Snacks & Panadería", text: "Croissants, muffins y más" },
  { emoji: "💚", title: "Momentos Compartidos", text: "El lugar perfecto para conectar" },
  { emoji: "☕", title: "Café de Especialidad", text: "Granos seleccionados de las mejores regiones" },
  { emoji: "😌", title: "Ambiente Acogedor", text: "Un espacio para relajarte y disfrutar" },
];

// Hook para animaciones al hacer scroll
function useOnScreen(ref, threshold = 0.1) {
  const [isIntersecting, setIntersecting] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIntersecting(entry.isIntersecting),
      { threshold }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return isIntersecting;
}

// Componente con animación fade-in
function AnimatedSection({ children, delay = 0 }) {
  const ref = useRef(null);
  const isVisible = useOnScreen(ref, 0.1);
  
  return (
    <div 
      ref={ref}
      style={{ 
        opacity: isVisible ? 1 : 0, 
        transform: isVisible ? "translateY(0)" : "translateY(30px)",
        transition: `opacity 0.6s ease-out ${delay}s, transform 0.6s ease-out ${delay}s`
      }}
    >
      {children}
    </div>
  );
}

// Card con hover animation
function AnimatedCard({ children, delay = 0 }) {
  const ref = useRef(null);
  const isVisible = useOnScreen(ref, 0.1);
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <div 
      ref={ref}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: [
          isVisible ? "translateY(0) scale(1)" : "translateY(30px) scale(0.95)",
          isHovered ? "translateY(-8px) scale(1.02)" : null
        ].filter(Boolean).join(" "),
        transition: `all 0.4s ease-out ${delay}s`,
        ...children.props.style
      }}
    >
      {children}
    </div>
  );
}

export default function AboutPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  // Fetch settings for Google Maps
  const { data: settings } = useQuery(
    "public-settings",
    () => api.get("/settings").then(r => r.data),
    { staleTime: 60000 }
  );

  // Get Google Maps URL - handle both embed URLs and address strings
  const getGoogleMapsEmbedUrl = () => {
    const mapsUrl = settings?.googleMapsUrl || settings?.google_maps_url || "";
    if (!mapsUrl) return "";
    // If it's already an embed URL, use it directly
    if (mapsUrl.includes("maps/embed") || mapsUrl.includes("google.com/maps")) {
      return mapsUrl;
    }
    // Otherwise, treat it as an address and construct embed URL
    return `https://www.google.com/maps?q=${encodeURIComponent(mapsUrl)}&output=embed`;
  };

  const googleMapsEmbedUrl = getGoogleMapsEmbedUrl();
  const restaurantAddress = settings?.restaurantAddress || settings?.restaurant_address || "Juan Delgado 255, Havana, Cuba";

  const handleSubmit = (e) => {
    e.preventDefault();
    window.open("https://www.instagram.com/voyacafe?igsh=YnR1OXQ2aW8zbzUx", "_blank");
  };

  return (
    <main style={{ minHeight: "100vh", background: "#f5f0e8", paddingBottom: "80px" }}>
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .img-hover:hover {
          transform: scale(1.1);
          opacity: 1 !important;
        }
        .btn-hover:hover {
          transform: scale(1.05);
          box-shadow: 0 4px 15px rgba(90, 122, 58, 0.4);
        }
      `}</style>
      
      <div style={{ background: "#e8dcc8", padding: "40px 20px", textAlign: "center", borderBottom: "1px solid #d4c4b0" }}>
        <h1 style={{ fontSize: "36px", fontFamily: "Georgia, serif", color: "#8B5523", marginBottom: "8px" }}>Nuestra Historia</h1>
        <p style={{ color: "#5c3516" }}>Conoce quiénes somos y qué nos inspira</p>
      </div>
      
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "60px 20px" }}>
        {/* Intro */}
        <AnimatedSection delay={0}>
          <div style={{ textAlign: "center", marginBottom: "60px" }}>
            <img 
              src={logo} 
              alt="VOYA" 
              style={{ 
                width: "96px", 
                height: "96px", 
                margin: "0 auto 24px", 
                borderRadius: "50%",
                animation: "float 3s ease-in-out infinite"
              }} 
            />
            <h2 style={{ fontSize: "30px", fontFamily: "Georgia, serif", color: "#8B5523", marginBottom: "16px" }}>Bienvenido a VOYA Café</h2>
            <p style={{ color: "#5c3516", lineHeight: 1.6, fontSize: "18px", maxWidth: "600px", margin: "0 auto" }}>
              Donde cada taza cuenta una historia y cada momento se convierte en memoria.
            </p>
          </div>
        </AnimatedSection>

        {/* Values */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "24px", marginBottom: "60px" }}>
          {values.map((v, i) => (
            <AnimatedCard key={i} delay={i * 0.1}>
              <div 
                style={{ 
                  background: "white", 
                  padding: "24px", 
                  borderRadius: "12px", 
                  textAlign: "center", 
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                  cursor: "pointer"
                }}
              >
                <div style={{ fontSize: "36px", marginBottom: "16px", animation: `pulse ${2 + i * 0.5}s ease-in-out infinite ${i * 0.2}s` }}>{v.emoji}</div>
                <h3 style={{ fontSize: "20px", fontFamily: "Georgia, serif", color: "#8B5523", marginBottom: "8px" }}>{v.title}</h3>
                <p style={{ color: "#5c3516", fontSize: "14px" }}>{v.text}</p>
              </div>
            </AnimatedCard>
          ))}
        </div>

        {/* Can To Go */}
        <AnimatedSection delay={0.2}>
          <div style={{ background: "white", padding: "32px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)", marginBottom: "24px" }}>
            <h3 style={{ fontSize: "28px", fontFamily: "Georgia, serif", color: "#8B5523", marginBottom: "16px", textAlign: "center" }}>
              ¿Sabías de la experiencia Can To Go? 🥤✨
            </h3>
            <div>
              <p style={{ color: "#5c3516", fontSize: "16px", lineHeight: 1.6, textAlign: "center" }}>
                Ahora puedes venir a vivirla en VOYA Café, donde encontrarás bebidas especiales, refrescantes y listas para llevar, pensadas para acompañarte a donde vayas.
              </p>
            </div>
          </div>
        </AnimatedSection>

        {/* Nuestra Historia */}
        <AnimatedSection delay={0.3}>
          <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
            <h3 style={{ fontSize: "24px", fontFamily: "Georgia, serif", color: "#8B5523", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ color: "#5a7a3a" }}>📅</span> Nuestra Historia
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <p style={{ color: "#8B5523", fontWeight: 500, marginBottom: "4px" }}>2026</p>
                <p style={{ color: "#5c3516", fontSize: "14px" }}>VOYA Café nace con la visión de crear un espacio donde el café de calidad se encuentra con la calidez humana.</p>
              </div>
              <div>
                <p style={{ color: "#8B5523", fontWeight: 500, marginBottom: "4px" }}>Hoy</p>
                <p style={{ color: "#5c3516", fontSize: "14px" }}>Somos un referente en La Habana, ofreciendo la mejor experiencia de café en un ambiente acogedor.</p>
              </div>
            </div>
            <a 
              href={googleMapsEmbedUrl || "https://www.google.com/maps"}
              target="_blank" 
              rel="noreferrer"
              className="btn-hover"
              style={{ 
                display: "inline-flex", 
                alignItems: "center", 
                gap: "8px", 
                marginTop: "16px", 
                padding: "10px 20px", 
                background: "#5a7a3a", 
                color: "white", 
                borderRadius: "8px", 
                textDecoration: "none", 
                fontSize: "14px",
                transition: "all 0.3s ease"
              }}
            >
              📍 Ver ubicación en Google Maps
            </a>
            
            {/* Google Maps Embed */}
            {googleMapsEmbedUrl ? (
              <div style={{ marginTop: "20px", borderRadius: "12px", overflow: "hidden" }}>
                <iframe 
                  src={googleMapsEmbedUrl}
                  width="100%" 
                  height="350" 
                  style={{ border: 0 }} 
                  allowFullScreen 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Ubicación de VOYA Café"
                />
              </div>
            ) : (
              <div style={{ marginTop: "20px", padding: "24px", background: "#f5f0e8", borderRadius: "12px", textAlign: "center" }}>
                <div style={{ fontSize: "32px", marginBottom: "8px" }}>📍</div>
                <p style={{ color: "#5c3516", fontSize: "16px", fontWeight: 500 }}>Visítanos</p>
                <p style={{ color: "#8B5523", fontSize: "14px" }}>{restaurantAddress}</p>
              </div>
            )}
          </div>
        </AnimatedSection>

        {/* Instagram Feed */}
        <AnimatedSection delay={0.4}>
          <div style={{ marginBottom: "60px", marginTop: "60px" }}>
            <h3 style={{ fontSize: "24px", fontFamily: "Georgia, serif", color: "#8B5523", textAlign: "center", marginBottom: "24px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
              📷 @voyacafe
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", maxWidth: "600px", margin: "0 auto" }}>
              {instagramPosts.map((post, i) => (
                <a
                  key={post.id}
                  href="https://www.instagram.com/voyacafe?igsh=YnR1OXQ2aW8zbzUx"
                  target="_blank"
                  rel="noreferrer"
                  style={{ 
                    position: "relative", 
                    borderRadius: "8px", 
                    overflow: "hidden", 
                    aspectRatio: "1/1", 
                    display: "block",
                    animation: `pulse 2s ease-in-out infinite ${i * 0.2}s`
                  }}
                >
                  <img 
                    src={post.image} 
                    alt="" 
                    style={{ 
                      width: "100%", 
                      height: "100%", 
                      objectFit: "cover",
                      transition: "transform 0.3s ease"
                    }} 
                    className="img-hover"
                  />
                  <div 
                    className="img-overlay"
                    style={{ 
                      position: "absolute", 
                      inset: 0, 
                      background: "rgba(0,0,0,0.5)", 
                      display: "flex", 
                      alignItems: "center", 
                      justifyContent: "center", 
                      opacity: 0,
                      transition: "opacity 0.3s ease" 
                    }}
                  >
                    <span style={{ color: "white", fontWeight: 500 }}>❤️ {post.likes}</span>
                  </div>
                </a>
              ))}
            </div>
            <p style={{ textAlign: "center", marginTop: "16px", color: "#5c3516" }}>
              <a href="https://www.instagram.com/voyacafe?igsh=YnR1OXQ2aW8zbzUx" target="_blank" rel="noreferrer" style={{ color: "#5a7a3a", textDecoration: "underline" }}>
                Ver más en Instagram →
              </a>
            </p>
          </div>
        </AnimatedSection>

        {/* Contact Form */}
        <AnimatedSection delay={0.5}>
          <div style={{ maxWidth: "500px", margin: "0 auto" }}>
            <div style={{ background: "white", padding: "32px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
              <h3 style={{ fontSize: "24px", fontFamily: "Georgia, serif", color: "#8B5523", marginBottom: "24px", textAlign: "center" }}>Escríbenos</h3>
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#8B5523", marginBottom: "8px" }}>Nombre</label>
                  <input 
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    style={{ 
                      width: "100%", 
                      padding: "12px", 
                      border: "1px solid #d4c4b0", 
                      borderRadius: "8px", 
                      fontSize: "14px",
                      transition: "border-color 0.3s ease, box-shadow 0.3s ease"
                    }}
                    placeholder="Tu nombre"
                    onFocus={(e) => { e.target.style.borderColor = "#5a7a3a"; e.target.style.boxShadow = "0 0 0 3px rgba(90, 122, 58, 0.2)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "#d4c4b0"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#8B5523", marginBottom: "8px" }}>Email</label>
                  <input 
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    type="email"
                    style={{ 
                      width: "100%", 
                      padding: "12px", 
                      border: "1px solid #d4c4b0", 
                      borderRadius: "8px", 
                      fontSize: "14px",
                      transition: "border-color 0.3s ease, box-shadow 0.3s ease"
                    }}
                    placeholder="tu@email.com"
                    onFocus={(e) => { e.target.style.borderColor = "#5a7a3a"; e.target.style.boxShadow = "0 0 0 3px rgba(90, 122, 58, 0.2)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "#d4c4b0"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#8B5523", marginBottom: "8px" }}>Mensaje</label>
                  <textarea 
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    style={{ 
                      width: "100%", 
                      padding: "12px", 
                      border: "1px solid #d4c4b0", 
                      borderRadius: "8px", 
                      fontSize: "14px", 
                      minHeight: "100px",
                      transition: "border-color 0.3s ease, box-shadow 0.3s ease"
                    }}
                    placeholder="¿En qué podemos ayudarte?"
                    onFocus={(e) => { e.target.style.borderColor = "#5a7a3a"; e.target.style.boxShadow = "0 0 0 3px rgba(90, 122, 58, 0.2)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "#d4c4b0"; e.target.style.boxShadow = "none"; }}
                  />
                </div>
                <a 
                  href="https://www.instagram.com/voyacafe?igsh=YnR1OXQ2aW8zbzUx" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="btn-hover"
                  style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center", 
                    gap: "8px", 
                    padding: "14px", 
                    background: "#5a7a3a", 
                    color: "white", 
                    borderRadius: "8px", 
                    textDecoration: "none", 
                    fontSize: "14px", 
                    fontWeight: 500,
                    transition: "all 0.3s ease"
                  }}
                >
                  ✉️ Enviar Mensaje
                </a>
              </form>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </main>
  );
}
