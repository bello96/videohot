import { Router, type IRouter } from 'express';
import type { Region, TimePeriod } from 'shared';
import { getYouTubeTrending, getYouTubeVideoInfo } from '../services/youtube.service.js';

const router: IRouter = Router();

router.get('/trending', async (req, res, next) => {
  try {
    const region = (req.query.region as Region) || 'US';
    const period = (req.query.period as TimePeriod) || 'today';
    const limit = parseInt(req.query.limit as string, 10) || 10;

    const videos = await getYouTubeTrending(region, period, limit);
    res.json({ success: true, data: { videos } });
  } catch (err) {
    next(err);
  }
});

router.get('/video/:videoId', async (req, res, next) => {
  try {
    const { videoId } = req.params;
    const video = await getYouTubeVideoInfo(videoId);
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
