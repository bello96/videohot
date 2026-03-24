import http from 'node:http';
import https from 'node:https';
import { HttpsProxyAgent } from 'https-proxy-agent';
import express from 'express';
import cors from 'cors';
import youtubeRoutes from './routes/youtube.js';
import tiktokRoutes from './routes/tiktok.js';
import downloadRoutes from './routes/download.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiLimiter, downloadLimiter } from './middleware/rateLimit.js';

// 设置全局代理 (让不支持 agent 参数的库也能走代理)
const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY;
if (proxyUrl) {
  const agent = new HttpsProxyAgent(proxyUrl);

  // Patch https.request & https.get
  const origHttpsReq = https.request.bind(https);
  (https as any).request = function patchedHttpsReq(opts: any, cb: any) {
    if (typeof opts === 'object' && !opts.agent) {
      opts.agent = agent;
    }
    return origHttpsReq(opts, cb);
  };
  const origHttpsGet = https.get.bind(https);
  (https as any).get = function patchedHttpsGet(opts: any, cb: any) {
    if (typeof opts === 'object' && !opts.agent) {
      opts.agent = agent;
    }
    return origHttpsGet(opts, cb);
  };

  // Patch http.request & http.get
  const origHttpReq = http.request.bind(http);
  (http as any).request = function patchedHttpReq(opts: any, cb: any) {
    if (typeof opts === 'object' && !opts.agent) {
      opts.agent = agent;
    }
    return origHttpReq(opts, cb);
  };
  const origHttpGet = http.get.bind(http);
  (http as any).get = function patchedHttpGet(opts: any, cb: any) {
    if (typeof opts === 'object' && !opts.agent) {
      opts.agent = agent;
    }
    return origHttpGet(opts, cb);
  };

  console.log(`[Proxy] 全局代理已启用: ${proxyUrl}`);
}

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// 限流
app.use('/api', apiLimiter);
app.use('/api/video/download', downloadLimiter);

// 路由
app.use('/api/youtube', youtubeRoutes);
app.use('/api/tiktok', tiktokRoutes);
app.use('/api/video', downloadRoutes);

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

// 错误处理
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[Server] 运行在 http://localhost:${PORT}`);
});
