// Runner: sobe a API em porta própria (com estoque ampliado), executa o k6,
// gera o relatório HTML + resumo JSON e encerra a API que ele mesmo iniciou.
require('dotenv').config();
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const port = process.env.PERF_PORT || '3100';
const baseUrl = `http://localhost:${port}`;
const outDir = path.join(__dirname, 'reports');
fs.mkdirSync(outDir, { recursive: true });

async function waitHealth(tries = 30) {
  for (let i = 0; i < tries; i++) {
    try { if ((await fetch(`${baseUrl}/health`)).ok) return true; } catch (_) { /* aguarda */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

(async () => {
  const api = spawn(process.execPath, ['src/server.js'], {
    cwd: root,
    env: { ...process.env, PORT: port, SEED_STOCK_MULTIPLIER: '100', LOG_DIR: path.join(outDir, 'api-logs') },
    stdio: 'ignore',
  });
  let code = 1;
  try {
    if (!(await waitHealth())) throw new Error('API não respondeu em /health');
    const args = [
      'run', path.join(__dirname, 'main.js'),
      '-e', `BASE_URL=${baseUrl}`,
      '-e', `USER_EMAIL=${process.env.USER_EMAIL || 'ana@teste.com'}`,
      '-e', `USER_PASSWORD=${process.env.USER_PASSWORD || 'Senha@123'}`,
      '-e', `NEW_USER_PASSWORD=${process.env.NEW_USER_PASSWORD || 'Senha@123'}`,
      '--summary-export', path.join(outDir, 'resumo.json'),
    ];
    const r = spawnSync('k6', args, {
      stdio: 'inherit',
      env: {
        ...process.env,
        K6_WEB_DASHBOARD: 'true',
        K6_WEB_DASHBOARD_PORT: '-1',
        K6_WEB_DASHBOARD_EXPORT: path.join(outDir, 'relatorio-k6.html'),
      },
    });
    code = r.status === null ? 1 : r.status;
  } finally {
    api.kill();
  }
  process.exit(code);
})().catch((e) => { console.error(e.message); process.exit(1); });
