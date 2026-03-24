import { Router, type IRouter } from 'express';
import { detectPlatform, extractYouTubeId, downloadYouTubeVideo } from '../services/download.service.js';
import { getYouTubeVideoInfo } from '../services/youtube.service.js';
import { getTikTokVideoInfo } from '../services/tiktok.service.js';

const router: IRouter = Router();

// 通过 URL 获取任意平台视频信息
router.post('/info', async (req, res, next) => {
  try {
    const { url } = req.body;
    if (!url) {
      res.status(400).json({ success: false, error: '缺少 url 参数' });
      return;
    }

    const platform = detectPlatform(url);

    if (platform === 'youtube') {
      const videoId = extractYouTubeId(url);
      if (!videoId) {
        res.status(400).json({ success: false, error: '无效的 YouTube 链接' });
        return;
      }
      const video = await getYouTubeVideoInfo(videoId);
      if (!video) {
        res.status(404).json({ success: false, error: '视频未找到' });
        return;
      }
      res.json({ success: true, data: video });
    } else if (platform === 'tiktok') {
      const video = await getTikTokVideoInfo(url);
      if (!video) {
        res.status(404).json({ success: false, error: '视频未找到' });
        return;
      }
      res.json({ success: true, data: video });
    } else {
      res.status(400).json({ success: false, error: '不支持的平台，目前仅支持 YouTube 和 TikTok' });
    }
  } catch (err) {
    next(err);
  }
});

// 下载 YouTube 视频
router.get('/download', async (req, res, next) => {
  try {
    const url = req.query.url as string;
    const quality = (req.query.quality as string) || 'highest';

    if (!url) {
      res.status(400).json({ success: false, error: '缺少 url 参数' });
      return;
    }

    const platform = detectPlatform(url);
    if (platform !== 'youtube') {
      res.status(400).json({ success: false, error: '当前仅支持下载 YouTube 视频' });
      return;
    }

    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', 'attachment; filename="video.mp4"');

    const stream = await downloadYouTubeVideo(url, quality);
    stream.pipe(res);

    stream.on('error', (err) => {
      console.error('[Download] stream error:', err);
      if (!res.headersSent) {
        res.status(500).json({ success: false, error: '下载失败' });
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
