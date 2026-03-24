import type { Readable } from 'stream';

export function detectPlatform(url: string): 'youtube' | 'tiktok' | 'unknown' {
  if (/(?:youtube\.com|youtu\.be)/i.test(url)) {
    return 'youtube';
  }
  if (/tiktok\.com/i.test(url)) {
    return 'tiktok';
  }
  return 'unknown';
}

export function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  return null;
}

export async function downloadYouTubeVideo(
  url: string,
  quality: string = 'highest'
): Promise<Readable> {
  const ytdl = await import('@distube/ytdl-core');

  const qualityMap: Record<string, string> = {
    highest: 'highestvideo',
    '1080p': '137',
    '720p': '22',
    '480p': '135',
    '360p': '18',
  };

  const itag = qualityMap[quality];

  if (quality === 'highest' || quality === '360p') {
    return ytdl.default(url, {
      quality: quality === '360p' ? 18 : 'highestvideo',
      filter: 'audioandvideo',
    });
  }

  return ytdl.default(url, {
    quality: itag || 'highestvideo',
    filter: 'audioandvideo',
  });
}
