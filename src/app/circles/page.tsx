'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import TabBar from '@/components/TabBar';

function CircleCard({ circle }: { circle: { id: string; name: string; emoji: string; memberIds: string[]; totalTrainings: number; createdAt: string } }) {
  const { getUserById } = useApp();
  const members = circle.memberIds.map(id => getUserById(id)).filter(Boolean);

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return '今天';
    if (days === 1) return '昨天';
    if (days < 30) return `${days}天前`;
    return `${Math.floor(days / 30)}个月前`;
  };

  return (
    <Link href={`/circles/${circle.id}`}>
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-start gap-3">
          <div className="text-4xl">{circle.emoji}</div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-800">{circle.name}</h3>
            <div className="flex gap-1 mt-1 flex-wrap">
              {members.slice(0, 4).map((m, i) => (
                <span key={i} className="text-xl">{m?.avatar}</span>
              ))}
              {members.length > 4 && (
                <span className="text-sm text-gray-400">+{members.length - 4}</span>
              )}
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="text-gray-500">共同训练 {circle.totalTrainings} 次</span>
          <span className="text-gray-400">活跃于 {formatDate(circle.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}

export default function CirclesPage() {
  const router = useRouter();
  const { getMyCircles, getMyBuddyCount, createCircle, currentUser } = useApp();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCircleName, setNewCircleName] = useState('');
  const [newCircleEmoji, setNewCircleEmoji] = useState('👥');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const circles = getMyCircles();
  const myBuddies = getMyBuddyCount().map(b => ({
    id: b.buddyId,
    user: useApp().getUserById(b.buddyId),
    count: b.count,
  })).filter(b => b.user);

  const emojis = ['💪', '🔥', '🎯', '🏃', '🥊', '🧘', '⚡', '🏆', '💯', '✨'];

  const toggleMember = (id: string) => {
    if (selectedMembers.includes(id)) {
      setSelectedMembers(selectedMembers.filter(m => m !== id));
    } else {
      setSelectedMembers([...selectedMembers, id]);
    }
  };

  const handleCreate = () => {
    if (!newCircleName.trim() || selectedMembers.length === 0) return;
    createCircle(newCircleName.trim(), newCircleEmoji, selectedMembers);
    setShowCreateModal(false);
    setNewCircleName('');
    setNewCircleEmoji('👥');
    setSelectedMembers([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 pt-12">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">搭子圈子</h1>
            <p className="text-indigo-200 text-sm">{currentUser?.nickname}</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="text-sm bg-white/20 px-3 py-1.5 rounded-full"
          >
            + 创建
          </button>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4">
        {circles.length > 0 ? (
          <div className="space-y-3">
            {circles.map(circle => (
              <CircleCard key={circle.id} circle={circle} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">👥</div>
            <p className="text-lg">还没有加入任何圈子</p>
            <p className="text-sm mt-1">和搭子一起创建属于你们的圈子吧</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 text-indigo-600 font-medium"
            >
              创建第一个圈子 →
            </button>
          </div>
        )}
      </div>

      {/* Create Circle Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50">
          <div className="bg-white w-full rounded-t-2xl p-4 max-w-md mx-auto max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">创建圈子</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">圈子名称</label>
                <input
                  type="text"
                  value={newCircleName}
                  onChange={e => setNewCircleName(e.target.value.slice(0, 10))}
                  placeholder="限10字"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <div className="text-xs text-gray-400 mt-1 text-right">{newCircleName.length}/10</div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2">选择图标</label>
                <div className="flex gap-2 flex-wrap">
                  {emojis.map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => setNewCircleEmoji(emoji)}
                      className={`w-10 h-10 rounded-lg text-xl flex items-center justify-center ${newCircleEmoji === emoji ? 'bg-indigo-100 border-2 border-indigo-500' : 'bg-gray-100'}`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-2">选择成员（至少1人）</label>
                <div className="space-y-2">
                  {myBuddies.map(buddy => (
                    <button
                      key={buddy.id}
                      onClick={() => toggleMember(buddy.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors ${selectedMembers.includes(buddy.id) ? 'bg-indigo-50 border-2 border-indigo-500' : 'bg-gray-50 border-2 border-transparent'}`}
                    >
                      <span className="text-2xl">{buddy.user?.avatar}</span>
                      <div className="flex-1 text-left">
                        <div className="font-medium text-gray-800">{buddy.user?.nickname}</div>
                        <div className="text-xs text-gray-400">约练 {buddy.count} 次</div>
                      </div>
                      {selectedMembers.includes(buddy.id) && (
                        <span className="text-indigo-600">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewCircleName('');
                    setNewCircleEmoji('👥');
                    setSelectedMembers([]);
                  }}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium"
                >
                  取消
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!newCircleName.trim() || selectedMembers.length === 0}
                  className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-medium disabled:opacity-50"
                >
                  创建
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
