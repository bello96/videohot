import type { Platform } from '../types/index.js';

interface VideoPlayerProps {
  videoId: string;
  platform: Platform;
}

export default function VideoPlayer({ videoId, platform }: VideoPlayerProps) {
  const embedUrl =
    platform === 'youtube'
      ? `https://www.youtube.com/embed/${videoId}`
      : `https://www.tiktok.com/embed/v2/${videoId}`;

  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden">
      <iframe
        src={embedUrl}
        className="absolute inset-0 w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        title="Video Player"
      />
    </div>
  );
}
