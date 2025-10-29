import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { useApp, Transaction } from '../lib/AppContext';
import { toast } from 'sonner@2.0.3';
import { AlertCircle } from 'lucide-react';

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  editingId?: string | null;
}

// Auto-suggestion rules based on description keywords
const AUTO_SUGGEST_RULES = [
  { keywords: ['uber', 'taxi', '99'], category: 'Transporte', subcategory: 'Uber' },
  { keywords: ['combustível', 'gasolina', 'etanol', 'posto'], category: 'Transporte', subcategory: 'Combustível' },
  { keywords: ['restaurante', 'almoço', 'jantar', 'lanche'], category: 'Alimentação', subcategory: 'Restaurante' },
  { keywords: ['mercado', 'supermercado', 'feira'], category: 'Alimentação', subcategory: 'Mercado' },
  { keywords: ['ifood', 'delivery', 'entrega'], category: 'Alimentação', subcategory: 'Delivery' },
  { keywords: ['netflix', 'spotify', 'prime'], category: 'Assinaturas', subcategory: 'Streaming' },
  { keywords: ['aluguel'], category: 'Moradia', subcategory: 'Aluguel' },
  { keywords: ['cinema', 'filme'], category: 'Lazer', subcategory: 'Cinema' },
  { keywords: ['farmácia', 'remédio', 'medicamento'], category: 'Saúde', subcategory: 'Farmácia' },
  { keywords: ['curso', 'udemy', 'coursera'], category: 'Educação', subcategory: 'Cursos Online' },
  { keywords: ['salário', 'pagamento'], category: 'Salário', subcategory: 'CLT' },
  { keywords: ['freelance', 'freela', 'projeto'], category: 'Freelance', subcategory: 'Projetos' },
];

export function TransactionModal({ open, onClose, editingId }: TransactionModalProps) {
  const { transactions, categories, accounts, cards, addTransaction, updateTransaction } = useApp();
  
  // Get editing transaction if editingId is provided
  const editingTransaction = editingId ? transactions.find(t => t.id === editingId) : null;
  
  const [type, setType] = useState<Transaction['type']>('expense');
  const [formData, setFormData] = useState({
    eventDate: '',
    effectiveDate: '',
    amount: '',
    category: '',
    subcategory: '',
    account: '',
    card: '',
    description: '',
    status: 'pending'
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Initialize form with current date or editing data
  useEffect(() => {
    if (open) {
      if (editingTransaction) {
        setType(editingTransaction.type);
        setFormData({
          eventDate: editingTransaction.eventDate,
          effectiveDate: editingTransaction.effectiveDate,
          amount: editingTransaction.amount.toString(),
          category: editingTransaction.category,
          subcategory: editingTransaction.subcategory,
          account: editingTransaction.account,
          card: editingTransaction.card || '',
          description: editingTransaction.description,
          status: editingTransaction.status
        });
      } else {
        const today = new Date().toISOString().split('T')[0];
        setFormData(prev => ({
          ...prev,
          eventDate: today,
          effectiveDate: today
        }));
      }
    }
  }, [open, editingTransaction]);

  // Reset when type changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      category: '',
      subcategory: '',
      card: ''
    }));
    setErrors({});
    setTouched({});
  }, [type]);

  // Auto-suggest category based on description
  useEffect(() => {
    if (formData.description && !touched.category) {
      const desc = formData.description.toLowerCase();
      for (const rule of AUTO_SUGGEST_RULES) {
        if (rule.keywords.some(keyword => desc.includes(keyword))) {
          const matchingCategory = categories.find(c => c.name === rule.category);
          if (matchingCategory) {
            setFormData(prev => ({
              ...prev,
              category: rule.category,
              subcategory: rule.subcategory
            }));
            break;
          }
        }
      }
    }
  }, [formData.description, touched.category, categories]);

  const currentCategories = categories.filter(c => 
    type === 'transfer' ? true : c.type === type
  );
  
  const selectedCategory = categories.find(c => c.name === formData.category);
  const currentSubcategories = selectedCategory?.subcategories || [];

  // Validation
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.eventDate) newErrors.eventDate = 'Campo obrigatório';
    if (!formData.effectiveDate) newErrors.effectiveDate = 'Campo obrigatório';
    if (!formData.amount || parseFloat(formData.amount) <= 0) newErrors.amount = 'Valor deve ser maior que zero';
    if (!formData.category) newErrors.category = 'Campo obrigatório';
    if (!formData.account) newErrors.account = 'Campo obrigatório';
    
    // Validate effective date is not before event date
    if (formData.eventDate && formData.effectiveDate && formData.effectiveDate < formData.eventDate) {
      newErrors.effectiveDate = 'Data de efetivação não pode ser anterior à data do evento';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    // Only check for accounts/categories if not in edit mode
    if (!editingId) {
      if (accounts.length === 0) {
        toast.error('Você precisa criar pelo menos uma conta antes de criar um lançamento');
        return;
      }
      
      if (currentCategories.length === 0) {
        toast.error('Você precisa criar pelo menos uma categoria antes de criar um lançamento');
        return;
      }
    }
    
    if (!validateForm()) {
      toast.error('Por favor, corrija os erros no formulário');
      return;
    }
    
    const transactionData: Omit<Transaction, 'id'> = {
      type,
      eventDate: formData.eventDate,
      effectiveDate: formData.effectiveDate,
      amount: parseFloat(formData.amount),
      category: formData.category,
      subcategory: formData.subcategory || '-',
      account: formData.account,
      card: formData.card || undefined,
      description: formData.description || '-',
      status: formData.status as 'pending' | 'completed'
    };
    
    try {
      if (editingId) {
        await updateTransaction(editingId, transactionData);
        toast.success('Lançamento atualizado com sucesso!');
      } else {
        await addTransaction(transactionData);
        toast.success('Lançamento salvo com sucesso!');
      }
      onClose();
    } catch (error) {
      console.error('Error saving transaction:', error);
      toast.error('Erro ao salvar lançamento');
    }
  };

  const handleSaveAndNew = async () => {
    // Always check for accounts/categories for new transactions
    if (accounts.length === 0) {
      toast.error('Você precisa criar pelo menos uma conta antes de criar um lançamento');
      return;
    }
    
    if (currentCategories.length === 0) {
      toast.error('Você precisa criar pelo menos uma categoria antes de criar um lançamento');
      return;
    }
    
    if (!validateForm()) {
      toast.error('Por favor, corrija os erros no formulário');
      return;
    }
    
    const transactionData: Omit<Transaction, 'id'> = {
      type,
      eventDate: formData.eventDate,
      effectiveDate: formData.effectiveDate,
      amount: parseFloat(formData.amount),
      category: formData.category,
      subcategory: formData.subcategory || '-',
      account: formData.account,
      card: formData.card || undefined,
      description: formData.description || '-',
      status: formData.status as 'pending' | 'completed'
    };
    
    try {
      await addTransaction(transactionData);
      toast.success('Lançamento salvo com sucesso!');
      
      const today = new Date().toISOString().split('T')[0];
      setFormData({
        eventDate: today,
        effectiveDate: today,
        amount: '',
        category: '',
        subcategory: '',
        account: formData.account, // Keep account
        card: '',
        description: '',
        status: 'pending'
      });
      setErrors({});
      setTouched({});
    } catch (error) {
      console.error('Error saving transaction:', error);
      toast.error('Erro ao salvar lançamento');
    }
  };

  const isFormValid = useMemo(() => {
    return formData.eventDate && formData.effectiveDate && 
           formData.amount && parseFloat(formData.amount) > 0 &&
           formData.category && formData.account &&
           formData.effectiveDate >= formData.eventDate;
  }, [formData]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl glass-card border-[var(--glass-stroke)] transition-all duration-150">
        <DialogHeader>
          <DialogTitle>{editingId ? 'Editar Lançamento' : 'Novo Lançamento'}</DialogTitle>
          <DialogDescription className="sr-only">
            Formulário para {editingId ? 'editar' : 'criar novo'} lançamento financeiro
          </DialogDescription>
        </DialogHeader>

        {/* Warning if no accounts or categories */}
        {!editingId && (accounts.length === 0 || categories.length === 0) && (
          <div className="bg-[var(--warning)]/10 border border-[var(--warning)]/20 rounded-[var(--radius-sm)] p-4 mb-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[var(--warning)] flex-shrink-0 mt-0.5" />
              <div>
                <p style={{ color: 'var(--fg-primary)' }} className="mb-2">
                  Antes de criar um lançamento, você precisa:
                </p>
                <ul className="space-y-1 fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                  {accounts.length === 0 && (
                    <li>• Criar pelo menos uma conta em "Contas & Cartões"</li>
                  )}
                  {categories.length === 0 && (
                    <li>• Criar pelo menos uma categoria em "Categorias"</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        <TooltipProvider>
          <div className="space-y-6 py-4">
            {/* Type Selector */}
            <Tabs value={type} onValueChange={(v) => setType(v as Transaction['type'])}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="income">Receita</TabsTrigger>
                <TabsTrigger value="expense">Despesa</TabsTrigger>
                <TabsTrigger value="transfer">Transferência</TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Form Fields in 2 columns */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  Data do Evento <span className="text-[var(--danger)]">*</span>
                </Label>
                <Tooltip open={errors.eventDate && touched.eventDate ? true : undefined}>
                  <TooltipTrigger asChild>
                    <Input
                      type="date"
                      value={formData.eventDate}
                      onChange={(e) => {
                        setFormData({ ...formData, eventDate: e.target.value });
                        setTouched({ ...touched, eventDate: true });
                      }}
                      className={errors.eventDate && touched.eventDate ? 'border-[var(--danger)]' : ''}
                    />
                  </TooltipTrigger>
                  {errors.eventDate && touched.eventDate && (
                    <TooltipContent side="bottom" className="bg-[var(--danger)] text-white">
                      <div className="flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.eventDate}
                      </div>
                    </TooltipContent>
                  )}
                </Tooltip>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  Data de Efetivação <span className="text-[var(--danger)]">*</span>
                </Label>
                <Tooltip open={errors.effectiveDate && touched.effectiveDate ? true : undefined}>
                  <TooltipTrigger asChild>
                    <Input
                      type="date"
                      value={formData.effectiveDate}
                      onChange={(e) => {
                        setFormData({ ...formData, effectiveDate: e.target.value });
                        setTouched({ ...touched, effectiveDate: true });
                      }}
                      className={errors.effectiveDate && touched.effectiveDate ? 'border-[var(--danger)]' : ''}
                    />
                  </TooltipTrigger>
                  {errors.effectiveDate && touched.effectiveDate && (
                    <TooltipContent side="bottom" className="bg-[var(--danger)] text-white">
                      <div className="flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.effectiveDate}
                      </div>
                    </TooltipContent>
                  )}
                </Tooltip>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  Valor <span className="text-[var(--danger)]">*</span>
                </Label>
                <Tooltip open={errors.amount && touched.amount ? true : undefined}>
                  <TooltipTrigger asChild>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-secondary)]">R$</span>
                      <Input
                        type="number"
                        step="0.01"
                        className={`pl-10 ${errors.amount && touched.amount ? 'border-[var(--danger)]' : ''}`}
                        placeholder="0,00"
                        value={formData.amount}
                        onChange={(e) => {
                          setFormData({ ...formData, amount: e.target.value });
                          setTouched({ ...touched, amount: true });
                        }}
                      />
                    </div>
                  </TooltipTrigger>
                  {errors.amount && touched.amount && (
                    <TooltipContent side="bottom" className="bg-[var(--danger)] text-white">
                      <div className="flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.amount}
                      </div>
                    </TooltipContent>
                  )}
                </Tooltip>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  Categoria <span className="text-[var(--danger)]">*</span>
                </Label>
                <Tooltip open={errors.category && touched.category ? true : undefined}>
                  <TooltipTrigger asChild>
                    <Select 
                      value={formData.category} 
                      onValueChange={(value) => {
                        setFormData({ ...formData, category: value, subcategory: '' });
                        setTouched({ ...touched, category: true });
                      }}
                    >
                      <SelectTrigger className={errors.category && touched.category ? 'border-[var(--danger)]' : ''}>
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        {currentCategories.map(cat => (
                          <SelectItem key={cat.id} value={cat.name}>
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-3 h-3 rounded-full" 
                                style={{ backgroundColor: cat.color }}
                              />
                              {cat.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TooltipTrigger>
                  {errors.category && touched.category && (
                    <TooltipContent side="bottom" className="bg-[var(--danger)] text-white">
                      <div className="flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.category}
                      </div>
                    </TooltipContent>
                  )}
                </Tooltip>
              </div>

              {formData.category && currentSubcategories.length > 0 && (
                <div className="space-y-2">
                  <Label>Subcategoria</Label>
                  <Select 
                    value={formData.subcategory} 
                    onValueChange={(value) => setFormData({ ...formData, subcategory: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      {currentSubcategories.map(sub => (
                        <SelectItem key={sub} value={sub}>{sub}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  Conta <span className="text-[var(--danger)]">*</span>
                </Label>
                <Tooltip open={errors.account && touched.account ? true : undefined}>
                  <TooltipTrigger asChild>
                    <Select 
                      value={formData.account} 
                      onValueChange={(value) => {
                        setFormData({ ...formData, account: value });
                        setTouched({ ...touched, account: true });
                      }}
                      disabled={accounts.length === 0}
                    >
                      <SelectTrigger className={errors.account && touched.account ? 'border-[var(--danger)]' : ''}>
                        <SelectValue placeholder={accounts.length === 0 ? "Crie uma conta primeiro" : "Selecione..."} />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts.length === 0 ? (
                          <SelectItem value="none" disabled>Nenhuma conta disponível</SelectItem>
                        ) : (
                          accounts.map(acc => (
                            <SelectItem key={acc.id} value={acc.name}>{acc.name}</SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </TooltipTrigger>
                  {errors.account && touched.account && (
                    <TooltipContent side="bottom" className="bg-[var(--danger)] text-white">
                      <div className="flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.account}
                      </div>
                    </TooltipContent>
                  )}
                </Tooltip>
              </div>

              {type === 'expense' && (
                <div className="space-y-2">
                  <Label>Cartão (opcional)</Label>
                  <Select 
                    value={formData.card || 'none'} 
                    onValueChange={(value) => setFormData({ ...formData, card: value === 'none' ? '' : value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Nenhum" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhum</SelectItem>
                      {cards.map(card => (
                        <SelectItem key={card.id} value={card.name}>{card.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pendente</SelectItem>
                    <SelectItem value="completed">Concluído</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                placeholder="Ex: Almoço com cliente, Uber para reunião..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
          </div>
        </TooltipProvider>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          {!editingId && (
            <Button 
              variant="outline" 
              onClick={handleSaveAndNew}
              disabled={!isFormValid}
            >
              Salvar e novo
            </Button>
          )}
          <Button 
            onClick={handleSave}
            disabled={!isFormValid}
            className="bg-[var(--accent)] hover:bg-[var(--accent)]/90 text-white disabled:opacity-50"
          >
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
