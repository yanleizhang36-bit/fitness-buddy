'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/lib/context';
import { Message } from '@/lib/types';

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

function MessageBubble({ message, isMine }: { message: Message; isMine: boolean }) {
  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-[75%] ${isMine ? 'order-2' : 'order-1'}`}>
        <div className={`px-4 py-2.5 rounded-2xl ${isMine ? 'bg-indigo-600 text-white rounded-br-md' : 'bg-white text-gray-800 rounded-bl-md shadow-sm'}`}>
          <p className="text-sm">{message.content}</p>
        </div>
        <p className={`text-xs text-gray-400 mt-1 ${isMine ? 'text-right' : 'text-left'}`}>{formatTime(message.createdAt)}</p>
      </div>
    </div>
  );
}

export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const { getAppointmentMessages, sendMessage, getMyAppointments, getUserById } = useApp();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const appointmentId = params.appointmentId as string;
  const appointments = getMyAppointments();
  const appointment = appointments.find(a => a.id === appointmentId);

  const otherUserId = appointment?.fromUser === 'user_current' ? appointment?.toUser : appointment?.fromUser;
  const otherUser = otherUserId ? getUserById(otherUserId) : null;

  const messages = getAppointmentMessages(appointmentId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(appointmentId, input.trim());
    setInput('');
  };

  if (!appointment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-2">❓</div>
          <p className="text-gray-500">约练不存在</p>
          <Link href="/appointments" className="text-indigo-600 text-sm mt-2 inline-block">返回约练</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-white border-b border-gray-200 p-4 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => router.back()} className="text-gray-600 flex items-center gap-1">
          <span>←</span>
        </button>
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center text-xl">
          {otherUser?.avatar || '?'}
        </div>
        <div>
          <h2 className="font-bold text-gray-800">{otherUser?.nickname || '未知用户'}</h2>
          <p className="text-xs text-gray-500">约练聊天</p>
        </div>
      </div>

      {appointment.status !== 'confirmed' && appointment.status !== 'completed' && (
        <div className="bg-yellow-50 p-3 text-sm text-yellow-700 text-center">
          {appointment.status === 'pending' ? '等待对方确认约练后即可聊天' : `约练已${appointment.status === 'rejected' ? '被拒绝' : '取消'}`}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {messages.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-4xl mb-2">💬</div>
            <p>还没有消息</p>
            <p className="text-sm mt-1">对方确认后即可开始聊天</p>
          </div>
        ) : (
          <>
            {messages.map(msg => (
              <MessageBubble key={msg.id} message={msg} isMine={msg.fromUser === 'user_current'} />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3">
        <div className="max-w-md mx-auto flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder={appointment.status === 'confirmed' || appointment.status === 'completed' ? '输入消息...' : '请先确认约练'}
            disabled={appointment.status !== 'confirmed' && appointment.status !== 'completed'}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-full focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || (appointment.status !== 'confirmed' && appointment.status !== 'completed')}
            className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
          >
            <span>↑</span>
          </button>
        </div>
      </div>
    </div>
  );
}
