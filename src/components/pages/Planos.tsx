import { GlassCard } from '../GlassCard';
import { Button } from '../ui/button';
import { Plus, Copy, Download } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function Planos() {
  // Mock data for the next 12 months
  const balanceData = [
    { month: 'Nov/25', receitas: 5500, despesas: 3200, planos: 500, saldo: 1800 },
    { month: 'Dez/25', receitas: 6000, despesas: 3500, planos: 800, saldo: 1700 },
    { month: 'Jan/26', receitas: 5500, despesas: 3200, planos: 500, saldo: 1800 },
    { month: 'Fev/26', receitas: 5500, despesas: 3300, planos: 600, saldo: 1600 },
    { month: 'Mar/26', receitas: 5500, despesas: 3200, planos: 500, saldo: 1800 },
    { month: 'Abr/26', receitas: 5500, despesas: 3400, planos: 700, saldo: 1400 },
    { month: 'Mai/26', receitas: 5800, despesas: 3200, planos: 500, saldo: 2100 },
    { month: 'Jun/26', receitas: 5500, despesas: 3300, planos: 600, saldo: 1600 },
    { month: 'Jul/26', receitas: 5500, despesas: 3200, planos: 500, saldo: 1800 },
    { month: 'Ago/26', receitas: 5500, despesas: 3500, planos: 800, saldo: 1200 },
    { month: 'Set/26', receitas: 5500, despesas: 3200, planos: 500, saldo: 1800 },
    { month: 'Out/26', receitas: 6000, despesas: 3200, planos: 500, saldo: 2300 },
  ];

  const plans = [
    { id: '1', name: 'Férias Europa', category: 'Lazer', amount: 8000, current: 3200, monthly: 500, months: 10 },
    { id: '2', name: 'Fundo Emergência', category: 'Reserva', amount: 15000, current: 8500, monthly: 800, months: 8 },
    { id: '3', name: 'Novo Notebook', category: 'Eletrônicos', amount: 5000, current: 2500, monthly: 500, months: 5 },
  ];

  const monthSummary = {
    receitas: 5500,
    despesasFixas: 3200,
    planos: 1300,
    saldo: 1000
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {/* Left Summary */}
      <div className="col-span-3 space-y-4">
        <GlassCard size="md">
          <h3 className="mb-4">Resumo do Mês</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>Receitas Planejadas</span>
              <span style={{ color: 'var(--success)' }}>R$ {monthSummary.receitas.toLocaleString('pt-BR')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>Despesas Fixas</span>
              <span style={{ color: 'var(--accent-2)' }}>R$ {monthSummary.despesasFixas.toLocaleString('pt-BR')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>Planos</span>
              <span style={{ color: 'var(--accent)' }}>R$ {monthSummary.planos.toLocaleString('pt-BR')}</span>
            </div>
            <div className="border-t border-[var(--glass-stroke)] pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span>Saldo do Mês</span>
                <span style={{ color: 'var(--fg-primary)' }}>
                  R$ {monthSummary.saldo.toLocaleString('pt-BR')}
                </span>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard size="md">
          <h3 className="mb-4">Meus Planos</h3>
          <div className="space-y-3">
            {plans.map((plan) => {
              const progress = (plan.current / plan.amount) * 100;
              return (
                <div key={plan.id} className="p-3 bg-white/30 rounded-[var(--radius-sm)]">
                  <div className="flex justify-between mb-2">
                    <span className="fg-caption">{plan.name}</span>
                    <span className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                      {progress.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 bg-white/50 rounded-full overflow-hidden mb-2">
                    <div 
                      className="h-full bg-[var(--accent)] rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                    <span>R$ {plan.current.toLocaleString('pt-BR')}</span>
                    <span>R$ {plan.amount.toLocaleString('pt-BR')}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <Button className="w-full mt-4 bg-[var(--accent)] text-white gap-2">
            <Plus className="w-4 h-4" />
            Novo Plano
          </Button>
        </GlassCard>
      </div>

      {/* Main Chart */}
      <div className="col-span-9 space-y-4">
        <div className="flex justify-between items-center">
          <h2>Balanço Mensal (Próximos 12 Meses)</h2>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2">
              <Copy className="w-4 h-4" />
              Duplicar Mês
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="w-4 h-4" />
              Importar Mês Anterior
            </Button>
          </div>
        </div>

        <GlassCard size="lg">
          <ResponsiveContainer width="100%" height={500}>
            <LineChart data={balanceData}>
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
                stroke="var(--success)" 
                strokeWidth={2}
                name="Receitas Planejadas"
              />
              <Line 
                type="monotone" 
                dataKey="despesas" 
                stroke="var(--accent-2)" 
                strokeWidth={2}
                name="Despesas Mensais"
              />
              <Line 
                type="monotone" 
                dataKey="planos" 
                stroke="var(--accent)" 
                strokeWidth={2}
                name="Planos"
              />
              <Line 
                type="monotone" 
                dataKey="saldo" 
                stroke="var(--fg-primary)" 
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Saldo"
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* Plans Table */}
        <GlassCard size="md">
          <div className="flex justify-between items-center mb-4">
            <h3>Todos os Planos</h3>
            <Button size="sm" className="bg-[var(--accent)] text-white gap-2">
              <Plus className="w-4 h-4" />
              Adicionar
            </Button>
          </div>
          <div className="space-y-2">
            {plans.map((plan) => (
              <div key={plan.id} className="flex items-center justify-between p-3 bg-white/30 rounded-[var(--radius-sm)] hover:bg-white/50 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span>{plan.name}</span>
                    <span className="fg-caption px-2 py-1 rounded-full bg-white/50" style={{ color: 'var(--fg-secondary)' }}>
                      {plan.category}
                    </span>
                  </div>
                  <div className="fg-caption mt-1" style={{ color: 'var(--fg-secondary)' }}>
                    R$ {plan.monthly.toLocaleString('pt-BR')}/mês · {plan.months} meses restantes
                  </div>
                </div>
                <div className="text-right">
                  <div>R$ {plan.current.toLocaleString('pt-BR')}</div>
                  <div className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                    de R$ {plan.amount.toLocaleString('pt-BR')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
