'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { Goal, Level, TimeSlot, User, Content } from '@/lib/types';
import TabBar from '@/components/TabBar';

function formatLastActive(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return '刚刚活跃';
  if (hours < 24) return `${hours}小时前活跃`;
  const days = Math.floor(hours / 24);
  if (days === 1) return '昨天活跃';
  return `${days}天前活跃`;
}

const levelColors: Record<Level, string> = {
  '新手': 'bg-green-100 text-green-700',
  '进阶': 'bg-blue-100 text-blue-700',
  '大佬': 'bg-purple-100 text-purple-700',
};

function UserCard({ user }: { user: User }) {
  const { isCertifiedCreator } = useApp();
  const certified = isCertifiedCreator(user.id);

  return (
    <Link href={`/profile/${user.id}`}>
      <div className={`bg-white rounded-2xl p-4 shadow-sm border-2 hover:shadow-md transition-shadow ${certified ? 'border-purple-300' : 'border-gray-100'}`}>
        <div className="flex items-start gap-3">
          <div className="relative">
            <div className="w-14 h-14 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center text-3xl">
              {user.avatar}
            </div>
            {certified && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs">✓</div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-gray-800 truncate">{user.nickname}</h3>
              {certified && <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-600">认证达人</span>}
              <span className={`text-xs px-2 py-0.5 rounded-full ${levelColors[user.level]}`}>{user.level}</span>
            </div>
            <div className="flex gap-1 mt-1 flex-wrap">
              {user.goals.map(g => (
                <span key={g} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{g}</span>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">{formatLastActive(user.lastActive)}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1">
          {user.activities.map(a => (
            <span key={a} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{a}</span>
          ))}
        </div>
        {user.gym && (
          <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
            <span>📍</span> {user.gym}
          </p>
        )}
      </div>
    </Link>
  );
}

function ContentCard({ content }: { content: Content }) {
  const router = useRouter();
  const { getUserById, isCertifiedCreator, likeContent, hasLikedContent } = useApp();
  const author = getUserById(content.authorId);
  const certified = author ? isCertifiedCreator(author.id) : false;
  const liked = hasLikedContent(content.id);

  if (!author) return null;

  return (
    <Link href={`/content/${content.id}`}>
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-start gap-3 mb-3">
          <div className="relative">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center text-xl">
              {author.avatar}
            </div>
            {certified && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs">✓</div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-800 text-sm">{author.nickname}</span>
              {certified && <span className="text-xs px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-600">认证达人</span>}
            </div>
            <p className="text-xs text-gray-400">{content.type === 'training_note' ? '训练笔记' : '动作纠错'}</p>
          </div>
        </div>
        <h3 className="font-bold text-gray-800 mb-2 line-clamp-2">{content.title}</h3>
        <div className="flex flex-wrap gap-1 mb-2">
          {content.tags.map(tag => (
            <span key={tag} className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full">{tag}</span>
          ))}
        </div>
        <div className="flex items-center gap-3 text-gray-400 text-sm">
          <button
            onClick={(e) => {
              e.preventDefault();
              likeContent(content.id);
            }}
            className={`flex items-center gap-1 ${liked ? 'text-red-500' : 'hover:text-red-500'}`}
          >
            <span>{liked ? '❤️' : '🤍'}</span>
            <span>{content.likes}</span>
          </button>
          <span>💬 0</span>
        </div>
      </div>
    </Link>
  );
}

export default function DiscoverPage() {
  const router = useRouter();
  const { getFilteredUsers, getContents, logout, currentUser } = useApp();
  const [tab, setTab] = useState<'buddies' | 'experience'>('buddies');
  const [filters, setFilters] = useState({ goal: undefined as Goal | undefined, level: undefined as Level | undefined, timeSlot: undefined as TimeSlot | undefined });

  const goals: Goal[] = ['增肌', '减脂', '塑形'];
  const levels: Level[] = ['新手', '进阶', '大佬'];
  const timeSlots: TimeSlot[] = ['早晨', '下午', '晚上'];

  const filteredUsers = getFilteredUsers(filters);
  const contents = getContents();

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 pt-12">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">发现</h1>
            <p className="text-indigo-200 text-sm">{currentUser?.nickname}</p>
          </div>
          <button onClick={logout} className="text-sm bg-white/20 px-3 py-1.5 rounded-full">退出</button>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4">
        {/* Tab Switcher */}
        <div className="flex bg-gray-100 rounded-xl p-1 mb-4">
          <button
            onClick={() => setTab('buddies')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'buddies' ? 'bg-white text-indigo-600 shadow' : 'text-gray-500'}`}
          >
            搭子
          </button>
          <button
            onClick={() => setTab('experience')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'experience' ? 'bg-white text-purple-600 shadow' : 'text-gray-500'}`}
          >
            经验
          </button>
        </div>

        {tab === 'buddies' ? (
          <>
            <div className="bg-white rounded-xl p-3 shadow-sm mb-4">
              <div className="text-sm text-gray-500 mb-2">筛选</div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={filters.goal || ''}
                  onChange={e => setFilters({ ...filters, goal: e.target.value as Goal || undefined })}
                  className="text-sm px-3 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">训练目标</option>
                  {goals.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
                <select
                  value={filters.level || ''}
                  onChange={e => setFilters({ ...filters, level: e.target.value as Level || undefined })}
                  className="text-sm px-3 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">训练水平</option>
                  {levels.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <select
                  value={filters.timeSlot || ''}
                  onChange={e => setFilters({ ...filters, timeSlot: e.target.value as TimeSlot || undefined })}
                  className="text-sm px-3 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">时间段</option>
                  {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                {(filters.goal || filters.level || filters.timeSlot) && (
                  <button
                    onClick={() => setFilters({ goal: undefined, level: undefined, timeSlot: undefined })}
                    className="text-sm px-3 py-1.5 text-indigo-600 bg-indigo-50 rounded-lg"
                  >
                    清除筛选
                  </button>
                )}
              </div>
            </div>

            <div className="text-sm text-gray-500 mb-3">
              共 {filteredUsers.length} 位搭子
            </div>

            <div className="space-y-3">
              {filteredUsers.map(user => (
                <UserCard key={user.id} user={user} />
              ))}
              {filteredUsers.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <div className="text-4xl mb-2">🔍</div>
                  <p>没有符合条件的搭子</p>
                  <button onClick={() => setFilters({ goal: undefined, level: undefined, timeSlot: undefined })} className="text-indigo-600 text-sm mt-2">清除筛选</button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="text-sm text-gray-500 mb-3">
              共 {contents.length} 篇经验
            </div>

            <div className="space-y-3">
              {contents.map(content => (
                <ContentCard key={content.id} content={content} />
              ))}
              {contents.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <div className="text-4xl mb-2">📝</div>
                  <p>还没有经验分享</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <TabBar />
    </div>
  );
}
