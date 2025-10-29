import { useMemo } from 'react';
import { GlassCard } from '../GlassCard';
import { Badge } from '../ui/badge';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useApp } from '../../lib/AppContext';

export function Dashboard() {
  const { transactions, vSelectedYear, vSelectedMonth } = useApp();
  // Filter transactions by selected period
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const tYear = t.eventDate.substring(0, 4);
      if (tYear !== vSelectedYear) return false;
      
      if (vSelectedMonth === 'all') return true;
      
      const tMonth = t.eventDate.substring(0, 7);
      return tMonth === vSelectedMonth;
    });
  }, [transactions, vSelectedYear, vSelectedMonth]);

  // Calculate totals
  const totals = useMemo(() => {
    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return { income, expenses, balance: income - expenses };
  }, [filteredTransactions]);

  // Monthly data for the year
  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    return months.map((month, index) => {
      const monthNum = String(index + 1).padStart(2, '0');
      const monthTransactions = transactions.filter(t => 
        t.eventDate.startsWith(`${vSelectedYear}-${monthNum}`)
      );
      
      const receitas = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const despesas = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      
      return { month, receitas, despesas };
    });
  }, [transactions, vSelectedYear]);

  // Calculate spending by category
  const categorySpending = useMemo(() => {
    const categoryTotals = new Map<string, { value: number; color: string }>();
    
    filteredTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const current = categoryTotals.get(t.category) || { value: 0, color: 'hsl(210, 16%, 80%)' };
        categoryTotals.set(t.category, {
          value: current.value + t.amount,
          color: current.color
        });
      });
    
    return Array.from(categoryTotals.entries())
      .map(([category, data]) => ({
        category,
        value: data.value,
        color: data.color
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [filteredTransactions]);

  // Calculate spending by card
  const cardSpending = useMemo(() => {
    const cardTotals = new Map<string, number>();
    
    filteredTransactions
      .filter(t => t.type === 'expense' && t.card)
      .forEach(t => {
        const current = cardTotals.get(t.card!) || 0;
        cardTotals.set(t.card!, current + t.amount);
      });
    
    const total = Array.from(cardTotals.values()).reduce((sum, val) => sum + val, 0);
    
    return Array.from(cardTotals.entries())
      .map(([card, value]) => ({
        card,
        value,
        percent: total > 0 ? Math.round((value / total) * 100) : 0
      }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions]);

  const donutData = useMemo(() => {
    const budget = 5000; // Could be from a budget setting
    return [
      { name: 'Realizado', value: totals.expenses },
      { name: 'Restante', value: Math.max(0, budget - totals.expenses) },
    ];
  }, [totals.expenses]);

  const COLORS = ['hsl(18, 84%, 56%)', 'hsl(210, 16%, 80%)'];

  const periodLabel = vSelectedMonth === 'all' ? 'do ano' : 'do mês';

  return (
    <div className="space-y-6">
      {/* Summary Badges */}
      <div className="flex gap-4">
        <Badge className="px-4 py-2 bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/20">
          Receitas {periodLabel}: R$ {totals.income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </Badge>
        <Badge className="px-4 py-2 bg-[var(--danger)]/10 text-[var(--danger)] border-[var(--danger)]/20">
          Despesas {periodLabel}: R$ {totals.expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </Badge>
        <Badge className="px-4 py-2 bg-[var(--success)]/10 text-[var(--success)] border-[var(--success)]/20">
          Saldo {periodLabel}: R$ {totals.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </Badge>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-12 gap-6">
        {/* Revenue vs Expenses Chart */}
        <GlassCard className="col-span-8" size="lg">
          <h2 className="mb-4">Receitas vs Despesas</h2>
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
                stroke="var(--danger)" 
                strokeWidth={2}
                name="Despesas"
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Realized vs Planned */}
        <GlassCard className="col-span-4" size="lg">
          <h2 className="mb-4">Realizado vs Planejado</h2>
          <div className="flex justify-center mb-4">
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {categorySpending.slice(0, 3).map((item) => {
              const percent = totals.income > 0 ? Math.round((item.value / totals.income) * 100) : 0;
              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex justify-between fg-caption">
                    <span style={{ color: 'var(--fg-secondary)' }}>{item.category}</span>
                    <span style={{ color: 'var(--fg-primary)' }}>{percent}%</span>
                  </div>
                  <div className="h-2 bg-white/50 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[var(--accent-2)] rounded-full transition-all"
                      style={{ width: `${Math.min(percent, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-12 gap-6">
        {/* Category Spending */}
        <GlassCard className="col-span-8" size="lg">
          <h2 className="mb-4">Gastos por Categoria (% da Receita)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={categorySpending} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-stroke)" />
              <XAxis type="number" stroke="var(--fg-secondary)" />
              <YAxis dataKey="category" type="category" stroke="var(--fg-secondary)" width={100} />
              <Tooltip 
                contentStyle={{ 
                  background: 'var(--glass-bg)', 
                  border: '1px solid var(--glass-stroke)',
                  borderRadius: 'var(--radius-sm)'
                }}
              />
              <Bar dataKey="value" fill="var(--danger)" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Card Spending */}
        <GlassCard className="col-span-4" size="lg">
          <h2 className="mb-4">Gastos com Cartões</h2>
          <div className="space-y-4">
            {cardSpending.map((item) => (
              <div key={item.card} className="space-y-2">
                <div className="flex justify-between">
                  <span style={{ color: 'var(--fg-primary)' }}>{item.card}</span>
                  <span style={{ color: 'var(--fg-secondary)' }}>
                    R$ {item.value.toLocaleString('pt-BR')}
                  </span>
                </div>
                <div className="h-3 bg-white/50 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[var(--accent)] rounded-full transition-all"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
                <span className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                  {item.percent}% do total
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
