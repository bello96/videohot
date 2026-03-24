import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Platform, Region, TimePeriod } from '../types/index.js';
import { fetchYouTubeTrending } from '../api/index.js';
import FilterBar from '../components/FilterBar.js';
import VideoGrid from '../components/VideoGrid.js';

export default function HomePage() {
  const [platform, setPlatform] = useState<Platform | 'all'>('youtube');
  const [region, setRegion] = useState<Region>('US');
  const [period, setPeriod] = useState<TimePeriod>('today');

  const { data: videos = [], isLoading, error } = useQuery({
    queryKey: ['trending', platform, region, period],
    queryFn: () => {
      if (platform === 'tiktok') {
        return Promise.resolve([]);
      }
      return fetchYouTubeTrending(region, period, 20);
    },
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div>
      <FilterBar
        platform={platform}
        region={region}
        period={period}
        onPlatformChange={setPlatform}
        onRegionChange={setRegion}
        onPeriodChange={setPeriod}
      />

      {platform === 'tiktok' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 text-sm text-yellow-700">
          TikTok 趋势功能开发中，当前可前往「链接解析」页通过 TikTok 视频链接获取信息。
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-sm text-red-600">
          获取数据失败：{(error as Error).message}
        </div>
      )}

      <VideoGrid videos={videos} loading={isLoading} />
    </div>
  );
}
