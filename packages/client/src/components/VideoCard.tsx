import { Link } from 'react-router-dom';
import { Play, Eye, Clock } from 'lucide-react';
import type { Video } from '../types/index.js';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

function formatViews(count: number): string {
  if (count >= 100000000) {
    return (count / 100000000).toFixed(1) + '亿';
  }
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万';
  }
  if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'K';
  }
  return count.toString();
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface VideoCardProps {
  video: Video;
  rank?: number;
}

export default function VideoCard({ video, rank }: VideoCardProps) {
  return (
    <Link
      to={`/video/${video.platform}/${video.id}`}
      className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
    >
      {/* 缩略图 */}
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {/* 排名标识 */}
        {rank !== undefined && (
          <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
            #{rank}
          </div>
        )}
        {/* 平台标识 */}
        <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
          {video.platform === 'youtube' ? 'YouTube' : 'TikTok'}
        </div>
        {/* 时长 */}
        {video.duration > 0 && (
          <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDuration(video.duration)}
          </div>
        )}
        {/* 播放图标 */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
          <Play className="w-12 h-12 text-white fill-white" />
        </div>
      </div>

      {/* 信息 */}
      <div className="p-3">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-2 text-left">
          {video.title}
        </h3>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="truncate max-w-[60%]">{video.author}</span>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-0.5">
              <Eye className="w-3 h-3" />
              {formatViews(video.viewCount)}
            </span>
            {video.publishedAt && (
              <span>{dayjs(video.publishedAt).isValid() ? dayjs(video.publishedAt).fromNow() : video.publishedAt}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
