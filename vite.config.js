import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Dev middleware to serve /shops/<slug>/* at /<slug>/* during local `vite` dev,
 * mirroring the production pre-rendered Cloudflare Pages directory structure.
 */
function serveShopsInDev() {
  return {
    name: 'serve-shops-in-dev',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url || '/').split('?')[0];
        const match = urlPath.match(/^\/([a-z0-9-]+)\/(shop\.json|stock\.json|pharmacist\.(svg|webp|jpg|jpeg|png))$/i);
        if (match) {
          const [, slug, filename] = match;
          const filePath = path.resolve(process.cwd(), 'shops', slug, filename);
          if (fs.existsSync(filePath)) {
            const ext = path.extname(filename).toLowerCase();
            const mime = {
              '.json': 'application/json; charset=utf-8',
              '.svg': 'image/svg+xml',
              '.webp': 'image/webp',
              '.jpg': 'image/jpeg',
              '.jpeg': 'image/jpeg',
              '.png': 'image/png',
            }[ext] || 'application/octet-stream';
            res.setHeader('Content-Type', mime);
            fs.createReadStream(filePath).pipe(res);
            return;
          }
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), serveShopsInDev()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    cssMinify: true,
    rollupOptions: {
      input: path.resolve(process.cwd(), 'index.html'),
    },
  },
});
