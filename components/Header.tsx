import React from 'react';
import { 
  Menu, 
  Search, 
  Settings, 
  Moon, 
  Bell, 
  X 
} from 'lucide-react';

interface HeaderProps {
  onMenuClick: () => void;
  activeView: string;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, activeView }) => {
  const isPageConfig = activeView === 'page-config';

  return (
    <header className="flex h-auto flex-col border-b border-gray-200 bg-white">
      {/* Top Bar */}
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <button onClick={onMenuClick} className="text-gray-500 hover:text-gray-700 md:hidden">
            <Menu size={20} />
          </button>
          
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <button className="text-gray-500 hover:text-gray-700 md:block hidden">
                <Menu size={20} />
            </button>
            <span className="ml-2">Singularity Storm</span>
            <span className="text-gray-300">/</span>
            
            {isPageConfig && (
                <>
                    <span>平台管理</span>
                    <span className="text-gray-300">/</span>
                    <span>开户设置</span>
                    <span className="text-gray-300">/</span>
                    <span className="text-gray-900 font-medium">页面配置</span>
                </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <Search className="absolute left-2.5 top-2.5 text-gray-400" size={14} />
            <input 
              type="text" 
              placeholder="搜索 K" 
              className="h-9 w-64 rounded-md border border-gray-200 bg-white pl-9 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex items-center gap-3 text-gray-500">
            <button className="p-1.5 hover:bg-gray-100 rounded-full"><Settings size={18} /></button>
            <button className="p-1.5 hover:bg-gray-100 rounded-full"><Moon size={18} /></button>
            <div className="relative">
              <button className="p-1.5 hover:bg-gray-100 rounded-full"><Bell size={18} /></button>
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">0</span>
            </div>
            <button className="flex h-8 w-8 items-center justify-center rounded-full bg-green-200 text-xs font-bold text-green-700">U</button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      {isPageConfig && (
          <div className="flex items-center gap-1 px-4 border-t border-gray-100">
            <div className="flex items-center gap-2 border-r border-gray-200 pr-2 py-2">
                <span className="text-xs text-gray-400 px-2 cursor-pointer hover:bg-gray-100 rounded py-1">分析页</span>
            </div>
            <div className="flex items-center gap-2 px-2 py-2 relative">
                <span className="text-xs text-blue-600 bg-blue-50 px-3 py-1.5 rounded-sm flex items-center gap-2 font-medium">
                    开户设置 <X size={12} className="text-blue-400 hover:text-blue-600"/>
                </span>
            </div>
          </div>
      )}
    </header>
  );
};

export default Header;