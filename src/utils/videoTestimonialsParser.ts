/**
 * 365Holidayz - Video Testimonials Google Sheet Parser (gid=221027149)
 *
 * Shared by Vercel serverless API (/api/video-testimonials-sheet), Vite dev middleware,
 * and client fallback parser.
 *
 * Primary sheet structure (gid=221027149):
 *   Row 1: Video ID | URL | Testimonial by | (optional Description / Destination)
 *   Row 2+: v1 | https://www.youtube.com/watch?v=... | Sathish
 *
 * Also supports horizontal layouts (testimonial1, testimonial2, ...) if ever used.
 */

import type { VideoTestimonialItem } from '../types';

export const MASTER_SPREADSHEET_ID = '14M2X50ABnzcOduPfWiNxBqGq7m7FCmy7C2lMTHwy3RY';
export const VIDEO_TESTIMONIALS_GID = '221027149';
export const VIDEO_TESTIMONIALS_CSV_URL = `https://docs.google.com/spreadsheets/d/${MASTER_SPREADSHEET_ID}/export?format=csv&gid=${VIDEO_TESTIMONIALS_GID}`;
export const VIDEO_TESTIMONIALS_GVIZ_URL = `https://docs.google.com/spreadsheets/d/${MASTER_SPREADSHEET_ID}/gviz/tq?tqx=out:csv&gid=${VIDEO_TESTIMONIALS_GID}`;
export const WORKBOOK_HTMLVIEW_URL = `https://docs.google.com/spreadsheets/d/${MASTER_SPREADSHEET_ID}/htmlview`;

function cleanText(value?: string): string {
  return (value || '').replace(/\s+/g, ' ').trim();
}

export function extractYouTubeVideoId(rawUrl?: string): string | null {
  const val = cleanText(rawUrl);
  if (!val) return null;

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

  const match = cleaned.match(/^(?:testimonial|video|vid|client|story|v)[\s_-]*(\d+)$/i);
  if (match) {
    return `Testimonial ${String(Number(match[1])).padStart(2, '0')}`;
  }
  return cleaned;
}

/**
 * Inspects Google Sheets workbook htmlview source to find the exact gid of a videos/testimonials tab.
 */
export function findVideosTabGidFromHtml(html: string): { gid: string; name: string } | null {
  const tabMatches = [
    ...html.matchAll(/items\.push\(\{name:\s*"([^"]+)",\s*pageUrl:[^,]+,\s*gid:\s*"([^"]+)"/g)
  ];

  // 1. Prefer the known exact gid=221027149 if present
  for (const m of tabMatches) {
    const name = cleanText(m[1]);
    const gid = cleanText(m[2]);
    if (gid === VIDEO_TESTIMONIALS_GID) {
      return { name, gid };
    }
  }

  // 2. Match tab named "videos" or "video"
  for (const m of tabMatches) {
    const name = cleanText(m[1]);
    const gid = cleanText(m[2]);
    if (/^videos?$/i.test(name) && gid) {
      return { name, gid };
    }
  }

  // 3. Any tab containing "video" or "testimonial"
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
    low === 'video id' ||
    low === 'id' ||
    low === 'testimonial by' ||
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

  // Reject Sheet1 packages CSV if Google Sheets silently fell back to the first tab
  if (isMainPackagesSheetCsv(rows)) {
    return [];
  }

  const seenVideoIds = new Set<string>();
  const items: VideoTestimonialItem[] = [];

  const pushItem = (
    videoId: string,
    youtubeUrl: string,
    rawSlot: string,
    rawAuthorOrTitle?: string,
    rawDesc?: string,
    isAuthorColumn = false
  ) => {
    if (seenVideoIds.has(videoId)) return;
    seenVideoIds.add(videoId);
    const index = items.length + 1;
    const slotLabel = formatSlotLabel(rawSlot, index);
    const cleanedPrimary = cleanText(rawAuthorOrTitle);
    const cleanedDesc = cleanText(rawDesc);

    const testimonialBy = isAuthorColumn && cleanedPrimary ? cleanedPrimary : undefined;
    const title = testimonialBy
      ? `Testimonial by ${testimonialBy}`
      : cleanedPrimary || `Client ${slotLabel}`;

    items.push({
      id: `video-testimonial-${index}-${videoId}`,
      slotLabel,
      youtubeUrl: cleanText(youtubeUrl),
      videoId,
      title,
      testimonialBy,
      description: cleanedDesc || undefined
    });
  };

  const firstRow = rows[0] || [];
  const lowerHeaders = firstRow.map((h) => cleanText(h).toLowerCase());

  // Strategy 1: Standard vertical table (e.g. Video ID | URL | Testimonial by | Description)
  const hasExplicitUrlCol = lowerHeaders.some(
    (h) => h === 'url' || h === 'link' || h === 'video link' || h === 'youtube link' || h === 'youtube'
  );
  const firstRowHasYouTube = firstRow.some((c) => Boolean(extractYouTubeVideoId(c)));
  const isVerticalTable =
    hasExplicitUrlCol ||
    lowerHeaders.includes('video id') ||
    lowerHeaders.some((h) => h.includes('testimonial by'));

  if (!isVerticalTable) {
    // Strategy 1B: Horizontal layout (Row 0 has testimonial1, testimonial2, ... headers)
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
  }

  // Strategy 2: Vertical rows (Video ID | URL | Testimonial by | optional Description/Trip)
  const startRow = !firstRowHasYouTube && firstRow.some((c) => isHeaderLabel(c)) ? 1 : 0;
  const headers = startRow === 1 ? lowerHeaders : [];

  const idColIdx = headers.findIndex(
    (h) => h === 'video id' || h === 'id' || h === 's.no' || h === 'sno' || h === 'slot'
  );
  const authorColIdx = headers.findIndex(
    (h) =>
      h.includes('testimonial by') ||
      h.includes('client') ||
      h.includes('traveller') ||
      h.includes('traveler') ||
      h === 'by' ||
      h === 'name'
  );
  const titleColIdx = headers.findIndex((h) => h.includes('title'));
  const descColIdx = headers.findIndex(
    (h) =>
      h.includes('desc') ||
      h.includes('caption') ||
      h.includes('note') ||
      h.includes('trip') ||
      h.includes('destination') ||
      h.includes('comment')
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
    const rawSlot =
      idColIdx !== -1 && idColIdx !== urlColIdx
        ? cleanText(row[idColIdx])
        : urlColIdx > 0
          ? cleanText(row[0])
          : `v${items.length + 1}`;

    const authorVal =
      authorColIdx !== -1 && authorColIdx !== urlColIdx ? cleanText(row[authorColIdx]) : '';
    const titleVal =
      titleColIdx !== -1 && titleColIdx !== urlColIdx ? cleanText(row[titleColIdx]) : '';
    let descVal =
      descColIdx !== -1 && descColIdx !== urlColIdx ? cleanText(row[descColIdx]) : '';

    // If neither explicit author nor title column matched, use text cells to the right of the URL
    let primaryLabel = authorVal || titleVal;
    let isAuthor = Boolean(authorVal);

    if (!primaryLabel) {
      const rightText = row
        .slice(urlColIdx + 1)
        .map((c) => cleanText(c))
        .filter((c) => c.length > 0 && !/^https?:\/\//i.test(c));
      if (rightText.length >= 1) {
        primaryLabel = rightText[0];
        isAuthor = true;
      }
      if (!descVal && rightText.length >= 2) {
        descVal = rightText.slice(1).join(' · ');
      }
    } else if (!descVal && titleVal && authorVal) {
      descVal = titleVal;
    }

    pushItem(videoId, youtubeUrl, rawSlot, primaryLabel, descVal, isAuthor);
  }

  return items;
}
