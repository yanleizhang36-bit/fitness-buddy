'use client';

import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import TabBar from '@/components/TabBar';

function SimpleLineChart({ data }: { data: { month: string; count: number }[] }) {
  const max = Math.max(...data.map(d => d.count), 1);
  const height = 120;
  const width = 280;
  const stepX = width / (data.length - 1);

  const points = data.map((d, i) => ({
    x: i * stepX,
    y: height - (d.count / max) * height,
    count: d.count,
    month: d.month,
  }));

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="bg-white/10 rounded-xl p-4">
      <div className="text-sm text-purple-200 mb-3">近6个月训练趋势</div>
      <svg width={width} height={height} className="mx-auto">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="1" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        <path d={pathD} fill="none" stroke="url(#lineGradient)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="#a855f7" />
            <text x={p.x} y={height + 16} textAnchor="middle" fill="#9ca3af" fontSize="10">{p.month}</text>
            <text x={p.x} y={p.y - 10} textAnchor="middle" fill="#a855f7" fontSize="10" fontWeight="bold">{p.count}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function GrowthArchivePage() {
  const router = useRouter();
  const {
    getMyTrainingDays, getMyAppointments, getMyTotalDuration, getMyTopBodyParts,
    getMyMostActiveBuddy, getMyRecentHighlight, getMonthlyStats, getThisMonthVsLastMonth, getUserById
  } = useApp();

  const trainingDays = getMyTrainingDays();
  const completedAppointments = getMyAppointments().filter(apt => apt.status === 'completed');
  const totalDuration = getMyTotalDuration();
  const topBodyParts = getMyTopBodyParts();
  const mostActiveBuddy = getMyMostActiveBuddy();
  const recentHighlight = getMyRecentHighlight();
  const monthlyStats = getMonthlyStats();
  const monthDiff = getThisMonthVsLastMonth();

  const mostActiveBuddyUser = mostActiveBuddy ? getUserById(mostActiveBuddy.buddyId) : null;

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) return `${minutes}分钟`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}小时${mins}分` : `${hours}小时`;
  };

  return (
    <div className="min-h-screen bg-[#1a1a2e] pb-20">
      <div className="p-4 pt-12">
        <button onClick={() => router.back()} className="text-white/70 mb-4 flex items-center gap-1">
          <span>←</span> 返回
        </button>
        <h1 className="text-2xl font-bold text-white mb-2">我的成长档案</h1>
        <p className="text-purple-300 text-sm">记录每一次突破，见证每一次成长</p>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-4">
        {/* Personal Growth Stats */}
        <div className="bg-gradient-to-br from-purple-900/50 to-indigo-900/50 rounded-2xl p-5 border border-purple-500/20">
          <h2 className="text-purple-200 text-sm mb-4">个人成长数据</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-400">{trainingDays}</div>
              <div className="text-purple-300 text-xs mt-1">坚持健身（天）</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-400">{completedAppointments.length}</div>
              <div className="text-purple-300 text-xs mt-1">累计训练（次）</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-400">{formatDuration(totalDuration)}</div>
              <div className="text-purple-300 text-xs mt-1">累计时长</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-400">{topBodyParts[0]?.part || '-'}</div>
              <div className="text-purple-300 text-xs mt-1">最常练部位</div>
            </div>
          </div>
        </div>

        {/* Monthly Trend */}
        <SimpleLineChart data={monthlyStats} />

        {/* Month Comparison */}
        <div className="bg-white/10 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-white text-sm">本月训练</div>
            <div className="text-purple-400 text-2xl font-bold">{monthDiff.thisMonth}次</div>
          </div>
          <div className={`text-sm font-medium ${monthDiff.diff >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {monthDiff.diff >= 0 ? '↑' : '↓'} {Math.abs(monthDiff.diff)}次
          </div>
          <div className="text-right">
            <div className="text-white text-sm">上月训练</div>
            <div className="text-purple-300 text-lg">{monthDiff.lastMonth}次</div>
          </div>
        </div>

        {/* Buddy Stories */}
        <div className="bg-gradient-to-br from-purple-900/50 to-indigo-900/50 rounded-2xl p-5 border border-purple-500/20">
          <h2 className="text-purple-200 text-sm mb-4">搭子故事</h2>

          {/* Most Active Buddy */}
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-purple-500/20">
            <div className="text-3xl">🤝</div>
            <div>
              <div className="text-purple-200 text-xs">最默契的搭子</div>
              {mostActiveBuddyUser ? (
                <div className="text-white font-bold flex items-center gap-2">
                  <span>{mostActiveBuddyUser.avatar}</span>
                  <span>{mostActiveBuddyUser.nickname}</span>
                  <span className="text-purple-400 text-sm font-normal">× {mostActiveBuddy?.count}次</span>
                </div>
              ) : (
                <div className="text-purple-300">暂无搭子</div>
              )}
            </div>
          </div>

          {/* Recent Highlight */}
          {recentHighlight && (
            <div>
              <div className="text-purple-200 text-xs mb-2">最近一次高光时刻</div>
              <div className="bg-purple-500/20 rounded-lg p-3">
                <p className="text-white font-medium">"{recentHighlight.oneSentence}"</p>
                <p className="text-purple-300 text-xs mt-1">{recentHighlight.highlight}</p>
              </div>
            </div>
          )}
        </div>

        {/* Annual Report Entry */}
        <button
          onClick={() => router.push('/profile/growth/report')}
          className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 rounded-xl font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
        >
          <span>📖</span>
          <span>生成我的健身故事</span>
        </button>
      </div>

      <TabBar />
    </div>
  );
}
