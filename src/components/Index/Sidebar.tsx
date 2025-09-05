import React from 'react';

interface SidebarProps {
  currentChatId?: string;
  onChatSelect?: (chatId: string) => void;
  onNewChat?: () => void;
  chatHistory?: any[];
  onDeleteChat?: (chatId: string) => void;
  onRenameChat?: (chatId: string, newTitle: string) => void;
  isOpen?: boolean;
  onToggle?: () => void;
  conversationHistory?: any[];
  clearHistory?: () => void;
}

function SideItem({ label }: { label: string }) {
  return (
    <li>
      <a className="group flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-white hover:bg-gray-800 cursor-pointer">
        <span className="truncate">{label}</span>
      </a>
    </li>
  );
}

function ChatRow({ title, isActive, onClick }: { title: string; isActive?: boolean; onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm ${
        isActive 
          ? 'bg-white text-black border border-white' 
          : 'text-white hover:bg-gray-800'
      }`}
    >
      <span className="truncate">{title}</span>
    </button>
  );
}

export default function Sidebar({ 
  currentChatId,
  onChatSelect,
  onNewChat,
  chatHistory,
  onDeleteChat,
  onRenameChat,
  isOpen,
  onToggle,
  conversationHistory,
  clearHistory
}: SidebarProps) {
  return (
    <aside className={`fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-64 transform bg-black border-r border-white transition-transform duration-300 ease-in-out ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    }`}>
      <div className="flex h-full flex-col p-4">
        <div className="mb-3 flex items-center justify-between">
          <button 
            onClick={onNewChat || clearHistory}
            className="inline-flex items-center gap-2 rounded-lg border border-white px-3 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            New Chat
          </button>
          <button className="rounded-lg p-2 text-white hover:bg-gray-800">
            Search
          </button>
        </div>

        <nav className="space-y-6 overflow-y-auto pr-2">
          <div>
            <div className="mb-1 px-2 text-xs font-semibold uppercase tracking-wide text-white">Core Features</div>
            <ul className="space-y-1">
              <SideItem label="Technique Teaching" />
              <SideItem label="Scenario Simulation" />
              <SideItem label="Performance Analysis" />
              <SideItem label="Strategy Consulting" />
            </ul>
          </div>

          <div>
            <div className="mb-1 px-2 text-xs font-semibold uppercase tracking-wide text-white">Industry Focus</div>
            <ul className="space-y-1">
              <SideItem label="Insurance" />
              <SideItem label="Real Estate" />
              <SideItem label="Finance" />
              <SideItem label="Technology" />
            </ul>
          </div>

          <div>
            <div className="mb-1 px-2 text-xs font-semibold uppercase tracking-wide text-white">Chat History</div>
            <div className="space-y-1">
              {(chatHistory || conversationHistory || []).slice(-6).map((chat, index) => (
                <ChatRow 
                  key={chat.id || index} 
                  title={chat.title || (chat.content?.slice(0, 30) + '...' || 'Empty message')} 
                  isActive={currentChatId === chat.id}
                  onClick={() => onChatSelect && chat.id && onChatSelect(chat.id)}
                />
              ))}
            </div>
          </div>

          <div className="mt-2 border-t border-white pt-3">
            <ul className="space-y-1">
              <SideItem label="Recent" />
              <SideItem label="Favorites" />
              <SideItem label="Trash" />
            </ul>
          </div>
        </nav>
      </div>
    </aside>
  );
}
