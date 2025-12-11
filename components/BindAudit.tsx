import React, { useState } from 'react';
import { 
  Search, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  ChevronLeft, 
  ChevronRight, 
  User, 
  ArrowLeft, 
  UploadCloud, 
  X, 
  Monitor, 
  Link,
  History,
  Globe,
  Tags,
  CreditCard,
  FileImage
} from 'lucide-react';

// --- Types ---

interface AuditRecord {
  time: string;
  type: string;
  operator: string;
  status: string;
  reason: string;
}

interface ExistingAccount {
  id: string;
  platform: 'MT4' | 'MT5';
  server: string;
  type: string;
  balance: string;
  equity: string;
  status: 'active' | 'disabled';
  createTime: string;
}

interface BindRequest {
  id: string;
  requestId: string;
  userId: string;
  userName: string;
  email: string;
  phone: string;
  country: string;
  region: string; 
  
  // Account Info to Bind
  platform: 'MT4' | 'MT5';
  accountId: string;
  serverName: string;
  serverPing: number;
  accountType: string;
  leverage: string;
  currency: string;
  
  proofImage: string; 
  applyTime: string;
  assignee: string; 
  status: 'pending' | 'approved' | 'rejected';

  // Context Data
  existingAccounts: ExistingAccount[];
  history: AuditRecord[];
}

// --- Mock Data ---

const INITIAL_DATA: BindRequest[] = [
  {
    id: '1',
    requestId: 'REQ-20241122-001',
    userId: 'U002',
    userName: 'John Smith',
    email: 'john.smith@example.com',
    phone: '+1 555****1234',
    country: '美国',
    region: '美洲',
    platform: 'MT5',
    accountId: '888001',
    serverName: 'Singularity-Live01',
    serverPing: 24,
    accountType: 'Standard',
    leverage: '1:100',
    currency: 'USD',
    proofImage: 'placeholder',
    applyTime: '2024/11/22 10:30',
    assignee: 'Alex.W',
    status: 'pending',
    existingAccounts: [
      { id: '200105', platform: 'MT5', server: 'Singularity-Live01', type: 'Standard', balance: '12,500.00', equity: '12,500.00', status: 'active', createTime: '2024-11-02' },
      { id: '200106', platform: 'MT5', server: 'Singularity-Live01', type: 'Standard', balance: '0.00', equity: '0.00', status: 'active', createTime: '2024-11-05' }
    ],
    history: [
        { time: '2024/11/22 10:30', type: '系统初审', operator: 'System', status: '待人工复核', reason: '-' }
    ]
  },
  {
    id: '2',
    requestId: 'REQ-20241121-009',
    userId: 'U001',
    userName: '张三',
    email: 'zhangsan@example.com',
    phone: '+86 138****8888',
    country: '中国',
    region: '亚洲',
    platform: 'MT4',
    accountId: '600234',
    serverName: 'Global-Demo',
    serverPing: 45,
    accountType: 'ECN',
    leverage: '1:500',
    currency: 'USD',
    proofImage: 'placeholder',
    applyTime: '2024/11/21 14:20',
    assignee: 'Sarah.L',
    status: 'pending',
    existingAccounts: [],
    history: [
        { time: '2024/11/21 14:20', type: '系统初审', operator: 'System', status: '待人工复核', reason: '-' }
    ]
  }
];

const BindAudit: React.FC = () => {
  const [view, setView] = useState<'list' | 'detail'>('list');
  const [requests, setRequests] = useState<BindRequest[]>(INITIAL_DATA);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  
  // Modals
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // Filter States
  const [statusFilter, setStatusFilter] = useState('pending');

  const selectedRequest = requests.find(r => r.id === selectedRequestId);

  const handleViewDetail = (id: string) => {
    setSelectedRequestId(id);
    setView('detail');
  };

  const handleBack = () => {
    setSelectedRequestId(null);
    setView('list');
  };

  const handleDecision = (status: 'approved' | 'rejected', reason: string = '') => {
      if (!selectedRequestId) return;

      const now = new Date();
      const timeString = `${now.getFullYear()}/${now.getMonth()+1}/${now.getDate()} ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

      const newRecord: AuditRecord = {
          time: timeString,
          type: '人工审核',
          operator: 'Admin', // In real app, this is current user
          status: status === 'approved' ? '审核通过' : '审核不通过',
          reason: reason || '-'
      };

      setRequests(prev => prev.map(req => {
          if (req.id === selectedRequestId) {
              return {
                  ...req,
                  status: status,
                  history: [newRecord, ...req.history] // Prepend new record
              };
          }
          return req;
      }));

      setShowApproveModal(false);
      setShowRejectModal(false);
      setRejectReason('');
  };

  // --- List View ---
  const ListView = () => (
    <div className="flex flex-col h-full">
      <h1 className="text-xl font-bold text-gray-900 mb-6">绑定审核</h1>
      
      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="flex flex-wrap items-center gap-4">
             <div className="flex items-center">
                 <input type="text" placeholder="搜索用户ID、姓名、邮箱、手机号" className="w-80 rounded-l-md border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                 <button className="bg-blue-600 text-white px-4 py-2 rounded-r-md hover:bg-blue-700 text-sm border border-blue-600">
                    <Search size={18} />
                 </button>
            </div>
            
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none focus:border-blue-500 w-32"
            >
                <option value="pending">待审核</option>
                <option value="approved">已通过</option>
                <option value="rejected">已拒绝</option>
                <option value="all">全部状态</option>
            </select>

            <select className="rounded-md border border-gray-300 px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none focus:border-blue-500 w-32">
                <option>全部区域</option>
                <option>亚洲</option>
                <option>欧洲</option>
                <option>美洲</option>
            </select>

            <select className="rounded-md border border-gray-300 px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none focus:border-blue-500 w-32">
                <option>全部平台</option>
                <option>MT4</option>
                <option>MT5</option>
            </select>

            <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600 select-none">
                <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500" />
                仅展示自己
            </label>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex-1 flex flex-col overflow-hidden">
         <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                    <tr>
                        <th className="px-6 py-4">序号</th>
                        <th className="px-6 py-4">用户信息</th>
                        <th className="px-6 py-4">邮箱</th>
                        <th className="px-6 py-4">手机号</th>
                        <th className="px-6 py-4">国家</th>
                        <th className="px-6 py-4">地区</th>
                        <th className="px-6 py-4">绑定账号</th>
                        <th className="px-6 py-4">审核状态</th>
                        <th className="px-6 py-4">分配人员</th>
                        <th className="px-6 py-4">提交时间</th>
                        <th className="px-6 py-4">操作</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {requests.filter(i => statusFilter === 'all' || i.status === statusFilter).map((item, index) => (
                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                            <td className="px-6 py-4">
                                <div className="font-bold text-gray-900">{item.userName}</div>
                                <div className="text-xs text-gray-500">ID: {item.userId}</div>
                            </td>
                            <td className="px-6 py-4 text-gray-600">{item.email}</td>
                            <td className="px-6 py-4 text-gray-600">{item.phone}</td>
                            <td className="px-6 py-4 flex items-center gap-1.5">
                                <Globe size={14} className="text-blue-400" />
                                {item.country}
                            </td>
                            <td className="px-6 py-4 text-gray-600">{item.region}</td>
                            <td className="px-6 py-4">
                                <div className="font-bold text-gray-800">{item.platform} - {item.accountId}</div>
                                <div className="text-xs text-gray-400">{item.serverName}</div>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`px-2.5 py-1 rounded text-xs border font-medium ${
                                    item.status === 'pending' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                                    item.status === 'approved' ? 'bg-green-50 text-green-600 border-green-100' :
                                    'bg-red-50 text-red-600 border-red-100'
                                }`}>
                                    {item.status === 'pending' ? '待审核' : item.status === 'approved' ? '已通过' : '已拒绝'}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-gray-900">{item.assignee}</td>
                            <td className="px-6 py-4 text-gray-500">
                                <div className="flex flex-col">
                                    <span>{item.applyTime.split(' ')[0]}</span>
                                    <span className="text-xs text-gray-400">{item.applyTime.split(' ')[1]}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <button 
                                  onClick={() => handleViewDetail(item.id)}
                                  className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-bold transition-colors"
                                >
                                    <Eye size={14} /> 查看详情
                                </button>
                            </td>
                        </tr>
                    ))}
                    {requests.filter(i => statusFilter === 'all' || i.status === statusFilter).length === 0 && (
                        <tr>
                            <td colSpan={11} className="px-6 py-12 text-center text-gray-400">
                                暂无数据
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
         </div>
         {/* Pagination */}
        <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between sm:justify-start gap-4 text-sm text-gray-500 bg-gray-50">
             <span>显示 {requests.filter(i => statusFilter === 'all' || i.status === statusFilter).length} 条数据</span>
             <div className="flex items-center gap-2">
                <button className="p-1.5 rounded border border-gray-200 bg-white hover:bg-gray-50 text-gray-400 disabled:opacity-50"><ChevronLeft size={16} /></button>
                <button className="w-8 h-8 flex items-center justify-center rounded border border-blue-500 bg-white text-blue-600 font-bold shadow-sm">1</button>
                <button className="p-1.5 rounded border border-gray-200 bg-white hover:bg-gray-50 text-gray-400 disabled:opacity-50"><ChevronRight size={16} /></button>
             </div>
        </div>
      </div>
    </div>
  );

  // --- Detail View ---
  const DetailView = () => {
    if (!selectedRequest) return null;

    return (
      <div className="flex flex-col h-full relative pb-20">
        {/* Back Button */}
        <div className="mb-4">
            <button 
                onClick={handleBack}
                className="flex items-center gap-1 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-600 shadow-sm hover:bg-gray-50 transition-colors"
            >
                <ArrowLeft size={16} />
                <span>返回列表</span>
            </button>
        </div>

        {/* Title & Status */}
        <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-gray-900">绑定交易账户详情</h1>
                <span className="text-sm font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded font-mono border border-gray-200">
                    {selectedRequest.requestId}
                </span>
            </div>
            <span className={`px-3 py-1.5 rounded-full text-sm font-bold border ${
                selectedRequest.status === 'pending' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                selectedRequest.status === 'approved' ? 'bg-green-50 text-green-600 border-green-200' :
                'bg-red-50 text-red-600 border-red-200'
            }`}>
                {selectedRequest.status === 'pending' ? '待审核' : selectedRequest.status === 'approved' ? '已通过' : '已拒绝'}
            </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
            
            {/* Left Column: Account Info & Proof */}
            <div className="space-y-6">
                
                {/* 1. Bind Application Info Cards */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                        <Link size={18} className="text-blue-600"/> 
                        <h3 className="font-bold text-gray-900">绑定申请信息</h3>
                    </div>
                    <div className="p-6 space-y-6">
                        {/* Top Cards */}
                        <div className="grid grid-cols-4 gap-4">
                            <div className="bg-gray-50 rounded-lg p-4 text-center border border-gray-100">
                                <span className="text-xs text-gray-500 block mb-1">交易平台</span>
                                <span className="text-lg font-bold text-gray-900">{selectedRequest.platform}</span>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-4 text-center border border-gray-100">
                                <span className="text-xs text-gray-500 block mb-1">交易账号</span>
                                <span className="text-lg font-bold text-gray-900">{selectedRequest.accountId}</span>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-4 text-center border border-gray-100">
                                <span className="text-xs text-gray-500 block mb-1">账户货币</span>
                                <span className="text-lg font-bold text-gray-900">{selectedRequest.currency}</span>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-4 text-center border border-gray-100">
                                <span className="text-xs text-gray-500 block mb-1">杠杆比例</span>
                                <span className="text-lg font-bold text-gray-900">{selectedRequest.leverage}</span>
                            </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                            <div className="flex flex-col gap-1">
                                <span className="text-xs text-gray-500">服务器名称 (Server)</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-gray-900">{selectedRequest.serverName}</span>
                                    <span className="text-[10px] bg-green-50 text-green-600 px-1.5 py-0.5 rounded border border-green-100 flex items-center gap-1">
                                        Ping: {selectedRequest.serverPing}ms
                                    </span>
                                </div>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-xs text-gray-500">账号类型</span>
                                <span className="text-sm font-medium text-gray-900">{selectedRequest.accountType}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-xs text-gray-500">申请提交时间</span>
                                <span className="text-sm font-medium text-gray-900">{selectedRequest.applyTime}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-xs text-gray-500">申请ID</span>
                                <span className="text-sm font-medium text-gray-900">{selectedRequest.requestId}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. Existing Accounts */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                        <CreditCard size={18} className="text-blue-600"/> 
                        <h3 className="font-bold text-gray-900">已持有账号</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-500 font-medium">
                                <tr>
                                    <th className="px-6 py-3 font-normal">账号信息</th>
                                    <th className="px-6 py-3 font-normal">服务器</th>
                                    <th className="px-6 py-3 font-normal">账号类型</th>
                                    <th className="px-6 py-3 font-normal">资金配置</th>
                                    <th className="px-6 py-3 font-normal">余额/净值</th>
                                    <th className="px-6 py-3 font-normal">状态</th>
                                    <th className="px-6 py-3 font-normal">创建时间</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {selectedRequest.existingAccounts.map(acc => (
                                    <tr key={acc.id}>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900">{acc.id}</div>
                                            <span className="text-[10px] bg-gray-100 text-gray-500 px-1 rounded">{acc.platform}</span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 text-xs">{acc.server}</td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-bold text-gray-800">{acc.type}</div>
                                            <div className="text-xs text-gray-400">Standard</div>
                                        </td>
                                        <td className="px-6 py-4 text-xs">
                                            <div className="text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded w-fit mb-1">USD</div>
                                            <div className="text-gray-500">杠杆 1:100</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            <div>{acc.balance}</div>
                                            <div className="text-xs text-gray-400">Eq: {acc.equity}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded border border-green-100">正常</span>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-gray-500">{acc.createTime}</td>
                                    </tr>
                                ))}
                                {selectedRequest.existingAccounts.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-8 text-center text-gray-400 text-xs">该用户暂无其他账号</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* 3. Audit History */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                        <History size={18} className="text-blue-600"/> 
                        <h3 className="font-bold text-gray-900">绑定审核历史记录</h3>
                    </div>
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500 font-medium">
                            <tr>
                                <th className="px-6 py-3 font-normal">时间</th>
                                <th className="px-6 py-3 font-normal">操作类型</th>
                                <th className="px-6 py-3 font-normal">操作人</th>
                                <th className="px-6 py-3 font-normal">状态变更</th>
                                <th className="px-6 py-3 font-normal">备注/原因</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {selectedRequest.history.map((record, i) => (
                                <tr key={i}>
                                    <td className="px-6 py-4 text-gray-600">{record.time}</td>
                                    <td className="px-6 py-4 text-gray-900">{record.type}</td>
                                    <td className="px-6 py-4 text-gray-900">{record.operator}</td>
                                    <td className="px-6 py-4">
                                        <span className={`bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs border border-gray-200`}>
                                            {record.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-400">{record.reason}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

            </div>

            {/* Right Column: User Profile */}
            <div className="space-y-6">
                
                {/* User Overview */}
                <div className="rounded-lg border border-gray-200 bg-white shadow-sm p-5">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4">
                        <User size={16} className="text-gray-500"/> 用户概览
                    </h4>
                    <div className="flex flex-col items-center mb-6">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg mb-2">
                            {selectedRequest.userName.charAt(0)}
                        </div>
                        <span className="font-bold text-gray-900">{selectedRequest.userName}</span>
                        <span className="text-xs text-gray-500">ID: {selectedRequest.userId}</span>
                    </div>
                    
                    <div className="space-y-3 text-xs">
                        <div className="flex justify-between">
                            <span className="text-gray-500">手机号</span>
                            <span className="font-medium text-gray-900 text-right">{selectedRequest.phone}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">邮箱</span>
                            <span className="font-medium text-gray-900 text-right truncate max-w-[150px]">{selectedRequest.email}</span>
                        </div>
                        <div className="h-px bg-gray-100 my-2"></div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">客户分类</span>
                            <span className="font-medium text-gray-900">零售客户</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">角色</span>
                            <span className="font-medium text-gray-900">个人客户</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">国家</span>
                            <span className="font-medium text-gray-900">{selectedRequest.country}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">地区</span>
                            <span className="font-medium text-gray-900">{selectedRequest.region}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">注册来源</span>
                            <span className="font-medium text-gray-900">官网</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">偏好语言</span>
                            <span className="font-medium text-gray-900">中文 (简体)</span>
                        </div>
                        <div className="h-px bg-gray-100 my-2"></div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">注册时间</span>
                            <span className="text-gray-900">2024/11/01</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">最近登录IP</span>
                            <span className="text-gray-900">192.168.1.100</span>
                        </div>
                    </div>
                </div>

                {/* Historical IP */}
                <div className="rounded-lg border border-gray-200 bg-white shadow-sm p-5">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4">
                        <Globe size={16} className="text-gray-500"/> 历史登录IP
                    </h4>
                    <div className="space-y-3">
                        {[
                            { ip: '192.168.1.100', loc: '中国', time: '11/22 18:30' },
                            { ip: '192.168.1.101', loc: '中国', time: '11/21 22:20' },
                            { ip: '103.45.67.89', loc: '美国', time: '11/20 17:15' }
                        ].map((item, i) => (
                            <div key={i} className="flex flex-col bg-gray-50 p-3 rounded border border-gray-100">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm font-medium text-gray-900">{item.ip}</span>
                                    <span className="text-xs text-gray-400">{item.loc}</span>
                                </div>
                                <span className="text-xs text-gray-400">{item.time}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Same Device */}
                <div className="rounded-lg border border-gray-200 bg-white shadow-sm p-5">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4">
                        <Monitor size={16} className="text-gray-500"/> 同设备账户
                    </h4>
                    <div className="space-y-2 text-sm">
                        <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                            <div className="flex items-center gap-2 text-gray-600">
                                <span className="font-mono text-xs">U007</span>
                                <span>王七</span>
                            </div>
                            <span className="text-xs border border-gray-200 bg-white px-1.5 py-0.5 rounded text-gray-500">正常</span>
                        </div>
                        <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                            <div className="flex items-center gap-2 text-gray-600">
                                <span className="font-mono text-xs">U008</span>
                                <span>赵八</span>
                            </div>
                            <span className="text-xs border border-blue-100 bg-blue-50 px-1.5 py-0.5 rounded text-blue-600">冻结</span>
                        </div>
                    </div>
                </div>

                {/* Tags */}
                <div className="rounded-lg border border-gray-200 bg-white shadow-sm p-5">
                    <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4">
                        <Tags size={16} className="text-gray-500"/> 标签信息
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        <span className="px-2 py-1 rounded border border-yellow-200 bg-yellow-50 text-yellow-700 text-xs">VIP客户</span>
                        <span className="px-2 py-1 rounded border border-red-200 bg-red-50 text-red-700 text-xs">高风险</span>
                        <span className="px-2 py-1 rounded border border-blue-200 bg-blue-50 text-blue-700 text-xs">新用户</span>
                    </div>
                </div>

            </div>

        </div>

        {/* Footer Actions */}
        {selectedRequest.status === 'pending' && (
             <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-20 md:pl-64">
                <div className="max-w-7xl mx-auto flex items-center justify-center gap-4">
                     <button 
                        onClick={() => setShowApproveModal(true)}
                        className="flex items-center gap-2 rounded bg-green-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-100 hover:bg-green-600 transition-colors"
                     >
                        <CheckCircle2 size={18} /> 审核通过
                    </button>
                     <button 
                        onClick={() => setShowRejectModal(true)}
                        className="flex items-center gap-2 rounded bg-red-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-100 hover:bg-red-600 transition-colors"
                     >
                        <XCircle size={18} /> 审核不通过
                    </button>
                </div>
            </div>
        )}

        {/* Approve Modal */}
        {showApproveModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                <div className="w-full max-w-sm rounded-lg bg-white shadow-xl p-6 text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 size={24} className="text-green-600"/>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">确认通过申请？</h3>
                    <p className="text-sm text-gray-500 mb-6">通过后，该交易账户将正式绑定到用户 <strong>{selectedRequest.userName}</strong> 名下。</p>
                    <div className="flex gap-3">
                        <button onClick={() => setShowApproveModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">取消</button>
                        <button onClick={() => handleDecision('approved')} className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">确认通过</button>
                    </div>
                </div>
            </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-gray-100 p-4">
                        <h3 className="font-bold text-gray-900">审核不通过</h3>
                        <button onClick={() => setShowRejectModal(false)} className="text-gray-400 hover:text-gray-600">
                            <X size={20} />
                        </button>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1 block">
                                <span className="text-red-500 mr-1">*</span> 审核不通过理由
                            </label>
                            <textarea 
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                className="w-full h-32 rounded border border-gray-300 p-3 text-sm bg-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                                placeholder="请详细说明审核不通过的原因"
                                maxLength={500}
                            />
                            <div className="text-right text-xs text-gray-400 mt-1">{rejectReason.length} / 500</div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">佐证材料（可选）</label>
                            <div className="border-2 border-dashed border-gray-200 rounded-lg h-24 w-24 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                                <UploadCloud className="text-gray-400 mb-1" size={20}/>
                                <span className="text-xs text-gray-500">上传图片</span>
                            </div>
                        </div>
                    </div>
                    <div className="p-4 border-t border-gray-100 flex justify-end gap-3">
                        <button onClick={() => setShowRejectModal(false)} className="px-4 py-2 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">取消</button>
                        <button onClick={() => handleDecision('rejected', rejectReason)} className="px-4 py-2 rounded bg-red-600 text-sm font-medium text-white hover:bg-red-700">确认拒绝</button>
                    </div>
                </div>
            </div>
        )}

      </div>
    );
  };

  return (
      <>
        {view === 'list' && <ListView />}
        {view === 'detail' && <DetailView />}
      </>
  );
};

export default BindAudit;