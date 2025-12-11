import React, { useState } from 'react';
import { 
  Search, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  ChevronLeft, 
  ChevronRight, 
  ShieldAlert, 
  AlertTriangle,
  User,
  ArrowLeft,
  FileText,
  Briefcase,
  Globe,
  CreditCard,
  UploadCloud,
  X,
  AlertOctagon,
  Check,
  HelpCircle,
  FileQuestion
} from 'lucide-react';

// --- Types based on New PRD ---

interface AgentApplication {
  id: string;
  applicationId: string;
  name: string;
  email: string;
  phone: string;
  country: string; // Residing Country
  applyTime: string;
  status: 'pending' | 'approved' | 'rejected' | 'more_info_requested';
  
  // 3.3 Automated Risk Rules (C1-C4)
  riskWarning: boolean; // True = 🔴, False = 🟢
  riskDetails: {
    c1_compliance: boolean; // PEP/Sanctions Hit
    c2_docs: boolean;       // Docs Missing/Invalid
    c3_experience: boolean; // < 6 months
    c4_fraud: boolean;      // Fraud Record Hit
  };

  // Files & Compliance
  docStatus: 'complete' | 'incomplete'; // Used for list view
  amlHit: boolean; // Negative News/PEP Screening
  docs: {
    idFront: string; // URL placeholder
    idBack: string;
    addressProof: string;
  };
  
  // Business Intent
  experienceYears: number;
  promotionChannels: string;
  estClients: number;
  relatedAccounts: string[]; // MT4/5 IDs
}

// --- Mock Data ---

const INITIAL_DATA: AgentApplication[] = [
  {
    id: '1',
    applicationId: 'IB-20251201-005',
    name: 'Ahmed Al-Fayed',
    email: 'ahmed.a@example.com',
    phone: '+971 50****999',
    country: '阿联酋 (UAE)',
    applyTime: '2025/12/01 10:15',
    status: 'pending',
    riskWarning: true, // 🔴 C1 + C4
    riskDetails: {
      c1_compliance: true, // PEP Hit
      c2_docs: false,
      c3_experience: false,
      c4_fraud: true,      // Previous fraud record associated with email
    },
    docStatus: 'complete',
    amlHit: true,
    docs: { idFront: 'img', idBack: 'img', addressProof: 'img' },
    experienceYears: 5,
    promotionChannels: '线下研讨会, 投资咨询',
    estClients: 50,
    relatedAccounts: ['88001234']
  },
  {
    id: '2',
    applicationId: 'IB-20251201-001',
    name: 'Michael Chen',
    email: 'm.chen@example.com',
    phone: '+86 138****1234',
    country: '中国 (CN)',
    applyTime: '2025/12/01 09:30',
    status: 'pending',
    riskWarning: true, // 🔴 C3
    riskDetails: {
      c1_compliance: false,
      c2_docs: false,
      c3_experience: true, // < 6 months
      c4_fraud: false,
    },
    docStatus: 'complete',
    amlHit: false,
    docs: { idFront: 'img', idBack: 'img', addressProof: 'img' },
    experienceYears: 0.2, // Less than 0.5 years
    promotionChannels: '社交媒体推广 (WeChat)',
    estClients: 10,
    relatedAccounts: []
  },
  {
    id: '3',
    applicationId: 'IB-20251201-008',
    name: 'Sarah Jones',
    email: 's.jones@example.com',
    phone: '+44 77****8888',
    country: '英国 (UK)',
    applyTime: '2025/12/01 11:00',
    status: 'approved',
    riskWarning: false, // 🟢
    riskDetails: {
      c1_compliance: false,
      c2_docs: false,
      c3_experience: false,
      c4_fraud: false,
    },
    docStatus: 'complete',
    amlHit: false,
    docs: { idFront: 'img', idBack: 'img', addressProof: 'img' },
    experienceYears: 3,
    promotionChannels: 'EA社区推广',
    estClients: 100,
    relatedAccounts: ['88005678', '88009012']
  }
];

const AgentAudit: React.FC = () => {
  const [view, setView] = useState<'list' | 'detail'>('list');
  const [applications, setApplications] = useState<AgentApplication[]>(INITIAL_DATA);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  
  // Modals
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRequestInfoModal, setShowRequestInfoModal] = useState(false);
  
  // Form States
  const [rejectReason, setRejectReason] = useState('');
  const [agentLevel, setAgentLevel] = useState('L1');
  const [requestInfoNote, setRequestInfoNote] = useState('');

  const selectedApp = applications.find(app => app.id === selectedAppId);

  const handleViewDetail = (id: string) => {
    setSelectedAppId(id);
    setView('detail');
  };

  const handleBack = () => {
    setSelectedAppId(null);
    setView('list');
  };

  const updateStatus = (id: string, newStatus: 'approved' | 'rejected' | 'more_info_requested') => {
      setApplications(prev => prev.map(app => 
          app.id === id ? { ...app, status: newStatus } : app
      ));
      if (newStatus === 'approved') setShowApproveModal(false);
      if (newStatus === 'rejected') setShowRejectModal(false);
      if (newStatus === 'more_info_requested') setShowRequestInfoModal(false);
  };

  // --- List View ---
  const ListView = () => (
    <div className="flex flex-col h-full">
      <h1 className="text-xl font-bold text-gray-900 mb-6">个人 IB 代理申请审核</h1>
      
      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="flex flex-wrap items-center gap-4">
             <div className="flex items-center">
                 <input type="text" placeholder="搜索申请编号、姓名" className="w-80 rounded-l-md border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                 <button className="bg-blue-600 text-white px-4 py-2 rounded-r-md hover:bg-blue-700 text-sm border border-blue-600">
                    <Search size={18} />
                 </button>
            </div>
            <select className="rounded-md border border-gray-300 px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none focus:border-blue-500 w-32">
                <option>待处理</option>
                <option>已批准</option>
                <option>已拒绝</option>
            </select>
            <div className="flex items-center gap-2 ml-auto text-sm text-gray-500">
                <span>默认排序: 风险标记 (🔴 优先)</span>
            </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex-1 flex flex-col overflow-hidden">
         <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                    <tr>
                        <th className="px-6 py-4">序号</th>
                        <th className="px-6 py-4">申请编号</th>
                        <th className="px-6 py-4">申请人姓名</th>
                        <th className="px-6 py-4">申请时间</th>
                        <th className="px-6 py-4">风险标记</th>
                        <th className="px-6 py-4">文件状态</th>
                        <th className="px-6 py-4">状态</th>
                        <th className="px-6 py-4">操作</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {/* Sort by Risk (Warning=true first), then Time */}
                    {applications.sort((a,b) => (a.riskWarning === b.riskWarning ? 0 : a.riskWarning ? -1 : 1)).map((item, index) => (
                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 text-gray-500">{index + 1}</td>
                            <td className="px-6 py-4 font-mono text-gray-600">{item.applicationId}</td>
                            <td className="px-6 py-4 font-bold text-gray-900">{item.name}</td>
                            <td className="px-6 py-4 text-gray-500">{item.applyTime}</td>
                            <td className="px-6 py-4">
                                {item.riskWarning ? (
                                    <span className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 text-xs px-2.5 py-1 rounded-full font-bold">
                                        <AlertTriangle size={12} fill="currentColor" className="text-red-600"/> 
                                        警告
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 text-xs px-2.5 py-1 rounded-full font-bold">
                                        <CheckCircle2 size={12} className="text-green-600"/> 
                                        通过
                                    </span>
                                )}
                            </td>
                            <td className="px-6 py-4">
                                {item.docStatus === 'complete' ? (
                                    <span className="text-gray-600 flex items-center gap-1"><Check size={14} className="text-green-500"/> 齐全</span>
                                ) : (
                                    <span className="text-red-500 flex items-center gap-1"><X size={14}/> 缺失</span>
                                )}
                            </td>
                            <td className="px-6 py-4">
                                <span className={`px-2.5 py-1 rounded text-xs border font-medium ${
                                    item.status === 'pending' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                                    item.status === 'approved' ? 'bg-green-50 text-green-600 border-green-100' :
                                    'bg-gray-50 text-gray-600 border-gray-200'
                                }`}>
                                    {item.status === 'pending' ? '待处理' : item.status === 'approved' ? '已批准' : item.status === 'more_info_requested' ? '补充材料' : '已拒绝'}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <button 
                                  onClick={() => handleViewDetail(item.id)}
                                  className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-medium transition-colors"
                                >
                                    <Eye size={14} /> 审核
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
         </div>
         {/* Pagination */}
        <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between sm:justify-start gap-4 text-sm text-gray-500 bg-gray-50">
             <span>第 1-{applications.length} 条</span>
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
    if (!selectedApp) return null;

    return (
      <div className="flex flex-col h-full relative pb-20">
        {/* Back & Header */}
        <div className="mb-4">
            <button 
                onClick={handleBack}
                className="flex items-center gap-1 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-600 shadow-sm hover:bg-gray-50 transition-colors"
            >
                <ArrowLeft size={16} />
                <span>返回列表</span>
            </button>
        </div>

        {/* 3.3 Automated Risk Banner */}
        {selectedApp.riskWarning && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 flex items-start gap-3">
                <AlertOctagon className="text-red-600 flex-shrink-0" size={24} />
                <div>
                    <h3 className="text-base font-bold text-red-800">系统风险警示 (Automated Risk Warning)</h3>
                    <p className="text-sm text-red-700 mt-1">
                        该申请命中以下高风险规则，建议审慎处理：
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {selectedApp.riskDetails.c1_compliance && <span className="bg-red-200 text-red-800 text-xs px-2 py-1 rounded font-bold">C1: 合规风险 (PEP/制裁)</span>}
                        {selectedApp.riskDetails.c2_docs && <span className="bg-red-200 text-red-800 text-xs px-2 py-1 rounded font-bold">C2: 文件缺失/无效</span>}
                        {selectedApp.riskDetails.c3_experience && <span className="bg-orange-200 text-orange-800 text-xs px-2 py-1 rounded font-bold">C3: 经验不足 (&lt;6个月)</span>}
                        {selectedApp.riskDetails.c4_fraud && <span className="bg-red-200 text-red-800 text-xs px-2 py-1 rounded font-bold">C4: 欺诈关联</span>}
                    </div>
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
            
            {/* Left Column: Core Info (3.1) */}
            <div className="space-y-6">
                
                {/* Basic Info */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <User size={18} className="text-blue-600"/> 申请人基础信息
                        </h3>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <span className="text-xs text-gray-500 block mb-1">申请人全名</span>
                            <span className="text-sm font-bold text-gray-900">{selectedApp.name}</span>
                        </div>
                        <div>
                            <span className="text-xs text-gray-500 block mb-1">居住国家/地区</span>
                            <div className="flex items-center gap-2">
                                <Globe size={14} className="text-gray-400"/>
                                <span className="text-sm font-medium text-gray-900">{selectedApp.country}</span>
                            </div>
                        </div>
                        <div>
                            <span className="text-xs text-gray-500 block mb-1">联系邮箱</span>
                            <span className="text-sm font-medium text-gray-900">{selectedApp.email}</span>
                        </div>
                        <div>
                            <span className="text-xs text-gray-500 block mb-1">联系电话</span>
                            <span className="text-sm font-medium text-gray-900">{selectedApp.phone}</span>
                        </div>
                        <div>
                            <span className="text-xs text-gray-500 block mb-1">申请ID</span>
                            <span className="text-sm font-mono text-gray-600 bg-gray-50 px-2 py-0.5 rounded">{selectedApp.applicationId}</span>
                        </div>
                        <div>
                            <span className="text-xs text-gray-500 block mb-1">申请提交时间</span>
                            <span className="text-sm text-gray-600">{selectedApp.applyTime}</span>
                        </div>
                    </div>
                </div>

                {/* Business Intent */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <Briefcase size={18} className="text-blue-600"/> 业务意图
                        </h3>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-xs text-gray-500 block mb-1">行业经验时长</span>
                                <span className={`text-sm font-bold ${selectedApp.riskDetails.c3_experience ? 'text-orange-600' : 'text-gray-900'}`}>
                                    {selectedApp.experienceYears} 年
                                    {selectedApp.riskDetails.c3_experience && <span className="text-xs font-normal ml-2 bg-orange-100 px-1.5 rounded">经验不足</span>}
                                </span>
                            </div>
                            <div>
                                <span className="text-xs text-gray-500 block mb-1">预计引入客户量</span>
                                <span className="text-sm font-medium text-gray-900">{selectedApp.estClients} 人/月</span>
                            </div>
                        </div>
                        <div>
                            <span className="text-xs text-gray-500 block mb-1">主要推广渠道</span>
                            <p className="text-sm text-gray-800 bg-gray-50 p-3 rounded border border-gray-100">
                                {selectedApp.promotionChannels}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Related Accounts */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <CreditCard size={18} className="text-blue-600"/> 关联交易账户
                        </h3>
                    </div>
                    <div className="p-6">
                        {selectedApp.relatedAccounts.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {selectedApp.relatedAccounts.map(acc => (
                                    <span key={acc} className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-md text-sm border border-blue-100">
                                        <User size={14}/> {acc}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <span className="text-sm text-gray-400">无关联账户</span>
                        )}
                    </div>
                </div>

            </div>

            {/* Right Column: Docs & Compliance (3.2) */}
            <div className="space-y-6">
                
                {/* Compliance Checks */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <ShieldAlert size={18} className="text-gray-700"/> 合规核验
                        </h3>
                    </div>
                    <div className="p-5 space-y-4">
                        {/* Screening Result */}
                        <div className={`p-4 rounded-lg border flex items-start gap-3 ${selectedApp.amlHit ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                            {selectedApp.amlHit ? <AlertOctagon className="text-red-600 mt-0.5" size={18}/> : <CheckCircle2 className="text-green-600 mt-0.5" size={18}/>}
                            <div>
                                <span className={`block text-sm font-bold ${selectedApp.amlHit ? 'text-red-800' : 'text-green-800'}`}>
                                    {selectedApp.amlHit ? '命中负面新闻/PEP' : '未命中风险名单'}
                                </span>
                                <span className={`text-xs ${selectedApp.amlHit ? 'text-red-600' : 'text-green-600'}`}>
                                    {selectedApp.amlHit ? 'World-Check 筛查发现匹配项，请详细审查。' : 'World-Check 筛查通过。'}
                                </span>
                            </div>
                        </div>

                        {/* Region Risk */}
                        <div className="flex items-center justify-between p-3 rounded bg-gray-50 border border-gray-200">
                            <span className="text-sm text-gray-600">区域风险提示</span>
                            <span className="text-sm font-medium text-gray-900">{selectedApp.country.includes('UAE') ? '中高风险' : '低风险'}</span>
                        </div>
                    </div>
                </div>

                {/* Documents Preview */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <FileText size={18} className="text-gray-700"/> 文件预览
                        </h3>
                    </div>
                    <div className="p-5 space-y-6">
                        
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">身份证明</label>
                                <span className="text-xs bg-green-100 text-green-700 px-1.5 rounded">已上传</span>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="group relative aspect-[3/2] bg-gray-100 rounded border border-gray-200 flex flex-col items-center justify-center cursor-zoom-in hover:border-blue-400">
                                    <FileText size={24} className="text-gray-300"/>
                                    <span className="text-[10px] text-gray-400 mt-1">正面预览</span>
                                </div>
                                <div className="group relative aspect-[3/2] bg-gray-100 rounded border border-gray-200 flex flex-col items-center justify-center cursor-zoom-in hover:border-blue-400">
                                    <FileText size={24} className="text-gray-300"/>
                                    <span className="text-[10px] text-gray-400 mt-1">反面预览</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">地址证明</label>
                                <span className="text-xs bg-green-100 text-green-700 px-1.5 rounded">已上传</span>
                            </div>
                            <div className="group relative w-full aspect-[3/1] bg-gray-100 rounded border border-gray-200 flex flex-col items-center justify-center cursor-zoom-in hover:border-blue-400">
                                <FileText size={24} className="text-gray-300"/>
                                <span className="text-[10px] text-gray-400 mt-1">文件预览</span>
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        </div>

        {/* 4. Footer Actions */}
        {selectedApp.status === 'pending' && (
             <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-20 md:pl-64">
                <div className="max-w-7xl mx-auto flex items-center justify-center gap-4">
                     <button 
                        onClick={() => setShowRequestInfoModal(true)}
                        className="flex items-center gap-2 rounded bg-white border border-gray-300 px-5 py-2.5 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
                     >
                        <HelpCircle size={18} /> 请求补充材料
                    </button>
                     <button 
                        onClick={() => setShowApproveModal(true)}
                        className="flex items-center gap-2 rounded bg-green-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-100 hover:bg-green-700 transition-colors"
                     >
                        <CheckCircle2 size={18} /> 批准并定级
                    </button>
                     <button 
                        onClick={() => setShowRejectModal(true)}
                        className="flex items-center gap-2 rounded bg-red-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-100 hover:bg-red-700 transition-colors"
                     >
                        <XCircle size={18} /> 拒绝
                    </button>
                </div>
            </div>
        )}

        {/* --- MODALS --- */}

        {/* 1. Approve & Grade Modal */}
        {showApproveModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-gray-100 p-4">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <CheckCircle2 size={20} className="text-green-600"/> 批准并定级
                        </h3>
                        <button onClick={() => setShowApproveModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
                    </div>
                    <div className="p-6 space-y-6">
                        <div className="bg-blue-50 p-3 rounded text-sm text-blue-700 border border-blue-100">
                            您正在批准 <strong>{selectedApp.name}</strong> 的代理申请。请为其指定初始代理级别。
                        </div>
                        
                        <div>
                            <label className="text-sm font-bold text-gray-700 mb-2 block">初始代理级别 (Agent Level)</label>
                            <select 
                                value={agentLevel}
                                onChange={(e) => setAgentLevel(e.target.value)}
                                className="w-full rounded border border-gray-300 p-2.5 text-sm bg-white focus:border-blue-500 focus:outline-none"
                            >
                                <option value="L1">Level 1 - 初级代理 ($5/lot)</option>
                                <option value="L2">Level 2 - 高级代理 ($8/lot)</option>
                                <option value="L3">Level 3 - 资深合伙人 ($10/lot)</option>
                            </select>
                            <p className="text-xs text-gray-500 mt-2">系统将在 CRM 中创建 IB 账户并应用对应佣金模版。</p>
                        </div>
                    </div>
                    <div className="p-4 border-t border-gray-100 flex justify-end gap-3">
                        <button onClick={() => setShowApproveModal(false)} className="px-4 py-2 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">取消</button>
                        <button onClick={() => updateStatus(selectedApp.id, 'approved')} className="px-4 py-2 rounded bg-green-600 text-sm font-medium text-white hover:bg-green-700">确认批准</button>
                    </div>
                </div>
            </div>
        )}

        {/* 2. Reject Modal */}
        {showRejectModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-gray-100 p-4">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <XCircle size={20} className="text-red-600"/> 拒绝申请
                        </h3>
                        <button onClick={() => setShowRejectModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
                    </div>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1 block">
                                <span className="text-red-500 mr-1">*</span> 拒绝原因 (Standardized)
                            </label>
                            <select 
                                className="w-full rounded border border-gray-300 p-2 text-sm bg-white focus:border-blue-500 focus:outline-none"
                                onChange={(e) => setRejectReason(e.target.value)}
                            >
                                <option value="">请选择原因...</option>
                                <option value="身份证明文件不符/模糊">身份证明文件不符/模糊</option>
                                <option value="地址证明无效/过期">地址证明无效/过期</option>
                                <option value="合规筛查失败 (PEP/制裁)">合规筛查失败 (PEP/制裁)</option>
                                <option value="推广方式不合规">推广方式不合规</option>
                                <option value="行业经验不足">行业经验不足</option>
                                <option value="other">其他 (请说明)</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1 block">备注 / 详细说明</label>
                            <textarea 
                                className="w-full h-24 rounded border border-gray-300 p-3 text-sm bg-white focus:border-blue-500 focus:outline-none resize-none"
                                placeholder="请输入详细说明，该内容将记录在审计日志中..."
                            />
                        </div>
                    </div>
                    <div className="p-4 border-t border-gray-100 flex justify-end gap-3">
                        <button onClick={() => setShowRejectModal(false)} className="px-4 py-2 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">取消</button>
                        <button onClick={() => updateStatus(selectedApp.id, 'rejected')} className="px-4 py-2 rounded bg-red-600 text-sm font-medium text-white hover:bg-red-700">确认拒绝</button>
                    </div>
                </div>
            </div>
        )}

        {/* 3. Request Info Modal */}
        {showRequestInfoModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-gray-100 p-4">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <FileQuestion size={20} className="text-blue-600"/> 请求补充材料
                        </h3>
                        <button onClick={() => setShowRequestInfoModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="text-sm text-gray-600">
                            系统将发送邮件通知申请人补充相关信息。
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1 block">需要补充的内容</label>
                            <textarea 
                                value={requestInfoNote}
                                onChange={(e) => setRequestInfoNote(e.target.value)}
                                className="w-full h-32 rounded border border-gray-300 p-3 text-sm bg-white focus:border-blue-500 focus:outline-none resize-none"
                                placeholder="例如：请重新上传清晰的身份证正面照片..."
                            />
                        </div>
                    </div>
                    <div className="p-4 border-t border-gray-100 flex justify-end gap-3">
                        <button onClick={() => setShowRequestInfoModal(false)} className="px-4 py-2 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">取消</button>
                        <button onClick={() => updateStatus(selectedApp.id, 'more_info_requested')} className="px-4 py-2 rounded bg-blue-600 text-sm font-medium text-white hover:bg-blue-700">发送请求</button>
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

export default AgentAudit;