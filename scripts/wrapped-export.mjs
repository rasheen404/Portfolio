/**
 * Renders the LinkedIn PDF and share images from the live Wrapped screens.
 *
 *   npm run wrapped:export
 *
 * Uses the Chrome or Edge already on this computer (set CHROME_PATH to override).
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { createServer } from 'vite';

const run = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public/wrapped/2026');

const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome was not found. Set CHROME_PATH to its location.');

const jobs = [
  { format: 'pdf', file: 'rasheen-wrapped-2026.pdf', flags: (f) => [`--print-to-pdf=${f}`, '--no-pdf-header-footer'] },
  { format: 'card', file: 'card.png', flags: (f) => [`--screenshot=${f}`, '--window-size=1080,1920'] },
  { format: 'og', file: 'og.png', flags: (f) => [`--screenshot=${f}`, '--window-size=1200,630'] },
];

await fs.mkdir(out, { recursive: true });
const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'wrapped-'));
const server = await createServer({ root, logLevel: 'error', server: { port: 0, host: '127.0.0.1' } });
try {
  await server.listen();
  const { port } = server.httpServer.address();
  await Promise.all(
    jobs.map(async ({ format, file, flags }) => {
      const target = path.join(out, file);
      const started = Date.now();
      await run(chrome, [
        '--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=10000',
        `--user-data-dir=${path.join(temp, format)}`,
        ...flags(target),
        `http://127.0.0.1:${port}/wrapped/2026/?export=${format}`,
      ], { timeout: 60000 });
      const { size, mtimeMs } = await fs.stat(target);
      if (mtimeMs < started - 1000) throw new Error(`${file} was not written`);
      console.log(`${file}  ${(size / 1024).toFixed(0)} kB`);
    })
  );
} finally {
  await server.close();
  await fs.rm(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }).catch(() => {});
}
