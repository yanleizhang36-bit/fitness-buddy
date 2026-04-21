'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/lib/context';
import { Level } from '@/lib/types';
import TabBar from '@/components/TabBar';

const levelColors: Record<Level, string> = {
  '新手': 'bg-green-100 text-green-700',
  '进阶': 'bg-blue-100 text-blue-700',
  '大佬': 'bg-purple-100 text-purple-700',
};

export default function ProfilePage() {
  const router = useRouter();
  const params = useParams();
  const { getUserById, createAppointment, getMyAppointments, currentUser } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [note, setNote] = useState('');

  const userId = params.id as string;
  const user = getUserById(userId);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-2">❓</div>
          <p className="text-gray-500">用户不存在</p>
          <Link href="/discover" className="text-indigo-600 text-sm mt-2 inline-block">返回发现</Link>
        </div>
      </div>
    );
  }

  const existingAppointment = getMyAppointments().find(
    apt => (apt.fromUser === 'user_current' && apt.toUser === userId) ||
           (apt.fromUser === userId && apt.toUser === 'user_current')
  );

  const handleCreateAppointment = () => {
    if (!date || !time) return;
    const datetime = new Date(`${date}T${time}`).toISOString();
    createAppointment(userId, datetime, note);
    setShowModal(false);
    router.push('/appointments');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 pt-12">
        <div className="max-w-md mx-auto">
          <button onClick={() => router.back()} className="text-white/80 mb-3 flex items-center gap-1">
            <span>←</span> 返回
          </button>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-4xl">
              {user.avatar}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">{user.nickname}</h1>
                <span className={`text-xs px-2 py-0.5 rounded-full ${levelColors[user.level]}`}>{user.level}</span>
              </div>
              <p className="text-indigo-200 text-sm mt-1">{user.age}岁</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-4">
        {user.bio && (
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <h2 className="text-sm font-medium text-gray-500 mb-2">个人简介</h2>
            <p className="text-gray-800">{user.bio}</p>
          </div>
        )}

        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h2 className="text-sm font-medium text-gray-500 mb-2">健身信息</h2>
          <div className="space-y-3">
            <div>
              <span className="text-xs text-gray-400">训练目标</span>
              <div className="flex gap-1 mt-1">
                {user.goals.map(g => (
                  <span key={g} className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-sm">{g}</span>
                ))}
              </div>
            </div>
            <div>
              <span className="text-xs text-gray-400">常练项目</span>
              <div className="flex gap-1 mt-1">
                {user.activities.map(a => (
                  <span key={a} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">{a}</span>
                ))}
              </div>
            </div>
            {user.gym && (
              <div>
                <span className="text-xs text-gray-400">常去健身房</span>
                <p className="text-gray-800 mt-1 flex items-center gap-1">
                  <span>📍</span> {user.gym}
                </p>
              </div>
            )}
            <div>
              <span className="text-xs text-gray-400">可约时间段</span>
              <div className="flex gap-1 mt-1">
                {user.timeSlots.map(t => (
                  <span key={t} className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm">{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h2 className="text-sm font-medium text-gray-500 mb-2">约练记录</h2>
          <div className="flex items-center gap-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-indigo-600">{user.appointmentCount}</div>
              <div className="text-xs text-gray-400">累计约练</div>
            </div>
          </div>
        </div>

        {existingAppointment ? (
          <div className="bg-gray-100 rounded-xl p-4 text-center">
            <p className="text-gray-600">已有约练记录</p>
            <Link href="/appointments" className="text-indigo-600 text-sm mt-1 inline-block">查看详情 →</Link>
          </div>
        ) : userId !== 'user_current' && (
          <button
            onClick={() => setShowModal(true)}
            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
          >
            发起约练
          </button>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50">
          <div className="bg-white w-full rounded-t-2xl p-4 max-w-md mx-auto">
            <h3 className="text-lg font-bold mb-4">发起约练</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">选择日期</label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">选择时间</label>
                <input
                  type="time"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">备注</label>
                <textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="如：想一起练背"
                  rows={2}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium"
                >
                  取消
                </button>
                <button
                  onClick={handleCreateAppointment}
                  disabled={!date || !time}
                  className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-medium disabled:opacity-50"
                >
                  发送邀约
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <TabBar />
    </div>
  );
}
