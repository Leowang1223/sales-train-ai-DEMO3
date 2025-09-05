/**
 * 主導航組件
 * 支持在不同功能模塊間切換
 */
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function MainNavigation() {
  const pathname = usePathname();

  const navigationItems = [
    {
      href: '/',
      label: 'Home',
      description: 'Platform Homepage'
    },
    {
      href: '/sales-simulation',
      label: 'Sales Simulation',
      description: 'AI Sales Scenario Simulation Training'
    },
    {
      href: '/data-analysis',
      label: 'Data Analysis',
      description: 'Upload Files for Intelligent Analysis'
    },
    {
      href: '/sales-simulation/demo',
      label: 'Demo Page',
      description: 'Feature Demonstration'
    }
  ];

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  return (
    <nav className="bg-black border-b border-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <div className="text-2xl font-bold text-white">AI</div>
              <span className="text-xl font-bold text-white">
                AI 銷售訓練平台
              </span>
            </Link>
          </div>

          {/* 主導航 */}
          <div className="hidden md:flex items-center space-x-8">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors
                  ${isActive(item.href)
                    ? 'bg-white text-black border border-white'
                    : 'text-white hover:text-black hover:bg-white'
                  }
                `}
                title={item.description}
              >
                <span>{item.label}</span>
              </Link>
            ))}
          </div>

          {/* 移動端菜單按鈕 */}
          <div className="md:hidden flex items-center">
            <button
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
              aria-controls="mobile-menu"
              aria-expanded="false"
            >
              <span className="sr-only">打開主菜單</span>
              <svg
                className="block h-6 w-6"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* 移動端菜單 */}
      <div className="md:hidden" id="mobile-menu">
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-50">
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`
                flex items-center space-x-3 px-3 py-2 rounded-md text-base font-medium transition-colors
                ${isActive(item.href)
                  ? 'bg-white text-black'
                  : 'text-white hover:text-black hover:bg-white'
                }
              `}
            >
              <div>
                <div>{item.label}</div>
                <div className="text-xs text-gray-300">{item.description}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
