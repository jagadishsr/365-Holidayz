import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {
  HAPPY_CLIENTS_HTMLVIEW_URL,
  parseHappyClientsHtml,
} from './src/utils/happyClientsParser';
import {
  MASTER_SPREADSHEET_ID,
  VIDEO_TESTIMONIALS_CSV_URL,
  VIDEO_TESTIMONIALS_GID,
  WORKBOOK_HTMLVIEW_URL,
  findVideosTabGidFromHtml,
  parseVideoTestimonialsCsv,
} from './src/utils/videoTestimonialsParser';

function happyClientsApiPlugin(): Plugin {
  return {
    name: 'happy-clients-sheet-api',
    configureServer(server) {
      server.middlewares.use('/api/happy-clients-sheet', async (_req, res) => {
        try {
          const upstreamUrl = `${HAPPY_CLIENTS_HTMLVIEW_URL}&_cb=${Date.now()}`;
          const response = await fetch(upstreamUrl, {
            headers: {
              'User-Agent': '365Holidayz-Gallery-Sync/1.0',
              'Cache-Control': 'no-cache',
            },
          });
          if (!response.ok) {
            throw new Error(`Google Sheets returned HTTP ${response.status}`);
          }
          const html = await response.text();
          const items = parseHappyClientsHtml(html);

          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store, max-age=0');
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              items,
              source: 'google-sheet-htmlview',
              syncedAt: new Date().toISOString(),
            })
          );
        } catch (err) {
          const message =
            err instanceof Error ? err.message : 'Failed to fetch Happy Clients sheet';
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store, max-age=0');
          res.statusCode = 502;
          res.end(JSON.stringify({items: [], error: message}));
        }
      });

      server.middlewares.use('/api/video-testimonials-sheet', async (_req, res) => {
        try {
          const directRes = await fetch(`${VIDEO_TESTIMONIALS_CSV_URL}&_cb=${Date.now()}`, {
            headers: {
              'User-Agent': '365Holidayz-VideoTestimonials-Sync/2.0',
              'Cache-Control': 'no-cache',
            },
          });
          if (directRes.ok) {
            const directCsv = await directRes.text();
            const directItems = parseVideoTestimonialsCsv(directCsv);
            if (directItems.length > 0) {
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Cache-Control', 'no-store, max-age=0');
              res.statusCode = 200;
              res.end(
                JSON.stringify({
                  items: directItems,
                  sheetFound: true,
                  gid: VIDEO_TESTIMONIALS_GID,
                  syncedAt: new Date().toISOString(),
                })
              );
              return;
            }
          }

          const htmlRes = await fetch(`${WORKBOOK_HTMLVIEW_URL}?_cb=${Date.now()}`, {
            headers: {
              'User-Agent': '365Holidayz-VideoTestimonials-Sync/2.0',
              'Cache-Control': 'no-cache',
            },
          });
          if (!htmlRes.ok) {
            throw new Error(`Google Sheets workbook returned HTTP ${htmlRes.status}`);
          }
          const html = await htmlRes.text();
          const videosTab = findVideosTabGidFromHtml(html);

          if (!videosTab) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store, max-age=0');
            res.statusCode = 200;
            res.end(
              JSON.stringify({
                items: [],
                sheetFound: false,
                tabName: null,
                syncedAt: new Date().toISOString(),
              })
            );
            return;
          }

          const csvUrl = `https://docs.google.com/spreadsheets/d/${MASTER_SPREADSHEET_ID}/export?format=csv&gid=${encodeURIComponent(
            videosTab.gid
          )}&_cb=${Date.now()}`;
          const csvRes = await fetch(csvUrl, {
            headers: {
              'User-Agent': '365Holidayz-VideoTestimonials-Sync/2.0',
              'Cache-Control': 'no-cache',
            },
          });
          if (!csvRes.ok) {
            throw new Error(`Google Sheets videos CSV returned HTTP ${csvRes.status}`);
          }
          const csvText = await csvRes.text();
          const items = parseVideoTestimonialsCsv(csvText);

          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store, max-age=0');
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              items,
              sheetFound: true,
              gid: videosTab.gid,
              tabName: videosTab.name,
              syncedAt: new Date().toISOString(),
            })
          );
        } catch (err) {
          const message =
            err instanceof Error ? err.message : 'Failed to fetch Video Testimonials sheet';
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store, max-age=0');
          res.statusCode = 502;
          res.end(JSON.stringify({items: [], sheetFound: false, error: message}));
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [react(), tailwindcss(), happyClientsApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(process.cwd(), '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
