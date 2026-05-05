#!/usr/bin/env node
/**
 * V3.8 emergency: n8n container saturated/down. Diagnose, clear hung executions, restart.
 *
 * Reads connection details from environment variables (.env). Set:
 *   VPS_HOST=<vps-ip-or-hostname>
 *   VPS_USER=root
 *   VPS_SSH_PASSWORD=<password>
 * See .env.example at the repo root.
 */
require('dotenv').config({ path: require('path').resolve(process.cwd(), '.env') });
const { Client } = require('ssh2');

const HOST = process.env.VPS_HOST;
const USER = process.env.VPS_USER || 'root';
const PASS = process.env.VPS_SSH_PASSWORD;
if (!HOST || !PASS) {
  console.error('Missing VPS_HOST or VPS_SSH_PASSWORD in environment. See .env.example.');
  process.exit(1);
}

function ssh(cmd, label) {
  return new Promise((resolve, reject) => {
    const c = new Client();
    let out = '', err = '';
    c.on('ready', () => {
      c.exec(cmd, (e, s) => {
        if (e) { c.end(); return reject(e); }
        s.on('close', (code) => { c.end(); resolve({ code, out, err }); });
        s.on('data', d => out += d.toString());
        s.stderr.on('data', d => err += d.toString());
      });
    }).on('error', reject)
      .connect({ host: HOST, port: 22, username: USER, password: PASS, readyTimeout: 20000 });
  });
}

(async () => {
  console.log('=== Phase 1: diagnose ===');
  const ps = await ssh('docker ps --format "{{.Names}}\\t{{.Status}}" | grep -i n8n; echo "---"; docker stats --no-stream $(docker ps -q --filter name=n8n) 2>&1 | head -3');
  console.log('docker ps + stats:'); console.log(ps.out);

  const logs = await ssh('docker logs --tail 60 $(docker ps -q --filter name=n8n) 2>&1');
  console.log('--- last 60 log lines ---');
  console.log(logs.out.slice(-3500));

  console.log('\n=== Phase 2: count active executions in queue ===');
  // n8n stores running executions in postgres or sqlite
  const queue = await ssh('docker exec $(docker ps -q --filter name=n8n) sh -c "ls -la /data 2>/dev/null; echo ---; cat /tmp/n8n-status 2>/dev/null" 2>&1 | head -20');
  console.log(queue.out);

  console.log('\n=== Phase 3: restart n8n container ===');
  console.log('Restarting...');
  const restart = await ssh('docker restart $(docker ps -q --filter name=n8n) 2>&1; sleep 8; docker ps --format "{{.Names}}\\t{{.Status}}" | grep -i n8n');
  console.log(restart.out);

  console.log('\n=== Phase 4: post-restart health ===');
  const health = await ssh('curl -s -o /dev/null -w "healthz=%{http_code} time=%{time_total}s\\n" --max-time 15 https://n8n.srv1325345.hstgr.cloud/healthz');
  console.log(health.out);
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
