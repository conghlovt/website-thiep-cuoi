const { spawn } = require('child_process');
const http = require('http');

let chromeProcess = null;
const CDP_PORT = 9333;

function isChromeRunning() {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${CDP_PORT}/json/version`, (res) => {
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function ensureChrome() {
  if (await isChromeRunning()) {
    return true;
  }

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const userDataDir = 'C:\\Users\\ChienCong\\AppData\\Local\\Temp\\chrome-qa-profile';

  const args = [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-address=127.0.0.1'
  ];

  chromeProcess = spawn(chromePath, args, { stdio: 'ignore' });

  // Wait for CDP to come online
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 200));
    if (await isChromeRunning()) {
      return true;
    }
  }

  throw new Error('Chrome failed to start on port ' + CDP_PORT);
}

function stopChrome() {
  if (chromeProcess) {
    try {
      chromeProcess.kill();
    } catch (e) {}
    chromeProcess = null;
  }
}

module.exports = {
  ensureChrome,
  stopChrome,
  CDP_PORT
};
