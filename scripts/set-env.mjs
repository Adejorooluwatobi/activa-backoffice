import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const rawApiUrl = process.env.API_URL?.trim();
const rawApiOrigin = process.env.API_ORIGIN?.trim();

if (!rawApiUrl && !rawApiOrigin) {
  console.log('[set-env] No API_ORIGIN or API_URL env var set; keeping existing src/environments/environment.prod.ts');
  process.exit(0);
}

let apiOrigin;
let apiUrl;

if (rawApiUrl) {
  const cleaned = rawApiUrl.replace(/\/+$/, '');
  apiUrl = /\/api\/v\d+$/i.test(cleaned) ? cleaned : `${cleaned}/api/v1`;
  apiOrigin = rawApiOrigin
    ? rawApiOrigin.replace(/\/+$/, '')
    : apiUrl.replace(/\/api\/v\d+$/i, '');
} else {
  apiOrigin = rawApiOrigin.replace(/\/+$/, '');
  apiUrl = `${apiOrigin}/api/v1`;
}

const targetPath = resolve('src/environments/environment.prod.ts');
const fileContent = `export const environment = {\n  production: true,\n  apiOrigin: ${JSON.stringify(apiOrigin)},\n  apiUrl: ${JSON.stringify(apiUrl)},\n  fallbackApiOrigin: ${JSON.stringify(apiOrigin)},\n  fallbackApiUrl: ${JSON.stringify(apiUrl)}\n};\n`;

writeFileSync(targetPath, fileContent, 'utf8');
console.log(`[set-env] Updated environment.prod.ts -> apiOrigin=${apiOrigin}, apiUrl=${apiUrl}`);
