// Test endpoints again
const http = require('http');

function request(path) {
  return new Promise((resolve) => {
    http.get(`http://localhost:5000${path}`, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    }).on('error', (e) => resolve({ error: e.message }));
  });
}

(async () => {
  console.log('Testing API endpoints...\n');
  
  const health = await request('/api/health');
  console.log('Health:', health.status === 200 ? 'OK' : 'FAIL');
  
  const categories = await request('/api/categories');
  console.log('Categories:', categories.status === 200 ? `OK (${categories.data?.length})` : 'FAIL');
  
  const settings = await request('/api/settings');
  console.log('Settings:', settings.status === 200 ? 'OK' : 'FAIL');
  
  const featured = await request('/api/menu?featured=true');
  console.log('Featured:', featured.status === 200 ? `OK (${featured.data?.length || featured.data?.data?.length})` : 'FAIL');
  
  console.log('\nDone');
})();