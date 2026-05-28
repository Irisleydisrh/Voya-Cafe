// Test completo - verificar conexión y login
const http = require('http');

// Primero probar health check
function testHealth() {
  return new Promise((resolve) => {
    http.get('http://localhost:5000/api/health', (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        console.log('=== HEALTH CHECK ===');
        console.log('Status:', res.statusCode);
        console.log('Response:', body);
        console.log('');
        resolve(true);
      });
    }).on('error', () => {
      console.log('❌ Server not running');
      resolve(false);
    });
  });
}

async function testLogin() {
  const email = process.env.TEST_EMAIL || "admin@voyacafe.com";
  const password = process.env.TEST_PASSWORD || process.env.ADMIN_PASSWORD || "cambiar-en-produccion";
  const data = JSON.stringify({ email, password });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };

  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        console.log('=== LOGIN TEST ===');
        console.log('Status:', res.statusCode);
        console.log('Response:', body);
        try {
          const parsed = JSON.parse(body);
          if (parsed.token) {
            console.log('✅ Login exitoso!');
            console.log('Token:', parsed.token.substring(0, 50) + '...');
          } else if (parsed.error) {
            console.log('❌ Error:', parsed.error);
          }
        } catch (e) {
          console.log('Response no es JSON válido');
        }
        resolve();
      });
    });

    req.on('error', (e) => {
      console.error('❌ Error de conexión:', e.message);
      reject(e);
    });
    req.write(data);
    req.end();
  });
}

(async () => {
  const isRunning = await testHealth();
  if (isRunning) {
    await testLogin();
  }
})();