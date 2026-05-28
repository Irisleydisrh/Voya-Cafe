/**
 * ============================================================
 * SERVICIO DE NOTIFICACIONES
 * Para reservas y pedidos - Email opcional
 * Si SMTP no está configurado, no hace nada (silent fail)
 * ============================================================
 */

require("dotenv").config();

let transporter = null;

// Solo inicializar transporter si SMTP está configurado
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  const nodemailer = require("nodemailer");
  
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  // Verificar conexión
  transporter.verify()
    .then(() => console.log("✅ SMTP conectado correctamente"))
    .catch(err => console.warn("⚠️ SMTP no disponible:", err.message));
}

/**
 * Envía email de confirmación (solo si SMTP está configurado)
 */
async function sendReservationConfirmation(reservation) {
  if (!transporter) {
    console.log("📧 Email skipped - SMTP no configurado");
    return false;
  }

  const { customerEmail, customerPhone, customerName, reservationDate, reservationTime, partySize, notes } = reservation;
  const recipient = customerEmail || customerPhone;
  if (!recipient) return false;

  const dateStr = new Date(reservationDate).toLocaleDateString("es-ES", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "VOYA Café <no-reply@voya-cafe.com>",
      to: recipient,
      subject: "☕ Confirmación de tu reservación en VOYA Café",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #5a7a3a;">☕ VOYA Café</h2>
          <h3>¡Reservación Confirmada!</h3>
          <p>Hola <strong>${customerName}</strong>, tu reservación ha sido confirmada.</p>
          <ul>
            <li>📅 Fecha: ${dateStr}</li>
            <li>🕐 Hora: ${reservationTime}</li>
            <li>👥 Personas: ${partySize}</li>
            ${notes ? `<li>📝 Notas: ${notes}</li>` : ""}
          </ul>
          <p>¡Te esperamos!</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("❌ Error email:", error.message);
    return false;
  }
}

/**
 * Envía email de confirmación de pedido
 */
async function sendOrderConfirmation(order) {
  if (!transporter) return false;

  const { customerEmail, customerPhone, customerName, orderNumber, items, total, orderType, notes } = order;
  const recipient = customerEmail || customerPhone;
  if (!recipient) return false;

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "VOYA Café <no-reply@voya-cafe.com>",
      to: recipient,
      subject: `☕ Pedido #${orderNumber} confirmado - VOYA Café`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #8B5523;">☕ VOYA Café</h2>
          <h3>¡Pedido Recibido!</h3>
          <p>Hola <strong>${customerName}</strong>, gracias por tu orden.</p>
          <p><strong>Pedido #:</strong> ${orderNumber}</p>
          <p><strong>Total:</strong> $${parseFloat(total).toFixed(2)}</p>
          <p>¡Gracias por tu preferencia!</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("❌ Error email:", error.message);
    return false;
  }
}

/**
 * Notificación al admin (solo si SMTP configurado)
 */
async function sendAdminNotificationReservation(reservation) {
  if (!transporter || !process.env.SMTP_USER) return false;
  
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "VOYA Café <no-reply@voya-cafe.com>",
      to: process.env.SMTP_USER,
      subject: "📅 Nueva Reservación - VOYA Café",
      html: `<p>Nueva reservación de ${reservation.customerName} (${reservation.customerPhone})</p>`,
    });
    return true;
  } catch (error) {
    return false;
  }
}

async function sendAdminNotificationOrder(order) {
  if (!transporter || !process.env.SMTP_USER) return false;
  
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "VOYA Café <no-reply@voya-cafe.com>",
      to: process.env.SMTP_USER,
      subject: `📋 Nuevo Pedido #${order.orderNumber} - VOYA Café`,
      html: `<p>Nuevo pedido de ${order.customerName} - Total: $${order.total}</p>`,
    });
    return true;
  } catch (error) {
    return false;
  }
}

async function sendPasswordResetEmail(adminEmail, adminName, resetLink) {
  // Try EmailJS first (preferred for Cuba)
  if (process.env.EMAILJS_PUBLIC_KEY && process.env.EMAILJS_PRIVATE_KEY && process.env.EMAILJS_SERVICE_ID && process.env.EMAILJS_TEMPLATE_ID) {
    try {
      const https = require("https");

      const data = JSON.stringify({
        service_id: process.env.EMAILJS_SERVICE_ID,
        template_id: process.env.EMAILJS_TEMPLATE_ID,
        user_id: process.env.EMAILJS_PUBLIC_KEY,
        accessToken: process.env.EMAILJS_PRIVATE_KEY,
        template_params: {
          admin_email: adminEmail,
          admin_name: adminName,
          reset_link: resetLink
        }
      });

      const options = {
        hostname: "api.emailjs.com",
        port: 443,
        path: "/api/v1.0/email/send",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": data.length
        }
      };

      return new Promise((resolve) => {
        const req = https.request(options, (res) => {
          let body = "";
          res.on("data", (chunk) => { body += chunk; });
          res.on("end", () => {
            if (res.statusCode === 200 || res.statusCode === 201) {
              console.log("✅ Password reset email sent via EmailJS");
              resolve(true);
            } else {
              console.warn("⚠️ EmailJS error:", body);
              resolve(false);
            }
          });
        });
        req.on("error", (err) => {
          console.warn("⚠️ EmailJS failed:", err.message);
          resolve(false);
        });
        req.write(data);
        req.end();
      });
    } catch (err) {
      console.warn("⚠️ EmailJS failed:", err.message);
    }
  }

  // Fallback to SMTP
  if (!transporter) {
    console.log("📧 Email skipped - Neither EmailJS nor SMTP configured");
    return Promise.resolve(false);
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "VOYA Café <no-reply@voya-cafe.com>",
      to: adminEmail,
      subject: "🔐 Recuperación de contraseña - VOYA Café",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #5a7a3a;">☕ VOYA Café</h2>
          <h3>¿Olvidaste tu contraseña?</h3>
          <p>Hola <strong>${adminName}</strong>,</p>
          <p>Hemos recibido una solicitud para restablecer tu contraseña.</p>
          <p>Haz clic en el siguiente enlace para crear una nueva contraseña:</p>
          <p style="margin: 20px 0;">
            <a href="${resetLink}" style="background-color: #5a7a3a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              Restablecer mi contraseña
            </a>
          </p>
          <p style="color: #666; font-size: 12px;">
            Este enlace expirará en 1 hora. Si no solicitaste este cambio, ignora este mensaje.
          </p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("❌ Error sending password reset email:", error.message);
    return false;
  }
}

module.exports = {
  sendReservationConfirmation,
  sendOrderConfirmation,
  sendAdminNotificationReservation,
  sendAdminNotificationOrder,
  sendPasswordResetEmail,
};