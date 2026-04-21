'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/lib/context';

export default function TabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isShareEnabled } = useApp();

  const tabs = [
    { href: '/discover', label: '发现', icon: '🔍' },
    { href: '/circles', label: '圈子', icon: '👥' },
    { href: '/appointments', label: '约练', icon: '📅' },
    { href: '/my-profile', label: '我的', icon: '👤' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 z-50">
      <div className="max-w-md mx-auto flex justify-around items-center">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center py-1 px-3 rounded-lg transition-colors ${pathname === tab.href ? 'text-indigo-600 bg-indigo-50' : 'text-gray-400'}`}
          >
            <span className="text-xl">{tab.icon}</span>
            <span className="text-xs font-medium mt-0.5">{tab.label}</span>
          </Link>
        ))}

        {isShareEnabled && (
          <button
            onClick={() => router.push('/publish')}
            className="flex flex-col items-center py-1 px-3 rounded-lg text-purple-600 bg-purple-50 hover:bg-purple-100 transition-colors"
          >
            <span className="text-xl">➕</span>
            <span className="text-xs font-medium mt-0.5">发布</span>
          </button>
        )}
      </div>
    </div>
  );
}
