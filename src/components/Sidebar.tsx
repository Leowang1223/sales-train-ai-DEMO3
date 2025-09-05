/**
 * 聊天側邊欄組件 - 類似 ChatGPT 的聊天歷史記錄管理
 * 提供聊天記錄的顯示、新增、刪除、重新命名功能
 */
'use client';

import React, { useState, useEffect } from 'react';
import Button from './custom/Button';

interface ChatHistory {
  id: string;
  title: string;
  messages: Array<{role: string, content: string}>;
  createdAt: Date;
  updatedAt: Date;
  mode: string;
}

interface SidebarProps {
  currentChatId: string | null;
  onChatSelect: (chatId: string) => void;
  onNewChat: () => void;
  chatHistory: ChatHistory[];
  onDeleteChat: (chatId: string) => void;
  onRenameChat: (chatId: string, newTitle: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  currentChatId,
  onChatSelect,
  onNewChat,
  chatHistory,
  onDeleteChat,
  onRenameChat,
  isOpen,
  onToggle
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const handleRenameStart = (chat: ChatHistory) => {
    setEditingId(chat.id);
    setEditTitle(chat.title);
  };

  const handleRenameSave = () => {
    if (editingId && editTitle.trim()) {
      onRenameChat(editingId, editTitle.trim());
    }
    setEditingId(null);
    setEditTitle('');
  };

  const handleRenameCancel = () => {
    setEditingId(null);
    setEditTitle('');
  };

  const generateChatTitle = (messages: Array<{role: string, content: string}>, mode: string): string => {
    if (messages.length === 0) return `${mode} - 新對話`;

    const firstUserMessage = messages.find(m => m.role === 'user');
    if (firstUserMessage) {
      const content = firstUserMessage.content;
      return content.length > 30 ? content.substring(0, 30) + '...' : content;
    }

    return `${mode} - ${new Date().toLocaleDateString()}`;
  };

  return (
    <>
      {/* 側邊欄切換按鈕 */}
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 bg-gray-800 text-white p-2 rounded-md hover:bg-gray-700 transition-colors"
        title={isOpen ? '關閉側邊欄' : '開啟側邊欄'}
      >
        {isOpen ? '◁' : '▷'}
      </button>

      {/* 側邊欄 */}
      <div className={`fixed left-0 top-0 h-full bg-gray-900 text-white transition-all duration-300 ease-in-out z-40 ${
        isOpen ? 'w-80' : 'w-0'
      } overflow-hidden border-r border-gray-700`}>
        <div className="p-4 h-full flex flex-col">
          {/* 標題 */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">聊天記錄</h2>
            <button
              onClick={onNewChat}
              className="bg-black hover:bg-gray-800 text-white px-3 py-1 rounded text-sm transition-colors"
              title="新對話"
            >
              ➕ 新增
            </button>
          </div>

          {/* 聊天記錄列表 */}
          <div className="flex-1 overflow-y-auto space-y-2">
            {chatHistory.length === 0 ? (
              <div className="text-gray-400 text-center py-8">
                <div className="text-4xl mb-2 font-bold">CHAT</div>
                <p>還沒有聊天記錄</p>
                <p className="text-sm">點擊「新增」開始新對話</p>
              </div>
            ) : (
              chatHistory.map((chat) => (
                <div
                  key={chat.id}
                  className={`group relative p-3 rounded-lg cursor-pointer transition-colors ${
                    currentChatId === chat.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 hover:bg-gray-700 text-gray-200'
                  }`}
                >
                  {editingId === chat.id ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-gray-700 text-white px-2 py-1 rounded text-sm"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') handleRenameSave();
                          if (e.key === 'Escape') handleRenameCancel();
                        }}
                        autoFocus
                      />
                      <div className="flex space-x-1">
                        <button
                          onClick={handleRenameSave}
                          className="text-xs bg-black hover:bg-gray-800 text-white px-2 py-1 rounded"
                        >
                          保存
                        </button>
                        <button
                          onClick={handleRenameCancel}
                          className="text-xs bg-gray-600 hover:bg-gray-700 px-2 py-1 rounded"
                        >
                          取消
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div
                        onClick={() => onChatSelect(chat.id)}
                        className="pr-8"
                      >
                        <div className="font-medium text-sm mb-1 truncate">
                          {chat.title}
                        </div>
                        <div className="text-xs text-gray-400">
                          {chat.updatedAt.toLocaleDateString()} {chat.updatedAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {chat.mode} • {chat.messages.length} 則訊息
                        </div>
                      </div>

                      {/* 操作按鈕 */}
                      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRenameStart(chat);
                          }}
                          className="text-gray-400 hover:text-white p-1 rounded"
                          title="重新命名"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm('確定要刪除這個聊天記錄嗎？')) {
                              onDeleteChat(chat.id);
                            }
                          }}
                          className="text-gray-400 hover:text-red-400 p-1 rounded"
                          title="刪除"
                        >
                          🗑️
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>

          {/* 底部資訊 */}
          <div className="mt-4 pt-4 border-t border-gray-700">
            <div className="text-xs text-gray-500 text-center">
              共 {chatHistory.length} 個對話
            </div>
          </div>
        </div>
      </div>

      {/* 遮罩層 */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={onToggle}
        />
      )}
    </>
  );
};

export default Sidebar;
