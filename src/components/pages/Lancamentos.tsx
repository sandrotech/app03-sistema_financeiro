import { useState, useMemo } from 'react';
import { GlassCard } from '../GlassCard';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { Filter, MoreVertical, Receipt } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { useApp } from '../../lib/AppContext';
import { toast } from 'sonner@2.0.3';

interface LancamentosProps {
  onEditTransaction: (transactionId: string) => void;
}

export function Lancamentos({ onEditTransaction }: LancamentosProps) {
  const { transactions, vSelectedYear, vSelectedMonth, updateTransaction, deleteTransaction } = useApp();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Filter transactions by selected period
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const tYear = t.eventDate.substring(0, 4);
      if (tYear !== vSelectedYear) return false;
      
      if (vSelectedMonth === 'all') return true;
      
      const tMonth = t.eventDate.substring(0, 7);
      return tMonth === vSelectedMonth;
    }).sort((a, b) => b.eventDate.localeCompare(a.eventDate));
  }, [transactions, vSelectedYear, vSelectedMonth]);

  const handleSelectAll = () => {
    if (selectedIds.length === filteredTransactions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredTransactions.map(t => t.id));
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleMarkAsCompleted = () => {
    selectedIds.forEach(id => {
      updateTransaction(id, { status: 'completed' });
    });
    setSelectedIds([]);
    toast.success(`${selectedIds.length} lançamento(s) marcado(s) como concluído!`);
  };

  const handleBulkDelete = () => {
    selectedIds.forEach(id => {
      deleteTransaction(id);
    });
    setSelectedIds([]);
    toast.success(`${selectedIds.length} lançamento(s) excluído(s)!`);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'income':
        return 'var(--accent)';
      case 'expense':
        return 'var(--danger)';
      default:
        return 'var(--fg-secondary)';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'income':
        return 'Receita';
      case 'expense':
        return 'Despesa';
      default:
        return 'Transferência';
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters Bar */}
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            Filtros
          </Button>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
              {selectedIds.length} selecionado(s)
            </span>
            <Button variant="outline" size="sm" onClick={handleMarkAsCompleted}>
              Marcar como concluído
            </Button>
            <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
              Excluir
            </Button>
          </div>
        )}
      </div>

      {/* Transactions Table */}
      <GlassCard size="md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox 
                  checked={selectedIds.length === filteredTransactions.length && filteredTransactions.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>Data Evento</TableHead>
              <TableHead>Data Efetivação</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Subcategoria</TableHead>
              <TableHead>Conta</TableHead>
              <TableHead>Cartão</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={12} className="text-center py-12">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full bg-[var(--glass-bg)] flex items-center justify-center">
                      <Receipt className="w-8 h-8 text-[var(--fg-secondary)]" />
                    </div>
                    <div>
                      <p style={{ color: 'var(--fg-primary)' }} className="mb-1">
                        Nenhum lançamento encontrado
                      </p>
                      <p className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                        Clique em "Novo lançamento" para começar
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredTransactions.map((transaction) => (
              <TableRow 
                key={transaction.id}
                className="cursor-pointer hover:bg-white/30"
                onClick={() => onEditTransaction(transaction.id)}
              >
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Checkbox 
                    checked={selectedIds.includes(transaction.id)}
                    onCheckedChange={() => handleSelectOne(transaction.id)}
                  />
                </TableCell>
                <TableCell>{new Date(transaction.eventDate).toLocaleDateString('pt-BR')}</TableCell>
                <TableCell>{new Date(transaction.effectiveDate).toLocaleDateString('pt-BR')}</TableCell>
                <TableCell>
                  <Badge 
                    variant="outline" 
                    style={{ 
                      borderColor: getTypeColor(transaction.type),
                      color: getTypeColor(transaction.type)
                    }}
                  >
                    {getTypeLabel(transaction.type)}
                  </Badge>
                </TableCell>
                <TableCell>{transaction.category}</TableCell>
                <TableCell style={{ color: 'var(--fg-secondary)' }}>{transaction.subcategory}</TableCell>
                <TableCell>{transaction.account}</TableCell>
                <TableCell style={{ color: 'var(--fg-secondary)' }}>
                  {transaction.card || '—'}
                </TableCell>
                <TableCell style={{ color: 'var(--fg-secondary)' }}>{transaction.description}</TableCell>
                <TableCell className="text-right" style={{ color: getTypeColor(transaction.type) }}>
                  {transaction.type === 'income' ? '+ ' : '- '}R$ {transaction.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell>
                  <Badge 
                    variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                    className={transaction.status === 'completed' 
                      ? 'bg-[var(--success)]/10 text-[var(--success)] border-[var(--success)]/20' 
                      : 'bg-[var(--warning)]/10 text-[var(--warning)] border-[var(--warning)]/20'
                    }
                  >
                    {transaction.status === 'completed' ? 'Concluído' : 'Pendente'}
                  </Badge>
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <button 
                    className="p-1 hover:bg-white/30 rounded"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditTransaction(transaction.id);
                    }}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </TableCell>
              </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </GlassCard>
    </div>
  );
}
