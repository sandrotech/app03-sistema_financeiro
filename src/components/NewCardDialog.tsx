import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useApp } from '../lib/AppContext';
import { toast } from 'sonner@2.0.3';

interface NewCardDialogProps {
  open: boolean;
  onClose: () => void;
}

export function NewCardDialog({ open, onClose }: NewCardDialogProps) {
  const { addCard, accounts } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    brand: 'Mastercard',
    limit: 0,
    spent: 0,
    closingDay: 10,
    dueDay: 17,
    paymentAccount: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (accounts.length === 0) {
      toast.error('Você precisa criar pelo menos uma conta antes de adicionar um cartão');
      return;
    }
    
    if (!formData.name) {
      toast.error('Por favor, preencha o nome do cartão');
      return;
    }

    if (!formData.paymentAccount) {
      toast.error('Por favor, selecione a conta de pagamento');
      return;
    }

    try {
      await addCard(formData);
      toast.success('Cartão criado com sucesso!');
      setFormData({ 
        name: '', 
        brand: 'Mastercard', 
        limit: 0, 
        spent: 0, 
        closingDay: 10, 
        dueDay: 17, 
        paymentAccount: '' 
      });
      onClose();
    } catch (error) {
      toast.error('Erro ao criar cartão');
      console.error(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass-card sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Novo Cartão de Crédito</DialogTitle>
          <DialogDescription>
            Adicione um novo cartão de crédito
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="cardName">Nome do Cartão *</Label>
              <Input
                id="cardName"
                placeholder="Ex: Nubank Crédito, Inter Visa..."
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{ minHeight: '44px' }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="brand">Bandeira</Label>
              <Select value={formData.brand} onValueChange={(value) => setFormData({ ...formData, brand: value })}>
                <SelectTrigger id="brand" style={{ minHeight: '44px' }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mastercard">Mastercard</SelectItem>
                  <SelectItem value="Visa">Visa</SelectItem>
                  <SelectItem value="Elo">Elo</SelectItem>
                  <SelectItem value="American Express">American Express</SelectItem>
                  <SelectItem value="Outro">Outro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="limit">Limite Total</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-secondary)]">R$</span>
                <Input
                  id="limit"
                  type="number"
                  step="0.01"
                  className="pl-10"
                  placeholder="0,00"
                  value={formData.limit}
                  onChange={(e) => setFormData({ ...formData, limit: parseFloat(e.target.value) || 0 })}
                  style={{ minHeight: '44px' }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="closingDay">Dia de Fechamento</Label>
                <Input
                  id="closingDay"
                  type="number"
                  min="1"
                  max="31"
                  value={formData.closingDay}
                  onChange={(e) => setFormData({ ...formData, closingDay: parseInt(e.target.value) || 1 })}
                  style={{ minHeight: '44px' }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueDay">Dia de Vencimento</Label>
                <Input
                  id="dueDay"
                  type="number"
                  min="1"
                  max="31"
                  value={formData.dueDay}
                  onChange={(e) => setFormData({ ...formData, dueDay: parseInt(e.target.value) || 1 })}
                  style={{ minHeight: '44px' }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentAccount">Conta de Pagamento *</Label>
              <Select 
                value={formData.paymentAccount} 
                onValueChange={(value) => setFormData({ ...formData, paymentAccount: value })}
                disabled={accounts.length === 0}
              >
                <SelectTrigger id="paymentAccount" style={{ minHeight: '44px' }}>
                  <SelectValue placeholder={accounts.length === 0 ? "Crie uma conta primeiro" : "Selecione uma conta..."} />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((account) => (
                    <SelectItem key={account.id} value={account.name}>
                      {account.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {accounts.length === 0 && (
                <p className="fg-caption" style={{ color: 'var(--danger)' }}>
                  Você precisa criar uma conta antes de adicionar um cartão
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-[var(--accent)] text-white">
              Criar Cartão
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
