'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { ContentType, TagType } from '@/lib/types';

const allTags: TagType[] = ['力量', '有氧', '瑜伽', '搏击', '增肌', '减脂', '塑形'];

export default function PublishPage() {
  const router = useRouter();
  const { createContent, getMyAppointments } = useApp();
  const [contentType, setContentType] = useState<ContentType>('training_note');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [correctPractice, setCorrectPractice] = useState('');
  const [selectedTags, setSelectedTags] = useState<TagType[]>([]);
  const [relatedAppointmentId, setRelatedAppointmentId] = useState<string>('');

  const appointments = getMyAppointments().filter(apt => apt.status === 'completed');

  const toggleTag = (tag: TagType) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = () => {
    if (!title.trim() || !body.trim() || selectedTags.length === 0) return;
    if (contentType === 'movement_fix' && !correctPractice.trim()) return;

    createContent(
      contentType,
      title.trim(),
      body.trim(),
      selectedTags,
      contentType === 'movement_fix' ? correctPractice.trim() : undefined,
      relatedAppointmentId || undefined
    );
    router.push('/discover');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white border-b border-gray-200 p-4 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => router.back()} className="text-gray-600 flex items-center gap-1">
          <span>←</span>
        </button>
        <span className="font-medium text-gray-800">发布内容</span>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-4">
        {/* Content Type Selector */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">内容类型</label>
          <div className="flex gap-2">
            <button
              onClick={() => setContentType('training_note')}
              className={`flex-1 py-3 rounded-xl text-sm font-medium transition-colors ${contentType === 'training_note' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              📝 训练笔记
            </button>
            <button
              onClick={() => setContentType('movement_fix')}
              className={`flex-1 py-3 rounded-xl text-sm font-medium transition-colors ${contentType === 'movement_fix' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              🎯 动作纠错
            </button>
          </div>
        </div>

        {/* Title */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">标题</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder={contentType === 'training_note' ? '分享你的训练心得...' : '常见的错误动作...'}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
          />
        </div>

        {/* Body */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {contentType === 'training_note' ? '正文' : '描述常见错误'}
          </label>
          <textarea
            value={body}
            onChange={e => setBody(e.target.value)}
            placeholder={contentType === 'training_note' ? '详细分享你的经验...' : '详细描述这个动作常见的错误...'}
            rows={6}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none resize-none"
          />
        </div>

        {/* Correct Practice (only for movement_fix) */}
        {contentType === 'movement_fix' && (
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">正确做法</label>
            <textarea
              value={correctPractice}
              onChange={e => setCorrectPractice(e.target.value)}
              placeholder="详细描述正确的动作应该是怎样的..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none resize-none"
            />
          </div>
        )}

        {/* Tags */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">关联训练项目</label>
          <div className="flex flex-wrap gap-2">
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedTags.includes(tag) ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Related Appointment (optional) */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            关联约练（可选）
          </label>
          <select
            value={relatedAppointmentId}
            onChange={e => setRelatedAppointmentId(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
          >
            <option value="">不关联</option>
            {appointments.map(apt => {
              const otherUserId = apt.toUser === 'user_current' ? apt.fromUser : apt.toUser;
              return (
                <option key={apt.id} value={apt.id}>
                  {new Date(apt.datetime).toLocaleDateString('zh-CN')} 约练
                </option>
              );
            })}
          </select>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={
            !title.trim() ||
            !body.trim() ||
            selectedTags.length === 0 ||
            (contentType === 'movement_fix' && !correctPractice.trim())
          }
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
        >
          发布
        </button>
      </div>
    </div>
  );
}
