import {
  MASTER_SPREADSHEET_ID,
  WORKBOOK_HTMLVIEW_URL,
  findVideosTabGidFromHtml,
  parseVideoTestimonialsCsv
} from '../src/utils/videoTestimonialsParser';

interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

export default async function handler(_req: unknown, res: ApiResponse): Promise<void> {
  try {
    const htmlRes = await fetch(`${WORKBOOK_HTMLVIEW_URL}?_cb=${Date.now()}`, {
      headers: {
        'User-Agent': '365Holidayz-VideoTestimonials-Sync/1.0',
        'Cache-Control': 'no-cache'
      }
    });

    if (!htmlRes.ok) {
      throw new Error(`Google Sheets workbook returned HTTP ${htmlRes.status}`);
    }

    const html = await htmlRes.text();
    const videosTab = findVideosTabGidFromHtml(html);

    if (!videosTab) {
      res.setHeader('Cache-Control', 'no-store, max-age=0');
      res.status(200).json({
        items: [],
        sheetFound: false,
        tabName: null,
        syncedAt: new Date().toISOString()
      });
      return;
    }

    const csvUrl = `https://docs.google.com/spreadsheets/d/${MASTER_SPREADSHEET_ID}/export?format=csv&gid=${encodeURIComponent(
      videosTab.gid
    )}&_cb=${Date.now()}`;

    const csvRes = await fetch(csvUrl, {
      headers: {
        'User-Agent': '365Holidayz-VideoTestimonials-Sync/1.0',
        'Cache-Control': 'no-cache'
      }
    });

    if (!csvRes.ok) {
      throw new Error(`Google Sheets videos CSV returned HTTP ${csvRes.status}`);
    }

    const csvText = await csvRes.text();
    const items = parseVideoTestimonialsCsv(csvText);

    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.status(200).json({
      items,
      sheetFound: true,
      tabName: videosTab.name,
      syncedAt: new Date().toISOString()
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to fetch Video Testimonials sheet';
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.status(502).json({ items: [], sheetFound: false, error: message });
  }
}
