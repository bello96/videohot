import type { Video, VideoDetail } from 'shared';
import { getCached, setCache, buildCacheKey } from '../utils/cache.js';

export async function getTikTokTrending(): Promise<{ videos: Video[]; message: string }> {
  return {
    videos: [],
    message: 'TikTok 趋势功能开发中，敬请期待。当前可通过链接获取 TikTok 视频信息。',
  };
}

export async function getTikTokVideoInfo(url: string): Promise<VideoDetail | null> {
  const cacheKey = buildCacheKey('tt', 'video', url);
  const cached = getCached<VideoDetail>(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const youtubedl = await import('youtube-dl-exec');
    const ytdl = youtubedl.default || youtubedl;

    const output = (await ytdl(url, {
      dumpSingleJson: true,
      noCheckCertificates: true,
      noWarnings: true,
    })) as any;

    const video: VideoDetail = {
      id: output.id || '',
      platform: 'tiktok',
      title: output.title || output.description || '',
      description: output.description || '',
      thumbnail: output.thumbnail || '',
      author: output.uploader || output.creator || '',
      authorAvatar: undefined,
      viewCount: output.view_count || 0,
      likeCount: output.like_count,
      commentCount: output.comment_count,
      duration: output.duration || 0,
      publishedAt: output.upload_date || '',
      url: output.webpage_url || url,
      embedUrl: `https://www.tiktok.com/embed/v2/${output.id}`,
      downloadFormats: output.formats
        ?.filter((f: any) => f.ext === 'mp4')
        ?.slice(0, 3)
        ?.map((f: any) => ({
          quality: f.format_note || f.format || 'default',
          format: f.ext || 'mp4',
          filesize: f.filesize,
        })) || [{ quality: 'default', format: 'mp4' }],
    };

    setCache(cacheKey, video, 3600);
    return video;
  } catch (err) {
    console.error('[TikTok] getVideoInfo failed:', err);
    return null;
  }
}
