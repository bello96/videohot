import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Eye, ThumbsUp, MessageCircle, Calendar, User, ExternalLink } from 'lucide-react';
import { fetchYouTubeVideo } from '../api/index.js';
import VideoPlayer from '../components/VideoPlayer.js';
import DownloadButton from '../components/DownloadButton.js';
import type { Platform } from '../types/index.js';
import dayjs from 'dayjs';

function formatNumber(n: number): string {
  if (n >= 100000000) {
    return (n / 100000000).toFixed(1) + '亿';
  }
  if (n >= 10000) {
    return (n / 10000).toFixed(1) + '万';
  }
  return n.toLocaleString();
}

export default function VideoDetailPage() {
  const { platform, id } = useParams<{ platform: string; id: string }>();

  const { data: video, isLoading, error } = useQuery({
    queryKey: ['video', platform, id],
    queryFn: () => {
      if (platform === 'youtube' && id) {
        return fetchYouTubeVideo(id);
      }
      return null;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto animate-pulse">
        <div className="aspect-video bg-gray-200 rounded-xl mb-6" />
        <div className="h-8 bg-gray-200 rounded w-3/4 mb-4" />
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
        <div className="h-4 bg-gray-200 rounded w-1/3" />
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="max-w-4xl mx-auto text-center py-20">
        <p className="text-gray-400 text-lg mb-4">
          {error ? `加载失败: ${(error as Error).message}` : '视频未找到'}
        </p>
        <Link to="/" className="text-red-500 hover:text-red-600 text-sm">
          返回首页
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 返回 */}
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        返回
      </Link>

      {/* 播放器 */}
      <VideoPlayer videoId={video.id} platform={platform as Platform} />

      {/* 标题和操作 */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900 mb-2">{video.title}</h1>
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <User className="w-4 h-4" />
              {video.author}
            </span>
            {video.publishedAt && (
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {dayjs(video.publishedAt).isValid()
                  ? dayjs(video.publishedAt).format('YYYY-MM-DD')
                  : video.publishedAt}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <DownloadButton videoUrl={video.url} formats={video.downloadFormats} />
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            原链接
          </a>
        </div>
      </div>

      {/* 数据统计 */}
      <div className="mt-4 flex items-center gap-6 text-sm text-gray-500">
        <span className="flex items-center gap-1">
          <Eye className="w-4 h-4" />
          {formatNumber(video.viewCount)} 次观看
        </span>
        {video.likeCount !== undefined && (
          <span className="flex items-center gap-1">
            <ThumbsUp className="w-4 h-4" />
            {formatNumber(video.likeCount)}
          </span>
        )}
        {video.commentCount !== undefined && (
          <span className="flex items-center gap-1">
            <MessageCircle className="w-4 h-4" />
            {formatNumber(video.commentCount)}
          </span>
        )}
      </div>

      {/* 描述 */}
      {video.description && (
        <div className="mt-6 bg-gray-50 rounded-xl p-4">
          <p className="text-sm text-gray-600 whitespace-pre-line line-clamp-6">
            {video.description}
          </p>
        </div>
      )}
    </div>
  );
}
