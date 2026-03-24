import type { Platform, Region, TimePeriod } from '../types/index.js';
import { REGION_LABELS, PERIOD_LABELS, REGIONS } from 'shared';

interface FilterBarProps {
  platform: Platform | 'all';
  region: Region;
  period: TimePeriod;
  onPlatformChange: (p: Platform | 'all') => void;
  onRegionChange: (r: Region) => void;
  onPeriodChange: (t: TimePeriod) => void;
}

export default function FilterBar({
  platform,
  region,
  period,
  onPlatformChange,
  onRegionChange,
  onPeriodChange,
}: FilterBarProps) {
  const platforms: { value: Platform | 'all'; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'tiktok', label: 'TikTok' },
  ];

  const periods: { value: TimePeriod; label: string }[] = [
    { value: 'today', label: PERIOD_LABELS.today },
    { value: 'week', label: PERIOD_LABELS.week },
    { value: 'month', label: PERIOD_LABELS.month },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
      <div className="flex flex-wrap gap-4 items-center">
        {/* 平台选择 */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-500">平台</span>
          <div className="flex rounded-lg border border-gray-200 overflow-hidden">
            {platforms.map((p) => (
              <button
                key={p.value}
                onClick={() => onPlatformChange(p.value)}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  platform === p.value
                    ? 'bg-red-500 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* 时间范围 */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-500">时间</span>
          <div className="flex rounded-lg border border-gray-200 overflow-hidden">
            {periods.map((t) => (
              <button
                key={t.value}
                onClick={() => onPeriodChange(t.value)}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  period === t.value
                    ? 'bg-red-500 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* 地区选择 */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-500">地区</span>
          <select
            value={region}
            onChange={(e) => onRegionChange(e.target.value as Region)}
            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            {Object.entries(REGIONS).map(([key, group]) => (
              <optgroup key={key} label={group.label}>
                {group.regions.map((r) => (
                  <option key={r} value={r}>
                    {REGION_LABELS[r]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
