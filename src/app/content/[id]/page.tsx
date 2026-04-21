'use client';

import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/lib/context';
import TabBar from '@/components/TabBar';

export default function ContentDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { getContentById, getUserById, likeContent, hasLikedContent, isCertifiedCreator } = useApp();

  const contentId = params.id as string;
  const content = getContentById(contentId);
  const author = content ? getUserById(content.authorId) : null;
  const certified = author ? isCertifiedCreator(author.id) : false;
  const liked = content ? hasLikedContent(content.id) : false;

  if (!content || !author) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-2">❓</div>
          <p className="text-gray-500">内容不存在</p>
          <Link href="/discover" className="text-indigo-600 text-sm mt-2 inline-block">返回发现</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white border-b border-gray-200 p-4 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => router.back()} className="text-gray-600 flex items-center gap-1">
          <span>←</span>
        </button>
        <span className="text-sm text-gray-500">
          {content.type === 'training_note' ? '训练笔记' : '动作纠错'}
        </span>
      </div>

      <div className="max-w-md mx-auto p-4">
        {/* Author Info */}
        <div className="flex items-start gap-3 mb-4">
          <Link href={`/profile/${author.id}`}>
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center text-2xl">
                {author.avatar}
              </div>
              {certified && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs">✓</div>
              )}
            </div>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <Link href={`/profile/${author.id}`} className="font-bold text-gray-800">{author.nickname}</Link>
              {certified && <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-600">认证达人</span>}
            </div>
            <p className="text-xs text-gray-400">
              {new Date(content.createdAt).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-xl font-bold text-gray-800 mb-3">{content.title}</h1>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {content.tags.map(tag => (
            <span key={tag} className="text-sm bg-purple-50 text-purple-600 px-3 py-1 rounded-full">{tag}</span>
          ))}
        </div>

        {/* Body */}
        <div className="bg-white rounded-xl p-4 shadow-sm mb-4">
          <div className="text-gray-800 whitespace-pre-wrap leading-relaxed">
            {content.body}
          </div>
        </div>

        {/* Correct Practice for movement_fix */}
        {content.type === 'movement_fix' && content.correctPractice && (
          <div className="bg-green-50 rounded-xl p-4 mb-4">
            <h3 className="font-bold text-green-700 mb-2">✓ 正确做法</h3>
            <div className="text-green-800 whitespace-pre-wrap leading-relaxed">
              {content.correctPractice}
            </div>
          </div>
        )}

        {/* Related Appointment */}
        {content.relatedAppointmentId && (
          <div className="bg-gray-50 rounded-xl p-4 mb-4">
            <p className="text-sm text-gray-500">关联约练</p>
            <Link href={`/chat/${content.relatedAppointmentId}`} className="text-indigo-600 text-sm">
              查看约练详情 →
            </Link>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-20">
        <div className="max-w-md mx-auto flex gap-3">
          <button
            onClick={() => likeContent(content.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-colors ${liked ? 'bg-red-50 border-red-200 text-red-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
          >
            <span>{liked ? '❤️' : '🤍'}</span>
            <span className="font-medium">{content.likes}</span>
          </button>
          <Link
            href={`/profile/${author.id}`}
            className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2.5 rounded-xl font-medium text-center"
          >
            约 Ta 一起练
          </Link>
        </div>
      </div>

      <TabBar />
    </div>
  );
}
