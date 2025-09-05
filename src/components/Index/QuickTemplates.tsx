import React from 'react';
import { 
  MessageSquare,
  BookOpen,
  Users,
  BarChart3,
  Target
} from "lucide-react";

interface QuickTemplatesProps {
  promptTemplates: Array<{
    category: string;
    title: string;
    subtitle: string;
    icon: string;
    prompt: string;
  }>;
  handleQuickAction: (category: string) => void;
}

function QuickTile({ 
  title, 
  subtitle, 
  icon: iconName, 
  onClick, 
  disabled = false 
}: { 
  title: string; 
  subtitle: string; 
  icon: string; 
  onClick: () => void; 
  disabled?: boolean 
}) {
  // 圖標映射
  const iconMap: { [key: string]: React.ComponentType<any> } = {
    MessageSquare,
    BookOpen,
    Users,
    BarChart3,
    Target
  };
  
  const Icon = iconMap[iconName] || MessageSquare;

  return (
    <div 
      onClick={disabled ? undefined : onClick}
      className={`group flex items-center gap-3 rounded-2xl border border-gray-200 p-4 shadow-sm transition-all ${
        disabled 
          ? 'opacity-50 cursor-not-allowed' 
          : 'hover:shadow-md cursor-pointer hover:bg-gray-50'
      }`}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200">
        <Icon className="h-5 w-5 text-gray-700" />
      </div>
      <div className="flex min-w-0 flex-col">
        <div className="truncate text-sm font-medium text-gray-800">{title}</div>
        <div className="truncate text-xs text-gray-500">{subtitle}</div>
      </div>
    </div>
  );
}

export default function QuickTemplates({ promptTemplates, handleQuickAction }: QuickTemplatesProps) {
  return (
    <div className="w-full space-y-4">
      <h3 className="text-lg font-semibold text-gray-800 text-center">三大核心功能</h3>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {promptTemplates.map((template, index) => (
          <QuickTile
            key={index}
            title={template.title}
            subtitle={template.subtitle}
            icon={template.icon}
            onClick={() => handleQuickAction(template.category)}
          />
        ))}
      </div>
    </div>
  );
}
