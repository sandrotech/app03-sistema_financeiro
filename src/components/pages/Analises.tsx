import { useMemo, useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../../lib/AppContext';

export function Analises() {
  const { transactions, accounts, vSelectedYear, setSelectedYear, categories } = useApp();
  const [selectedMonths, setSelectedMonths] = useState<number[]>([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); // All months by default
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const allMonths = [
    { num: 1, name: 'Janeiro', abbr: 'Jan' },
    { num: 2, name: 'Fevereiro', abbr: 'Fev' },
    { num: 3, name: 'Março', abbr: 'Mar' },
    { num: 4, name: 'Abril', abbr: 'Abr' },
    { num: 5, name: 'Maio', abbr: 'Mai' },
    { num: 6, name: 'Junho', abbr: 'Jun' },
    { num: 7, name: 'Julho', abbr: 'Jul' },
    { num: 8, name: 'Agosto', abbr: 'Ago' },
    { num: 9, name: 'Setembro', abbr: 'Set' },
    { num: 10, name: 'Outubro', abbr: 'Out' },
    { num: 11, name: 'Novembro', abbr: 'Nov' },
    { num: 12, name: 'Dezembro', abbr: 'Dez' }
  ];

  // Filter transactions by selected months
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      // Filter by year
      if (!t.eventDate.startsWith(vSelectedYear)) return false;
      
      // Filter by selected months
      const month = parseInt(t.eventDate.substring(5, 7));
      if (!selectedMonths.includes(month)) return false;
      
      // Filter by selected categories if any
      if (selectedCategories.length > 0 && !selectedCategories.includes(t.category)) return false;
      
      return true;
    });
  }, [transactions, vSelectedYear, selectedMonths, selectedCategories]);

  const toggleMonth = (monthNum: number) => {
    if (selectedMonths.includes(monthNum)) {
      setSelectedMonths(selectedMonths.filter(m => m !== monthNum));
    } else {
      setSelectedMonths([...selectedMonths, monthNum].sort((a, b) => a - b));
    }
  };

  const toggleCategory = (category: string) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter(c => c !== category));
    } else {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  const clearFilters = () => {
    setSelectedMonths([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    setSelectedCategories([]);
  };

  // Calculate monthly data for the year (showing all months but with filtered data)
  const monthlyData = useMemo(() => {
    return allMonths.map((monthInfo) => {
      const monthNum = String(monthInfo.num).padStart(2, '0');
      const monthTransactions = filteredTransactions.filter(t => 
        t.eventDate.startsWith(`${vSelectedYear}-${monthNum}`)
      );
      
      const receitas = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const despesas = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      
      return { month: monthInfo.abbr, receitas, despesas };
    });
  }, [filteredTransactions, vSelectedYear, allMonths]);

  // Calculate income breakdown by category (using filtered transactions)
  const incomeBreakdown = useMemo(() => {
    const categoryTotals = new Map<string, number>();
    
    filteredTransactions
      .filter(t => t.type === 'income')
      .forEach(t => {
        const current = categoryTotals.get(t.category) || 0;
        categoryTotals.set(t.category, current + t.amount);
      });
    
    return Array.from(categoryTotals.entries())
      .map(([category, value]) => ({ category, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions]);

  // Calculate expense breakdown by category (using filtered transactions)
  const expenseBreakdown = useMemo(() => {
    const categoryTotals = new Map<string, { value: number; color: string }>();
    
    filteredTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const cat = categories.find(c => c.name === t.category);
        const current = categoryTotals.get(t.category) || { value: 0, color: cat?.color || 'hsl(210, 16%, 80%)' };
        categoryTotals.set(t.category, {
          value: current.value + t.amount,
          color: current.color
        });
      });
    
    return Array.from(categoryTotals.entries())
      .map(([category, data]) => ({ category, value: data.value, color: data.color }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions, categories]);

  // Income composition for pie chart
  const incomeComposition = incomeBreakdown;

  // Total balance
  const totalBalance = useMemo(() => {
    return accounts.reduce((sum, acc) => sum + acc.balance, 0);
  }, [accounts]);

  // Account balances for chart
  const accountBalances = useMemo(() => {
    return accounts.map(acc => ({
      account: acc.name,
      saldo: acc.balance
    }));
  }, [accounts]);

  const INCOME_COLORS = useMemo(() => {
    return categories
      .filter(c => c.type === 'income')
      .map(c => c.color);
  }, [categories]);

  return (
    <div className="flex gap-6">
      {/* Main Content */}
      <div className="flex-1 space-y-6">
        {/* Summary */}
        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            <Badge className="px-4 py-2 bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/20">
              Saldo Total: R$ {totalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </Badge>
          </div>
          <Button variant="outline" className="gap-2">
            <SlidersHorizontal className="w-4 h-4" />
            Filtros
          </Button>
        </div>

        {/* Monthly Trend */}
        <GlassCard size="lg">
          <h2 className="mb-4">Receitas x Despesas por Mês</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-stroke)" />
              <XAxis dataKey="month" stroke="var(--fg-secondary)" />
              <YAxis stroke="var(--fg-secondary)" />
              <Tooltip 
                contentStyle={{ 
                  background: 'var(--glass-bg)', 
                  border: '1px solid var(--glass-stroke)',
                  borderRadius: 'var(--radius-sm)'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="receitas" 
                stroke="var(--accent)" 
                strokeWidth={2}
                name="Receitas"
              />
              <Line 
                type="monotone" 
                dataKey="despesas" 
                stroke="var(--accent-2)" 
                strokeWidth={2}
                name="Despesas"
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Income vs Expense Breakdown */}
        <div className="grid grid-cols-2 gap-6">
          <GlassCard size="lg">
            <h2 className="mb-4">Resumo de Receitas</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={incomeBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-stroke)" />
                <XAxis dataKey="category" stroke="var(--fg-secondary)" />
                <YAxis stroke="var(--fg-secondary)" />
                <Tooltip 
                  contentStyle={{ 
                    background: 'var(--glass-bg)', 
                    border: '1px solid var(--glass-stroke)',
                    borderRadius: 'var(--radius-sm)'
                  }}
                />
                <Bar dataKey="value" fill="var(--accent)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>

          <GlassCard size="lg">
            <h2 className="mb-4">Resumo de Despesas</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={expenseBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-stroke)" />
                <XAxis dataKey="category" stroke="var(--fg-secondary)" />
                <YAxis stroke="var(--fg-secondary)" />
                <Tooltip 
                  contentStyle={{ 
                    background: 'var(--glass-bg)', 
                    border: '1px solid var(--glass-stroke)',
                    borderRadius: 'var(--radius-sm)'
                  }}
                />
                <Bar dataKey="value" fill="var(--accent-2)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>

        {/* Composition and Balance */}
        <div className="grid grid-cols-2 gap-6">
          <GlassCard size="lg">
            <h2 className="mb-4">Composição das Receitas</h2>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={incomeComposition}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ category, percent }) => `${category || 'N/A'} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {incomeComposition.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={INCOME_COLORS[index % INCOME_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </GlassCard>

          <GlassCard size="lg">
            <h2 className="mb-4">Saldo por Conta</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={accountBalances} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-stroke)" />
                <XAxis type="number" stroke="var(--fg-secondary)" />
                <YAxis dataKey="account" type="category" stroke="var(--fg-secondary)" width={80} />
                <Tooltip 
                  contentStyle={{ 
                    background: 'var(--glass-bg)', 
                    border: '1px solid var(--glass-stroke)',
                    borderRadius: 'var(--radius-sm)'
                  }}
                />
                <Bar dataKey="saldo" fill="var(--success)" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
        </div>
      </div>

      {/* Filters Sidebar */}
      <GlassCard className="w-80 h-fit" size="md">
        <div className="flex items-center justify-between mb-4">
          <h3>Filtros</h3>
          {(selectedMonths.length < 12 || selectedCategories.length > 0) && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="h-auto p-1">
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block mb-2 fg-caption" style={{ color: 'var(--fg-secondary)' }}>Ano</label>
            <select 
              className="w-full px-3 py-2 rounded-[var(--radius-sm)] bg-white/50 border border-[var(--glass-stroke)]"
              value={vSelectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
          </div>

          <div>
            <label className="block mb-3 fg-caption" style={{ color: 'var(--fg-secondary)' }}>
              Meses ({selectedMonths.length} selecionados)
            </label>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {allMonths.map((month) => (
                <div key={month.num} className="flex items-center gap-2">
                  <Checkbox 
                    id={`month-${month.num}`}
                    checked={selectedMonths.includes(month.num)}
                    onCheckedChange={() => toggleMonth(month.num)}
                  />
                  <label 
                    htmlFor={`month-${month.num}`}
                    className="flex-1 cursor-pointer fg-caption"
                  >
                    {month.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {categories.length > 0 && (
            <div>
              <label className="block mb-3 fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                Categorias {selectedCategories.length > 0 && `(${selectedCategories.length})`}
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {categories.map((category) => (
                  <div key={category.id} className="flex items-center gap-2">
                    <Checkbox 
                      id={`cat-${category.id}`}
                      checked={selectedCategories.includes(category.name)}
                      onCheckedChange={() => toggleCategory(category.name)}
                    />
                    <div 
                      className="w-3 h-3 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: category.color }}
                    />
                    <label 
                      htmlFor={`cat-${category.id}`}
                      className="flex-1 cursor-pointer fg-caption"
                    >
                      {category.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-[var(--glass-stroke)]">
            <Button 
              variant="outline" 
              className="w-full" 
              size="sm"
              onClick={clearFilters}
            >
              Limpar Filtros
            </Button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
