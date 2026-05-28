const { spawn } = require('child_process');
const http = require('http');

// Iniciar servidor en background
const server = spawn('node', ['server.js'], { 
  cwd: __dirname,
  stdio: 'pipe'
});

server.stdout.on('data', (data) => console.log(data.toString()));
server.stderr.on('data', (data) => console.error(data.toString()));

// Después de 3 segundos, hacer el test
setTimeout(() => {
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
    console.log('\n=== Testing API ===\n');
    
    const health = await request('/api/health');
    console.log('Health:', health.status === 200 ? '✅ OK' : '❌ FAIL', health.status);
    
    const categories = await request('/api/categories');
    console.log('Categories:', categories.status === 200 ? `✅ OK (${categories.data?.length})` : '❌ FAIL', categories.status);
    
    const settings = await request('/api/settings');
    console.log('Settings:', settings.status === 200 ? '✅ OK' : '❌ FAIL', settings.status);
    
    const featured = await request('/api/menu?featured=true');
    const count = featured.data?.length || featured.data?.data?.length;
    console.log('Featured:', featured.status === 200 ? `✅ OK (${count})` : '❌ FAIL', featured.status);
    
    if (featured.status !== 200 && featured.error) {
      console.log('Error:', featured.error);
    }
    
    process.exit(0);
  })();
}, 3000);