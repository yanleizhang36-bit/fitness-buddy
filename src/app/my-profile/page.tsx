'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { Review, Content } from '@/lib/types';
import TabBar from '@/components/TabBar';

const reviewTags = ['守时', '专业', '氛围好', '耐心', '有力', '准时'];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={i <= rating ? 'text-yellow-400' : 'text-gray-300'}>★</span>
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const { getUserById } = useApp();
  const fromUser = getUserById(review.fromUserId);

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center text-lg">
          {fromUser?.avatar || '?'}
        </div>
        <span className="text-sm font-medium text-gray-800">{fromUser?.nickname || '匿名'}</span>
        <StarRating rating={review.rating} />
      </div>
      <div className="flex gap-1 flex-wrap">
        {review.tags.map(tag => (
          <span key={tag} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{tag}</span>
        ))}
      </div>
    </div>
  );
}

export default function MyProfilePage() {
  const router = useRouter();
  const {
    currentUser, getUserReviews, getMyAppointments, logout, createReview,
    isShareEnabled, toggleShareEnabled, getContents, isCertifiedCreator,
    getCreatorContentCount, getCreatorTotalLikes
  } = useApp();
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  if (!currentUser) {
    router.push('/');
    return null;
  }

  const reviews = getUserReviews('user_current');
  const appointments = getMyAppointments();
  const completedAppointments = appointments.filter(apt => apt.status === 'completed');
  const canReviewAppointments = completedAppointments.filter(
    apt => !reviews.some(r => r.appointmentId === apt.id)
  );
  const myContents = getContents().filter(c => c.authorId === 'user_current');
  const isCertified = isCertifiedCreator('user_current');

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmitReview = () => {
    if (!selectedAppointment || selectedTags.length === 0) return;
    const otherUserId = appointments.find(a => a.id === selectedAppointment)?.toUser || '';
    createReview(selectedAppointment, otherUserId, rating, selectedTags);
    setShowReviewModal(false);
    setSelectedTags([]);
    setRating(5);
    setSelectedAppointment(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 pt-12">
        <div className="max-w-md mx-auto">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-4xl">
              {currentUser.avatar}
            </div>
            <div>
              <h1 className="text-xl font-bold">{currentUser.nickname}</h1>
              <p className="text-indigo-200 text-sm">{currentUser.level} · {currentUser.gym || '未填写健身房'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-4">
        <div className="bg-white rounded-xl p-4 shadow-sm grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-indigo-600">{currentUser.appointmentCount}</div>
            <div className="text-xs text-gray-400">累计约练</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{reviews.length}</div>
            <div className="text-xs text-gray-400">收到评价</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{reviews.filter(r => r.rating >= 4).length}</div>
            <div className="text-xs text-gray-400">好评数</div>
          </div>
        </div>

        {/* Share Experience Toggle */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-gray-800">分享经验</h2>
              {isShareEnabled ? (
                <p className="text-xs text-purple-600 mt-0.5">你的经验正在帮助其他人 🔥</p>
              ) : (
                <p className="text-xs text-gray-400 mt-0.5">开启后可以发布训练笔记和动作纠错</p>
              )}
            </div>
            <button
              onClick={toggleShareEnabled}
              className={`relative w-12 h-6 rounded-full transition-colors ${isShareEnabled ? 'bg-purple-600' : 'bg-gray-300'}`}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${isShareEnabled ? 'translate-x-7' : 'translate-x-1'}`}
              />
            </button>
          </div>
          {isShareEnabled && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div>
                  <div className="text-lg font-bold text-purple-600">{myContents.length}</div>
                  <div className="text-xs text-gray-400">发布内容</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-purple-600">{getCreatorTotalLikes('user_current')}</div>
                  <div className="text-xs text-gray-400">获得点赞</div>
                </div>
              </div>
              {isCertified && (
                <div className="mt-3 flex items-center justify-center gap-1 text-purple-600">
                  <span className="text-sm">✓</span>
                  <span className="text-sm font-medium">认证达人</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Growth Archive Entry */}
        <Link href="/profile/growth">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-4 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-3xl">📊</div>
              <div>
                <h2 className="text-sm font-medium text-white">我的成长档案</h2>
                <p className="text-xs text-indigo-200">记录每一次突破</p>
              </div>
            </div>
            <span className="text-white/60">→</span>
          </div>
        </Link>

        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h2 className="text-sm font-medium text-gray-500 mb-2">我的标签</h2>
          <div className="flex gap-1 flex-wrap">
            {currentUser.goals.map(g => (
              <span key={g} className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-sm">{g}</span>
            ))}
            {currentUser.activities.map(a => (
              <span key={a} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">{a}</span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-gray-500">可评价的约练</h2>
          </div>
          {canReviewAppointments.length > 0 ? (
            <div className="space-y-2">
              {canReviewAppointments.map(apt => {
                const { getUserById } = useApp();
                const otherUser = getUserById(apt.toUser === 'user_current' ? apt.fromUser : apt.toUser);
                return (
                  <div key={apt.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{otherUser?.avatar}</span>
                      <span className="text-sm">{otherUser?.nickname}</span>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedAppointment(apt.id);
                        setShowReviewModal(true);
                      }}
                      className="text-sm bg-indigo-600 text-white px-3 py-1 rounded-full"
                    >
                      评价
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">暂无待评价的约练</p>
          )}
        </div>

        {reviews.length > 0 && (
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <h2 className="text-sm font-medium text-gray-500 mb-3">收到的评价</h2>
            <div className="space-y-3">
              {reviews.map(review => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          </div>
        )}

        <button
          onClick={logout}
          className="w-full bg-gray-100 text-gray-600 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors"
        >
          退出登录
        </button>
      </div>

      {showReviewModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50">
          <div className="bg-white w-full rounded-t-2xl p-4 max-w-md mx-auto">
            <h3 className="text-lg font-bold mb-4">评价搭子</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">评分</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(i => (
                    <button
                      key={i}
                      onClick={() => setRating(i)}
                      className={`text-2xl ${i <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">标签（可多选）</label>
                <div className="flex gap-2 flex-wrap">
                  {reviewTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedTags.includes(tag) ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowReviewModal(false);
                    setSelectedTags([]);
                    setRating(5);
                    setSelectedAppointment(null);
                  }}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium"
                >
                  取消
                </button>
                <button
                  onClick={handleSubmitReview}
                  disabled={selectedTags.length === 0}
                  className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-medium disabled:opacity-50"
                >
                  提交评价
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
