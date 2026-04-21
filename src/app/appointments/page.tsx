'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { Appointment, AppointmentStatus } from '@/lib/types';
import TabBar from '@/components/TabBar';

const statusConfig: Record<AppointmentStatus, { label: string; color: string; bg: string }> = {
  pending: { label: '待确认', color: 'text-yellow-600', bg: 'bg-yellow-50' },
  confirmed: { label: '已确认', color: 'text-green-600', bg: 'bg-green-50' },
  completed: { label: '已完成', color: 'text-gray-600', bg: 'bg-gray-100' },
  cancelled: { label: '已取消', color: 'text-red-600', bg: 'bg-red-50' },
  rejected: { label: '已拒绝', color: 'text-red-600', bg: 'bg-red-50' },
};

function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

function AppointmentCard({ apt, isIncoming }: { apt: Appointment; isIncoming: boolean }) {
  const router = useRouter();
  const { getUserById, updateAppointmentStatus } = useApp();

  const otherUserId = isIncoming ? apt.fromUser : apt.toUser;
  const otherUser = getUserById(otherUserId);
  const status = statusConfig[apt.status];

  if (!otherUser) return null;

  const handleAccept = () => updateAppointmentStatus(apt.id, 'confirmed');
  const handleReject = () => updateAppointmentStatus(apt.id, 'rejected');
  const handleComplete = () => updateAppointmentStatus(apt.id, 'completed');

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center text-2xl">
          {otherUser.avatar}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-800">{otherUser.nickname}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full ${status.bg} ${status.color}`}>{status.label}</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">📅 {formatDateTime(apt.datetime)}</p>
          {apt.note && <p className="text-sm text-gray-600 mt-1 bg-gray-50 p-2 rounded-lg">{apt.note}</p>}
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        {isIncoming && apt.status === 'pending' && (
          <>
            <button onClick={handleAccept} className="flex-1 bg-green-500 text-white py-2 rounded-lg text-sm font-medium">接受</button>
            <button onClick={handleReject} className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg text-sm font-medium">拒绝</button>
          </>
        )}
        {apt.status === 'confirmed' && (
          <>
            <Link href={`/chat/${apt.id}`} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium text-center">进入聊天</Link>
            <button onClick={handleComplete} className="flex-1 bg-green-500 text-white py-2 rounded-lg text-sm font-medium">确认完成</button>
          </>
        )}
        {apt.status === 'pending' && !isIncoming && (
          <Link href={`/chat/${apt.id}`} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium text-center">提醒对方</Link>
        )}
        {apt.status === 'completed' && (
          <Link href={`/chat/${apt.id}`} className="flex-1 bg-indigo-50 text-indigo-600 py-2 rounded-lg text-sm font-medium text-center">查看聊天</Link>
        )}
      </div>
    </div>
  );
}

export default function AppointmentsPage() {
  const { getMyAppointments, currentUser } = useApp();
  const [tab, setTab] = useState<'sent' | 'received'>('received');

  const appointments = getMyAppointments();
  const sent = appointments.filter(apt => apt.fromUser === 'user_current');
  const received = appointments.filter(apt => apt.toUser === 'user_current');

  const displayList = tab === 'sent' ? sent : received;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 pt-12">
        <div className="max-w-md mx-auto">
          <h1 className="text-xl font-bold">我的约练</h1>
          <p className="text-indigo-200 text-sm mt-1">{currentUser?.nickname}</p>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4">
        <div className="flex bg-gray-100 rounded-lg p-1 mb-4">
          <button
            onClick={() => setTab('received')}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${tab === 'received' ? 'bg-white text-indigo-600 shadow' : 'text-gray-500'}`}
          >
            收到的邀约 ({received.length})
          </button>
          <button
            onClick={() => setTab('sent')}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${tab === 'sent' ? 'bg-white text-indigo-600 shadow' : 'text-gray-500'}`}
          >
            发出的邀约 ({sent.length})
          </button>
        </div>

        <div className="space-y-3">
          {displayList.map(apt => (
            <AppointmentCard key={apt.id} apt={apt} isIncoming={tab === 'received'} />
          ))}
          {displayList.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-2">📭</div>
              <p>{tab === 'sent' ? '还没有发出邀约' : '还没有收到邀约'}</p>
              <Link href="/discover" className="text-indigo-600 text-sm mt-2 inline-block">去发现搭子 →</Link>
            </div>
          )}
        </div>
      </div>

      <TabBar />
    </div>
  );
}
