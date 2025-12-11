import React, { useState } from 'react';
import { 
  Search, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight, 
  ShieldAlert, 
  TrendingUp, 
  History, 
  AlertTriangle,
  Info,
  ArrowUpRight,
  User,
  ArrowLeft,
  Briefcase,
  UploadCloud,
  X
} from 'lucide-react';

interface LeverageRequest {
  id: string;
  requestId: string;
  mt4Account: string;
  userName: string;
  userId: string;
  region: string;
  clientType: 'Retail' | 'Professional';
  
  currentLeverage: string;
  requestedLeverage: string;
  requestTime: string;
  
  status: 'pending' | 'approved' | 'rejected';
  riskLevel: 'low' | 'medium' | 'high';
  priority: 'normal' | 'high';
  
  equity: number;
  marginLevel: number;
  floatingPL: number;
  maxDrawdown: number;
  regulatoryLimit: string;
}

const INITIAL_DATA: LeverageRequest[] = [
  {
    id: '1',
    requestId: 'REQ-20241122-001',
    mt4Account: '88800105',
    userName: 'Alice Wong',
    userId: 'U1005',
    region: '中国 (CN)',
    clientType: 'Retail',
    currentLeverage: '1:100',
    requestedLeverage: '1:500',
    requestTime: '2024/11/22 14:30:00',
    status: 'pending',
    riskLevel: 'high',
    priority: 'high',
    equity: 12500.50,
    marginLevel: 150,
    floatingPL: -2500,
    maxDrawdown: 45.5,
    regulatoryLimit: '1:500',
  },
  {
    id: '2',
    requestId: 'REQ-20241122-002',
    mt4Account: '88800233',
    userName: 'Bob Miller',
    userId: 'U1008',
    region: '英国 (UK)',
    clientType: 'Retail',
    currentLeverage: '1:30',
    requestedLeverage: '1:100',
    requestTime: '2024/11/22 15:15:00',
    status: 'pending',
    riskLevel: 'high', 
    priority: 'normal',
    equity: 50000,
    marginLevel: 500,
    floatingPL: 1200,
    maxDrawdown: 10,
    regulatoryLimit: '1:30',
  },
  {
    id: '3',
    requestId: 'REQ-20241122-003',
    mt4Account: '88800311',
    userName: 'Charlie Zhang',
    userId: 'U2022',
    region: '澳洲 (AU)',
    clientType: 'Professional',
    currentLeverage: '1:100',
    requestedLeverage: '1:200',
    requestTime: '2024/11/22 16:00:00',
    status: 'approved',
    riskLevel: 'low',
    priority: 'normal',
    equity: 150000,
    marginLevel: 1200,
    floatingPL: 5000,
    maxDrawdown: 5,
    regulatoryLimit: '1:500',
  }
];

const LeverageAudit: React.FC = () => {
  const [view, setView] = useState<'list' | 'detail'>('list');
  const [requests, setRequests] = useState<LeverageRequest[]>(INITIAL_DATA);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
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

  const updateStatus = (id: string, status: 'approved' | 'rejected') => {
      setRequests(prev => prev.map(req => 
          req.id === id ? { ...req, status } : req
      ));
      if (status === 'rejected') setShowRejectModal(false);
  };

  // --- List View Component ---
  const ListView = () => (
    <div className="flex flex-col h-full">
      <h1 className="text-xl font-bold text-gray-900 mb-6">杠杆审核</h1>
      
      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="flex flex-wrap items-center gap-4">
             <div className="flex items-center">
                 <input type="text" placeholder="搜索申请单号、MT4账号、用户名" className="w-80 rounded-l-md border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                 <button className="bg-blue-600 text-white px-4 py-2 rounded-r-md hover:bg-blue-700 text-sm border border-blue-600">
                    <Search size={18} />
                 </button>
            </div>
            
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-32"
            >
                <option value="all">全部状态</option>
                <option value="pending">待审核</option>
                <option value="approved">已通过</option>
                <option value="rejected">已拒绝</option>
            </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex-1 flex flex-col overflow-hidden">
         <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                    <tr>
                        <th className="px-6 py-4">序号</th>
                        <th className="px-6 py-4">申请单号</th>
                        <th className="px-6 py-4">MT4/MT5账号</th>
                        <th className="px-6 py-4">用户信息</th>
                        <th className="px-6 py-4">杠杆变更</th>
                        <th className="px-6 py-4">申请时间</th>
                        <th className="px-6 py-4">状态</th>
                        <th className="px-6 py-4">操作</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {requests.filter(i => statusFilter === 'all' || i.status === statusFilter).map((item, index) => (
                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                            <td className="px-6 py-4 font-mono text-gray-600">{item.requestId}</td>
                            <td className="px-6 py-4 font-bold text-gray-900">{item.mt4Account}</td>
                            <td className="px-6 py-4">
                                <div className="text-gray-900 font-medium">{item.userName}</div>
                                <div className="text-xs text-gray-500">ID: {item.userId}</div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-2 text-gray-700 bg-gray-50 px-2 py-1 rounded border border-gray-200 w-fit">
                                    <span className="text-gray-500">{item.currentLeverage}</span>
                                    <ArrowRight size={14} className="text-blue-500" />
                                    <span className="font-bold text-gray-900">{item.requestedLeverage}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-gray-500">{item.requestTime}</td>
                            <td className="px-6 py-4">
                                <span className={`px-2.5 py-1 rounded text-xs border font-medium ${
                                    item.status === 'pending' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                                    item.status === 'approved' ? 'bg-green-50 text-green-600 border-green-100' :
                                    'bg-red-50 text-red-600 border-red-100'
                                }`}>
                                    {item.status === 'pending' ? '待审核' : item.status === 'approved' ? '已通过' : '已拒绝'}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <button 
                                  onClick={() => handleViewDetail(item.id)}
                                  className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-medium transition-colors"
                                >
                                    <Eye size={14} /> 审核详情
                                </button>
                            </td>
                        </tr>
                    ))}
                    {requests.filter(i => statusFilter === 'all' || i.status === statusFilter).length === 0 && (
                        <tr>
                            <td colSpan={8} className="px-6 py-12 text-center text-gray-400">
                                暂无数据
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
         </div>
      </div>
    </div>
  );

  // --- Detail View Component ---
  const DetailView = () => {
    if (!selectedRequest) return null;

    return (
      <div className="flex flex-col h-full relative pb-20">
        <div className="mb-4">
            <button 
                onClick={handleBack}
                className="flex items-center gap-1 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-600 shadow-sm hover:bg-gray-50 transition-colors"
            >
                <ArrowLeft size={16} />
                <span>返回列表</span>
            </button>
        </div>

        <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                申请单详情 
                <span className="text-sm font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded font-mono">{selectedRequest.requestId}</span>
            </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
            
            {/* Left Column: Request & Compliance Info */}
            <div className="space-y-6">
                
                {/* 1. Request Info (F-RD-001 Section 3.2.1) */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <Briefcase size={16} className="text-blue-600"/> 申请信息
                        </h3>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex flex-col gap-1">
                             <span className="text-xs text-gray-500">MT4/MT5账号</span>
                             <span className="text-sm font-bold text-gray-900">{selectedRequest.mt4Account}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                             <span className="text-xs text-gray-500">申请时间</span>
                             <span className="text-sm font-medium text-gray-900">{selectedRequest.requestTime}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                             <span className="text-xs text-gray-500">申请人姓名</span>
                             <span className="text-sm font-medium text-gray-900">{selectedRequest.userName}</span>
                        </div>
                         <div className="flex flex-col gap-1">
                             <span className="text-xs text-gray-500">申请人ID</span>
                             <span className="text-sm font-medium text-gray-900">{selectedRequest.userId}</span>
                        </div>
                        <div className="col-span-2 border-t border-gray-100 pt-4 mt-2">
                            <label className="text-xs text-gray-500 mb-2 block">杠杆变更申请</label>
                            <div className="flex items-center gap-4">
                                <div className="flex-1 bg-gray-50 p-3 rounded border border-gray-200 text-center">
                                    <span className="text-xs text-gray-500 block mb-1">当前杠杆</span>
                                    <span className="text-lg font-bold text-gray-700">{selectedRequest.currentLeverage}</span>
                                </div>
                                <ArrowRight className="text-blue-500" />
                                <div className="flex-1 bg-blue-50 p-3 rounded border border-blue-200 text-center">
                                    <span className="text-xs text-blue-600 block mb-1">目标杠杆</span>
                                    <span className="text-lg font-bold text-blue-700">{selectedRequest.requestedLeverage}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. Compliance Info */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <ShieldAlert size={16} className="text-blue-600"/> 合规信息
                        </h3>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                         <div className="flex flex-col gap-1">
                             <span className="text-xs text-gray-500">注册国家/地区</span>
                             <span className="text-sm font-medium text-gray-900">{selectedRequest.region}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                             <span className="text-xs text-gray-500">客户分类</span>
                             <span className={`text-sm font-medium px-2 py-0.5 rounded w-fit ${selectedRequest.clientType === 'Professional' ? 'bg-purple-50 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                                {selectedRequest.clientType === 'Retail' ? '零售客户 (Retail)' : '专业客户 (Professional)'}
                             </span>
                        </div>
                        <div className="flex flex-col gap-1">
                             <span className="text-xs text-gray-500">监管杠杆上限</span>
                             <span className="text-sm font-bold text-red-600">{selectedRequest.regulatoryLimit}</span>
                        </div>
                        <div className="col-span-3 bg-blue-50/50 rounded p-3 text-xs text-blue-700 border border-blue-100 flex items-start gap-2">
                             <Info size={14} className="flex-shrink-0 mt-0.5" />
                             <p>
                                依据 {selectedRequest.region} 监管要求，{selectedRequest.clientType === 'Retail' ? '零售' : '专业'}客户交易主要货币对的杠杆上限为 {selectedRequest.regulatoryLimit}。
                             </p>
                        </div>
                    </div>
                </div>

                {/* 3. History (Mock) */}
                 <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <History size={16} className="text-blue-600"/> 历史变更记录 (近1年)
                        </h3>
                    </div>
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-3 font-normal">时间</th>
                                <th className="px-6 py-3 font-normal">操作类型</th>
                                <th className="px-6 py-3 font-normal">原值 -> 新值</th>
                                <th className="px-6 py-3 font-normal">操作人</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            <tr>
                                <td className="px-6 py-3 text-gray-600">2024/01/15 10:00</td>
                                <td className="px-6 py-3">账户开户</td>
                                <td className="px-6 py-3">1:100</td>
                                <td className="px-6 py-3 text-gray-600">System</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

            </div>

            {/* Right Column: Decision Support */}
            <div className="space-y-6">
                
                {/* Account Financial Status (F-RD-001 Section 3.2.2) */}
                <div className="rounded-lg border border-gray-200 bg-white shadow-sm p-5">
                    <h4 className="font-bold text-gray-900 flex items-center gap-2 text-sm mb-4">
                        <TrendingUp size={16} className="text-gray-500"/> 财务状况 (决策支持)
                    </h4>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-500">当前净值 (Equity)</span>
                            <span className="text-sm font-bold text-gray-900">${selectedRequest.equity.toLocaleString()}</span>
                        </div>
                         <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-500">预付款比例 (Margin Level)</span>
                            <span className={`text-sm font-bold ${selectedRequest.marginLevel < 100 ? 'text-red-600' : 'text-green-600'}`}>
                                {selectedRequest.marginLevel}%
                            </span>
                        </div>
                         <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-500">浮动盈亏</span>
                            <span className={`text-sm font-bold ${selectedRequest.floatingPL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                ${selectedRequest.floatingPL.toLocaleString()}
                            </span>
                        </div>
                        <div className="h-px bg-gray-100 my-2"></div>
                         <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-500">历史最大回撤</span>
                            <span className="text-sm font-bold text-orange-600">
                                {selectedRequest.maxDrawdown}%
                            </span>
                        </div>
                    </div>
                </div>

                {/* Quick Info */}
                 <div className="rounded-lg border border-gray-200 bg-white shadow-sm p-5">
                    <h4 className="font-bold text-gray-900 flex items-center gap-2 text-sm mb-4">
                        <User size={16} className="text-gray-500"/> 账户概览
                    </h4>
                    <div className="space-y-3">
                         <div className="flex justify-between text-xs">
                             <span className="text-gray-500">注册时间</span>
                             <span className="text-gray-900">2024/01/15</span>
                        </div>
                         <div className="flex justify-between text-xs">
                             <span className="text-gray-500">归属销售</span>
                             <span className="text-blue-600">销售A</span>
                        </div>
                        <div className="flex justify-between text-xs">
                             <span className="text-gray-500">近30天交易笔数</span>
                             <span className="text-gray-900">142</span>
                        </div>
                    </div>
                </div>
            </div>

        </div>

        {/* Footer Actions (Only for Pending) */}
        {selectedRequest.status === 'pending' && (
             <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-20 md:pl-64">
                <div className="max-w-7xl mx-auto flex items-center justify-center gap-4">
                     <button 
                        onClick={() => updateStatus(selectedRequest.id, 'approved')}
                        className="flex items-center gap-2 rounded bg-green-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-100 hover:bg-green-600 transition-colors"
                     >
                        <CheckCircle2 size={18} /> 批准申请
                    </button>
                     <button 
                        onClick={() => setShowRejectModal(true)}
                        className="flex items-center gap-2 rounded bg-red-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-100 hover:bg-red-600 transition-colors"
                     >
                        <XCircle size={18} /> 拒绝申请
                    </button>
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
                            <label className="text-sm font-medium text-gray-700 mb-2 block">佐证材料（可选，最多5张）</label>
                            <div className="border-2 border-dashed border-gray-200 rounded-lg h-24 w-24 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors">
                                <UploadCloud className="text-gray-400 mb-1" size={20}/>
                                <span className="text-xs text-gray-500">选择图片</span>
                            </div>
                            <p className="text-xs text-gray-400 mt-2">支持上传图片，单张不超过5MB，最多5张</p>
                        </div>
                    </div>
                    <div className="p-4 border-t border-gray-100 flex justify-end gap-3">
                        <button onClick={() => setShowRejectModal(false)} className="px-4 py-2 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">取消</button>
                        <button onClick={() => updateStatus(selectedRequest.id, 'rejected')} className="px-4 py-2 rounded bg-red-600 text-sm font-medium text-white hover:bg-red-700">确认提交</button>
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

export default LeverageAudit;