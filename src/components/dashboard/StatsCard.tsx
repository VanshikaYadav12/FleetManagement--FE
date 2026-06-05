import { Card, CardContent } from '@/components/ui/card';
import type { LucideIcon } from 'lucide-react';

export type StatsAccent = 'green' | 'blue' | 'red';
export type StatsVariant = 'default' | 'hero';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  /** Used by default variant only */
  iconBgColor?: string;
  iconColor: string;
  /** When `hero`, renders the FleetCare-style card (top accent bar, badge, stacked layout). */
  variant?: StatsVariant;
  accentTop?: StatsAccent;
  badge?: string;
  badgeTone?: StatsAccent;
}

const topBar: Record<StatsAccent, string> = {
  green: 'border-t-emerald-500',
  blue: 'border-t-sky-500',
  red: 'border-t-red-500',
};

const badgeClass: Record<StatsAccent, string> = {
  green: 'bg-emerald-50 text-emerald-800',
  blue: 'bg-sky-100 text-sky-900',
  red: 'bg-red-50 text-red-800',
};

export function StatsCard({
  title,
  value,
  icon: Icon,
  iconBgColor = 'bg-gray-50',
  iconColor,
  variant = 'default',
  accentTop,
  badge,
  badgeTone = 'green',
}: StatsCardProps) {
  const isHero = variant === 'hero' && accentTop;

  if (isHero) {
    return (
      <Card
        className={`shadow-sm border border-slate-100 rounded-xl overflow-hidden border-t-[3px] ${topBar[accentTop]} bg-white`}
      >
        <CardContent className="p-5 pt-4 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <Icon className={`h-5 w-5 shrink-0 ${iconColor}`} strokeWidth={2} />
            {badge ? (
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${badgeClass[badgeTone]}`}
              >
                {badge}
              </span>
            ) : null}
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
            <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm border-gray-100 rounded-xl">
      <CardContent className="p-5 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBgColor}`}>
          <Icon className={`w-6 h-6 ${iconColor}`} />
        </div>
      </CardContent>
    </Card>
  );
}
