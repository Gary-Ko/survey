import React from 'react';
import { Search, Eye, CheckCircle2, Circle, ChevronLeft, ChevronRight, Globe, FileQuestion } from 'lucide-react';

interface AccountAuditProps {
  onNavigate: (view: string) => void;
}

const AccountAudit: React.FC<AccountAuditProps> = ({ onNavigate }) => {
  // Mock data matching screenshot
  const data = [
    {
      id: 'U002', name: 'John Smith', email: 'john.smith@example.com', phone: '555****1234',
      country: '美国', region: '美洲', salesName: '销售B', salesCode: 'S002', assignee: 'Alex.W', status: '待审核',
      progress: { account: 'pending', kyc: 'pending', questionnaire: 'pending' }, 
      submitTime: '2024/11/22 10:30', auditTime: '-'
    },
    {
      id: 'U001', name: '张三', email: 'zhangsan@example.com', phone: '138****8888',
      country: '中国', region: '亚洲', salesName: '销售A', salesCode: 'S001', assignee: 'Sarah.L', status: '待审核',
      progress: { account: 'approved', kyc: 'pending', questionnaire: 'approved' }, 
      submitTime: '2024/11/21 14:20', auditTime: '-'
    },
    {
      id: 'U003', name: '李四', email: 'lisi@example.com', phone: '139****9999',
      country: '中国', region: '亚洲', salesName: '销售A', salesCode: 'S001', assignee: 'Mike.T', status: '待审核',
      progress: { account: 'pending', kyc: 'approved', questionnaire: 'approved' }, 
      submitTime: '2024/11/22 09:00', auditTime: '2024/11/22 19:00'
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <h1 className="text-xl font-bold text-gray-900 mb-6">账户审核</h1>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center">
                 <input type="text" placeholder="搜索用户ID、姓名、邮箱、手机号" className="w-80 rounded-l-md border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
                 <button className="bg-blue-600 text-white px-4 py-2 rounded-r-md hover:bg-blue-700 text-sm border border-blue-600">
                    <Search size={18} />
                 </button>
            </div>
            
            <select className="rounded-md border border-gray-300 px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-32">
                <option>待审核</option>
                <option>已通过</option>
                <option>已拒绝</option>
            </select>
             <select className="rounded-md border border-gray-300 px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-32">
                <option>全部区域</option>
                <option>亚洲</option>
                <option>美洲</option>
                <option>欧洲</option>
            </select>
             <select className="rounded-md border border-gray-300 px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-32">
                <option>全部销售</option>
                <option>销售A</option>
                <option>销售B</option>
            </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex-1 flex flex-col overflow-hidden relative">
        <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                    <tr>
                        <th className="px-6 py-4 sticky left-0 z-20 bg-gray-50 border-b border-gray-200 w-20 text-center">序号</th>
                        <th className="px-6 py-4 sticky left-20 z-20 bg-gray-50 border-b border-gray-200 shadow-[5px_0_10px_-5px_rgba(0,0,0,0.05)]">用户信息</th>
                        <th className="px-6 py-4">邮箱</th>
                        <th className="px-6 py-4">手机号</th>
                        <th className="px-6 py-4">区域</th>
                        <th className="px-6 py-4 text-center">国家</th>
                        <th className="px-6 py-4">所属销售</th>
                        <th className="px-6 py-4">审核状态</th>
                        <th className="px-6 py-4">审核进度</th>
                        <th className="px-6 py-4">指派人</th>
                        <th className="px-6 py-4">提交时间</th>
                        <th className="px-6 py-4">审核时间</th>
                        <th className="px-6 py-4 sticky right-0 bg-gray-50 shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.05)] z-10 border-l border-gray-200">操作</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {data.map((item, index) => (
                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 text-gray-500 sticky left-0 z-10 bg-white border-r border-transparent group-hover:bg-gray-50 text-center">{index + 1}</td>
                            <td className="px-6 py-4 sticky left-20 z-10 bg-white shadow-[5px_0_10px_-5px_rgba(0,0,0,0.05)] group-hover:bg-gray-50">
                                <div className="font-bold text-gray-900">{item.name}</div>
                                <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                    ID: <span className="font-mono">{item.id}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-gray-600">{item.email}</td>
                            <td className="px-6 py-4 text-gray-600 font-mono">{item.phone}</td>
                            <td className="px-6 py-4 text-gray-600">{item.region}</td>
                            <td className="px-6 py-4 text-center text-gray-900 align-middle">
                                {item.country}
                            </td>
                            <td className="px-6 py-4 text-gray-600">
                                {item.salesName} <span className="text-gray-400 text-xs">({item.salesCode})</span>
                            </td>
                            <td className="px-6 py-4">
                                <span className="bg-orange-50 text-orange-600 px-2.5 py-1 rounded text-xs border border-orange-100 font-medium">
                                    {item.status}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex flex-col gap-1.5 text-xs text-gray-500">
                                    <div className="flex items-center gap-2">
                                        <span className="w-8 text-right">问卷:</span>
                                        {item.progress.questionnaire === 'approved' 
                                            ? <CheckCircle2 size={14} className="text-green-500" /> 
                                            : <Circle size={14} className="text-orange-300" />}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="w-8 text-right">账户:</span>
                                        {item.progress.account === 'approved' 
                                            ? <CheckCircle2 size={14} className="text-green-500" /> 
                                            : <Circle size={14} className="text-gray-300" />}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="w-8 text-right">KYC:</span>
                                        {item.progress.kyc === 'approved' 
                                            ? <CheckCircle2 size={14} className="text-green-500" /> 
                                            : <Circle size={14} className="text-gray-300" />}
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-gray-900 font-medium">{item.assignee}</td>
                            <td className="px-6 py-4 text-gray-500 text-xs font-mono">{item.submitTime}</td>
                            <td className="px-6 py-4 text-gray-500 text-xs font-mono">{item.auditTime}</td>
                            <td className="px-6 py-4 sticky right-0 bg-white shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.05)] z-10 border-l border-gray-100 group-hover:bg-gray-50">
                                <button 
                                  onClick={() => onNavigate('account-detail')}
                                  className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-medium transition-colors whitespace-nowrap"
                                >
                                    <Eye size={14} /> 查看详情
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {/* Pagination */}
        <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between sm:justify-start gap-4 text-sm text-gray-500 bg-gray-50">
             <span>第 1-3 条，共 3 条</span>
             <div className="flex items-center gap-2">
                <button className="p-1.5 rounded border border-gray-200 bg-white hover:bg-gray-50 text-gray-400 disabled:opacity-50"><ChevronLeft size={16} /></button>
                <button className="w-8 h-8 flex items-center justify-center rounded border border-blue-500 bg-white text-blue-600 font-bold shadow-sm">1</button>
                <button className="p-1.5 rounded border border-gray-200 bg-white hover:bg-gray-50 text-gray-400 disabled:opacity-50"><ChevronRight size={16} /></button>
             </div>
        </div>
      </div>
    </div>
  );
};

export default AccountAudit;