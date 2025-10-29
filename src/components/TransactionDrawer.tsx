import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from './ui/sheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';
import { useApp, Transaction } from '../lib/AppContext';
import { toast } from 'sonner@2.0.3';

interface TransactionDrawerProps {
  open: boolean;
  onClose: () => void;
  transactionId?: string;
}

export function TransactionDrawer({ open, onClose, transactionId }: TransactionDrawerProps) {
  const { transactions, categories, accounts, cards, updateTransaction, deleteTransaction, setEntrySelectedId } = useApp();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  const transaction = transactions.find(t => t.id === transactionId);
  
  const [formData, setFormData] = useState<Partial<Transaction>>({
    type: 'expense',
    eventDate: '',
    effectiveDate: '',
    amount: 0,
    category: '',
    subcategory: '',
    account: '',
    card: '',
    description: '',
    status: 'pending'
  });

  useEffect(() => {
    if (transaction) {
      setFormData(transaction);
      setEntrySelectedId(transaction.id);
    }
  }, [transaction, setEntrySelectedId]);

  const handleSave = () => {
    if (transaction) {
      updateTransaction(transaction.id, formData);
      toast.success('Lançamento atualizado com sucesso!');
      onClose();
    }
  };

  const handleDelete = () => {
    if (transaction) {
      deleteTransaction(transaction.id);
      toast.success('Lançamento excluído com sucesso!');
      setShowDeleteDialog(false);
      onClose();
    }
  };

  const currentCategories = categories.filter(c => c.type === formData.type);
  const currentSubcategories = categories.find(c => c.name === formData.category)?.subcategories || [];

  if (!transaction) return null;

  return (
    <>
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent side="right" className="glass-card w-[500px] sm:w-[540px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Hub do Lançamento</SheetTitle>
          </SheetHeader>

          <div className="space-y-6 py-6">
            {/* Type Selector */}
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Tabs value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value as Transaction['type'] })}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="income">Receita</TabsTrigger>
                  <TabsTrigger value="expense">Despesa</TabsTrigger>
                  <TabsTrigger value="transfer">Transferência</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label>Valor</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-secondary)]">R$</span>
                <Input
                  type="number"
                  className="pl-10"
                  placeholder="0,00"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                  style={{ minHeight: '44px' }}
                />
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data do Evento</Label>
                <Input
                  type="date"
                  value={formData.eventDate}
                  onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                  style={{ minHeight: '44px' }}
                />
              </div>

              <div className="space-y-2">
                <Label>Data de Efetivação</Label>
                <Input
                  type="date"
                  value={formData.effectiveDate}
                  onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                  style={{ minHeight: '44px' }}
                />
              </div>
            </div>

            {/* Category and Subcategory */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value, subcategory: '' })}>
                  <SelectTrigger style={{ minHeight: '44px' }}>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {currentCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Subcategoria</Label>
                <Select value={formData.subcategory} onValueChange={(value) => setFormData({ ...formData, subcategory: value })}>
                  <SelectTrigger style={{ minHeight: '44px' }}>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {currentSubcategories.map((sub) => (
                      <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Account */}
            <div className="space-y-2">
              <Label>Conta</Label>
              <Select value={formData.account} onValueChange={(value) => setFormData({ ...formData, account: value })}>
                <SelectTrigger style={{ minHeight: '44px' }}>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((acc) => (
                    <SelectItem key={acc.id} value={acc.name}>{acc.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Card (if expense) */}
            {formData.type === 'expense' && (
              <div className="space-y-2">
                <Label>Cartão (opcional)</Label>
                <Select value={formData.card} onValueChange={(value) => setFormData({ ...formData, card: value })}>
                  <SelectTrigger style={{ minHeight: '44px' }}>
                    <SelectValue placeholder="Nenhum" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Nenhum</SelectItem>
                    {cards.map((card) => (
                      <SelectItem key={card.id} value={card.name}>{card.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Description */}
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                placeholder="Adicione uma descrição..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as 'pending' | 'completed' })}>
                <SelectTrigger style={{ minHeight: '44px' }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="completed">Concluído</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <SheetFooter className="gap-2">
            <Button variant="destructive" onClick={() => setShowDeleteDialog(true)}>
              Excluir
            </Button>
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
            <Button onClick={handleSave} className="bg-[var(--accent)] text-white">
              Salvar
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="glass-card">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este lançamento? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-[var(--danger)] hover:bg-[var(--danger)]/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
