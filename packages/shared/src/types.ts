export type Platform = 'youtube' | 'tiktok';

export type Region = 'US' | 'GB' | 'CA' | 'AU' | 'CN' | 'TW' | 'HK' | 'JP' | 'KR';

export type TimePeriod = 'today' | 'week' | 'month';

export interface Video {
  id: string;
  platform: Platform;
  title: string;
  description: string;
  thumbnail: string;
  author: string;
  authorAvatar?: string;
  viewCount: number;
  likeCount?: number;
  commentCount?: number;
  duration: number;
  publishedAt: string;
  url: string;
}

export interface VideoDetail extends Video {
  embedUrl: string;
  downloadFormats?: DownloadFormat[];
}

export interface DownloadFormat {
  quality: string;
  format: string;
  filesize?: number;
}

export interface TrendingRequest {
  platform?: Platform;
  region: Region;
  period: TimePeriod;
  limit?: number;
}

export interface VideoInfoRequest {
  url: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
