import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import imgMenu from "../../assets/menu.jpg";
import img2 from "../../assets/SaveClip.App_657264150_17894761467428436_6500082254967958818_n.jpg";
import img3 from "../../assets/SaveClip.App_627722199_17887466595428436_2896975798669943295_n.jpg";

const slides = [
  { id: 1, image: img3, title: "Bienvenido a VOYA Café", subtitle: "Donde cada taza cuenta una historia", cta: "Conócenos", link: "/nosotros" },
  { id: 2, image: imgMenu, title: "Café de Especialidad", subtitle: "Granos seleccionados de las mejores regiones", cta: "Ver Menú", link: "/menu" },
  { id: 3, image: img2, title: "Momentos Compartidos", subtitle: "El lugar perfecto para tus reuniones", cta: "Reservar Mesa", link: "/reservaciones" },
];

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCurrent(p => (p + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <section style={{ position: "relative", height: "100vh", overflow: "hidden" }}>
      {slides.map((s, i) => (
        <div key={s.id} style={{ position: "absolute", inset: 0, opacity: i === current ? 1 : 0, transition: "opacity 0.7s" }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 10 }} />
          <img src={s.image} alt={s.title} style={{ width: "100%", height: "100%", objectFit: "contain", background: "white" }} />
          <div style={{ position: "absolute", inset: 0, zIndex: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ textAlign: "center", color: "white", maxWidth: "800px", padding: "20px" }}>
              <h1 style={{ fontSize: "clamp(32px, 7vw, 72px)", fontFamily: "Georgia, serif", fontWeight: "bold", marginBottom: "16px" }}>{s.title}</h1>
              <p style={{ fontSize: "clamp(18px, 2.5vw, 24px)", marginBottom: "32px", opacity: 0.9 }}>{s.subtitle}</p>
              <Link to={s.link} style={{ display: "inline-block", padding: "14px 32px", background: "#5a7a3a", color: "white", borderRadius: "50px", textDecoration: "none", fontWeight: 500, transition: "background 0.3s" }}>
                {s.cta}
              </Link>
            </div>
          </div>
        </div>
      ))}
      <button onClick={() => setCurrent(p => (p - 1 + slides.length) % slides.length)} style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", zIndex: 30, background: "rgba(255,255,255,0.2)", color: "white", border: "none", borderRadius: "50%", padding: "12px", cursor: "pointer" }}>❮</button>
      <button onClick={() => setCurrent(p => (p + 1) % slides.length)} style={{ position: "absolute", right: "16px", top: "50%", transform: "translateY(-50%)", zIndex: 30, background: "rgba(255,255,255,0.2)", color: "white", border: "none", borderRadius: "50%", padding: "12px", cursor: "pointer" }}>❯</button>
      <div style={{ position: "absolute", bottom: "32px", left: "50%", transform: "translateX(-50%)", zIndex: 30, display: "flex", gap: "12px" }}>
        {slides.map((_, i) => (<button key={i} onClick={() => setCurrent(i)} style={{ width: "48px", height: "8px", borderRadius: "4px", border: "none", background: i === current ? "white" : "rgba(255,255,255,0.4)", cursor: "pointer", transition: "background 0.3s" }} />))}
      </div>
    </section>
  );
}
