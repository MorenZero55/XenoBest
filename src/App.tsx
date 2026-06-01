import { useState, useMemo, ReactNode } from 'react';
import { 
  Users, 
  TrendingUp, 
  Wallet, 
  ShieldCheck, 
  Zap, 
  BarChart3, 
  PieChart, 
  ArrowUpRight,
  Settings2,
  PlayCircle,
  AlertTriangle,
  Table as TableIcon
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  Cell,
  PieChart as RePieChart,
  Pie
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { useSimulation } from './useSimulation';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function App() {
  const { params, setParams, runSimulation, simulationResult } = useSimulation();
  const [activeTab, setActiveTab] = useState<'params' | 'stats' | 'table'>('params');
  const [isCalculating, setIsCalculating] = useState(false);

  const handleParamChange = (key: string, value: string) => {
    const numericValue = value === '' ? '' : Number(value);
    setParams(prev => ({ ...prev, [key]: numericValue }));
  };

  const handleRewardRateChange = (days: number, value: string) => {
    const numericValue = value === '' ? '' : Number(value);
    setParams(prev => ({
      ...prev,
      rewardRates: { ...prev.rewardRates, [days]: numericValue }
    }));
  };

  const handleTermDistributionChange = (days: number, value: string) => {
    const numericValue = value === '' ? '' : Number(value);
    setParams(prev => ({
      ...prev,
      termDistribution: { ...prev.termDistribution, [days]: numericValue }
    }));
  };

  const stats = useMemo(() => {
    if (!simulationResult) return null;
    return {
      ...simulationResult.aggregatedStats,
      totalParticipants: simulationResult.dailyStats[simulationResult.dailyStats.length - 1].totalParticipants,
      activeDepositsCount: simulationResult.dailyStats[simulationResult.dailyStats.length - 1].activeDeposits
    };
  }, [simulationResult]);

  const termDistributionSum = Object.values(params.termDistribution).reduce<number>((sum, val) => sum + (Number(val) || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-2 md:p-8 pb-20 md:pb-8 overflow-x-hidden">
      <div className="max-w-7xl mx-auto space-y-3 md:space-y-8">
        {/* Header */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-3 md:p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="text-center lg:text-left">
            <h1 className="text-lg md:text-3xl font-bold tracking-tight text-slate-900">РАСЧЕТ</h1>
            <p className="text-slate-500 text-[10px] md:text-base mt-0">Симулятор экономики проекта DSPT</p>
          </div>
          <div className="hidden md:flex flex-wrap items-center justify-center gap-1 bg-slate-100 p-1 rounded-xl">
            <TabButton active={activeTab === 'params'} onClick={() => setActiveTab('params')} icon={<Settings2 size={18} />} label="Параметры" />
            <TabButton active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} icon={<BarChart3 size={18} />} label="Статистика" />
            <TabButton active={activeTab === 'table'} onClick={() => setActiveTab('table')} icon={<TableIcon size={18} />} label="Участники" />
          </div>
        </header>

        <main>
          <AnimatePresence mode="wait">
            {activeTab === 'params' && (
              <motion.div 
                key="params"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8"
              >
                <div className="lg:col-span-2 space-y-4">
                  <section className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
                    <h2 className="text-base md:text-xl font-semibold flex items-center gap-2">
                      <Settings2 className="text-blue-500" size={18} />
                      Параметры симуляции
                    </h2>
                    
                    <div className="grid grid-cols-2 gap-3 md:gap-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Участники</label>
                        <input 
                          type="number" 
                          value={params.initialParticipants}
                          onChange={(e) => handleParamChange('initialParticipants', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Прирост (%)</label>
                        <input 
                          type="number" 
                          value={params.dailyGrowthPercent}
                          onChange={(e) => handleParamChange('dailyGrowthPercent', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Прирост (чел/день)</label>
                        <input 
                          type="number" 
                          value={params.dailyGrowthFixed}
                          onChange={(e) => handleParamChange('dailyGrowthFixed', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Мин. TON</label>
                        <input 
                          type="number" 
                          value={params.minDeposit}
                          onChange={(e) => handleParamChange('minDeposit', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Макс. TON</label>
                        <input 
                          type="number" 
                          value={params.maxDeposit}
                          onChange={(e) => handleParamChange('maxDeposit', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Бустеры (%)</label>
                        <input 
                          type="number" 
                          value={params.boosterPurchasePercent}
                          onChange={(e) => handleParamChange('boosterPurchasePercent', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Премиум (%)</label>
                        <input 
                          type="number" 
                          value={params.premiumPurchasePercent}
                          onChange={(e) => handleParamChange('premiumPurchasePercent', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Реинвест (%)</label>
                        <input 
                          type="number" 
                          value={params.reinvestPercent}
                          onChange={(e) => handleParamChange('reinvestPercent', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Дней</label>
                        <input 
                          type="number" 
                          value={params.simulationDays}
                          onChange={(e) => handleParamChange('simulationDays', e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                        />
                      </div>
                    </div>
                  </section>

                  <section className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
                    <h2 className="text-base md:text-xl font-semibold flex items-center gap-2">
                      <PieChart className="text-purple-500" size={18} />
                      Распределение по срокам (%)
                    </h2>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 md:gap-4">
                      {Object.entries(params.termDistribution).map(([days, percent]) => (
                        <div key={days} className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{days}д</label>
                          <div className="relative">
                            <input 
                              type="number" 
                              value={percent}
                              onChange={(e) => handleTermDistributionChange(Number(days), e.target.value)}
                              className="w-full pl-2 pr-5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-xs"
                            />
                            <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 text-[10px]">%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    {Math.abs(termDistributionSum - 100) > 0.01 && (
                      <div className="p-2 bg-amber-50 border border-amber-100 rounded-lg flex items-center gap-2 text-[10px] text-amber-700 font-medium">
                        <AlertTriangle size={14} className="shrink-0" />
                        <span>Сумма распределения ({termDistributionSum}%) не равна 100%. Значения будут нормализованы при расчете.</span>
                      </div>
                    )}
                  </section>

                  <section className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
                    <h2 className="text-base md:text-xl font-semibold flex items-center gap-2">
                      <TrendingUp className="text-green-500" size={18} />
                      Награды (%)
                    </h2>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 md:gap-4">
                      {Object.entries(params.rewardRates).map(([days, rate]) => (
                        <div key={days} className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{days}д</label>
                          <div className="relative">
                            <input 
                              type="number" 
                              value={rate}
                              onChange={(e) => handleRewardRateChange(Number(days), e.target.value)}
                              className="w-full pl-2 pr-5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-xs"
                            />
                            <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 text-[10px]">%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="space-y-4">
                  <div className="bg-blue-600 p-5 md:p-8 rounded-3xl text-white shadow-xl shadow-blue-200 flex flex-row lg:flex-col items-center justify-between lg:justify-center text-left lg:text-center gap-4 lg:space-y-6">
                    <div className="hidden lg:flex w-16 h-16 md:w-20 md:h-20 bg-white/20 rounded-full items-center justify-center backdrop-blur-md">
                      <PlayCircle size={40} className="md:w-12 md:h-12" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg md:text-2xl font-bold">Рассчитать</h3>
                      <p className="text-blue-100 text-[10px] md:text-sm mt-0.5">На основе параметров</p>
                    </div>
                    <button 
                      onClick={() => {
                        setIsCalculating(true);
                        // Small timeout to allow UI to show loading state
                        setTimeout(() => {
                          try {
                            runSimulation();
                            setActiveTab('stats');
                          } catch (e) {
                            console.error(e);
                          } finally {
                            setIsCalculating(false);
                          }
                        }, 100);
                      }}
                      disabled={isCalculating}
                      className="bg-white text-blue-600 font-bold px-6 py-2.5 lg:w-full lg:py-4 rounded-xl lg:rounded-2xl hover:bg-blue-50 transition-all shadow-lg active:scale-95 transform duration-150 text-sm md:text-base whitespace-nowrap disabled:opacity-50"
                    >
                      {isCalculating ? 'Расчет...' : 'Запустить'}
                    </button>
                  </div>

                  <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-3">
                    <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      <ShieldCheck size={16} className="text-blue-500" />
                      Правила
                    </h4>
                    <ul className="text-xs text-slate-600 space-y-2">
                      <li className="flex gap-2">
                        <span className="text-blue-500 font-bold">•</span>
                        <span><b>Премиум:</b> до 3 вкладов.</span>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-blue-500 font-bold">•</span>
                        <span><b>Бустеры:</b> для внутренних поинтов (не влияют на доход).</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'stats' && simulationResult && stats && (
              <motion.div 
                key="stats"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6 md:space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                  <StatCard 
                    title="Баланс" 
                    value={`${Math.round(simulationResult.finalBalance).toLocaleString()} TON`} 
                    icon={<Wallet className="text-blue-600" size={16} />} 
                    highlight
                    subValue="Итог"
                  />
                  <StatCard 
                    title="Участники" 
                    value={stats.totalParticipants.toLocaleString()} 
                    icon={<Users className="text-blue-500" size={16} />} 
                    trend={`+${params.dailyGrowthPercent}%`}
                  />
                  <StatCard 
                    title="Депозиты" 
                    value={`${Math.round(stats.totalDeposited).toLocaleString()} TON`} 
                    icon={<TrendingUp className="text-amber-500" size={16} />} 
                  />
                  <StatCard 
                    title="Выплаты" 
                    value={`${Math.round(stats.totalPayouts).toLocaleString()} TON`} 
                    icon={<ArrowUpRight className="text-red-500" size={16} />} 
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
                  {/* Balance Chart */}
                  <section className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Wallet className="text-blue-600" />
                      Динамика баланса системы
                    </h3>
                    <div className="h-64 md:h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={simulationResult.dailyStats}>
                          <defs>
                            <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            labelFormatter={(day) => `День ${day}`}
                          />
                          <Area type="monotone" dataKey="cumulativeBalance" name="Баланс (TON)" stroke="#3b82f6" fillOpacity={1} fill="url(#colorBalance)" strokeWidth={2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </section>

                  {/* System Load Chart */}
                  <section className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Zap className="text-amber-500" />
                      Нагрузка (Выплаты по дням)
                    </h3>
                    <div className="h-64 md:h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={simulationResult.dailyStats}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            labelFormatter={(day) => `День ${day}`}
                          />
                          <Bar dataKey="payouts" name="Выплаты (TON)" fill="#ef4444" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </section>

                  {/* Term Distribution */}
                  <section className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <PieChart className="text-purple-500" />
                      Распределение по срокам
                    </h3>
                    <div className="flex flex-col sm:flex-row items-center gap-6">
                      <div className="h-48 w-48 shrink-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <RePieChart>
                            <Pie
                              data={stats.termDistribution}
                              cx="50%"
                              cy="50%"
                              innerRadius={50}
                              outerRadius={70}
                              paddingAngle={5}
                              dataKey="count"
                            >
                              {stats.termDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </RePieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="w-full space-y-2">
                        {stats.termDistribution.map((item, index) => (
                          <div key={item.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                              <span className="text-xs font-medium">{item.name}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-bold">{item.count} чел.</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>

                  {/* Behavior Stats */}
                  <section className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <ShieldCheck className="text-blue-600" />
                      Показатели активности
                    </h3>
                    <div className="grid grid-cols-2 gap-3 md:gap-4">
                      <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex flex-col items-center justify-center text-center">
                        <div className="text-2xl font-bold text-blue-600">{Math.round((stats.premiumCount / stats.totalParticipants) * 100)}%</div>
                        <div className="text-[10px] text-blue-500 font-bold uppercase mt-1">Премиум</div>
                      </div>
                      <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100 flex flex-col items-center justify-center text-center">
                        <div className="text-2xl font-bold text-amber-600">{Math.round((stats.boosterCount / stats.activeDepositsCount) * 100)}%</div>
                        <div className="text-[10px] text-amber-500 font-bold uppercase mt-1">Бустеры</div>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                        <div className="text-lg font-bold text-slate-900">{Math.round(stats.avgDeposit)}</div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase mt-1">Средний чек</div>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                        <div className="text-lg font-bold text-slate-900">{Math.round(stats.maxDeposit)}</div>
                        <div className="text-[10px] text-slate-500 font-bold uppercase mt-1">Макс. чек</div>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Daily Detailed Stats Table */}
                <section className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <BarChart3 className="text-blue-500" />
                    Детальная статистика по дням
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/50">
                          <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">День</th>
                          <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Новые</th>
                          <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Инвест.</th>
                          <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Выплаты</th>
                          <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Завтра</th>
                          <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Баланс</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {simulationResult.dailyStats.map((day) => (
                          <tr key={day.day} className="hover:bg-slate-50 transition-colors">
                            <td className="px-2 md:px-4 py-3 md:py-4 text-xs md:text-sm font-bold text-slate-900">Д{day.day}</td>
                            <td className="px-2 md:px-4 py-3 md:py-4 text-xs md:text-sm text-slate-600">{day.newParticipants.toLocaleString()}</td>
                            <td className="px-2 md:px-4 py-3 md:py-4 text-xs md:text-sm text-slate-600">{Math.round(day.totalDeposited).toLocaleString()}</td>
                            <td className="px-2 md:px-4 py-3 md:py-4 text-xs md:text-sm text-red-500 font-medium">{Math.round(day.payouts).toLocaleString()}</td>
                            <td className="px-2 md:px-4 py-3 md:py-4 text-xs md:text-sm text-amber-600 font-medium">{Math.round(day.nextDayPayout).toLocaleString()}</td>
                            <td className="px-2 md:px-4 py-3 md:py-4 text-xs md:text-sm text-blue-600 font-bold">{Math.round(day.cumulativeBalance).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </motion.div>
            )}

            {activeTab === 'table' && simulationResult && (
              <motion.div 
                key="table"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
              >
                <div className="p-5 md:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <TableIcon className="text-blue-500" />
                    Список участников и вкладов
                  </h3>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                    Показано первых 100 записей
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50">
                        <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">ID</th>
                        <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Деп.</th>
                        <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Срок</th>
                        <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Нагр.</th>
                        <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Буст.</th>
                        <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Итого</th>
                        <th className="px-2 md:px-4 py-3 md:py-4 text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">Дата</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {simulationResult.participants.slice(0, 100).flatMap(p => 
                        p.deposits.map((d) => (
                          <tr key={`${p.id}-${d.id}`} className="hover:bg-blue-50/30 transition-colors group">
                            <td className="px-2 md:px-4 py-3 md:py-4">
                              <div className="flex flex-col">
                                <span className="text-xs md:text-sm font-medium text-slate-900">{p.id.split('-')[0]}</span>
                                {p.isPremium && (
                                  <span className="text-[8px] bg-blue-100 text-blue-600 px-1 py-0.5 rounded-md w-fit font-bold mt-0.5">PREM</span>
                                )}
                              </div>
                            </td>
                            <td className="px-2 md:px-4 py-3 md:py-4">
                              <span className="text-xs md:text-sm font-bold text-slate-900">{d.amount}</span>
                            </td>
                            <td className="px-2 md:px-4 py-3 md:py-4">
                              <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[9px] font-bold">{d.termDays}д</span>
                            </td>
                            <td className="px-2 md:px-4 py-3 md:py-4">
                              <span className="text-xs md:text-sm font-semibold text-green-600">+{d.reward.toFixed(1)}</span>
                            </td>
                            <td className="px-2 md:px-4 py-3 md:py-4">
                              {d.boosterCost > 0 ? (
                                <span className="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-700 text-[9px] font-bold">+{d.boosterCost}</span>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                            <td className="px-2 md:px-4 py-3 md:py-4">
                              <span className="text-xs md:text-sm font-black text-blue-600">{d.totalPayout.toFixed(1)}</span>
                            </td>
                            <td className="px-2 md:px-4 py-3 md:py-4 text-xs md:text-sm text-slate-600">
                              {d.endDate}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {!simulationResult && activeTab !== 'params' && (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                  <PlayCircle size={32} />
                </div>
                <p className="text-slate-500">Сначала настройте параметры и запустите симуляцию</p>
                <button 
                  onClick={() => setActiveTab('params')}
                  className="text-blue-600 font-medium hover:underline"
                >
                  Вернуться к параметрам
                </button>
              </div>
            )}
          </AnimatePresence>
        </main>

        {/* Fixed Mobile Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-2 flex items-center justify-around z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
          <MobileTabButton active={activeTab === 'params'} onClick={() => setActiveTab('params')} icon={<Settings2 size={20} />} label="Параметры" />
          <MobileTabButton active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} icon={<BarChart3 size={20} />} label="Статистика" />
          <MobileTabButton active={activeTab === 'table'} onClick={() => setActiveTab('table')} icon={<TableIcon size={20} />} label="Участники" />
        </nav>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${active ? 'bg-white shadow-sm text-blue-600 font-semibold' : 'text-slate-600 hover:bg-slate-200'}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function MobileTabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-1 px-3 py-1 rounded-xl transition-all ${active ? 'text-blue-600' : 'text-slate-400'}`}
    >
      <div className={`p-1.5 rounded-lg transition-all ${active ? 'bg-blue-50' : ''}`}>
        {icon}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
    </button>
  );
}

function StatCard({ title, value, icon, trend, subValue, highlight }: { title: string, value: string, icon: ReactNode, trend?: string, subValue?: string, highlight?: boolean }) {
  return (
    <div className={`p-3 md:p-6 rounded-2xl shadow-sm border flex flex-col justify-between h-full transition-all ${highlight ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-100' : 'bg-white border-slate-200 text-slate-900'}`}>
      <div className="flex justify-between items-start">
        <div className={`p-1.5 rounded-lg ${highlight ? 'bg-white/20' : 'bg-slate-50'}`}>
          {icon}
        </div>
        {trend && (
          <span className={`text-[8px] md:text-[10px] font-bold px-1.5 py-0.5 rounded-full ${highlight ? 'bg-white/20 text-white' : 'bg-green-50 text-green-600'}`}>
            {trend}
          </span>
        )}
      </div>
      <div className="mt-2 md:mt-4">
        <h4 className={`text-[9px] md:text-xs font-medium uppercase tracking-wider ${highlight ? 'text-blue-100' : 'text-slate-500'}`}>{title}</h4>
        <div className="text-sm md:text-2xl font-bold mt-0.5">{value}</div>
        {subValue && <div className={`text-[8px] md:text-[10px] mt-0.5 font-medium ${highlight ? 'text-blue-100' : 'text-slate-400'}`}>{subValue}</div>}
      </div>
    </div>
  );
}
