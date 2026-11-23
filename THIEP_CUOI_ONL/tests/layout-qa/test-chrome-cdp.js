const { spawn } = require('child_process');
const http = require('http');

console.log('Testing Chrome headless connection...');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const userDataDir = 'C:\\Users\\ChienCong\\AppData\\Local\\Temp\\chrome-qa-profile';

const args = [
  '--headless=new',
  '--remote-debugging-port=9333',
  `--user-data-dir=${userDataDir}`,
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  '--remote-debugging-address=127.0.0.1'
];

const proc = spawn(chromePath, args, { stdio: 'ignore', detached: true });
proc.unref();

setTimeout(() => {
  const req = http.get('http://127.0.0.1:9333/json/version', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log('Chrome CDP responded successfully!');
      console.log('Version info:', JSON.parse(data));
      process.exit(0);
    });
  });

  req.on('error', (err) => {
    console.error('Failed to connect to Chrome port 9333:', err.message);
    process.exit(1);
  });
}, 2500);
