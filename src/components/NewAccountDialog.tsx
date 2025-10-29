import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useApp } from '../lib/AppContext';
import { toast } from 'sonner@2.0.3';

interface NewAccountDialogProps {
  open: boolean;
  onClose: () => void;
}

export function NewAccountDialog({ open, onClose }: NewAccountDialogProps) {
  const { addAccount } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    type: 'Banco Digital',
    balance: 0,
    isDefault: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name) {
      toast.error('Por favor, preencha o nome da conta');
      return;
    }

    try {
      await addAccount(formData);
      toast.success('Conta criada com sucesso!');
      setFormData({ name: '', type: 'Banco Digital', balance: 0, isDefault: false });
      onClose();
    } catch (error) {
      toast.error('Erro ao criar conta');
      console.error(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass-card sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Nova Conta</DialogTitle>
          <DialogDescription>
            Adicione uma nova conta bancária ou carteira
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome da Conta *</Label>
              <Input
                id="name"
                placeholder="Ex: Nubank, Inter, Carteira..."
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{ minHeight: '44px' }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Tipo de Conta</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                <SelectTrigger id="type" style={{ minHeight: '44px' }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Banco Digital">Banco Digital</SelectItem>
                  <SelectItem value="Banco Tradicional">Banco Tradicional</SelectItem>
                  <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                  <SelectItem value="Poupança">Poupança</SelectItem>
                  <SelectItem value="Investimento">Investimento</SelectItem>
                  <SelectItem value="Outro">Outro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="balance">Saldo Inicial</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-secondary)]">R$</span>
                <Input
                  id="balance"
                  type="number"
                  step="0.01"
                  className="pl-10"
                  placeholder="0,00"
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: parseFloat(e.target.value) || 0 })}
                  style={{ minHeight: '44px' }}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-[var(--accent)] text-white">
              Criar Conta
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
