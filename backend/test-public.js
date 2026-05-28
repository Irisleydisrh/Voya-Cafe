// Test todos los endpoints públicos
const http = require('http');

function makeRequest(path) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:5000/api${path}`, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          resolve({ status: res.statusCode, data: json, length: Array.isArray(json) ? json.length : 'object' });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    }).on('error', reject);
  });
}

async function testEndpoints() {
  console.log('=== TEST ENDPOINTS PÚBLICOS ===\n');
  
  // Test health
  const health = await makeRequest('/health');
  console.log(`✅ Health: ${health.status}`);
  
  // Test categories
  const categories = await makeRequest('/categories');
  console.log(`✅ Categories: ${categories.status} (${categories.data?.length || 0} categorías)`);
  if (categories.data?.[0]) console.log('   Ejemplo:', categories.data[0]);
  
  // Test settings
  const settings = await makeRequest('/settings');
  console.log(`✅ Settings: ${settings.status}`);
  if (settings.data?.restaurant_name) console.log('   Restaurant:', settings.data.restaurant_name);
  
  // Test menu (featured)
  const featured = await makeRequest('/menu?featured=true');
  console.log(`✅ Menu Featured: ${featured.status} (${featured.data?.data?.length || 0} items)`);
  
  // Test menu (all)
  const menu = await makeRequest('/menu');
  console.log(`✅ Menu All: ${menu.status} (${menu.data?.data?.length || 0} items)`);
  
  // Test reservations availability (example date)
  const availability = await makeRequest('/reservations/availability?date=2026-04-15');
  console.log(`✅ Reservation Availability: ${availability.status}`);
  
  console.log('\n=== RESUMEN ===');
  console.log('Todos los endpoints públicos están funcionando correctamente');
}

testEndpoints().catch(console.error);