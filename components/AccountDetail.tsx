import React, { useState } from 'react';
import { 
  ChevronRight, 
  AlertTriangle, 
  Monitor, 
  ShieldAlert, 
  Tags, 
  CheckCircle2, 
  XCircle,
  AlertCircle,
  Globe,
  ArrowLeft,
  Image as ImageIcon,
  History,
  Unlock,
  ChevronDown,
  ChevronUp,
  X,
  User,
  List,
  UploadCloud
} from 'lucide-react';

const AccountDetail: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'questionnaire' | 'account' | 'kyc'>('questionnaire');
  const [showHistory, setShowHistory] = useState(false);
  const [showGrantModal, setShowGrantModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false); // New Reject Modal State
  const [grantAttempts, setGrantAttempts] = useState(1);
  const [expandedModules, setExpandedModules] = useState<string[]>(['m1', 'm2']);
  const [rejectReason, setRejectReason] = useState('');

  const toggleModule = (id: string) => {
    setExpandedModules(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  // Mock Questionnaire Data with Modules
  const questionnaireData = {
      score: 55,
      result: 'fail',
      submitTime: '2024/11/22 18:30',
      reason: '未达到最低及格分数 (60分)',
      attemptCount: 3,
      maxAttempts: 3,
      modules: [
        {
            id: 'm1',
            title: '模块 1: 财务状况',
            questions: [
                { q: '您的年收入是多少？', a: '50万以下', correct: true, score: 10, type: '单选' },
                { q: '您的主要收入来源是？', a: '工资', correct: true, score: 10, type: '单选' }
            ]
        },
        {
            id: 'm2',
            title: '模块 2: 投资经验',
            questions: [
                { q: '您的投资经验是多少年？', a: '无经验', correct: false, score: 0, type: '单选' },
                { q: '您是否了解衍生品交易风险？', a: '不了解', correct: false, score: 0, type: '单选' },
                { q: '您过去一年交易频率如何？', a: '从不交易', correct: true, score: 10, type: '单选' }
            ]
        }
      ]
  };

  const attemptHistoryData = [
      { id: 1, time: '2024/11/22 18:30', score: 55, result: 'Fail' },
      { id: 2, time: '2024/11/22 18:15', score: 40, result: 'Fail' },
      { id: 3, time: '2024/11/22 18:00', score: 45, result: 'Fail' },
  ];

  return (
    <div className="flex h-full flex-col relative pb-20">
      
      {/* Back Button */}
      <div className="mb-4">
        <button className="flex items-center gap-1 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-600 shadow-sm hover:bg-gray-50 transition-colors">
            <ArrowLeft size={16} />
            <span>返回列表</span>
        </button>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        
        {/* Left Column: Main Info */}
        <div className="space-y-6">
          
          {/* 1. User Basic Info (Shared) */}
          <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">用户基本信息</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-gray-500">用户姓名</span>
                  <span className="text-sm font-medium text-gray-900">John Smith</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-gray-500">用户ID</span>
                  <span className="text-sm font-medium text-gray-900">U002</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-gray-500">邮箱</span>
                  <span className="text-sm font-medium text-gray-900">john.smith@example.com</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-gray-500">手机号</span>
                  <span className="text-sm font-medium text-gray-900">+1 555****1234</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-gray-500">国家/区域</span>
                  <span className="text-sm font-medium text-gray-900">美国</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-gray-500">身份证号</span>
                  <span className="text-sm font-medium text-gray-900">US123456789</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-gray-500">自动认证时间</span>
                  <span className="text-sm font-medium text-gray-900">2024/11/21 22:20:00</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Tabs */}
          <div className="flex gap-6 border-b border-gray-200 px-2">
            <button 
              onClick={() => setActiveTab('questionnaire')}
              className={`pb-3 text-sm font-bold transition-colors ${activeTab === 'questionnaire' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              问卷审核
            </button>
            <button 
              onClick={() => setActiveTab('account')}
              className={`pb-3 text-sm font-bold transition-colors ${activeTab === 'account' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              开户审核
            </button>
            <button 
              onClick={() => setActiveTab('kyc')}
              className={`pb-3 text-sm font-bold transition-colors ${activeTab === 'kyc' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              KYC审核
            </button>
          </div>

           {/* --- QUESTIONNAIRE AUDIT TAB CONTENT --- */}
           {activeTab === 'questionnaire' && (
            <div className="space-y-6">
                {/* Status Alert */}
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 flex items-start gap-3">
                    <ShieldAlert className="text-red-600 flex-shrink-0" size={20} />
                    <div>
                        <h4 className="text-sm font-bold text-red-800">用户已达到最大重做次数 ({questionnaireData.attemptCount}/{questionnaireData.maxAttempts})</h4>
                        <p className="text-xs text-red-600 mt-1">
                            该用户多次尝试问卷均未通过，现已锁定。请审核其作答情况，并决定是否给予额外的重做机会。
                        </p>
                    </div>
                </div>

                {/* Latest Response with Modules */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                         <h3 className="font-bold text-gray-900">最近一次作答详情</h3>
                         <div className="flex items-center gap-4 text-sm bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
                            <span className="text-gray-500">提交时间: <span className="text-gray-900 font-medium">{questionnaireData.submitTime}</span></span>
                            <div className="h-4 w-px bg-gray-200"></div>
                            <span className="text-gray-500">总分: <span className={`${questionnaireData.result === 'pass' ? 'text-green-600' : 'text-red-600'} font-bold`}>{questionnaireData.score}分</span></span>
                            <div className="h-4 w-px bg-gray-200"></div>
                            <span className="text-gray-500">结果: <span className={`font-bold px-2 py-0.5 rounded text-xs border ${questionnaireData.result === 'pass' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-red-50 text-red-600 border-red-100'}`}>{questionnaireData.result === 'pass' ? '通过' : '未通过'}</span></span>
                        </div>
                    </div>

                    {questionnaireData.modules.map((module, index) => (
                        <div key={module.id} className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
                            <div 
                                className="flex items-center justify-between px-4 py-3 bg-gray-50/50 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-100"
                                onClick={() => toggleModule(module.id)}
                            >
                                <div className="flex items-center gap-3">
                                    <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded">模块 {index + 1}</span>
                                    <span className="font-bold text-gray-800 text-sm">{module.title}</span>
                                    <span className="text-xs text-gray-400 bg-white border border-gray-200 px-1.5 py-0.5 rounded">{module.questions.length} 题</span>
                                </div>
                                {expandedModules.includes(module.id) ? <ChevronUp size={16} className="text-gray-400"/> : <ChevronDown size={16} className="text-gray-400"/>}
                            </div>
                            
                            {expandedModules.includes(module.id) && (
                                <div className="p-4 space-y-3">
                                    {module.questions.map((q, qIdx) => (
                                        <div key={qIdx} className="rounded-md border border-gray-100 bg-white hover:border-blue-100 transition-colors">
                                            <div className="flex items-center justify-between p-3 bg-white rounded-md">
                                                <div className="flex items-center gap-3 flex-1">
                                                    <span className="flex-shrink-0 flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 text-[10px] font-bold text-gray-500">{qIdx + 1}</span>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-sm font-medium text-gray-800">{q.q}</span>
                                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">{q.type}</span>
                                                        </div>
                                                        <div className="text-sm text-gray-600">
                                                            用户回答: <span className="font-medium text-gray-900 bg-gray-50 px-2 py-0.5 rounded">{q.a}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4 pl-4 border-l border-gray-100">
                                                    {q.correct ? (
                                                        <div className="flex flex-col items-end">
                                                            <span className="text-xs font-bold text-green-600 flex items-center gap-1"><CheckCircle2 size={12}/> 正确</span>
                                                            <span className="text-[10px] text-gray-400">+{q.score}分</span>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col items-end">
                                                            <span className="text-xs font-bold text-red-600 flex items-center gap-1"><XCircle size={12}/> 错误</span>
                                                            <span className="text-[10px] text-gray-400">0分</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* User Attempt History (Collapsible) */}
                <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
                    <button 
                        onClick={() => setShowHistory(!showHistory)}
                        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <History size={16} className="text-gray-500"/> 用户作答历史记录
                        </h3>
                        {showHistory ? <ChevronUp size={16} className="text-gray-400"/> : <ChevronDown size={16} className="text-gray-400"/>}
                    </button>
                    
                    {showHistory && (
                        <div className="border-t border-gray-100">
                             <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-500 font-medium">
                                    <tr>
                                        <th className="px-6 py-3 font-normal">提交时间</th>
                                        <th className="px-6 py-3 font-normal">得分</th>
                                        <th className="px-6 py-3 font-normal">结果</th>
                                        <th className="px-6 py-3 font-normal">详情</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {attemptHistoryData.map((record) => (
                                        <tr key={record.id}>
                                            <td className="px-6 py-3 text-gray-600">{record.time}</td>
                                            <td className="px-6 py-3 font-bold text-gray-700">{record.score}</td>
                                            <td className="px-6 py-3">
                                                <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded border border-red-100">失败</span>
                                            </td>
                                            <td className="px-6 py-3">
                                                <button className="text-blue-600 hover:text-blue-800 text-xs">查看快照</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Audit History (New) */}
                <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900">问卷审核记录</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-500 font-medium">
                                <tr>
                                    <th className="px-6 py-3 font-normal">审核时间</th>
                                    <th className="px-6 py-3 font-normal">审核类型</th>
                                    <th className="px-6 py-3 font-normal">审核人</th>
                                    <th className="px-6 py-3 font-normal">审核结果</th>
                                    <th className="px-6 py-3 font-normal">备注/原因</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                <tr>
                                    <td className="px-6 py-4 text-gray-600">2024/11/22 18:30</td>
                                    <td className="px-6 py-4 text-gray-900">系统审核</td>
                                    <td className="px-6 py-4 text-gray-900">系统</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1.5 text-red-600 bg-red-50 px-2 py-0.5 rounded text-xs border border-red-100 w-fit">
                                            <XCircle size={12}/> 不通过
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">得分低于及格线 (55/60)</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
           )}

          {/* --- ACCOUNT AUDIT TAB CONTENT --- */}
          {activeTab === 'account' && (
            <>
              {/* Account Opening Information (Expanded) */}
              <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900">开户信息</h3>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-8 border rounded-lg p-5 bg-gray-50/30">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">交易平台</span>
                      <span className="text-sm font-medium text-gray-900">MT5</span>
                    </div>
                     <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">服务器</span>
                      <span className="text-sm font-medium text-gray-900">Singularity-Live01</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">账户类型</span>
                      <span className="text-sm font-medium text-gray-900">真实账户</span>
                    </div>
                     <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">账户组</span>
                      <span className="text-sm font-medium text-gray-900">Standard_USD</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">基础货币</span>
                      <span className="text-sm font-medium text-gray-900">USD</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">杠杆比例</span>
                      <span className="text-sm font-medium text-gray-900">1:100</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">IB代码</span>
                      <span className="text-sm font-medium text-gray-900">888001</span>
                    </div>
                     <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">申请时间</span>
                      <span className="text-sm font-medium text-gray-900">2024/11/21 22:20</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Audit History */}
              <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900">开户审核历史记录</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-500 font-medium">
                      <tr>
                        <th className="px-6 py-3 font-normal">审核时间</th>
                        <th className="px-6 py-3 font-normal">审核类型</th>
                        <th className="px-6 py-3 font-normal">审核人</th>
                        <th className="px-6 py-3 font-normal">审核状态</th>
                        <th className="px-6 py-3 font-normal">审核意见/失败原因</th>
                        <th className="px-6 py-3 font-normal">佐证材料</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      <tr>
                        <td className="px-6 py-4 text-gray-600">2024/11/21 22:20</td>
                        <td className="px-6 py-4 text-gray-900">自动审核</td>
                        <td className="px-6 py-4 text-gray-900">系统</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 text-orange-600 bg-orange-50 px-2 py-0.5 rounded text-xs border border-orange-100 w-fit">
                            <AlertCircle size={12}/> 自动审核失败
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600">地址证明文件缺失</td>
                        <td className="px-6 py-4 text-gray-600">-</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* --- KYC AUDIT TAB CONTENT --- */}
          {activeTab === 'kyc' && (
            <>
              {/* Identity Information */}
              <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900">证件信息</h3>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">证件签发国</span>
                      <span className="text-sm font-medium text-gray-900">美国</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">证件类型</span>
                      <span className="text-sm font-medium text-gray-900">身份证</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">证件号</span>
                      <span className="text-sm font-medium text-gray-900">US123456789</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* KYC Materials */}
              <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900">KYC审核材料</h3>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="flex flex-col items-center gap-3 group cursor-pointer">
                        <span className="text-sm font-medium text-gray-700">身份证正面</span>
                        <div className="w-full aspect-[4/3] bg-gray-100 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center relative overflow-hidden group-hover:border-blue-300 transition-colors">
                            <ImageIcon size={32} className="text-gray-300" />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors"></div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-3 group cursor-pointer">
                        <span className="text-sm font-medium text-gray-700">身份证反面</span>
                        <div className="w-full aspect-[4/3] bg-gray-100 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center relative overflow-hidden group-hover:border-blue-300 transition-colors">
                             <ImageIcon size={32} className="text-gray-300" />
                             <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors"></div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-3 group cursor-pointer">
                        <span className="text-sm font-medium text-gray-700">手持身份证照片</span>
                        <div className="w-full aspect-[4/3] bg-gray-100 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center relative overflow-hidden group-hover:border-blue-300 transition-colors">
                             <ImageIcon size={32} className="text-gray-300" />
                             <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors"></div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-3 group cursor-pointer">
                        <span className="text-sm font-medium text-gray-700">地址证明文件</span>
                        <div className="w-full aspect-[4/3] bg-gray-100 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center relative overflow-hidden group-hover:border-blue-300 transition-colors">
                             <ImageIcon size={32} className="text-gray-300" />
                             <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors"></div>
                        </div>
                    </div>
                  </div>
                </div>
              </div>

               {/* KYC History */}
              <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900">KYC审核历史记录</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-500 font-medium">
                      <tr>
                        <th className="px-6 py-3 font-normal">审核时间</th>
                        <th className="px-6 py-3 font-normal">审核类型</th>
                        <th className="px-6 py-3 font-normal">审核人</th>
                        <th className="px-6 py-3 font-normal">审核状态</th>
                        <th className="px-6 py-3 font-normal">审核意见/失败原因</th>
                        <th className="px-6 py-3 font-normal">佐证材料</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      <tr>
                        <td className="px-6 py-4 text-gray-600">2024/11/21 22:20</td>
                        <td className="px-6 py-4 text-gray-900">自动审核</td>
                        <td className="px-6 py-4 text-gray-900">系统</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 text-orange-600 bg-orange-50 px-2 py-0.5 rounded text-xs border border-orange-100 w-fit">
                            <AlertCircle size={12}/> 自动审核失败
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600">地址证明文件缺失</td>
                        <td className="px-6 py-4 text-gray-600">-</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

        </div>

        {/* Right Column: Risk Sidebar (Shared) */}
        <div className="space-y-6">
          
          {/* User Profile Overview */}
          <div className="rounded-lg border border-gray-200 bg-white shadow-sm p-5">
             <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4">
              <User size={16} className="text-gray-500"/> 用户概览
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                 <span className="text-gray-500">客户分类</span>
                 <span className="font-medium text-gray-900">零售客户</span>
              </div>
              <div className="flex justify-between text-xs">
                 <span className="text-gray-500">角色</span>
                 <span className="font-medium text-gray-900">个人客户</span>
              </div>
              <div className="flex justify-between text-xs">
                 <span className="text-gray-500">国家/地区</span>
                 <span className="font-medium text-gray-900">美国</span>
              </div>
               <div className="flex justify-between text-xs">
                 <span className="text-gray-500">账户类型</span>
                 <span className="font-medium text-gray-900">标准账户</span>
              </div>
              <div className="flex justify-between text-xs">
                 <span className="text-gray-500">注册来源</span>
                 <span className="font-medium text-gray-900">官网</span>
              </div>
              <div className="flex justify-between text-xs">
                 <span className="text-gray-500">偏好语言</span>
                 <span className="font-medium text-gray-900">中文 (简体)</span>
              </div>
              <div className="h-px bg-gray-100 my-2"></div>
               <div className="flex justify-between text-xs">
                 <span className="text-gray-500">注册时间</span>
                 <span className="text-gray-700">2024/11/01</span>
              </div>
               <div className="flex justify-between text-xs">
                 <span className="text-gray-500">最近登录时间</span>
                 <span className="text-gray-700">2024/11/22 18:30</span>
              </div>
               <div className="flex justify-between text-xs">
                 <span className="text-gray-500">最近登录IP</span>
                 <span className="text-gray-700">192.168.1.100</span>
              </div>
               <div className="h-px bg-gray-100 my-2"></div>
               <div className="flex justify-between text-xs">
                 <span className="text-gray-500">归属销售</span>
                 <span className="text-blue-600 cursor-pointer hover:underline">销售B</span>
              </div>
              <div className="flex justify-between text-xs">
                 <span className="text-gray-500">推荐人</span>
                 <span className="text-blue-600 cursor-pointer hover:underline">U001</span>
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

          {/* Same Device Accounts */}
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
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-20 md:pl-64">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-4">
            {activeTab === 'questionnaire' ? (
                <>
                    <button onClick={() => setShowGrantModal(true)} className="flex items-center gap-2 rounded bg-green-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-100 hover:bg-green-600 transition-colors">
                        <Unlock size={18} /> 允许重做问卷
                    </button>
                    <button 
                        onClick={() => setShowRejectModal(true)}
                        className="flex items-center gap-2 rounded bg-red-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-100 hover:bg-red-600 transition-colors"
                    >
                        <XCircle size={18} /> 驳回申请
                    </button>
                </>
            ) : (
                <>
                    <button className="flex items-center gap-2 rounded bg-green-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-100 hover:bg-green-600 transition-colors">
                        <CheckCircle2 size={18} /> 审核通过
                    </button>
                    <button 
                        onClick={() => setShowRejectModal(true)}
                        className="flex items-center gap-2 rounded bg-red-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-100 hover:bg-red-600 transition-colors"
                    >
                        <XCircle size={18} /> 审核不通过
                    </button>
                </>
            )}
        </div>
      </div>

      {/* Grant Attempts Modal */}
      {showGrantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-100 p-4">
                    <h3 className="font-bold text-gray-900">允许用户重做问卷</h3>
                    <button onClick={() => setShowGrantModal(false)} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>
                <div className="p-6">
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">允许重做次数</label>
                        <input 
                            type="number" 
                            min="1"
                            value={grantAttempts}
                            onChange={(e) => setGrantAttempts(parseInt(e.target.value) || 1)}
                            className="w-full rounded border border-gray-300 px-3 py-2 text-sm bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-2">
                            用户当前已尝试 3 次。授权后，用户将获得额外的尝试机会。
                        </p>
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button onClick={() => setShowGrantModal(false)} className="px-4 py-2 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">取消</button>
                        <button onClick={() => setShowGrantModal(false)} className="px-4 py-2 rounded bg-blue-600 text-sm font-medium text-white hover:bg-blue-700">确认授权</button>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Reject Modal (Shared) */}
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
                    <button onClick={() => setShowRejectModal(false)} className="px-4 py-2 rounded bg-gray-100 text-sm font-medium text-gray-400 hover:bg-gray-200">确认提交</button>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default AccountDetail;