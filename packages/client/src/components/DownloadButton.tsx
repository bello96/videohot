import { Download, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { getDownloadUrl } from '../api/index.js';
import type { DownloadFormat } from '../types/index.js';

interface DownloadButtonProps {
  videoUrl: string;
  formats?: DownloadFormat[];
}

export default function DownloadButton({ videoUrl, formats }: DownloadButtonProps) {
  const [showMenu, setShowMenu] = useState(false);

  const handleDownload = (quality: string = 'highest') => {
    const url = getDownloadUrl(videoUrl, quality);
    window.open(url, '_blank');
    setShowMenu(false);
  };

  if (!formats || formats.length === 0) {
    return (
      <button
        onClick={() => handleDownload()}
        className="flex items-center gap-2 px-4 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium text-sm"
      >
        <Download className="w-4 h-4" />
        下载视频
      </button>
    );
  }

  return (
    <div className="relative">
      <div className="flex">
        <button
          onClick={() => handleDownload()}
          className="flex items-center gap-2 px-4 py-2.5 bg-green-500 text-white rounded-l-lg hover:bg-green-600 transition-colors font-medium text-sm"
        >
          <Download className="w-4 h-4" />
          下载视频
        </button>
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="px-2 py-2.5 bg-green-600 text-white rounded-r-lg hover:bg-green-700 transition-colors border-l border-green-400"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {showMenu && (
        <div className="absolute right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-[160px] z-10">
          {formats.map((f, i) => (
            <button
              key={i}
              onClick={() => handleDownload(f.quality)}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex justify-between items-center"
            >
              <span>{f.quality}</span>
              {f.filesize && (
                <span className="text-xs text-gray-400">
                  {(f.filesize / 1024 / 1024).toFixed(1)}MB
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
