import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, Plus, Image as ImageIcon, Trash2, AlertCircle, Clock, ShieldAlert, CheckCircle2, X, Info, Settings2, ArrowDown, Power, FileText, List, Layers, CornerDownRight, CheckSquare, AlignLeft, ArrowUp, GripVertical, Search } from 'lucide-react';

// --- Types ---

type ResultRuleType = 'none' | 'min_correct' | 'min_score';
type RedoRuleType = 'unlimited' | 'max_attempts';
type LogicRelation = 'AND' | 'OR';
type QuestionType = 'single' | 'multi' | 'text';
type ModuleContentType = 'questions' | 'banks';

interface CoolingRule {
  id: string;
  afterAttempts: number;
  waitDays: number;
}

interface ComplianceCondition {
  id: string;
  questionId: string; // ID of the question to check
  operator: string;
  value: string;
  relationToNext: LogicRelation;
}

interface ComplianceRuleGroup {
  id: string;
  conditions: ComplianceCondition[];
  relationToNextGroup: LogicRelation;
}

interface SkipLogic {
  id: string;
  triggerOptionId: string;
  targetQuestionIds: string[]; // IDs of questions to show/jump to
}

interface QuestionOption {
  id: string;
  label: string;
  score?: number;      // For 'min_score' rule
  isCorrect?: boolean; // For 'min_correct' rule
}

interface Question {
  id: string;
  type: QuestionType;
  label: string;
  options: QuestionOption[]; // Empty if type is 'text'
  skipLogics: SkipLogic[];
}

interface QuestionBank {
  id: string;
  title: string;
  questions: Question[];
  // Bank-specific compliance
  enableHardBlock: boolean;
  hardBlockRules: ComplianceRuleGroup[];
  hardBlockMessage: string;
  enableSoftBlock: boolean;
  softBlockRules: ComplianceRuleGroup[];
  softBlockMessage: string;
  softBlockLimit: number;
  softBlockFinalMessage: string;
}

interface QuestionnaireModule {
  id: string;
  title: string;
  
  // 1. Result Rules
  resultRule: ResultRuleType;
  resultValue: number;

  // 2. Redo Rules
  redoRule: RedoRuleType;
  maxRedoAttempts: number;
  contactToUnlock: boolean;
  coolingRules: CoolingRule[];

  // 3. Compliance Rules (Module Level - Default for Questions Mode)
  enableHardBlock: boolean;
  hardBlockRules: ComplianceRuleGroup[];
  hardBlockMessage: string;
  enableSoftBlock: boolean;
  softBlockRules: ComplianceRuleGroup[];
  softBlockMessage: string;
  softBlockLimit: number;
  softBlockFinalMessage: string;

  // 4. Content Configuration
  contentType: ModuleContentType;
  questions: Question[];         // Used if contentType === 'questions'
  questionBanks: QuestionBank[]; // Used if contentType === 'banks'
}

interface AgreementConfig {
  agreementId: string;
  displayName: string;
}

const AVAILABLE_AGREEMENTS = [
  { id: 'agr_1', title: '用户服务协议 (V2.0)' },
  { id: 'agr_2', title: '隐私政策 (V1.5)' },
  { id: 'agr_3', title: '风险披露声明 (2024版)' },
  { id: 'agr_4', title: '客户确认书' },
  { id: 'agr_5', title: '反洗钱声明' },
  { id: 'agr_6', title: '数据跨境传输授权' },
  { id: 'agr_7', title: '电子签名效力确认书' },
];

const PageConfig: React.FC = () => {
  // --- State ---
  const [modules, setModules] = useState<QuestionnaireModule[]>([
    {
      id: 'default_module_1',
      title: '问卷模块 1',
      resultRule: 'none',
      resultValue: 60,
      redoRule: 'unlimited',
      maxRedoAttempts: 3,
      contactToUnlock: false,
      coolingRules: [],
      enableHardBlock: false,
      hardBlockRules: [],
      hardBlockMessage: '根据您的回答，您暂时无法继续申请。',
      enableSoftBlock: false,
      softBlockRules: [],
      softBlockMessage: '您的风险承受能力较低，是否确认继续？',
      softBlockLimit: 2,
      softBlockFinalMessage: '您已多次尝试，根据合规要求，暂时无法继续申请。',
      contentType: 'questions',
      questions: [],
      questionBanks: [],
    }
  ]);
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  
  // Agreement Config State
  const [enableAgreements, setEnableAgreements] = useState(false);
  const [agreementPrefix, setAgreementPrefix] = useState('我已阅读并同意');
  const [configuredAgreements, setConfiguredAgreements] = useState<AgreementConfig[]>([]);
  
  // Agreement Selector UI State
  const [isAgreementDropdownOpen, setIsAgreementDropdownOpen] = useState(false);
  const [agreementSearchTerm, setAgreementSearchTerm] = useState('');
  const [draggedAgreementIndex, setDraggedAgreementIndex] = useState<number | null>(null);

  const [complianceMode, setComplianceMode] = useState<'questions' | 'banks'>('questions'); // For Modal UI
  const [selectedComplianceBankId, setSelectedComplianceBankId] = useState<string | null>(null); // For Modal UI
  
  // UI State for Question Editor
  const [activeBankId, setActiveBankId] = useState<string | null>(null);
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);

  // --- Handlers ---

  const addModule = () => {
    const newModule: QuestionnaireModule = {
      id: Date.now().toString(),
      title: `问卷模块 ${modules.length + 1}`,
      resultRule: 'none',
      resultValue: 60,
      redoRule: 'unlimited',
      maxRedoAttempts: 3,
      contactToUnlock: false,
      coolingRules: [],
      enableHardBlock: false,
      hardBlockRules: [],
      hardBlockMessage: '根据您的回答，您暂时无法继续申请。',
      enableSoftBlock: false,
      softBlockRules: [],
      softBlockMessage: '您的风险承受能力较低，是否确认继续？',
      softBlockLimit: 2,
      softBlockFinalMessage: '您已多次尝试，根据合规要求，暂时无法继续申请。',
      contentType: 'questions',
      questions: [],
      questionBanks: [],
    };
    setModules([...modules, newModule]);
  };

  const removeModule = (id: string) => {
    if (modules.length <= 1) return;
    setModules(modules.filter((m) => m.id !== id));
    if (editingModuleId === id) setEditingModuleId(null);
  };

  const updateModule = (id: string, updates: Partial<QuestionnaireModule>) => {
    setModules(modules.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  };

  const moveModule = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === modules.length - 1) return;

    const newModules = [...modules];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newModules[index], newModules[targetIndex]] = [newModules[targetIndex], newModules[index]];
    setModules(newModules);
  };

  // --- Generic Logic Builder Handlers (Reusable) ---

  const createNewCondition = (questionId: string = ''): ComplianceCondition => ({
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    questionId: questionId,
    operator: 'equals',
    value: '',
    relationToNext: 'AND'
  });

  const createNewGroup = (defaultQuestionId: string = ''): ComplianceRuleGroup => ({
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    conditions: [createNewCondition(defaultQuestionId)],
    relationToNextGroup: 'AND'
  });

  // --- Agreement Handlers ---

  const handleAddAgreement = (agreementId: string) => {
    const original = AVAILABLE_AGREEMENTS.find(a => a.id === agreementId);
    if (original) {
        setConfiguredAgreements([...configuredAgreements, { agreementId, displayName: original.title }]);
        setIsAgreementDropdownOpen(false);
        setAgreementSearchTerm('');
    }
  };

  const handleRemoveAgreement = (index: number) => {
    const newList = [...configuredAgreements];
    newList.splice(index, 1);
    setConfiguredAgreements(newList);
  };

  const handleUpdateAgreementName = (index: number, name: string) => {
      const newList = [...configuredAgreements];
      newList[index].displayName = name;
      setConfiguredAgreements(newList);
  };

  const handleDragStart = (index: number) => {
    setDraggedAgreementIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedAgreementIndex === null || draggedAgreementIndex === index) return;

    const newList = [...configuredAgreements];
    const draggedItem = newList[draggedAgreementIndex];
    
    // Remove dragged item
    newList.splice(draggedAgreementIndex, 1);
    // Insert at new position
    newList.splice(index, 0, draggedItem);
    
    setConfiguredAgreements(newList);
    setDraggedAgreementIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedAgreementIndex(null);
  };

  // --- Question Management Handlers ---

  const addQuestion = (moduleId: string, bankId?: string) => {
    const newQuestion: Question = {
      id: `q_${Date.now()}`,
      type: 'single',
      label: '请输入题目内容',
      options: [
        { id: `opt_${Date.now()}_1`, label: '选项 1' },
        { id: `opt_${Date.now()}_2`, label: '选项 2' }
      ],
      skipLogics: [],
    };

    updateModule(moduleId, {
      questions: !bankId 
        ? [...(modules.find(m => m.id === moduleId)?.questions || []), newQuestion] 
        : (modules.find(m => m.id === moduleId)?.questions || []),
      questionBanks: bankId
        ? (modules.find(m => m.id === moduleId)?.questionBanks || []).map(b => 
            b.id === bankId ? { ...b, questions: [...b.questions, newQuestion] } : b
          )
        : (modules.find(m => m.id === moduleId)?.questionBanks || [])
    });
    setExpandedQuestionId(newQuestion.id);
  };

  const updateQuestion = (moduleId: string, qId: string, updates: Partial<Question>, bankId?: string) => {
    const module = modules.find(m => m.id === moduleId);
    if (!module) return;

    const updateQ = (list: Question[]) => list.map(q => q.id === qId ? { ...q, ...updates } : q);

    if (bankId) {
      updateModule(moduleId, {
        questionBanks: module.questionBanks.map(b => 
          b.id === bankId ? { ...b, questions: updateQ(b.questions) } : b
        )
      });
    } else {
      updateModule(moduleId, { questions: updateQ(module.questions) });
    }
  };

  const removeQuestion = (moduleId: string, qId: string, bankId?: string) => {
    const module = modules.find(m => m.id === moduleId);
    if (!module) return;

    const filterQ = (list: Question[]) => list.filter(q => q.id !== qId);

    if (bankId) {
      updateModule(moduleId, {
        questionBanks: module.questionBanks.map(b => 
          b.id === bankId ? { ...b, questions: filterQ(b.questions) } : b
        )
      });
    } else {
      updateModule(moduleId, { questions: filterQ(module.questions) });
    }
  };

  const moveQuestion = (moduleId: string, qIndex: number, direction: 'up' | 'down', bankId?: string) => {
    const module = modules.find(m => m.id === moduleId);
    if (!module) return;

    // Helper to swap in array
    const swap = (list: Question[]) => {
        if (direction === 'up' && qIndex === 0) return list;
        if (direction === 'down' && qIndex === list.length - 1) return list;
        
        const newList = [...list];
        const targetIndex = direction === 'up' ? qIndex - 1 : qIndex + 1;
        [newList[qIndex], newList[targetIndex]] = [newList[targetIndex], newList[qIndex]];
        return newList;
    };

    if (bankId) {
        updateModule(moduleId, {
            questionBanks: module.questionBanks.map(b => 
                b.id === bankId ? { ...b, questions: swap(b.questions) } : b
            )
        });
    } else {
        updateModule(moduleId, { questions: swap(module.questions) });
    }
  };

  const addOption = (moduleId: string, qId: string, bankId?: string) => {
    const module = modules.find(m => m.id === moduleId);
    if (!module) return;

    const newOption: QuestionOption = { id: `opt_${Date.now()}`, label: '新选项' };
    
    // Helper to find and update question
    const updateOptions = (list: Question[]) => list.map(q => {
        if (q.id !== qId) return q;
        return { ...q, options: [...q.options, newOption] };
    });

    if (bankId) {
        updateModule(moduleId, {
            questionBanks: module.questionBanks.map(b => b.id === bankId ? { ...b, questions: updateOptions(b.questions) } : b)
        });
    } else {
        updateModule(moduleId, { questions: updateOptions(module.questions) });
    }
  };

  const updateOption = (moduleId: string, qId: string, optId: string, updates: Partial<QuestionOption>, bankId?: string) => {
      const module = modules.find(m => m.id === moduleId);
      if (!module) return;

      const updateOptions = (list: Question[]) => list.map(q => {
          if (q.id !== qId) return q;
          return {
              ...q,
              options: q.options.map(o => o.id === optId ? { ...o, ...updates } : o)
          };
      });

      if (bankId) {
          updateModule(moduleId, {
              questionBanks: module.questionBanks.map(b => b.id === bankId ? { ...b, questions: updateOptions(b.questions) } : b)
          });
      } else {
          updateModule(moduleId, { questions: updateOptions(module.questions) });
      }
  };

  const removeOption = (moduleId: string, qId: string, optId: string, bankId?: string) => {
      const module = modules.find(m => m.id === moduleId);
      if (!module) return;

      const updateOptions = (list: Question[]) => list.map(q => {
          if (q.id !== qId) return q;
          return {
              ...q,
              options: q.options.filter(o => o.id !== optId)
          };
      });

      if (bankId) {
          updateModule(moduleId, {
              questionBanks: module.questionBanks.map(b => b.id === bankId ? { ...b, questions: updateOptions(b.questions) } : b)
          });
      } else {
          updateModule(moduleId, { questions: updateOptions(module.questions) });
      }
  };

  const addBank = (moduleId: string) => {
      const module = modules.find(m => m.id === moduleId);
      if (!module) return;
      const newBank: QuestionBank = {
          id: `bank_${Date.now()}`,
          title: `题库 ${module.questionBanks.length + 1}`,
          questions: [],
          enableHardBlock: false,
          hardBlockRules: [],
          hardBlockMessage: '根据您的回答，您暂时无法继续申请。',
          enableSoftBlock: false,
          softBlockRules: [],
          softBlockMessage: '您的风险承受能力较低，是否确认继续？',
          softBlockLimit: 1,
          softBlockFinalMessage: '已多次尝试，无法通过。'
      };
      updateModule(moduleId, { questionBanks: [...module.questionBanks, newBank] });
      setActiveBankId(newBank.id);
  };

  const removeBank = (moduleId: string, bankId: string) => {
      const module = modules.find(m => m.id === moduleId);
      if (!module) return;
      updateModule(moduleId, { questionBanks: module.questionBanks.filter(b => b.id !== bankId) });
      if (activeBankId === bankId) setActiveBankId(null);
  };

  const updateBank = (moduleId: string, bankId: string, updates: Partial<QuestionBank>) => {
      const module = modules.find(m => m.id === moduleId);
      if (!module) return;
      updateModule(moduleId, {
          questionBanks: module.questionBanks.map(b => b.id === bankId ? { ...b, ...updates } : b)
      });
  };

  // --- Logic Builder Handlers (Proxies) ---

  const handleUpdateRules = (moduleId: string, rules: ComplianceRuleGroup[], type: 'hard' | 'soft', bankId?: string) => {
     const module = modules.find(m => m.id === moduleId);
     if (!module) return;

     if (bankId) {
         // Update bank specific rule
         const bank = module.questionBanks.find(b => b.id === bankId);
         if (!bank) return;
         if (type === 'hard') updateBank(moduleId, bankId, { hardBlockRules: rules });
         else updateBank(moduleId, bankId, { softBlockRules: rules });
     } else {
         // Update module general rule (questions mode)
         if (type === 'hard') updateModule(moduleId, { hardBlockRules: rules });
         else updateModule(moduleId, { softBlockRules: rules });
     }
  };

  const addCoolingRule = (moduleId: string) => {
    const module = modules.find((m) => m.id === moduleId);
    if (!module) return;
    const newRule: CoolingRule = { id: Date.now().toString(), afterAttempts: 1, waitDays: 1 };
    updateModule(moduleId, { coolingRules: [...module.coolingRules, newRule] });
  };
  
  const removeCoolingRule = (moduleId: string, ruleId: string) => {
      const module = modules.find((m) => m.id === moduleId);
      if (!module) return;
      updateModule(moduleId, { coolingRules: module.coolingRules.filter((r) => r.id !== ruleId) });
  };

  const updateCoolingRule = (moduleId: string, ruleId: string, field: keyof CoolingRule, value: number) => {
      const module = modules.find((m) => m.id === moduleId);
      if (!module) return;
      updateModule(moduleId, { coolingRules: module.coolingRules.map(r => r.id === ruleId ? { ...r, [field]: value } : r) })
  };

  // Helper Component for Tooltip
  const VisibilityTooltip = () => (
    <div className="group relative inline-flex items-center ml-2 cursor-help align-middle">
      <Info size={14} className="text-gray-400 hover:text-blue-500" />
      <div className="absolute left-1/2 bottom-full mb-2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
        该字段用户可见
        <div className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
      </div>
    </div>
  );

  const currentModule = modules.find(m => m.id === editingModuleId);

  // --- Reusable Logic Builder Component ---
  const LogicBuilder = ({ 
    rules, 
    onChange, 
    isEnabled, 
    colorTheme = 'blue',
    availableQuestions 
  }: { 
    rules: ComplianceRuleGroup[], 
    onChange: (rules: ComplianceRuleGroup[]) => void,
    isEnabled: boolean,
    colorTheme?: 'red' | 'orange' | 'blue',
    availableQuestions: Question[]
  }) => {
    
    if (!isEnabled) {
        return (
            <div className="text-center py-6 rounded border border-dashed border-gray-200 bg-white text-sm text-gray-400">
                配置已关闭，请先开启
            </div>
        );
    }

    const borderColor = colorTheme === 'red' ? 'border-red-200' : colorTheme === 'orange' ? 'border-orange-200' : 'border-blue-200';
    const btnColor = colorTheme === 'red' ? 'text-red-600 hover:bg-red-50' : colorTheme === 'orange' ? 'text-orange-600 hover:bg-orange-50' : 'text-blue-600 hover:bg-blue-50';
    const groupBg = colorTheme === 'red' ? 'bg-red-50/30' : colorTheme === 'orange' ? 'bg-orange-50/30' : 'bg-blue-50/30';

    const updateGroup = (groupId: string, updates: Partial<ComplianceRuleGroup>) => {
        onChange(rules.map(g => g.id === groupId ? { ...g, ...updates } : g));
    };

    const addCondition = (groupId: string) => {
        onChange(rules.map(g => g.id === groupId ? { ...g, conditions: [...g.conditions, createNewCondition(availableQuestions[0]?.id)] } : g));
    };

    const removeCondition = (groupId: string, conditionId: string) => {
        onChange(rules.map(g => {
            if (g.id !== groupId) return g;
            const newConditions = g.conditions.filter(c => c.id !== conditionId);
            return { ...g, conditions: newConditions };
        }).filter(g => g.conditions.length > 0));
    };

    const updateCondition = (groupId: string, conditionId: string, updates: Partial<ComplianceCondition>) => {
        onChange(rules.map(g => {
            if (g.id !== groupId) return g;
            return {
                ...g,
                conditions: g.conditions.map(c => {
                    if (c.id !== conditionId) return c;
                    if (updates.questionId) {
                        // Reset value if question changes
                        const q = availableQuestions.find(qq => qq.id === updates.questionId);
                        return { ...c, ...updates, value: q?.options?.[0]?.label || '' };
                    }
                    return { ...c, ...updates };
                })
            };
        }));
    };

    return (
      <div className="space-y-4">
        {rules.length === 0 ? (
           <div className="text-center py-4 rounded border border-dashed border-gray-300 bg-white text-xs text-gray-400">
              暂无规则
           </div>
        ) : (
            rules.map((group, groupIndex) => (
                <div key={group.id} className="relative">
                    <div className={`rounded-lg border ${borderColor} ${groupBg} p-3`}>
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-600 bg-white px-2 py-0.5 rounded border border-gray-200 shadow-sm">
                                规则组 {groupIndex + 1}
                            </span>
                            <button onClick={() => onChange(rules.filter(g => g.id !== group.id))} className="text-gray-400 hover:text-red-500 p-1">
                                <Trash2 size={12} />
                            </button>
                        </div>

                        <div className="space-y-2 pl-2 border-l-2 border-gray-300 ml-1">
                            {group.conditions.map((condition, cIndex) => {
                                const selectedQ = availableQuestions.find(q => q.id === condition.questionId) || availableQuestions[0];
                                const hasOptions = selectedQ && selectedQ.type !== 'text';
                                
                                return (
                                <div key={condition.id} className="relative">
                                    <div className="flex flex-wrap items-center gap-2 rounded border border-gray-200 bg-white p-2 text-sm shadow-sm">
                                        <select 
                                            className="max-w-[200px] rounded border border-gray-300 bg-white py-1 px-2 text-xs focus:border-blue-500 focus:outline-none"
                                            value={condition.questionId}
                                            onChange={(e) => updateCondition(group.id, condition.id, { questionId: e.target.value })}
                                        >
                                            {availableQuestions.length === 0 && <option value="">无题目</option>}
                                            {availableQuestions.map(q => (
                                                <option key={q.id} value={q.id}>{q.label.substring(0, 30)}</option>
                                            ))}
                                        </select>
                                        
                                        <select 
                                            className="w-[80px] rounded border border-gray-300 bg-white py-1 px-2 text-xs focus:border-blue-500 focus:outline-none"
                                            value={condition.operator}
                                            onChange={(e) => updateCondition(group.id, condition.id, { operator: e.target.value })}
                                        >
                                            <option value="equals">等于</option>
                                            <option value="not_equals">不等于</option>
                                        </select>

                                        {hasOptions ? (
                                            <select 
                                                className="flex-1 min-w-[100px] rounded border border-gray-300 bg-white py-1 px-2 text-xs focus:border-blue-500 focus:outline-none"
                                                value={condition.value}
                                                onChange={(e) => updateCondition(group.id, condition.id, { value: e.target.value })}
                                            >
                                                {selectedQ?.options.map((opt) => (
                                                    <option key={opt.id} value={opt.label}>{opt.label}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <span className="text-xs text-gray-400 italic px-2">问答题无法作为条件</span>
                                        )}

                                        <button onClick={() => removeCondition(group.id, condition.id)} className="text-gray-400 hover:text-red-500 p-1">
                                            <X size={14} />
                                        </button>
                                    </div>
                                    
                                    {cIndex < group.conditions.length - 1 && (
                                        <div className="flex justify-center my-1.5 relative">
                                            <div className="absolute top-1/2 w-full h-px bg-gray-200 -z-10"></div>
                                            <button 
                                                onClick={() => updateCondition(group.id, condition.id, { relationToNext: condition.relationToNext === 'AND' ? 'OR' : 'AND' })}
                                                className="bg-gray-100 border border-gray-300 rounded px-2 py-0.5 text-[10px] font-bold text-gray-600 hover:border-blue-400 hover:text-blue-600 cursor-pointer shadow-sm z-10"
                                            >
                                                {condition.relationToNext}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )})}

                            <button onClick={() => addCondition(group.id)} className="flex w-full items-center justify-center gap-1 rounded border border-dashed border-gray-300 py-1.5 text-xs font-medium transition-colors hover:bg-white text-gray-500">
                                <Plus size={10} /> 添加条件
                            </button>
                        </div>
                    </div>

                    {groupIndex < rules.length - 1 && (
                        <div className="flex justify-center my-3 relative">
                            <div className="absolute top-1/2 w-full h-px bg-gray-300 -z-10"></div>
                            <button 
                                onClick={() => updateGroup(group.id, { relationToNextGroup: group.relationToNextGroup === 'AND' ? 'OR' : 'AND' })}
                                className="bg-white border-2 border-blue-100 rounded-full px-3 py-1 text-xs font-bold text-blue-600 hover:border-blue-400 cursor-pointer shadow-sm z-10"
                            >
                                {group.relationToNextGroup}
                            </button>
                        </div>
                    )}
                </div>
            ))
        )}
        
        <button 
          onClick={() => onChange([...rules, createNewGroup(availableQuestions[0]?.id)])}
          className={`flex w-full items-center justify-center gap-1 rounded border border-dashed border-gray-300 py-2 text-xs font-medium transition-colors ${btnColor} bg-white`}
        >
          <Plus size={12} /> 添加规则组
        </button>
      </div>
    );
  };

  const flattenQuestions = (mod: QuestionnaireModule): Question[] => {
      if (mod.contentType === 'questions') return mod.questions;
      return mod.questionBanks.flatMap(b => b.questions);
  };

  return (
    <div className="relative h-full pb-20">
      {/* Header Section */}
      <div className="mb-6 flex items-center justify-between">
        <button className="flex items-center gap-1 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-600 shadow-sm hover:bg-gray-50">
          <ChevronLeft size={16} />
          <span>返回</span>
        </button>
        <h1 className="text-xl font-bold text-gray-900">页面配置</h1>
      </div>

      {/* Steps Flow (Visual only) */}
      <div className="mb-8 overflow-x-auto pb-2">
        <div className="flex min-w-max items-center gap-3">
          {['创建member账户', '个人信息', '交易偏好'].map((step, idx) => (
            <div key={idx} className="flex items-center justify-center rounded-md border border-gray-200 bg-white px-4 py-2 text-sm text-gray-500 shadow-sm">
              {step}
            </div>
          ))}
          <div className="flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm ring-2 ring-blue-100">
            风险评估
          </div>
          {['真实账户创建成功', 'KYC'].map((step, idx) => (
            <div key={idx} className="flex items-center justify-center rounded-md border border-gray-200 bg-white px-4 py-2 text-sm text-gray-500 shadow-sm">
              {step}
            </div>
          ))}
        </div>
      </div>

      {/* Main Form Card */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        
        {/* Language Selection */}
        <div className="mb-8 flex items-center gap-4 bg-gray-50/50 p-4 rounded-md border border-gray-100">
          <label className="text-sm font-medium text-gray-700">语言:</label>
          <div className="relative">
            <select className="appearance-none rounded-md border border-gray-200 bg-white py-1.5 pl-3 pr-8 text-sm text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 w-32">
              <option>中文</option>
            </select>
          </div>
          <div className="relative">
            <select className="appearance-none rounded-md border border-gray-200 bg-white py-1.5 pl-3 pr-8 text-sm text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 w-32">
              <option>English</option>
            </select>
          </div>
        </div>

        {/* Section 1: Page Info Config */}
        <div className="mb-10">
          <h3 className="mb-6 text-sm font-bold text-gray-900 border-l-4 border-blue-600 pl-2">页面信息配置</h3>
          <div className="space-y-6 pl-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[120px_1fr] md:items-center">
              <label className="text-sm text-gray-600 flex items-center">
                页面主标题:
                <VisibilityTooltip />
              </label>
              <input type="text" defaultValue="风险评估" className="w-full max-w-sm rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"/>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[120px_1fr] md:items-center">
              <label className="text-sm text-gray-600 flex items-center">
                页面副标题:
                <VisibilityTooltip />
              </label>
              <input type="text" defaultValue="请完成下列问卷以帮助我们评估您的风险偏好" className="w-full max-w-xl rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"/>
            </div>
          </div>
        </div>

        {/* Section 2: Questionnaire Selection */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-gray-900 border-l-4 border-blue-600 pl-2">问卷配置</h3>
            <button onClick={addModule} className="flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors shadow-sm">
              <Plus size={14} /> 添加问卷模块
            </button>
          </div>
          
          {modules.length === 0 ? (
            <div className="flex min-h-[300px] w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-200 bg-gray-50/50">
                <div className="relative mb-4">
                    <div className="w-16 h-12 bg-gray-100 rounded border border-gray-200 mx-auto flex items-center justify-center shadow-sm">
                        <ImageIcon size={16} className="text-gray-400"/>
                    </div>
                </div>
                <p className="text-sm text-gray-400">暂无问卷，请添加</p>
            </div>
          ) : (
            <div className="space-y-6">
                {modules.map((module, index) => {
                    // Pre-calculate current questions to get length for disabled state
                    const targetBankId = module.contentType === 'banks' ? (activeBankId || undefined) : undefined;
                    const currentQuestions = module.contentType === 'questions' 
                        ? module.questions 
                        : module.questionBanks.find(b => b.id === targetBankId)?.questions || [];
                        
                    return (
                    <div key={module.id} className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                        
                        {/* Module Header Row */}
                        <div className="flex items-center justify-between bg-gray-50/50 px-4 py-3 border-b border-gray-200">
                            <div className="flex items-center gap-4 flex-1">
                                <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded flex-shrink-0">模块 {index + 1}</span>
                                <div className="flex items-center gap-2 flex-1 max-w-md">
                                    <label className="text-sm text-gray-500 whitespace-nowrap">名称:</label>
                                    <div className="relative flex-1 flex items-center">
                                      <input type="text" value={module.title} onChange={(e) => updateModule(module.id, { title: e.target.value })} className="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" />
                                      <div className="absolute right-2"><VisibilityTooltip /></div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                {/* Module Reordering */}
                                <div className="flex items-center gap-1 bg-gray-100 rounded-md p-0.5">
                                    <button 
                                        disabled={index === 0} 
                                        onClick={() => moveModule(index, 'up')} 
                                        className={`p-1 rounded ${index === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-white hover:shadow-sm'}`}
                                    >
                                        <ArrowUp size={14} />
                                    </button>
                                    <button 
                                        disabled={index === modules.length - 1} 
                                        onClick={() => moveModule(index, 'down')} 
                                        className={`p-1 rounded ${index === modules.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-white hover:shadow-sm'}`}
                                    >
                                        <ArrowDown size={14} />
                                    </button>
                                </div>

                                <button onClick={() => setEditingModuleId(module.id)} className="flex items-center gap-1.5 rounded border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-blue-600 hover:border-blue-200 transition-colors">
                                    <Settings2 size={14} /> 模块配置
                                </button>
                                {modules.length > 1 && (
                                    <button onClick={() => removeModule(module.id)} className="flex items-center gap-1.5 rounded border border-red-100 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors">
                                        <Trash2 size={14} /> 删除
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Question Config Body */}
                        <div className="p-4 bg-white">
                            <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100">
                                <h4 className="flex items-center gap-2 text-sm font-bold text-gray-800">
                                    <List size={16} className="text-blue-600" /> 题目配置
                                    {module.contentType === 'banks' && (
                                        <span className="ml-2 text-xs text-red-500 font-normal">建议配置多套题库，用户重做风险评估时，每次命中一套不同的题库，直到所有题库都做完</span>
                                    )}
                                </h4>
                                <div className="flex bg-gray-100 rounded-lg p-1">
                                    <button 
                                        onClick={() => updateModule(module.id, { contentType: 'questions' })}
                                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${module.contentType === 'questions' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        题目模式
                                    </button>
                                    <button 
                                        onClick={() => updateModule(module.id, { contentType: 'banks' })}
                                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${module.contentType === 'banks' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        题库模式
                                    </button>
                                </div>
                            </div>

                            <div className="pl-0 md:pl-2">
                                {module.contentType === 'banks' && (
                                    <div className="mb-6 flex gap-2 overflow-x-auto pb-2 border-b border-gray-100">
                                        {module.questionBanks.map((bank) => (
                                            <div 
                                                key={bank.id} 
                                                onClick={() => setActiveBankId(bank.id)}
                                                className={`flex-shrink-0 cursor-pointer rounded-md border px-3 py-2 text-sm transition-all ${activeBankId === bank.id ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'}`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Layers size={14} />
                                                    <span>{bank.title}</span>
                                                    <button onClick={(e) => { e.stopPropagation(); removeBank(module.id, bank.id); }} className="hover:text-red-500 ml-1"><X size={12}/></button>
                                                </div>
                                            </div>
                                        ))}
                                        <button onClick={() => addBank(module.id)} className="flex-shrink-0 flex items-center gap-1 rounded-md border border-dashed border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-500 hover:border-blue-400 hover:text-blue-600">
                                            <Plus size={14} /> 新增题库
                                        </button>
                                    </div>
                                )}

                                {/* Questions List */}
                                {(module.contentType === 'questions' || targetBankId) && (
                                    <div className="space-y-4">
                                        {currentQuestions.map((question, qIndex) => (
                                            <div key={question.id} className="rounded-md border border-gray-200 bg-white overflow-hidden transition-all hover:border-blue-300">
                                                <div 
                                                    className="flex items-center justify-between bg-gray-50/50 px-4 py-3 cursor-pointer"
                                                    onClick={() => setExpandedQuestionId(expandedQuestionId === question.id ? null : question.id)}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-gray-600">{qIndex + 1}</span>
                                                        <span className="text-sm font-medium text-gray-800">{question.label || '未命名题目'}</span>
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                                                            question.type === 'single' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                                            question.type === 'multi' ? 'bg-purple-50 text-purple-600 border-purple-100' :
                                                            'bg-green-50 text-green-600 border-green-100'
                                                        }`}>
                                                            {question.type === 'single' ? '单选' : question.type === 'multi' ? '多选' : '问答'}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {/* Question Reordering */}
                                                        <div className="flex items-center gap-1 mr-2 bg-gray-100 rounded p-0.5">
                                                            <button 
                                                                disabled={qIndex === 0} 
                                                                onClick={(e) => { e.stopPropagation(); moveQuestion(module.id, qIndex, 'up', targetBankId); }} 
                                                                className={`p-0.5 rounded ${qIndex === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-white shadow-sm'}`}
                                                            >
                                                                <ArrowUp size={12}/>
                                                            </button>
                                                            <button 
                                                                disabled={qIndex === currentQuestions.length - 1} 
                                                                onClick={(e) => { e.stopPropagation(); moveQuestion(module.id, qIndex, 'down', targetBankId); }} 
                                                                className={`p-0.5 rounded ${qIndex === currentQuestions.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-white shadow-sm'}`}
                                                            >
                                                                <ArrowDown size={12}/>
                                                            </button>
                                                        </div>

                                                        <button onClick={(e) => { e.stopPropagation(); removeQuestion(module.id, question.id, targetBankId); }} className="p-1 text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
                                                        {expandedQuestionId === question.id ? <ArrowDown size={16} className="text-gray-400"/> : <CornerDownRight size={16} className="text-gray-400"/>}
                                                    </div>
                                                </div>

                                                {expandedQuestionId === question.id && (
                                                    <div className="p-4 border-t border-gray-100 space-y-5">
                                                        {/* Q-Basic */}
                                                        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-4">
                                                            <div>
                                                                <label className="text-xs font-medium text-gray-500 mb-1 block">题目内容</label>
                                                                <input 
                                                                    type="text" 
                                                                    value={question.label} 
                                                                    onChange={(e) => updateQuestion(module.id, question.id, { label: e.target.value }, targetBankId)} 
                                                                    className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm bg-white"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-xs font-medium text-gray-500 mb-1 block">题型</label>
                                                                <select 
                                                                    value={question.type} 
                                                                    onChange={(e) => updateQuestion(module.id, question.id, { type: e.target.value as QuestionType }, targetBankId)} 
                                                                    className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm bg-white"
                                                                >
                                                                    <option value="single">单选题</option>
                                                                    <option value="multi">多选题</option>
                                                                    <option value="text">问答题</option>
                                                                </select>
                                                            </div>
                                                        </div>

                                                        {/* Q-Options (Only for Single/Multi) */}
                                                        {question.type !== 'text' && (
                                                            <div className="bg-gray-50/50 p-3 rounded-md border border-gray-100">
                                                                <label className="text-xs font-bold text-gray-700 mb-2 block">选项配置</label>
                                                                <div className="space-y-2">
                                                                    {question.options.map((opt, optIdx) => (
                                                                        <div key={opt.id} className="flex flex-col md:flex-row md:items-center gap-2 bg-white p-2 rounded border border-gray-200">
                                                                            <span className="text-xs text-gray-400 w-4">{String.fromCharCode(65 + optIdx)}.</span>
                                                                            <input 
                                                                                type="text" 
                                                                                value={opt.label} 
                                                                                onChange={(e) => updateOption(module.id, question.id, opt.id, { label: e.target.value }, targetBankId)} 
                                                                                className="flex-1 rounded border border-gray-300 px-2 py-1 text-sm bg-white"
                                                                                placeholder="选项内容"
                                                                            />
                                                                            
                                                                            {/* Conditional Scoring Fields */}
                                                                            {module.resultRule === 'min_correct' && (
                                                                                <label className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded border border-green-100 cursor-pointer">
                                                                                    <input 
                                                                                        type={question.type === 'single' ? 'radio' : 'checkbox'} 
                                                                                        name={`correct-${question.id}`}
                                                                                        checked={!!opt.isCorrect} 
                                                                                        onChange={(e) => {
                                                                                            // For Radio, we need to unset others. For Checkbox, just toggle.
                                                                                            if (question.type === 'single') {
                                                                                                // Reset all others
                                                                                                question.options.forEach(o => updateOption(module.id, question.id, o.id, { isCorrect: false }, targetBankId));
                                                                                            }
                                                                                            updateOption(module.id, question.id, opt.id, { isCorrect: e.target.checked }, targetBankId);
                                                                                        }}
                                                                                    />
                                                                                    <span className="text-xs text-green-700 font-medium">正确答案</span>
                                                                                </label>
                                                                            )}
                                                                            {module.resultRule === 'min_score' && (
                                                                                <div className="flex items-center gap-1">
                                                                                    <span className="text-xs text-gray-500">分值:</span>
                                                                                    <input 
                                                                                        type="number" 
                                                                                        className="w-14 rounded border border-gray-300 px-1 py-1 text-sm text-center bg-white"
                                                                                        value={opt.score || 0}
                                                                                        onChange={(e) => updateOption(module.id, question.id, opt.id, { score: parseInt(e.target.value) }, targetBankId)}
                                                                                    />
                                                                                </div>
                                                                            )}

                                                                            <button onClick={() => removeOption(module.id, question.id, opt.id, targetBankId)} className="text-gray-400 hover:text-red-500 p-1"><X size={14}/></button>
                                                                        </div>
                                                                    ))}
                                                                    <button onClick={() => addOption(module.id, question.id, targetBankId)} className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 mt-1">
                                                                        <Plus size={12}/> 添加选项
                                                                    </button>
                                                                </div>

                                                                {/* Skip Logic (Inside Options block) */}
                                                                <div className="mt-4 pt-3 border-t border-gray-200">
                                                                    <div className="flex items-center justify-between mb-2">
                                                                        <label className="text-xs font-bold text-gray-700 block">跳题逻辑</label>
                                                                        <button 
                                                                            onClick={() => {
                                                                                const newSkip: SkipLogic = { id: Date.now().toString(), triggerOptionId: question.options[0]?.id, targetQuestionIds: [] };
                                                                                updateQuestion(module.id, question.id, { skipLogics: [...question.skipLogics, newSkip] }, targetBankId);
                                                                            }}
                                                                            className="text-xs text-purple-600 hover:text-purple-700 flex items-center gap-1"
                                                                        >
                                                                            <CornerDownRight size={12} /> 添加逻辑
                                                                        </button>
                                                                    </div>
                                                                    {question.skipLogics.map((logic, logicIdx) => (
                                                                        <div key={logic.id} className="flex items-center gap-2 text-sm bg-purple-50 p-2 rounded border border-purple-100 mb-2">
                                                                            <span className="text-xs text-gray-500">选中</span>
                                                                            <select 
                                                                                value={logic.triggerOptionId}
                                                                                onChange={(e) => {
                                                                                    const newLogics = [...question.skipLogics];
                                                                                    newLogics[logicIdx].triggerOptionId = e.target.value;
                                                                                    updateQuestion(module.id, question.id, { skipLogics: newLogics }, targetBankId);
                                                                                }}
                                                                                className="rounded border border-gray-300 text-xs py-1 px-1 bg-white"
                                                                            >
                                                                                {question.options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                                                                            </select>
                                                                            <span className="text-xs text-gray-500">显示题目</span>
                                                                            <div className="flex-1">
                                                                                {/* Simple Multi-select simulation */}
                                                                                <select
                                                                                    className="w-full rounded border border-gray-300 text-xs py-1 px-1 bg-white"
                                                                                    onChange={(e) => {
                                                                                        // Add ID if not exists
                                                                                        const selectedId = e.target.value;
                                                                                        if (selectedId && !logic.targetQuestionIds.includes(selectedId)) {
                                                                                            const newLogics = [...question.skipLogics];
                                                                                            newLogics[logicIdx].targetQuestionIds.push(selectedId);
                                                                                            updateQuestion(module.id, question.id, { skipLogics: newLogics }, targetBankId);
                                                                                        }
                                                                                    }}
                                                                                    value=""
                                                                                >
                                                                                    <option value="">+ 添加题目</option>
                                                                                    {flattenQuestions(module).filter(q => q.id !== question.id).map(q => (
                                                                                        <option key={q.id} value={q.id}>{q.label}</option>
                                                                                    ))}
                                                                                </select>
                                                                                <div className="flex flex-wrap gap-1 mt-1">
                                                                                    {logic.targetQuestionIds.map(tid => {
                                                                                        const tq = flattenQuestions(module).find(q => q.id === tid);
                                                                                        return (
                                                                                            <span key={tid} className="bg-white border border-gray-300 text-[10px] px-1 rounded flex items-center gap-1">
                                                                                                {tq?.label.substring(0, 10)}...
                                                                                                <X size={10} className="cursor-pointer hover:text-red-500" onClick={() => {
                                                                                                    const newLogics = [...question.skipLogics];
                                                                                                    newLogics[logicIdx].targetQuestionIds = newLogics[logicIdx].targetQuestionIds.filter(id => id !== tid);
                                                                                                    updateQuestion(module.id, question.id, { skipLogics: newLogics }, targetBankId);
                                                                                                }} />
                                                                                            </span>
                                                                                        )
                                                                                    })}
                                                                                </div>
                                                                            </div>
                                                                            <button onClick={() => {
                                                                                const newLogics = question.skipLogics.filter(l => l.id !== logic.id);
                                                                                updateQuestion(module.id, question.id, { skipLogics: newLogics }, targetBankId);
                                                                            }} className="text-gray-400 hover:text-red-500"><Trash2 size={12}/></button>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}

                                        <button 
                                            onClick={() => addQuestion(module.id, targetBankId)} 
                                            className="w-full border-2 border-dashed border-gray-300 rounded-lg p-3 flex items-center justify-center text-sm font-medium text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors bg-gray-50 hover:bg-white"
                                        >
                                            <Plus size={16} /> 添加题目
                                        </button>
                                    </div>
                                )}

                                {module.contentType === 'banks' && !activeBankId && (
                                    <div className="text-center py-10 text-gray-400 text-sm">
                                        请选择或创建一个题库以管理题目
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )})}
            </div>
          )}
        </div>

        {/* Section 3: Agreement Configuration */}
        <div className="mt-10">
          <div className="flex items-center justify-between mb-6">
             <h3 className="text-sm font-bold text-gray-900 border-l-4 border-blue-600 pl-2">确认协议配置</h3>
             {/* Toggle Switch */}
             <label className="inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={enableAgreements} onChange={(e) => setEnableAgreements(e.target.checked)} />
                <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                <span className="ml-3 text-sm font-medium text-gray-900">{enableAgreements ? '已开启' : '已关闭'}</span>
             </label>
          </div>
          
          {enableAgreements && (
              <div className="pl-4 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="max-w-3xl space-y-4">
                     {/* Agreement Prefix Config */}
                     <div className="grid grid-cols-1 gap-4 md:grid-cols-[120px_1fr] md:items-center bg-gray-50 p-3 rounded-md border border-gray-100 mb-4">
                        <label className="text-sm text-gray-600 flex items-center">
                            协议前导语:
                            <VisibilityTooltip />
                        </label>
                        <input 
                            type="text" 
                            value={agreementPrefix} 
                            onChange={(e) => setAgreementPrefix(e.target.value)}
                            className="w-full max-w-sm rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="例如：我已阅读并同意"
                        />
                     </div>

                    {/* Header for list */}
                     {configuredAgreements.length > 0 && (
                        <div className="grid grid-cols-[40px_1fr_1fr_60px] gap-4 text-xs font-medium text-gray-500 px-3">
                            <div className="text-center">排序</div>
                            <div>原始协议 (从协议库)</div>
                            <div className="flex items-center gap-1">Web端展示名称 <VisibilityTooltip /></div>
                            <div className="text-center">操作</div>
                        </div>
                     )}

                    {/* Draggable List */}
                    <div className="space-y-2">
                        {configuredAgreements.map((item, index) => {
                            const original = AVAILABLE_AGREEMENTS.find(a => a.id === item.agreementId);
                            const isDragging = draggedAgreementIndex === index;
                            
                            return (
                                <div 
                                    key={`${item.agreementId}_${index}`} 
                                    draggable
                                    onDragStart={() => handleDragStart(index)}
                                    onDragOver={(e) => handleDragOver(e, index)}
                                    onDragEnd={handleDragEnd}
                                    className={`group grid grid-cols-[40px_1fr_1fr_60px] gap-4 items-center bg-white border rounded-md p-2 shadow-sm transition-all cursor-move ${isDragging ? 'opacity-50 border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}
                                >
                                    {/* Drag Handle */}
                                    <div className="flex items-center justify-center text-gray-300 cursor-grab active:cursor-grabbing">
                                        <GripVertical size={16} />
                                    </div>
                                    
                                    {/* Original Title */}
                                    <div className="text-sm text-gray-500 bg-gray-50 px-2 py-1.5 rounded border border-gray-100 truncate select-none">
                                        {original?.title || 'Unknown Agreement'}
                                    </div>

                                    {/* Display Name Input */}
                                    <div>
                                        <input 
                                            type="text" 
                                            value={item.displayName}
                                            onChange={(e) => handleUpdateAgreementName(index, e.target.value)}
                                            className="w-full text-sm border border-gray-300 bg-white rounded px-2 py-1.5 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            placeholder="输入展示给用户的名称"
                                        />
                                    </div>

                                    {/* Delete */}
                                    <div className="flex justify-center">
                                        <button 
                                            onClick={() => handleRemoveAgreement(index)}
                                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Searchable Add Button */}
                    <div className="relative mt-4">
                        {!isAgreementDropdownOpen ? (
                             <button 
                                onClick={() => setIsAgreementDropdownOpen(true)}
                                className="flex items-center gap-2 text-sm text-blue-600 font-medium hover:text-blue-700 hover:bg-blue-50 px-3 py-2 rounded-md transition-colors border border-dashed border-blue-200 w-full justify-center"
                            >
                                <Plus size={16} /> 添加协议 (从协议库选择)
                            </button>
                        ) : (
                            <div className="absolute z-20 w-full bg-white border border-gray-200 rounded-md shadow-lg animate-in fade-in zoom-in-95 duration-100">
                                <div className="p-2 border-b border-gray-100 flex items-center gap-2">
                                    <Search size={14} className="text-gray-400" />
                                    <input 
                                        type="text"
                                        autoFocus
                                        placeholder="搜索协议名称..."
                                        className="w-full text-sm outline-none placeholder:text-gray-400 bg-white"
                                        value={agreementSearchTerm}
                                        onChange={(e) => setAgreementSearchTerm(e.target.value)}
                                    />
                                    <button onClick={() => setIsAgreementDropdownOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={14}/></button>
                                </div>
                                <div className="max-h-60 overflow-y-auto p-1">
                                    {AVAILABLE_AGREEMENTS.filter(a => 
                                        !configuredAgreements.find(ca => ca.agreementId === a.id) &&
                                        a.title.toLowerCase().includes(agreementSearchTerm.toLowerCase())
                                    ).map(a => (
                                        <div 
                                            key={a.id}
                                            onClick={() => handleAddAgreement(a.id)}
                                            className="px-3 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded cursor-pointer transition-colors"
                                        >
                                            {a.title}
                                        </div>
                                    ))}
                                    {AVAILABLE_AGREEMENTS.filter(a => !configuredAgreements.find(ca => ca.agreementId === a.id) && a.title.toLowerCase().includes(agreementSearchTerm.toLowerCase())).length === 0 && (
                                        <div className="px-3 py-4 text-center text-xs text-gray-400">
                                            未找到匹配的协议
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                        {/* Overlay to close on click outside */}
                        {isAgreementDropdownOpen && (
                            <div className="fixed inset-0 z-10" onClick={() => setIsAgreementDropdownOpen(false)}></div>
                        )}
                    </div>
                </div>
              </div>
          )}
          {!enableAgreements && (
              <div className="pl-4 text-sm text-gray-400 italic">
                  协议配置已关闭。用户在提交问卷时无需确认额外协议。
              </div>
          )}
        </div>
      </div>

      {/* Rules Configuration Modal */}
      {editingModuleId && currentModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex h-[90vh] w-full max-w-6xl flex-col rounded-xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="rounded bg-blue-100 px-2 py-1 text-xs font-bold text-blue-700">配置模块</span>
                <h2 className="text-lg font-bold text-gray-900">{currentModule.title}</h2>
              </div>
              <button onClick={() => setEditingModuleId(null)} className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            {/* Modal Content - Scrollable */}
            <div className="flex-1 overflow-y-auto p-6 bg-gray-50/30">
              <div className="space-y-6">
                
                {/* 1. Result Rules */}
                <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                    <h4 className="mb-4 flex items-center gap-2 text-sm font-bold text-gray-800 border-b border-gray-100 pb-2">
                        <CheckCircle2 size={16} className="text-blue-600" /> 1. 问卷结果规则
                    </h4>
                    <div className="pl-6 space-y-4">
                        <div className="flex flex-wrap gap-6">
                            {['none', 'min_correct', 'min_score'].map((rule) => (
                                <label key={rule} className="flex items-center gap-2 cursor-pointer">
                                    <input type="radio" name={`result-rule-${currentModule.id}`} checked={currentModule.resultRule === rule} onChange={() => updateModule(currentModule.id, { resultRule: rule as ResultRuleType })} className="text-blue-600 focus:ring-blue-500" />
                                    <span className="text-sm font-medium text-gray-700">
                                        {rule === 'none' ? '无限制' : rule === 'min_correct' ? '最少答对题数' : '最低及格分数'}
                                    </span>
                                </label>
                            ))}
                        </div>
                        {currentModule.resultRule !== 'none' && (
                            <div className="flex items-center gap-3 rounded-md border border-blue-100 bg-blue-50/50 p-3 shadow-sm w-fit">
                                <span className="text-sm text-gray-600">{currentModule.resultRule === 'min_correct' ? '需最少答对' : '需达到分数'}:</span>
                                <input type="number" className="w-24 rounded border border-gray-300 bg-white px-2 py-1 text-sm focus:border-blue-500" value={currentModule.resultValue} onChange={(e) => updateModule(currentModule.id, { resultValue: parseInt(e.target.value) || 0 })} />
                                <span className="text-sm text-gray-600">{currentModule.resultRule === 'min_correct' ? '题' : '分'}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* 2. Redo Rules */}
                <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                    <h4 className="mb-4 flex items-center gap-2 text-sm font-bold text-gray-800 border-b border-gray-100 pb-2">
                        <Clock size={16} className="text-blue-600" /> 2. 重做规则
                    </h4>
                    <div className="pl-6 space-y-4">
                        <div className="flex flex-wrap gap-6">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name={`redo-rule-${currentModule.id}`} checked={currentModule.redoRule === 'unlimited'} onChange={() => updateModule(currentModule.id, { redoRule: 'unlimited' })} className="text-blue-600 focus:ring-blue-500" />
                                <span className="text-sm font-medium text-gray-700">无限制</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name={`redo-rule-${currentModule.id}`} checked={currentModule.redoRule === 'max_attempts'} onChange={() => updateModule(currentModule.id, { redoRule: 'max_attempts' })} className="text-blue-600 focus:ring-blue-500" />
                                <span className="text-sm font-medium text-gray-700">最大重做次数</span>
                            </label>
                        </div>

                        {currentModule.redoRule === 'max_attempts' && (
                            <div className="space-y-4 rounded-md border border-gray-100 bg-gray-50 p-4">
                                <div className="flex flex-wrap items-center gap-6">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-600">最大次数:</span>
                                        <input type="number" className="w-24 rounded border border-gray-300 bg-white px-2 py-1 text-sm focus:border-blue-500" value={currentModule.maxRedoAttempts} onChange={(e) => updateModule(currentModule.id, { maxRedoAttempts: parseInt(e.target.value) || 0 })} />
                                    </div>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="checkbox" checked={currentModule.contactToUnlock} onChange={(e) => updateModule(currentModule.id, { contactToUnlock: e.target.checked })} className="rounded text-blue-600 focus:ring-blue-500" />
                                        <span className="text-sm text-gray-600">需联系客服解锁</span>
                                    </label>
                                </div>
                                <div className="border-t border-gray-200 pt-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-medium text-gray-700">冷却规则</span>
                                        <button onClick={() => addCoolingRule(currentModule.id)} className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"><Plus size={12} /> 添加规则</button>
                                    </div>
                                    <div className="space-y-2">
                                        {currentModule.coolingRules.map((rule) => (
                                            <div key={rule.id} className="flex items-center gap-2 rounded border border-gray-200 bg-white p-2 text-sm">
                                                <span className="text-gray-600">第</span>
                                                <input type="number" value={rule.afterAttempts} onChange={(e) => updateCoolingRule(currentModule.id, rule.id, 'afterAttempts', parseInt(e.target.value))} className="h-7 w-16 rounded border border-gray-300 bg-white px-2 text-center text-sm" />
                                                <span className="text-gray-600">次尝试后，需等待</span>
                                                <input type="number" value={rule.waitDays} onChange={(e) => updateCoolingRule(currentModule.id, rule.id, 'waitDays', parseInt(e.target.value))} className="h-7 w-16 rounded border border-gray-300 bg-white px-2 text-center text-sm" />
                                                <span className="text-gray-600">天</span>
                                                <button onClick={() => removeCoolingRule(currentModule.id, rule.id)} className="ml-auto rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500"><X size={14} /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. Module Compliance (Refactored) */}
                <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                    <h4 className="mb-4 flex items-center gap-2 text-sm font-bold text-gray-800 border-b border-gray-100 pb-2">
                        <ShieldAlert size={16} className="text-blue-600" /> 3. 模块合规校验 (Module Level)
                    </h4>
                    
                    {/* Compliance Mode Toggle */}
                    <div className="pl-6 mb-4">
                        <div className="inline-flex bg-gray-100 rounded-lg p-1 mb-2">
                            <button 
                                onClick={() => setComplianceMode('questions')}
                                className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${complianceMode === 'questions' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                题目模式
                            </button>
                            <button 
                                onClick={() => setComplianceMode('banks')}
                                className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all ${complianceMode === 'banks' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                题库模式
                            </button>
                        </div>
                        {complianceMode === 'banks' && (
                            <div className="mt-2 flex gap-2 overflow-x-auto pb-1 items-center">
                                {currentModule.questionBanks.length === 0 ? (
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs text-red-500 flex items-center gap-1">
                                            <AlertCircle size={12}/> 暂无题库，无法配置阻断规则
                                        </span>
                                        <button
                                            onClick={() => {
                                                updateModule(currentModule.id, { contentType: 'banks' });
                                                setEditingModuleId(null);
                                            }}
                                            className="flex items-center gap-1 bg-blue-50 text-blue-600 border border-blue-200 px-2 py-1 rounded text-xs hover:bg-blue-100 transition-colors"
                                        >
                                            <Plus size={12}/> 去添加题库
                                        </button>
                                    </div>
                                ) : (
                                    currentModule.questionBanks.map(bank => (
                                        <button 
                                            key={bank.id}
                                            onClick={() => setSelectedComplianceBankId(bank.id)}
                                            className={`px-3 py-1 text-xs border rounded-md transition-colors ${selectedComplianceBankId === bank.id ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 bg-white text-gray-600'}`}
                                        >
                                            {bank.title}
                                        </button>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* Conditional Rendering Logic for Compliance */}
                    {(complianceMode === 'questions' || (complianceMode === 'banks' && selectedComplianceBankId)) ? (
                        <div className="pl-6 grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in duration-300">
                            {/* Logic to determine current scope (Module or Specific Bank) */}
                            {(() => {
                                const scopeId = complianceMode === 'questions' ? undefined : selectedComplianceBankId!;
                                const currentBank = complianceMode === 'banks' ? currentModule.questionBanks.find(b => b.id === scopeId) : undefined;
                                
                                const isHardEnabled = complianceMode === 'questions' ? currentModule.enableHardBlock : (currentBank?.enableHardBlock || false);
                                const hardRules = complianceMode === 'questions' ? currentModule.hardBlockRules : (currentBank?.hardBlockRules || []);
                                const hardMsg = complianceMode === 'questions' ? currentModule.hardBlockMessage : (currentBank?.hardBlockMessage || '');
                                
                                const isSoftEnabled = complianceMode === 'questions' ? currentModule.enableSoftBlock : (currentBank?.enableSoftBlock || false);
                                const softRules = complianceMode === 'questions' ? currentModule.softBlockRules : (currentBank?.softBlockRules || []);
                                const softMsg = complianceMode === 'questions' ? currentModule.softBlockMessage : (currentBank?.softBlockMessage || '');
                                const softLimit = complianceMode === 'questions' ? currentModule.softBlockLimit : (currentBank?.softBlockLimit || 0);
                                const softFinalMsg = complianceMode === 'questions' ? currentModule.softBlockFinalMessage : (currentBank?.softBlockFinalMessage || '');

                                const updateScope = (updates: any) => {
                                    if (complianceMode === 'questions') updateModule(currentModule.id, updates);
                                    else updateBank(currentModule.id, scopeId!, updates);
                                };

                                const availableQ = complianceMode === 'questions' ? currentModule.questions : (currentBank?.questions || []);

                                return (
                                    <>
                                        {/* Hard Block */}
                                        <div className="rounded-lg border border-red-100 bg-white shadow-sm overflow-hidden flex flex-col">
                                            <div className="bg-red-50/50 px-4 py-3 border-b border-red-100 flex items-center justify-between">
                                                <h5 className="text-sm font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-500"></span>硬阻断 {complianceMode==='banks' && <span className="text-xs font-normal text-gray-500">({currentBank?.title})</span>}</h5>
                                                <label className="inline-flex items-center cursor-pointer">
                                                    <input type="checkbox" className="sr-only peer" checked={isHardEnabled} onChange={(e) => updateScope({ enableHardBlock: e.target.checked })} />
                                                    <div className="relative w-9 h-5 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-500"></div>
                                                </label>
                                            </div>
                                            <div className="p-4 space-y-4 flex-1">
                                                <LogicBuilder 
                                                    rules={hardRules} 
                                                    onChange={(r) => handleUpdateRules(currentModule.id, r, 'hard', complianceMode === 'banks' ? scopeId : undefined)} 
                                                    isEnabled={isHardEnabled} 
                                                    colorTheme="red" 
                                                    availableQuestions={availableQ}
                                                />
                                                {isHardEnabled && (
                                                    <textarea className="w-full rounded border border-gray-300 p-2 text-sm bg-white text-gray-900" placeholder="阻断提示语..." value={hardMsg} onChange={(e) => updateScope({ hardBlockMessage: e.target.value })} rows={2} />
                                                )}
                                            </div>
                                        </div>
                                        {/* Soft Block */}
                                        <div className="rounded-lg border border-orange-100 bg-white shadow-sm overflow-hidden flex flex-col">
                                            <div className="bg-orange-50/50 px-4 py-3 border-b border-orange-100 flex items-center justify-between">
                                                <h5 className="text-sm font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-orange-500"></span>软阻断 {complianceMode==='banks' && <span className="text-xs font-normal text-gray-500">({currentBank?.title})</span>}</h5>
                                                <label className="inline-flex items-center cursor-pointer">
                                                    <input type="checkbox" className="sr-only peer" checked={isSoftEnabled} onChange={(e) => updateScope({ enableSoftBlock: e.target.checked })} />
                                                    <div className="relative w-9 h-5 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-500"></div>
                                                </label>
                                            </div>
                                            <div className="p-4 space-y-4 flex-1">
                                                <LogicBuilder 
                                                    rules={softRules} 
                                                    onChange={(r) => handleUpdateRules(currentModule.id, r, 'soft', complianceMode === 'banks' ? scopeId : undefined)} 
                                                    isEnabled={isSoftEnabled} 
                                                    colorTheme="orange" 
                                                    availableQuestions={availableQ}
                                                />
                                                {isSoftEnabled && (
                                                    <>
                                                        <textarea className="w-full rounded border border-gray-300 p-2 text-sm bg-white text-gray-900" placeholder="软阻断提示..." value={softMsg} onChange={(e) => updateScope({ softBlockMessage: e.target.value })} rows={2} />
                                                        <div className="flex items-center gap-2 mt-2">
                                                            <span className="text-xs text-gray-500">超过多少次:</span>
                                                            <input type="number" className="w-16 rounded border border-gray-300 px-2 py-1 text-sm bg-white text-gray-900" value={softLimit} onChange={(e) => updateScope({ softBlockLimit: parseInt(e.target.value) })} />
                                                            <span className="text-xs text-gray-400">后触发硬阻断</span>
                                                        </div>
                                                        <textarea className="w-full rounded border border-gray-300 p-2 text-sm bg-white text-gray-900 mt-2" placeholder="触发硬阻断后的提示语..." value={softFinalMsg} onChange={(e) => updateScope({ softBlockFinalMessage: e.target.value })} rows={2} />
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )
                            })()}
                        </div>
                    ) : (
                        <div className="pl-6 py-8 text-center text-gray-400 text-sm border-2 border-dashed border-gray-100 rounded-lg mx-6">
                            请选择一个题库进行配置
                        </div>
                    )}
                </div>

              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-gray-100 px-6 py-4 flex justify-end">
               <button onClick={() => setEditingModuleId(null)} className="rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white shadow hover:bg-blue-700">完成配置</button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Save Button */}
      <div className="fixed bottom-8 right-8 z-10">
        <button className="rounded-md bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
          保存
        </button>
      </div>
    </div>
  );
};

export default PageConfig;