import { mkdirSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'vite';
/** En développement seulement : enregistre la vignette d'une table, prise par le jeu lui-même. */
const vignettes = {
  name: 'vignettes',
  configureServer(server) {
    server.middlewares.use('/__vignette/', (req, res) => {
      const id = /^\/([a-z]+)$/.exec(req.url)?.[1];
      if (req.method !== 'POST' || !id) return void res.writeHead(400).end();
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        mkdirSync('public/vignettes', { recursive: true });
        writeFileSync(`public/vignettes/${id}.jpg`, Buffer.concat(chunks));
        res.writeHead(204).end();
      });
    });
  },
};
export default defineConfig({ base: './', plugins: [vignettes], build: { target: 'esnext', chunkSizeWarningLimit: 3000 }, server: { port: 5310, strictPort: true } });
