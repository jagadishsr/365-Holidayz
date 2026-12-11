/**
 * 365Holidayz - Video Testimonials Client Service (gid=221027149 in master Google Sheet)
 */

import { useCallback, useEffect, useState } from 'react';
import type { VideoTestimonialItem } from '../types';
import {
  VIDEO_TESTIMONIALS_CSV_URL,
  VIDEO_TESTIMONIALS_GVIZ_URL,
  parseVideoTestimonialsCsv
} from '../utils/videoTestimonialsParser';

const CACHE_KEY = '365holidayz_video_testimonials_v2';
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export async function fetchVideoTestimonials(): Promise<{
  items: VideoTestimonialItem[];
  sheetFound: boolean;
}> {
  // 1. Primary path: Vercel serverless / Vite dev API
  try {
    const res = await fetch(`/api/video-testimonials-sheet?_cb=${Date.now()}`, {
      cache: 'no-store'
    });
    if (res.ok) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as {
          items?: VideoTestimonialItem[];
          sheetFound?: boolean;
        };
        if (Array.isArray(data.items) && data.items.length > 0) {
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem(CACHE_KEY, JSON.stringify(data.items));
            } catch {
              // Ignore storage quota errors
            }
          }
          return {
            items: data.items,
            sheetFound: true
          };
        }
      }
    }
  } catch {
    // Fall through to direct Google Sheets CSV fetch
  }

  // 2. Direct client CSV endpoints for gid=221027149 (works on any static host too)
  const directEndpoints = [VIDEO_TESTIMONIALS_CSV_URL, VIDEO_TESTIMONIALS_GVIZ_URL];
  for (const endpoint of directEndpoints) {
    try {
      const url = `${endpoint}&_cb=${Date.now()}`;
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) continue;
      const csvText = await response.text();
      const parsed = parseVideoTestimonialsCsv(csvText);
      if (parsed.length > 0) {
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(parsed));
          } catch {
            // Ignore storage errors
          }
        }
        return { items: parsed, sheetFound: true };
      }
    } catch {
      // Try next endpoint
    }
  }

  // 3. Offline cache fallback
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw) as VideoTestimonialItem[];
        if (Array.isArray(cached) && cached.length > 0) {
          return { items: cached, sheetFound: true };
        }
      }
    } catch {
      // Ignore parse errors
    }
  }

  return { items: [], sheetFound: false };
}

export function useVideoTestimonials() {
  const [items, setItems] = useState<VideoTestimonialItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [sheetFound, setSheetFound] = useState<boolean>(false);

  const load = useCallback(async () => {
    setLoading(true);
    const result = await fetchVideoTestimonials();
    setItems(result.items);
    setSheetFound(result.sheetFound);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  return {
    items,
    loading,
    sheetFound,
    refresh: load
  };
}
