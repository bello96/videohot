import axios from 'axios';
import type { Video, VideoDetail, ApiResponse, Region, TimePeriod } from '../types/index.js';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

export async function fetchYouTubeTrending(
  region: Region = 'US',
  period: TimePeriod = 'today',
  limit: number = 10
): Promise<Video[]> {
  const { data } = await api.get<ApiResponse<{ videos: Video[] }>>('/youtube/trending', {
    params: { region, period, limit },
  });
  return data.data?.videos || [];
}

export async function fetchYouTubeVideo(videoId: string): Promise<VideoDetail | null> {
  const { data } = await api.get<ApiResponse<VideoDetail>>(`/youtube/video/${videoId}`);
  return data.data || null;
}

export async function fetchVideoByUrl(url: string): Promise<VideoDetail | null> {
  const { data } = await api.post<ApiResponse<VideoDetail>>('/video/info', { url });
  return data.data || null;
}

export function getDownloadUrl(videoUrl: string, quality: string = 'highest'): string {
  return `/api/video/download?url=${encodeURIComponent(videoUrl)}&quality=${quality}`;
}
