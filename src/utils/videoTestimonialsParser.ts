/**
 * 365Holidayz - Video Testimonials Google Sheet Parser ("videos" tab)
 *
 * Shared by Vercel serverless API (/api/video-testimonials-sheet), Vite dev middleware,
 * and client fallback parser. Supports both horizontal columns (testimonial1, testimonial2, ...)
 * and vertical row tables (Column A: testimonial1, Column B: YouTube URL, Column C: Title, Column D: Description).
 */

import type { VideoTestimonialItem } from '../types';

export const MASTER_SPREADSHEET_ID = '14M2X50ABnzcOduPfWiNxBqGq7m7FCmy7C2lMTHwy3RY';
export const WORKBOOK_HTMLVIEW_URL = `https://docs.google.com/spreadsheets/d/${MASTER_SPREADSHEET_ID}/htmlview`;

function cleanText(value?: string): string {
  return (value || '').replace(/\s+/g, ' ').trim();
}

export function extractYouTubeVideoId(rawUrl?: string): string | null {
  const val = cleanText(rawUrl);
  if (!val) return null;

  // Match standard watch, short youtu.be, shorts, embed, and live URLs
  const patterns = [
    /(?:youtube\.com\/watch\?(?:[^#&]*&)?v=)([a-zA-Z0-9_-]{11})/i,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/i
  ];

  for (const regex of patterns) {
    const match = val.match(regex);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

export function formatSlotLabel(rawLabel: string, fallbackIndex: number): string {
  const cleaned = cleanText(rawLabel);
  if (!cleaned) return `Testimonial ${String(fallbackIndex).padStart(2, '0')}`;

  const match = cleaned.match(/^(testimonial|video|vid|client|story)[\s_-]*(\d+)$/i);
  if (match) {
    return `Client Video ${String(Number(match[2])).padStart(2, '0')}`;
  }
  return cleaned;
}

/**
 * Inspects Google Sheets workbook htmlview source to find the exact gid of the "videos" tab
 * (matching "videos", "video", "testimonials", "video testimonials", case-insensitive).
 */
export function findVideosTabGidFromHtml(html: string): { gid: string; name: string } | null {
  const tabMatches = [
    ...html.matchAll(/items\.push\(\{name:\s*"([^"]+)",\s*pageUrl:[^,]+,\s*gid:\s*"([^"]+)"/g)
  ];

  // 1. Exact "videos" or "video" match first
  for (const m of tabMatches) {
    const name = cleanText(m[1]);
    const gid = cleanText(m[2]);
    if (/^videos?$/i.test(name) && gid) {
      return { name, gid };
    }
  }

  // 2. Any tab containing "video" or "testimonial"
  for (const m of tabMatches) {
    const name = cleanText(m[1]);
    const gid = cleanText(m[2]);
    if (/(video|testimonial)/i.test(name) && gid) {
      return { name, gid };
    }
  }

  return null;
}

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field.trim());
        field = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cleanText(cell).length > 0));
}

function isMainPackagesSheetCsv(rows: string[][]): boolean {
  const headerSample = rows
    .slice(0, 3)
    .flat()
    .map((c) => cleanText(c).toLowerCase())
    .join(' | ');

  const looksLikePackages =
    headerSample.includes('packages detail') ||
    (headerSample.includes('package name') && headerSample.includes('package title'));
  const explicitlyMentionsTestimonial = headerSample.includes('testimonial');

  return looksLikePackages && !explicitlyMentionsTestimonial;
}

function isHeaderLabel(text: string): boolean {
  const low = cleanText(text).toLowerCase();
  return (
    /^(testimonial|video|vid|clip|review|client|story)[\s_-]*\d*$/i.test(low) ||
    low === 'title' ||
    low === 'name' ||
    low === 'description' ||
    low === 'caption' ||
    low === 'youtube' ||
    low === 'youtube link' ||
    low === 'video link' ||
    low === 'link' ||
    low === 'url'
  );
}

export function parseVideoTestimonialsCsv(csvText: string): VideoTestimonialItem[] {
  const rows = parseCsvRows(csvText);
  if (rows.length === 0) return [];

  // Critical safety check: Google GViz silently falls back to Sheet1 if "videos" tab isn't created yet
  if (isMainPackagesSheetCsv(rows)) {
    return [];
  }

  const seenVideoIds = new Set<string>();
  const items: VideoTestimonialItem[] = [];

  const pushItem = (
    videoId: string,
    youtubeUrl: string,
    rawSlot: string,
    rawTitle?: string,
    rawDesc?: string
  ) => {
    if (seenVideoIds.has(videoId)) return;
    seenVideoIds.add(videoId);
    const index = items.length + 1;
    const slotLabel = formatSlotLabel(rawSlot, index);
    const cleanedTitle = cleanText(rawTitle);
    const cleanedDesc = cleanText(rawDesc);

    items.push({
      id: `video-testimonial-${index}-${videoId}`,
      slotLabel,
      youtubeUrl: cleanText(youtubeUrl),
      videoId,
      title: cleanedTitle || slotLabel,
      description: cleanedDesc || undefined
    });
  };

  // Strategy 1: Horizontal layout (Row 0 has testimonial1, testimonial2, ... headers; Row 1+ has YouTube URLs & optional title/description)
  const firstRow = rows[0] || [];
  const horizontalCols: { colIdx: number; label: string }[] = [];
  firstRow.forEach((cell, colIdx) => {
    const c = cleanText(cell);
    if (/^(testimonial|video|vid|review|clip)[\s_-]*\d+$/i.test(c)) {
      horizontalCols.push({ colIdx, label: c });
    }
  });

  if (horizontalCols.length > 0 && rows.length >= 2) {
    for (const { colIdx, label } of horizontalCols) {
      let foundUrl = '';
      let foundVideoId = '';
      const extraText: string[] = [];

      for (let r = 1; r < rows.length; r++) {
        const cellVal = cleanText(rows[r]?.[colIdx]);
        if (!cellVal) continue;
        const vidId = extractYouTubeVideoId(cellVal);
        if (vidId && !foundVideoId) {
          foundVideoId = vidId;
          foundUrl = cellVal;
        } else if (!/^https?:\/\//i.test(cellVal)) {
          extraText.push(cellVal);
        }
      }

      if (foundVideoId) {
        pushItem(foundVideoId, foundUrl, label, extraText[0], extraText.slice(1).join(' — '));
      }
    }

    if (items.length > 0) {
      return items;
    }
  }

  // Strategy 2: Vertical table layout (Each row has label/slot, YouTube URL, optional title & description)
  // Check if row 0 is a column header row (e.g., Slot | Link | Title | Description)
  const firstRowHasYouTube = firstRow.some((c) => Boolean(extractYouTubeVideoId(c)));
  const startRow = !firstRowHasYouTube && firstRow.some((c) => isHeaderLabel(c)) ? 1 : 0;

  const headers = startRow === 1 ? firstRow.map((h) => cleanText(h).toLowerCase()) : [];
  const titleColIdx = headers.findIndex((h) => h.includes('title') || h.includes('client') || h.includes('name'));
  const descColIdx = headers.findIndex(
    (h) => h.includes('desc') || h.includes('caption') || h.includes('note') || h.includes('trip') || h.includes('destination')
  );

  for (let r = startRow; r < rows.length; r++) {
    const row = rows[r];
    let urlColIdx = -1;
    let videoId: string | null = null;

    for (let c = 0; c < row.length; c++) {
      const id = extractYouTubeVideoId(row[c]);
      if (id) {
        urlColIdx = c;
        videoId = id;
        break;
      }
    }

    if (!videoId || urlColIdx === -1) continue;

    const youtubeUrl = cleanText(row[urlColIdx]);

    // Check left column for slot label (e.g. testimonial1)
    const leftCell = urlColIdx > 0 ? cleanText(row[0]) : '';
    const slotLabel = leftCell || `Testimonial ${items.length + 1}`;

    let title = titleColIdx !== -1 && titleColIdx !== urlColIdx ? cleanText(row[titleColIdx]) : '';
    let description = descColIdx !== -1 && descColIdx !== urlColIdx ? cleanText(row[descColIdx]) : '';

    // If no explicit title/description headers, use cells to the right of the URL
    if (!title && !description) {
      const rightCells = row
        .slice(urlColIdx + 1)
        .map((c) => cleanText(c))
        .filter((c) => c.length > 0 && !/^https?:\/\//i.test(c));
      if (rightCells.length >= 1) title = rightCells[0];
      if (rightCells.length >= 2) description = rightCells.slice(1).join(' · ');
    }

    // Also handle case where row has multiple YouTube links on the same row (rare horizontal without headers)
    pushItem(videoId, youtubeUrl, slotLabel, title, description);

    for (let c = urlColIdx + 1; c < row.length; c++) {
      const extraId = extractYouTubeVideoId(row[c]);
      if (extraId && !seenVideoIds.has(extraId)) {
        const colHeader = startRow === 1 ? cleanText(firstRow[c]) : '';
        pushItem(extraId, cleanText(row[c]), colHeader || `Testimonial ${items.length + 1}`);
      }
    }
  }

  return items;
}
