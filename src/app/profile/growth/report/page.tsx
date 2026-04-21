'use client';

import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { useRef, useState } from 'react';

function generateSummary(trainingDays: number, topPart: string, buddyName: string | null): string {
  if (trainingDays >= 100) {
    return `100多天的坚持，你用汗水证明了什么叫热爱`;
  }
  if (trainingDays >= 50) {
    return `${trainingDays}天，你找到了属于自己的健身节奏`;
  }
  if (topPart === '腿') {
    return `这一年你没有逃跑过一次腿日 💪`;
  }
  if (buddyName) {
    return `${buddyName}见证了你最好的状态`;
  }
  return `${trainingDays}天，每一天都在变得更强`;
}

export default function AnnualReportPage() {
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const { currentUser, getMyTrainingDays, getMyAppointments, getMyTotalDuration, getMyTopBodyParts, getMyMostActiveBuddy } = useApp();

  const trainingDays = getMyTrainingDays();
  const completedAppointments = getMyAppointments().filter(apt => apt.status === 'completed');
  const totalDuration = getMyTotalDuration();
  const topBodyParts = getMyTopBodyParts().slice(0, 3);
  const mostActiveBuddy = getMyMostActiveBuddy();
  const buddyUser = mostActiveBuddy ? useApp().getUserById(mostActiveBuddy.buddyId) : null;

  const currentYear = new Date().getFullYear();

  const formatDuration = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    if (hours >= 1000) return `${(hours / 1000).toFixed(1)}k小时`;
    return `${hours}小时`;
  };

  const summary = generateSummary(trainingDays, topBodyParts[0]?.part || '', buddyUser?.nickname || null);

  const handleSaveImage = async () => {
    if (!cardRef.current) return;

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 360;
      canvas.height = 640;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const gradient = ctx.createLinearGradient(0, 0, 360, 640);
      gradient.addColorStop(0, '#1a1a2e');
      gradient.addColorStop(1, '#312e81');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 360, 640);

      ctx.fillStyle = 'white';
      ctx.textAlign = 'center';

      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`我的${currentYear}健身故事`, 180, 60);

      ctx.font = '14px sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillText('健身搭子', 180, 90);

      ctx.fillStyle = 'white';
      ctx.font = 'bold 64px sans-serif';
      ctx.fillText(String(trainingDays), 180, 180);
      ctx.font = '14px sans-serif';
      ctx.fillText('坚持健身天数', 180, 205);

      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = '16px sans-serif';
      ctx.fillText(`${completedAppointments.length}次训练  ·  ${formatDuration(totalDuration)}时长`, 180, 240);

      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = '14px sans-serif';
      ctx.fillText('最常练部位 Top 3', 180, 290);

      ctx.fillStyle = '#a855f7';
      ctx.font = 'bold 20px sans-serif';
      const topPartsText = topBodyParts.map(p => p.part).join(' · ') || '-';
      ctx.fillText(topPartsText, 180, 320);

      if (buddyUser) {
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.font = '14px sans-serif';
        ctx.fillText('最默契搭子', 180, 370);

        ctx.fillStyle = 'white';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(`${buddyUser.avatar} ${buddyUser.nickname}`, 180, 395);
      }

      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = '14px sans-serif';
      ctx.fillText('"' + summary + '"', 180, 450);

      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = '12px sans-serif';
      ctx.fillText('扫码开始你的健身搭子之旅', 180, 600);

      const link = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.download = `我的${currentYear}健身故事.png`;
      a.href = link;
      a.click();
    } catch (err) {
      console.error('Failed to save image:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a2e] pb-20">
      <div className="p-4 pt-12">
        <button onClick={() => router.back()} className="text-white/70 mb-4 flex items-center gap-1">
          <span>←</span> 返回
        </button>
        <h1 className="text-2xl font-bold text-white">年度健身报告</h1>
      </div>

      <div className="max-w-md mx-auto p-4">
        {/* Shareable Card */}
        <div
          ref={cardRef}
          className="bg-gradient-to-br from-[#1a1a2e] to-indigo-900 rounded-3xl p-6 border border-purple-500/30 text-center"
        >
          <div className="text-white text-lg font-bold mb-1">我的{currentYear}健身故事</div>
          <div className="text-purple-300 text-sm mb-8">健身搭子</div>

          <div className="text-6xl font-bold text-white mb-2">{trainingDays}</div>
          <div className="text-purple-300 text-sm mb-6">坚持健身天数</div>

          <div className="flex justify-center gap-6 mb-8">
            <div>
              <div className="text-2xl font-bold text-purple-400">{completedAppointments.length}</div>
              <div className="text-purple-300 text-xs">训练次数</div>
            </div>
            <div className="w-px bg-purple-500/30" />
            <div>
              <div className="text-2xl font-bold text-purple-400">{formatDuration(totalDuration)}</div>
              <div className="text-purple-300 text-xs">累计时长</div>
            </div>
          </div>

          <div className="text-purple-300 text-sm mb-2">最常练部位 Top 3</div>
          <div className="text-xl font-bold text-purple-400 mb-8">
            {topBodyParts.map(p => p.part).join(' · ') || '-'}
          </div>

          {buddyUser && (
            <div className="mb-8">
              <div className="text-purple-300 text-sm mb-1">最默契搭子</div>
              <div className="text-white font-medium flex items-center justify-center gap-2">
                <span>{buddyUser.avatar}</span>
                <span>{buddyUser.nickname}</span>
              </div>
            </div>
          )}

          <div className="bg-white/10 rounded-xl p-4 mb-6">
            <p className="text-white/90 italic">"{summary}"</p>
          </div>

          <div className="text-purple-300/60 text-xs">扫码开始你的健身搭子之旅</div>
          <div className="w-16 h-16 bg-white/20 rounded-lg mx-auto mt-2 flex items-center justify-center text-2xl">
            📱
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSaveImage}
          className="w-full mt-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
        >
          <span>📥</span>
          <span>保存图片到相册</span>
        </button>
      </div>
    </div>
  );
}
