import React from 'react';
import { 
  ChevronDown, 
  ChevronRight, 
  LayoutDashboard, 
  ClipboardCheck, 
  Users, 
  Wallet, 
  Briefcase, 
  Bell, 
  BarChart3, 
  Settings, 
  FileText,
  UserCog,
  ShieldAlert,
  PanelLeftClose
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  activeView: string;
  onNavigate: (view: string) => void;
}

interface MenuItem {
  title: string;
  icon?: React.ReactNode;
  active?: boolean;
  expanded?: boolean;
  children?: string[];
  hasSubmenu?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar, activeView, onNavigate }) => {
  const isConfigActive = activeView === 'page-config';

  const menuItems: MenuItem[] = [
    { title: '总概览', icon: <LayoutDashboard size={18} /> },
    { title: '审核任务', icon: <ClipboardCheck size={18} />, hasSubmenu: true },
    // Removed "Customer Audit" (客户审核)
    { title: '客户管理', icon: <UserCog size={18} /> },
    { title: '资金管理', icon: <Wallet size={18} /> },
    { title: 'IB管理', icon: <Briefcase size={18} /> },
    { title: '通知中心', icon: <Bell size={18} /> },
    { title: '报表管理', icon: <BarChart3 size={18} /> },
    { title: '系统用户', icon: <Settings size={18} /> },
    { title: '行为日志', icon: <FileText size={18} /> },
    { 
      title: '平台管理', 
      icon: <ShieldAlert size={18} />, 
      active: isConfigActive, 
      expanded: true, 
      children: ['通用设置', '交易服务器设置', '区域列表', '牌照列表', '区域基本设置', '通知模板', '开户设置', '审批设置', '资金设置', '佣金设置', '定制化配置']
    },
    { 
        title: '问卷管理', 
        icon: <FileText size={18} />,
        hasSubmenu: true,
        children: ['问卷列表', '题库列表']
    },
  ];

  const handleItemClick = (parentTitle: string, childTitle?: string) => {
      if (childTitle === '开户设置') {
          onNavigate('page-config');
      }
  };

  if (!isOpen) return null;

  return (
    <div className="flex h-full w-64 flex-col border-r border-gray-200 bg-white transition-all duration-300 ease-in-out hidden md:flex">
      {/* Brand */}
      <div className="flex h-14 items-center px-4 border-b border-gray-100">
         <div className="flex items-center gap-2 font-bold text-gray-800 cursor-pointer" onClick={() => onNavigate('page-config')}>
             <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center text-white">S</div>
             <span>Singularity Storm</span>
         </div>
      </div>

      {/* Menu */}
      <div className="flex-1 overflow-y-auto py-4 scrollbar-hide">
        <nav className="space-y-1 px-2">
          {menuItems.map((item, index) => (
            <div key={index} className="mb-1">
              {/* Parent Item */}
              <div 
                className={`flex cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  item.active 
                    ? 'text-blue-600 bg-blue-50/50' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.title}</span>
                </div>
                {(item.hasSubmenu || item.children) && (
                  item.expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
                )}
              </div>

              {/* Children Items */}
              {item.expanded && item.children && (
                <div className="mt-1 space-y-1 pl-9">
                  {item.children.map((child, childIndex) => {
                    // Determine if this child is the active one
                    let isChildActive = false;
                    if (isConfigActive && child === '开户设置') isChildActive = true;

                    return (
                      <div
                        key={childIndex}
                        onClick={() => handleItemClick(item.title, child)}
                        className={`group flex cursor-pointer items-center rounded-md px-3 py-2 text-sm transition-colors ${
                          isChildActive
                            ? 'bg-blue-50 text-blue-600 font-medium'
                            : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        {child}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>

      {/* Footer Toggle */}
      <div className="flex h-10 items-center border-t border-gray-200 px-4 text-gray-400 cursor-pointer hover:bg-gray-50" onClick={toggleSidebar}>
        <PanelLeftClose size={18} />
      </div>
    </div>
  );
};

export default Sidebar;