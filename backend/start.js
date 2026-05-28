const { spawn } = require('child_process');
const server = spawn('node', ['server.js'], { 
  cwd: __dirname,
  detached: true,
  stdio: 'ignore'
});

server.unref();

setTimeout(() => {
  console.log('Backend started');
}, 2000);