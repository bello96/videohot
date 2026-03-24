import { useState } from 'react';
import { Link2, AlertCircle } from 'lucide-react';
import { fetchVideoByUrl } from '../api/index.js';
import SearchBar from '../components/SearchBar.js';
import type { VideoDetail } from '../types/index.js';
import VideoCard from '../components/VideoCard.js';

export default function SearchPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VideoDetail | null>(null);

  const handleSearch = async (url: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const video = await fetchVideoByUrl(url);
      if (video) {
        setResult(video);
      } else {
        setError('无法获取视频信息，请检查链接是否正确');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || '请求失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-50 rounded-2xl mb-4">
          <Link2 className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">视频链接解析</h2>
        <p className="text-gray-500 text-sm">
          粘贴 YouTube 或 TikTok 视频链接，获取视频信息并预览下载
        </p>
      </div>

      <SearchBar onSearch={handleSearch} loading={loading} />

      {error && (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {result && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">解析结果</h3>
          <div className="max-w-sm mx-auto">
            <VideoCard video={result} />
          </div>
        </div>
      )}
    </div>
  );
}
