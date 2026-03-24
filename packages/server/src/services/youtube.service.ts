import type { Video, VideoDetail, Region, TimePeriod } from 'shared';
import { getCached, setCache, buildCacheKey } from '../utils/cache.js';
import { getProxyAgent } from '../utils/proxy.js';

export async function getYouTubeTrending(
  region: Region = 'US',
  period: TimePeriod = 'today',
  limit: number = 10
): Promise<Video[]> {
  const cacheKey = buildCacheKey('yt', 'trending', region, period);
  const cached = getCached<Video[]>(cacheKey);
  if (cached) {
    return cached.slice(0, limit);
  }

  let videos: Video[] = [];

  if (period === 'today') {
    videos = await fetchTrending(region);
  } else {
    videos = await searchTrending(region, period);
  }

  if (videos.length > 0) {
    setCache(cacheKey, videos);
  }
  return videos.slice(0, limit);
}

async function fetchTrending(region: Region): Promise<Video[]> {
  try {
    // @ts-expect-error - yt-trending-scraper has incomplete type definitions
    const TrendingScraper = await import('@freetube/yt-trending-scraper');
    const scraper = TrendingScraper.default || TrendingScraper;

    console.log('[YouTube] 正在获取趋势视频, 地区:', region);

    const raw = await Promise.race([
      scraper.scrapeTrendingPage({
        geoLocation: region,
        parseCreatorOnRise: false,
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('trending scraper 超时(15s)')), 15000)),
    ]);

    console.log('[YouTube] trending scraper 返回类型:', typeof raw, 'isArray:', Array.isArray(raw), 'length:', raw?.length);

    if (!Array.isArray(raw) || raw.length === 0) {
      console.warn('[YouTube] trending scraper 无数据, fallback 到搜索');
      return searchTrending(region, 'today');
    }

    return raw.map((item: any) => ({
      id: item.videoId || item.id || '',
      platform: 'youtube' as const,
      title: item.title || '',
      description: item.description || '',
      thumbnail:
        item.videoThumbnails?.[0]?.url ||
        `https://i.ytimg.com/vi/${item.videoId || item.id}/hqdefault.jpg`,
      author: item.author || item.authorId || '',
      authorAvatar: item.authorThumbnails?.[0]?.url,
      viewCount: parseInt(item.viewCount || item.viewCountText || '0', 10) || 0,
      likeCount: undefined,
      duration: item.lengthSeconds || 0,
      publishedAt: item.publishedText || item.published || '',
      url: `https://www.youtube.com/watch?v=${item.videoId || item.id}`,
    }));
  } catch (err) {
    console.error('[YouTube] trending scraper 失败:', (err as Error).message);
    return searchTrending(region, 'today');
  }
}

async function searchTrending(region: Region, _period: TimePeriod): Promise<Video[]> {
  try {
    const YouTube = await import('youtube-sr');
    const yt = YouTube.default || YouTube;
    const agent = getProxyAgent();

    const regionQueryMap: Record<string, string> = {
      US: 'trending USA',
      GB: 'trending UK',
      CA: 'trending Canada',
      AU: 'trending Australia',
      CN: '热门视频',
      TW: '熱門影片',
      HK: '熱門影片 香港',
      JP: 'トレンド動画',
      KR: '인기 동영상',
    };

    const query = regionQueryMap[region] || 'trending';
    const searcher = (yt as any).default || yt;

    console.log('[YouTube] 搜索:', query, agent ? '(使用代理)' : '(无代理)');

    const requestOptions: any = {
      headers: {
        'Accept-Language': region === 'CN' || region === 'TW' || region === 'HK' ? 'zh' : 'en',
      },
    };

    if (agent) {
      requestOptions.agent = agent;
    }

    const results = await Promise.race([
      searcher.search(query, {
        type: 'video',
        limit: 20,
        safeSearch: false,
        requestOptions,
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('youtube-sr 搜索超时(15s)')), 15000)),
    ]);

    console.log('[YouTube] 搜索结果数量:', results?.length);

    return results
      .filter((v: any) => v.id)
      .map((item: any) => ({
        id: item.id || '',
        platform: 'youtube' as const,
        title: item.title || '',
        description: item.description || '',
        thumbnail: item.thumbnail?.url || `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`,
        author: item.channel?.name || '',
        authorAvatar: item.channel?.icon?.url,
        viewCount: item.views || 0,
        likeCount: undefined,
        duration: item.duration ? Math.floor(item.duration / 1000) : 0,
        publishedAt: item.uploadedAt || '',
        url: `https://www.youtube.com/watch?v=${item.id}`,
      }));
  } catch (err) {
    console.error('[YouTube] search 失败:', (err as Error).message);
    return [];
  }
}

export async function getYouTubeVideoInfo(videoId: string): Promise<VideoDetail | null> {
  const cacheKey = buildCacheKey('yt', 'video', videoId);
  const cached = getCached<VideoDetail>(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const ytdl = await import('@distube/ytdl-core');
    const agent = getProxyAgent();

    const options: any = {};
    if (agent) {
      options.requestOptions = { agent };
    }

    const info = await ytdl.default.getInfo(videoId, options);
    const details = info.videoDetails;

    const video: VideoDetail = {
      id: details.videoId,
      platform: 'youtube',
      title: details.title,
      description: (details as any).shortDescription || details.description || '',
      thumbnail:
        details.thumbnails?.[details.thumbnails.length - 1]?.url ||
        `https://i.ytimg.com/vi/${details.videoId}/hqdefault.jpg`,
      author: details.author?.name || '',
      authorAvatar: details.author?.thumbnails?.[0]?.url,
      viewCount: parseInt(details.viewCount || '0', 10),
      likeCount: undefined,
      duration: parseInt(details.lengthSeconds || '0', 10),
      publishedAt: details.publishDate || '',
      url: details.video_url,
      embedUrl: `https://www.youtube.com/embed/${details.videoId}`,
      downloadFormats: info.formats
        .filter((f) => f.container === 'mp4' && f.hasVideo)
        .slice(0, 5)
        .map((f) => ({
          quality: f.qualityLabel || f.quality || 'unknown',
          format: f.container || 'mp4',
          filesize: f.contentLength ? parseInt(f.contentLength, 10) : undefined,
        })),
    };

    setCache(cacheKey, video, 3600);
    return video;
  } catch (err) {
    console.error('[YouTube] getVideoInfo 失败:', (err as Error).message);
    return null;
  }
}
