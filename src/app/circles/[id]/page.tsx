'use client';

import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/lib/context';
import TabBar from '@/components/TabBar';

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function getDaysSince(dateStr: string): number {
  const date = new Date(dateStr);
  const now = new Date();
  return Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
}

export default function CircleDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { getCircleById, getCircleStories, getCircleGymStats, getUserById } = useApp();

  const circleId = params.id as string;
  const circle = getCircleById(circleId);

  if (!circle) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-2">❓</div>
          <p className="text-gray-500">圈子不存在</p>
          <Link href="/circles" className="text-indigo-600 text-sm mt-2 inline-block">返回圈子</Link>
        </div>
      </div>
    );
  }

  const members = circle.memberIds.map(id => getUserById(id)).filter(Boolean);
  const stories = getCircleStories(circleId);
  const gymStats = getCircleGymStats(circleId);

  const formatStoryContent = (story: { type: string; content: string; relatedUserIds: string[]; createdAt: string; milestone?: number }) => {
    const users = story.relatedUserIds.map(id => getUserById(id)).filter(Boolean);
    const userNames = users.map(u => u?.nickname).join('、');
    return {
      ...story,
      displayContent: story.content.replace(/\$\{users\}/g, userNames),
    };
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 pt-12">
        <div className="max-w-md mx-auto">
          <button onClick={() => router.back()} className="text-white/80 mb-3 flex items-center gap-1">
            <span>←</span> 返回
          </button>
          <div className="flex items-center gap-4">
            <div className="text-5xl">{circle.emoji}</div>
            <div>
              <h1 className="text-xl font-bold">{circle.name}</h1>
              <p className="text-indigo-200 text-sm">{circle.totalTrainings} 次共同训练</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-4">
        {/* Circle Overview */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-800">圈子成员</h2>
            <span className="text-sm text-gray-400">成立 {getDaysSince(circle.createdAt)} 天</span>
          </div>
          <div className="flex gap-3 flex-wrap">
            {members.map((m, i) => (
              <div key={i} className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center text-2xl">
                  {m?.avatar}
                </div>
                <div className="text-xs text-gray-500 mt-1">{m?.nickname?.slice(0, 4)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Training Map */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h2 className="font-bold text-gray-800 mb-3">📍 我们去过的地方</h2>
          {gymStats.length > 0 ? (
            <div className="space-y-3">
              {gymStats.map((gym, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="text-2xl">📍</div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-800">{gym.gymName}</div>
                    <div className="text-xs text-gray-400">去过 {gym.count} 次</div>
                  </div>
                  <div className="text-xs text-gray-400">
                    最近 {formatDate(gym.lastDate)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-4">暂无打卡记录</p>
          )}
        </div>

        {/* Circle Stories */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h2 className="font-bold text-gray-800 mb-3">📖 我们的故事</h2>
          {stories.length > 0 ? (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />

              <div className="space-y-4">
                {stories.map((story, i) => {
                  const formatted = formatStoryContent(story);
                  const isMilestone = story.type === 'milestone';

                  return (
                    <div key={story.id} className="relative pl-10">
                      {/* Timeline dot */}
                      <div className={`absolute left-2.5 top-1 w-3 h-3 rounded-full ${isMilestone ? 'bg-purple-500' : 'bg-indigo-400'}`} />

                      <div className={`p-3 rounded-xl ${isMilestone ? 'bg-purple-50 border border-purple-200' : 'bg-gray-50'}`}>
                        <div className="text-xs text-gray-400 mb-1">
                          {formatDate(story.createdAt)}
                        </div>
                        <p className={`text-sm ${isMilestone ? 'text-purple-700 font-medium' : 'text-gray-700'}`}>
                          {story.type === 'milestone' ? (
                            <span>{formatted.displayContent}</span>
                          ) : story.type === 'training_summary' ? (
                            <span>{formatted.displayContent}</span>
                          ) : (
                            <span>{formatted.displayContent}</span>
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-gray-400 text-sm text-center py-4">暂无故事记录</p>
          )}
        </div>
      </div>

      {/* Bottom Action */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-20">
        <div className="max-w-md mx-auto">
          <Link
            href={`/discover?circle=${circle.id}&members=${circle.memberIds.join(',')}`}
            className="block w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-xl font-medium text-center"
          >
            约圈子里的人一起练
          </Link>
        </div>
      </div>

      <TabBar />
    </div>
  );
}
