import type { Region } from './types';

export const REGIONS: Record<string, { label: string; regions: Region[] }> = {
  chinese: {
    label: '中文区',
    regions: ['CN', 'TW', 'HK'],
  },
  english: {
    label: '英文区',
    regions: ['US', 'GB', 'CA', 'AU'],
  },
  japanese: {
    label: '日韩区',
    regions: ['JP', 'KR'],
  },
};

export const REGION_LABELS: Record<Region, string> = {
  US: '美国',
  GB: '英国',
  CA: '加拿大',
  AU: '澳大利亚',
  CN: '中国',
  TW: '台湾',
  HK: '香港',
  JP: '日本',
  KR: '韩国',
};

export const PERIOD_LABELS: Record<string, string> = {
  today: '今日热门',
  week: '本周热门',
  month: '本月热门',
};

export const PLATFORM_LABELS: Record<string, string> = {
  youtube: 'YouTube',
  tiktok: 'TikTok',
};

export const DEFAULT_LIMIT = 10;
