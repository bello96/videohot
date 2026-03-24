import { HttpsProxyAgent } from 'https-proxy-agent';
import type { Agent } from 'http';

let proxyAgent: HttpsProxyAgent<string> | undefined;

export function getProxyAgent(): HttpsProxyAgent<string> | undefined {
  const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY || process.env.https_proxy || process.env.http_proxy;
  if (!proxyUrl) {
    return undefined;
  }
  if (!proxyAgent) {
    proxyAgent = new HttpsProxyAgent(proxyUrl);
    console.log(`[Proxy] 使用代理: ${proxyUrl}`);
  }
  return proxyAgent;
}

export function getProxyAgentAsHttp(): Agent | undefined {
  return getProxyAgent() as unknown as Agent | undefined;
}
