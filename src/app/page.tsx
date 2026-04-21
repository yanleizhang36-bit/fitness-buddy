'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';
import { Goal, Level, Activity, TimeSlot, Gender } from '@/lib/types';

export default function AuthPage() {
  const router = useRouter();
  const { login, register, currentUser } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [nickname, setNickname] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [age, setAge] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<Goal[]>([]);
  const [level, setLevel] = useState<Level>('新手');
  const [selectedActivities, setSelectedActivities] = useState<Activity[]>([]);
  const [gym, setGym] = useState('');
  const [selectedTimeSlots, setSelectedTimeSlots] = useState<TimeSlot[]>([]);
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (currentUser) {
      router.push('/discover');
    }
  }, [currentUser]);

  if (currentUser) {
    return null;
  }

  const goals: Goal[] = ['增肌', '减脂', '塑形'];
  const levels: Level[] = ['新手', '进阶', '大佬'];
  const activities: Activity[] = ['力量', '有氧', '瑜伽', '搏击'];
  const timeSlots: TimeSlot[] = ['早晨', '下午', '晚上'];

  const toggleItem = <T,>(item: T, arr: T[], setArr: (v: T[]) => void) => {
    if (arr.includes(item)) {
      setArr(arr.filter(i => i !== item));
    } else {
      setArr([...arr, item]);
    }
  };

  const handleLogin = () => {
    if (!nickname.trim()) return;
    login(nickname.trim());
    router.push('/discover');
  };

  const handleRegister = () => {
    if (!nickname.trim() || selectedGoals.length === 0 || selectedActivities.length === 0 || selectedTimeSlots.length === 0) return;
    register({
      nickname: nickname.trim(),
      gender,
      age: parseInt(age) || 25,
      goals: selectedGoals,
      level,
      activities: selectedActivities,
      gym,
      timeSlots: selectedTimeSlots,
      bio,
    });
    router.push('/discover');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🏋️</div>
          <h1 className="text-2xl font-bold text-gray-800">健身搭子</h1>
          <p className="text-gray-500 text-sm mt-1">约练就现在，找到你的健身伙伴</p>
        </div>

        <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
          <button
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${isLogin ? 'bg-white text-indigo-600 shadow' : 'text-gray-500'}`}
            onClick={() => setIsLogin(true)}
          >
            登录
          </button>
          <button
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${!isLogin ? 'bg-white text-indigo-600 shadow' : 'text-gray-500'}`}
            onClick={() => setIsLogin(false)}
          >
            注册
          </button>
        </div>

        {isLogin ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">昵称</label>
              <input
                type="text"
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                placeholder="输入昵称"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>
            <button
              onClick={handleLogin}
              disabled={!nickname.trim()}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
            >
              开始找搭子
            </button>
          </div>
        ) : (
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">昵称</label>
              <input
                type="text"
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                placeholder="给自己起个名字"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">性别</label>
                <select
                  value={gender}
                  onChange={e => setGender(e.target.value as Gender)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="male">男</option>
                  <option value="female">女</option>
                  <option value="secret">保密</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">年龄</label>
                <input
                  type="number"
                  value={age}
                  onChange={e => setAge(e.target.value)}
                  placeholder="25"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">训练目标</label>
              <div className="flex gap-2 flex-wrap">
                {goals.map(g => (
                  <button
                    key={g}
                    onClick={() => toggleItem(g, selectedGoals, setSelectedGoals)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedGoals.includes(g) ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">训练水平</label>
              <div className="flex gap-2 flex-wrap">
                {levels.map(l => (
                  <button
                    key={l}
                    onClick={() => setLevel(l)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${level === l ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">常练项目</label>
              <div className="flex gap-2 flex-wrap">
                {activities.map(a => (
                  <button
                    key={a}
                    onClick={() => toggleItem(a, selectedActivities, setSelectedActivities)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedActivities.includes(a) ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">常去健身房</label>
              <input
                type="text"
                value={gym}
                onChange={e => setGym(e.target.value)}
                placeholder="如：威尔士健身国贸店"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">可约时间段</label>
              <div className="flex gap-2 flex-wrap">
                {timeSlots.map(t => (
                  <button
                    key={t}
                    onClick={() => toggleItem(t, selectedTimeSlots, setSelectedTimeSlots)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${selectedTimeSlots.includes(t) ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">个人简介</label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="介绍一下自己..."
                rows={2}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
              />
            </div>

            <button
              onClick={handleRegister}
              disabled={!nickname.trim() || selectedGoals.length === 0 || selectedActivities.length === 0 || selectedTimeSlots.length === 0}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
            >
              完成注册
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
