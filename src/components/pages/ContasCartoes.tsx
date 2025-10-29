import { useMemo, useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Plus, Star, CreditCard as CreditCardIcon } from 'lucide-react';
import { useApp } from '../../lib/AppContext';
import { toast } from 'sonner@2.0.3';
import { NewAccountDialog } from '../NewAccountDialog';
import { NewCardDialog } from '../NewCardDialog';

export function ContasCartoes() {
  const { accounts, cards, updateAccount } = useApp();
  const [showNewAccountDialog, setShowNewAccountDialog] = useState(false);
  const [showNewCardDialog, setShowNewCardDialog] = useState(false);

  const totalBalance = useMemo(() => {
    return accounts.reduce((sum, acc) => sum + acc.balance, 0);
  }, [accounts]);

  const handleSetDefault = (accountId: string) => {
    // Remove default from all accounts
    accounts.forEach(acc => {
      if (acc.isDefault) {
        updateAccount(acc.id, { isDefault: false });
      }
    });
    // Set new default
    updateAccount(accountId, { isDefault: true });
    toast.success('Conta padrão alterada!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1>Contas & Cartões</h1>
        <div className="flex gap-3">
          <Badge className="px-4 py-2 bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/20">
            Saldo Total: R$ {totalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </Badge>
        </div>
      </div>

      {/* Two Column Grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Accounts Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2>Contas / Instituições</h2>
            <Button 
              size="sm" 
              className="bg-[var(--accent)] text-white gap-2"
              onClick={() => setShowNewAccountDialog(true)}
            >
              <Plus className="w-4 h-4" />
              Nova Conta
            </Button>
          </div>

          <div className="space-y-3">
            {accounts.length === 0 ? (
              <GlassCard size="md">
                <div className="text-center py-8">
                  <p style={{ color: 'var(--fg-primary)' }} className="mb-2">
                    Nenhuma conta cadastrada
                  </p>
                  <p className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                    Clique em "Nova Conta" para adicionar sua primeira conta
                  </p>
                </div>
              </GlassCard>
            ) : (
              accounts.map((account) => (
              <GlassCard key={account.id} size="md">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <h3>{account.name}</h3>
                    {account.isDefault && (
                      <Star className="w-4 h-4 fill-[var(--warning)] text-[var(--warning)]" />
                    )}
                  </div>
                  <Badge variant="outline" className="fg-caption">
                    {account.type}
                  </Badge>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <span className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>Saldo</span>
                  <span className="text-xl" style={{ color: 'var(--fg-primary)' }}>
                    R$ {account.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex gap-2">
                  {!account.isDefault && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleSetDefault(account.id)}
                    >
                      Definir como padrão
                    </Button>
                  )}
                  <Button variant="outline" size="sm" className={account.isDefault ? 'flex-1' : ''}>
                    Editar
                  </Button>
                </div>
              </GlassCard>
              ))
            )}
          </div>
        </div>

        {/* Credit Cards Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2>Cartões de Crédito</h2>
            <Button 
              size="sm" 
              className="bg-[var(--accent)] text-white gap-2"
              onClick={() => setShowNewCardDialog(true)}
            >
              <Plus className="w-4 h-4" />
              Novo Cartão
            </Button>
          </div>

          <div className="space-y-3">
            {cards.length === 0 ? (
              <GlassCard size="md">
                <div className="text-center py-8">
                  <p style={{ color: 'var(--fg-primary)' }} className="mb-2">
                    Nenhum cartão cadastrado
                  </p>
                  <p className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                    Clique em "Novo Cartão" para adicionar seu primeiro cartão
                  </p>
                </div>
              </GlassCard>
            ) : (
              cards.map((card) => {
              const usagePercent = (card.spent / card.limit) * 100;
              const available = card.limit - card.spent;

              return (
                <GlassCard key={card.id} size="md">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <CreditCardIcon className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                      <div>
                        <h3>{card.name}</h3>
                        <span className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                          {card.brand}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Limit and Usage */}
                  <div className="mb-3">
                    <div className="flex justify-between mb-2 fg-caption">
                      <span style={{ color: 'var(--fg-secondary)' }}>Limite utilizado</span>
                      <span style={{ color: 'var(--fg-primary)' }}>
                        {usagePercent.toFixed(0)}%
                      </span>
                    </div>
                    <Progress value={usagePercent} className="h-2 mb-2" />
                    <div className="flex justify-between fg-caption">
                      <span style={{ color: 'var(--accent-2)' }}>
                        Gasto: R$ {card.spent.toLocaleString('pt-BR')}
                      </span>
                      <span style={{ color: 'var(--success)' }}>
                        Disponível: R$ {available.toLocaleString('pt-BR')}
                      </span>
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="grid grid-cols-2 gap-3 mb-3 p-3 bg-white/30 rounded-[var(--radius-sm)]">
                    <div>
                      <span className="fg-caption block mb-1" style={{ color: 'var(--fg-secondary)' }}>
                        Fechamento
                      </span>
                      <span>Dia {card.closingDay}</span>
                    </div>
                    <div>
                      <span className="fg-caption block mb-1" style={{ color: 'var(--fg-secondary)' }}>
                        Vencimento
                      </span>
                      <span>Dia {card.dueDay}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="fg-caption block mb-1" style={{ color: 'var(--fg-secondary)' }}>
                        Conta de pagamento
                      </span>
                      <span>{card.paymentAccount}</span>
                    </div>
                  </div>

                  <Button variant="outline" size="sm" className="w-full">
                    Editar Cartão
                  </Button>
                </GlassCard>
              );
              })
            )}
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <NewAccountDialog open={showNewAccountDialog} onClose={() => setShowNewAccountDialog(false)} />
      <NewCardDialog open={showNewCardDialog} onClose={() => setShowNewCardDialog(false)} />
    </div>
  );
}
