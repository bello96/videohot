import { Router, type IRouter } from 'express';
import { getTikTokTrending, getTikTokVideoInfo } from '../services/tiktok.service.js';

const router: IRouter = Router();

router.get('/trending', async (_req, res) => {
  const result = await getTikTokTrending();
  res.json({ success: true, data: result });
});

router.get('/video', async (req, res, next) => {
  try {
    const url = req.query.url as string;
    if (!url) {
      res.status(400).json({ success: false, error: '缺少 url 参数' });
      return;
    }
    const video = await getTikTokVideoInfo(url);
    if (!video) {
      res.status(404).json({ success: false, error: '视频未找到' });
      return;
    }
    res.json({ success: true, data: video });
  } catch (err) {
    next(err);
  }
});

export default router;
