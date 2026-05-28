import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "react-query";
import api from "../utils/api";
import HeroCarousel from "../components/home/HeroCarousel";
import img1 from "../assets/Ambiente Acogedor (2).jpg";
import img2 from "../assets/Baristas Expertos.jpg";
import img3 from "../assets/Postres Artesanales.jpg";
import img4 from "../assets/Variedad de Sabores.jpg";
import img5 from "../assets/Terraza al Aire Libre.jpg";
import img6 from "../assets/Desayunos Especiales.jpg";

const testimonials = [
  { name: "María González", rating: 5, text: "El mejor café de la ciudad. Ambiente perfecto para trabajar.", date: "Enero 2026" },
  { name: "Carlos Ramírez", rating: 5, text: "Increíble atención. Mis hijos aman los smoothies y yo mi espresso.", date: "Febrero 2026" },
  { name: "Ana López", rating: 4, text: "Lugar perfecto para reuniones. WiFi excelente y croissants deliciosos.", date: "Marzo 2026" },
  { name: "Jorge Martínez", rating: 5, text: "Ningún café se compara. El latte art es espectacular.", date: "Marzo 2026" },
];

const galleryImages = [
  { id: 1, src: img1, title: "Ambiente Acogedor" },
  { id: 2, src: img2, title: "Baristas Expertos" },
  { id: 3, src: img3, title: "Postres Artesanales" },
  { id: 4, src: img4, title: "Variedad de Sabores" },
  { id: 5, src: img5, title: "Terraza al Aire Libre" },
  { id: 6, src: img6, title: "Desayunos Especiales" },
];

const stats = [
  { value: "15,000+", label: "Pedidos Servidos" },
  { value: "8,500+", label: "Clientes Felices" },
];

export default function HomePage() {
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [galeriaIdx, setGaleriaIdx] = useState(null);

  const { data: settings, isLoading: settingsLoading } = useQuery(
    "public-settings",
    () => api.get("/settings").then(r => r.data),
    { staleTime: 60000 }
  );

  useEffect(() => {
    const t = setInterval(() => setTestimonialIdx(p => (p + 1) % testimonials.length), 5000);
    return () => clearInterval(t);
  }, []);

  const restaurantName = settings?.restaurantName || settings?.restaurant_name || "VOYA Café";
  const hoursWeekdays = settings?.hoursWeekdays || settings?.hours_weekdays || "8:00 am a 11:00pm";
  const hoursWeekend = settings?.hoursWeekend || settings?.hours_weekend || "8:00 am a 11:00pm";
  const restaurantAddress = settings?.restaurantAddress || settings?.restaurant_address || "Juan Delgado 255, Havana, Cuba";
  const restaurantPhone = settings?.restaurantPhone || settings?.restaurant_phone || "+53 56147642";
  const instagramUrl = settings?.instagramUrl || settings?.instagram_url || "";

  return (
    <main>
      <HeroCarousel />

      {/* Categories */}
      <section style={{ padding: "64px 20px", background: "white" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h2 style={{ fontSize: "32px", textAlign: "center", marginBottom: "32px", color: "#8B5523", fontFamily: "Georgia, serif" }}>Categorías</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", justifyContent: "center" }}>
            <Link to="/menu" 
              onMouseOver={(e) => { e.target.style.background = "#e8dcc8"; e.target.style.transform = "scale(1.05)"; }}
              onMouseOut={(e) => { e.target.style.background = "#f5f0e8"; e.target.style.transform = "scale(1)"; }}
              style={{ padding: "12px 24px", background: "#f5f0e8", borderRadius: "50px", color: "#8B5523", textDecoration: "none", transition: "transform 0.3s, background 0.3s" }}>Ver todas las categorías</Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: "80px 20px", background: "#5a7a3a", color: "white" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "32px", textAlign: "center" }}>
          {stats.map(s => (
            <div key={s.label}>
              <div style={{ fontSize: "clamp(36px, 6vw, 60px)", fontFamily: "Georgia, serif", fontWeight: "bold", marginBottom: "12px" }}>{s.value}</div>
              <div style={{ fontSize: "18px", opacity: 0.8 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ padding: "80px 20px", background: "#faf8f4" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <h2 style={{ fontSize: "36px", textAlign: "center", marginBottom: "48px", color: "#8B5523", fontFamily: "Georgia, serif" }}>Lo que dicen nuestros clientes</h2>
          <div style={{ background: "white", borderRadius: "16px", padding: "32px 48px", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
            <p style={{ fontSize: "20px", textAlign: "center", color: "#5c3516", marginBottom: "24px", lineHeight: 1.6 }}>"{testimonials[testimonialIdx].text}"</p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ fontWeight: "600", color: "#8B5523", fontSize: "18px" }}>{testimonials[testimonialIdx].name}</p>
                <p style={{ color: "#8b5523", opacity: 0.6, fontSize: "14px" }}>{testimonials[testimonialIdx].date}</p>
              </div>
              <div style={{ display: "flex", gap: "4px" }}>
                {[...Array(5)].map((_, i) => <span key={i} style={{ color: i < testimonials[testimonialIdx].rating ? "#fbbf24" : "#d1d5db", fontSize: "18px" }}>★</span>)}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "16px" }}>
            {testimonials.map((_, i) => <button key={i} onClick={() => setTestimonialIdx(i)} style={{ width: "12px", height: "12px", borderRadius: "50%", border: "none", background: i === testimonialIdx ? "#5a7a3a" : "#a3a3a3", cursor: "pointer" }} />)}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section style={{ padding: "80px 20px", background: "white" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <h2 style={{ fontSize: "36px", textAlign: "center", marginBottom: "16px", color: "#8B5523", fontFamily: "Georgia, serif" }}>Nuestra Galería</h2>
          <p style={{ textAlign: "center", color: "#5c3516", marginBottom: "48px", maxWidth: "600px", margin: "0 auto 48px" }}>Descubre el ambiente único de VOYA Café</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px" }}>
            {galleryImages.map((img, i) => (
              <div key={img.id} 
                onMouseOver={(e) => { e.currentTarget.querySelector('img').style.transform = "scale(1.1)"; e.currentTarget.querySelector('.overlay').style.opacity = "1"; }}
                onMouseOut={(e) => { e.currentTarget.querySelector('img').style.transform = "scale(1)"; e.currentTarget.querySelector('.overlay').style.opacity = "0"; }}
                onClick={() => setGaleriaIdx(i)} 
                style={{ position: "relative", borderRadius: "12px", overflow: "hidden", aspectRatio: "1/1", cursor: "pointer" }}>
                <img src={img.src} alt={img.title} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s" }} />
                <div className="overlay" style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.6), transparent)", display: "flex", alignItems: "flex-end", padding: "16px", opacity: 0, transition: "opacity 0.3s" }}>
                  <p style={{ color: "white", fontWeight: 500 }}>{img.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        {galeriaIdx !== null && (
          <div onClick={() => setGaleriaIdx(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <button style={{ position: "absolute", top: "24px", right: "24px", background: "none", border: "none", color: "white", fontSize: "32px", cursor: "pointer" }}>×</button>
            <img src={galleryImages[galeriaIdx].src} alt={galleryImages[galeriaIdx].title} style={{ maxWidth: "90%", maxHeight: "80vh", borderRadius: "8px" }} />
          </div>
        )}
      </section>

      {/* Footer */}
      <section style={{ padding: "64px 20px", background: "#8B5523", color: "white" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "32px", textAlign: "center" }}>
          <div onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-8px)"} onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"} style={{ padding: "16px", transition: "transform 0.3s" }}>
            <div style={{ fontSize: "36px", marginBottom: "8px" }}>🕐</div>
            <h3 style={{ fontSize: "20px", fontFamily: "Georgia, serif", marginBottom: "8px" }}>Horarios</h3>
            <p style={{ opacity: 0.8 }}>{hoursWeekdays}</p>
            {hoursWeekend && hoursWeekend !== hoursWeekdays && (
              <p style={{ opacity: 0.8, marginTop: "4px" }}>{hoursWeekend}</p>
            )}
          </div>
          <div onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-8px)"} onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"} style={{ padding: "16px", transition: "transform 0.3s" }}>
            <div style={{ fontSize: "36px", marginBottom: "8px" }}>📍</div>
            <h3 style={{ fontSize: "20px", fontFamily: "Georgia, serif", marginBottom: "8px" }}>Dirección</h3>
            <p style={{ opacity: 0.8 }}>{restaurantAddress}</p>
          </div>
          <div onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-8px)"} onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"} style={{ padding: "16px", transition: "transform 0.3s" }}>
            <div style={{ fontSize: "36px", marginBottom: "8px" }}>📞</div>
            <h3 style={{ fontSize: "20px", fontFamily: "Georgia, serif", marginBottom: "8px" }}>Contactos</h3>
            <a href={`tel:${restaurantPhone.replace(/\s/g, '')}`}
              style={{ display: "block", color: "white", opacity: 0.8, textDecoration: "none" }}>{restaurantPhone}</a>
          </div>
          {instagramUrl && instagramUrl.trim() !== "" && (
            <div onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-8px)"} onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"} style={{ padding: "16px", transition: "transform 0.3s" }}>
              <div style={{ fontSize: "36px", marginBottom: "8px" }}>📷</div>
              <h3 style={{ fontSize: "20px", fontFamily: "Georgia, serif", marginBottom: "8px" }}>Síguenos</h3>
              <a href={instagramUrl || settings?.instagramUrl || settings?.instagram_url} target="_blank" rel="noreferrer"
                style={{ color: "white", textDecoration: "none", display: "inline-block" }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">
                  <defs>
                    <linearGradient id="instaGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#F58529"/>
                      <stop offset="50%" stopColor="#DD2A7B"/>
                      <stop offset="100%" stopColor="#8134AF"/>
                    </linearGradient>
                  </defs>
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill="url(#instaGrad)"/>
                  <circle cx="12" cy="12" r="4" fill="none" stroke="white" strokeWidth="1.5"/>
                  <circle cx="18" cy="6" r="1" fill="url(#instaGrad)"/>
                </svg>
              </a>
            </div>
          )}
        </div>
        <div style={{ maxWidth: "1200px", margin: "32px auto 0", paddingTop: "32px", borderTop: "1px solid rgba(255,255,255,0.2)", textAlign: "center" }}>
          <p style={{ opacity: 0.6 }}>© 2026 {restaurantName}. Todos los derechos reservados.</p>
        </div>
      </section>
    </main>
  );
}