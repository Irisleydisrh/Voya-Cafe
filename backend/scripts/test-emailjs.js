require("dotenv").config();
const https = require("https");

async function testEmailJS() {
  console.log("🔍 Probando EmailJS...\n");

  // ⚠️ Estas variables DEBEN estar en el .env — nunca hardcodearlas
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;

  if (!publicKey || !privateKey || !serviceId || !templateId) {
    console.error("❌ EmailJS no configurado. Definí en .env:");
    console.error("   EMAILJS_PUBLIC_KEY");
    console.error("   EMAILJS_PRIVATE_KEY");
    console.error("   EMAILJS_SERVICE_ID");
    console.error("   EMAILJS_TEMPLATE_ID");
    process.exit(1);
  }

  const data = JSON.stringify({
    service_id: serviceId,
    template_id: templateId,
    user_id: publicKey,
    accessToken: privateKey,
    template_params: {
      admin_email: "voyacafe2026@outlook.com",
      admin_name: "Admin VOYA",
      reset_link: "http://localhost:5173/admin/reset-password/test-token-123"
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

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => { body += chunk; });
      res.on("end", () => {
        console.log("📬 Status:", res.statusCode);
        if (res.statusCode === 200 || res.statusCode === 201) {
          console.log("✅ EmailJS funcionando!");
          console.log("\n📬 Revisá voyacafe2026@outlook.com - deberías tener un email de prueba.");
        } else {
          console.error("❌ Error:", body);
        }
        resolve();
      });
    });

    req.on("error", (error) => {
      console.error("❌ Error:", error.message);
      reject(error);
    });

    req.write(data);
    req.end();
  });
}

testEmailJS().catch(console.error);
