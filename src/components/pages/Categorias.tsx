import { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../ui/button';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useApp, Category } from '../../lib/AppContext';
import { toast } from 'sonner@2.0.3';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';

const COLOR_PALETTE = [
  'hsl(18, 84%, 56%)',
  'hsl(192, 70%, 45%)',
  'hsl(158, 62%, 42%)',
  'hsl(42, 95%, 55%)',
  'hsl(350, 75%, 48%)',
  'hsl(270, 50%, 50%)',
  'hsl(120, 50%, 45%)',
  'hsl(30, 80%, 55%)',
  'hsl(210, 50%, 50%)',
  'hsl(330, 60%, 55%)',
];

export function Categorias() {
  const { categories, addCategory, updateCategory, deleteCategory } = useApp();
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');

  // Modals
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [subcategoryModalOpen, setSubcategoryModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteSubcategoryDialogOpen, setDeleteSubcategoryDialogOpen] = useState(false);
  
  // Form states
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [categoryColor, setCategoryColor] = useState(COLOR_PALETTE[0]);
  const [subcategoryName, setSubcategoryName] = useState('');
  const [editingSubcategoryIndex, setEditingSubcategoryIndex] = useState<number | null>(null);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
  const [deletingSubcategoryIndex, setDeletingSubcategoryIndex] = useState<number | null>(null);

  const currentCategories = categories.filter(c => c.type === activeTab);
  const selectedCategory = categories.find(c => c.id === selectedCategoryId);

  // Set first category as selected when tab changes or categories change
  useEffect(() => {
    if (!selectedCategoryId || !currentCategories.find(c => c.id === selectedCategoryId)) {
      const firstCategory = currentCategories[0];
      if (firstCategory) {
        setSelectedCategoryId(firstCategory.id);
      }
    }
  }, [activeTab, currentCategories, selectedCategoryId]);

  // Category CRUD handlers
  const handleOpenCategoryModal = (category?: Category) => {
    if (category) {
      setEditingCategoryId(category.id);
      setCategoryName(category.name);
      setCategoryColor(category.color);
    } else {
      setEditingCategoryId(null);
      setCategoryName('');
      setCategoryColor(COLOR_PALETTE[0]);
    }
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = () => {
    if (!categoryName.trim()) {
      toast.error('Digite um nome para a categoria');
      return;
    }

    if (editingCategoryId) {
      updateCategory(editingCategoryId, {
        name: categoryName,
        color: categoryColor,
      });
      toast.success('Categoria atualizada com sucesso!');
    } else {
      const newCategory: Category = {
        id: `c${Date.now()}`,
        name: categoryName,
        color: categoryColor,
        type: activeTab,
        subcategories: [],
      };
      addCategory(newCategory);
      setSelectedCategoryId(newCategory.id);
      toast.success('Categoria criada com sucesso!');
    }
    
    setCategoryModalOpen(false);
  };

  const handleDeleteCategory = (categoryId: string) => {
    setDeletingItemId(categoryId);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteCategory = () => {
    if (deletingItemId) {
      deleteCategory(deletingItemId);
      if (selectedCategoryId === deletingItemId) {
        setSelectedCategoryId(currentCategories[0]?.id || '');
      }
      toast.success('Categoria excluída com sucesso!');
    }
    setDeleteDialogOpen(false);
    setDeletingItemId(null);
  };

  // Subcategory CRUD handlers
  const handleOpenSubcategoryModal = (index?: number) => {
    if (index !== undefined && selectedCategory) {
      setEditingSubcategoryIndex(index);
      setSubcategoryName(selectedCategory.subcategories[index]);
    } else {
      setEditingSubcategoryIndex(null);
      setSubcategoryName('');
    }
    setSubcategoryModalOpen(true);
  };

  const handleSaveSubcategory = () => {
    if (!selectedCategory) return;
    if (!subcategoryName.trim()) {
      toast.error('Digite um nome para a subcategoria');
      return;
    }

    const updatedSubcategories = [...selectedCategory.subcategories];
    
    if (editingSubcategoryIndex !== null) {
      updatedSubcategories[editingSubcategoryIndex] = subcategoryName;
      toast.success('Subcategoria atualizada com sucesso!');
    } else {
      updatedSubcategories.push(subcategoryName);
      toast.success('Subcategoria criada com sucesso!');
    }

    updateCategory(selectedCategory.id, {
      subcategories: updatedSubcategories,
    });
    
    setSubcategoryModalOpen(false);
  };

  const handleDeleteSubcategory = (index: number) => {
    setDeletingSubcategoryIndex(index);
    setDeleteSubcategoryDialogOpen(true);
  };

  const confirmDeleteSubcategory = () => {
    if (selectedCategory && deletingSubcategoryIndex !== null) {
      const updatedSubcategories = selectedCategory.subcategories.filter(
        (_, i) => i !== deletingSubcategoryIndex
      );
      updateCategory(selectedCategory.id, {
        subcategories: updatedSubcategories,
      });
      toast.success('Subcategoria excluída com sucesso!');
    }
    setDeleteSubcategoryDialogOpen(false);
    setDeletingSubcategoryIndex(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1>Gerenciar Categorias</h1>
      </div>

      <GlassCard size="lg">
        {/* Tabs */}
        <Tabs 
          value={activeTab} 
          onValueChange={(value) => {
            setActiveTab(value as 'expense' | 'income');
          }}
        >
          <TabsList className="mb-6">
            <TabsTrigger value="expense">Despesas</TabsTrigger>
            <TabsTrigger value="income">Receitas</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Two Column Layout */}
        <div className="grid grid-cols-2 gap-6">
          {/* Categories List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3>Categorias</h3>
              <Button 
                size="sm" 
                className="bg-[var(--accent)] text-white gap-2"
                onClick={() => handleOpenCategoryModal()}
              >
                <Plus className="w-4 h-4" />
                Nova
              </Button>
            </div>

            <div className="space-y-2">
              {currentCategories.map((category) => (
                <div
                  key={category.id}
                  className={`
                    flex items-center justify-between p-3 rounded-[var(--radius-sm)] 
                    transition-all cursor-pointer
                    ${selectedCategoryId === category.id 
                      ? 'bg-white/60 shadow-sm' 
                      : 'bg-white/30 hover:bg-white/40'
                    }
                  `}
                  onClick={() => setSelectedCategoryId(category.id)}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span>{category.name}</span>
                  </div>
                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <button 
                      className="p-1.5 hover:bg-white/50 rounded transition-colors"
                      onClick={() => handleOpenCategoryModal(category)}
                    >
                      <Edit2 className="w-3.5 h-3.5" style={{ color: 'var(--fg-secondary)' }} />
                    </button>
                    <button 
                      className="p-1.5 hover:bg-white/50 rounded transition-colors"
                      onClick={() => handleDeleteCategory(category.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" style={{ color: 'var(--danger)' }} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subcategories List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3>Subcategorias {selectedCategory && `de ${selectedCategory.name}`}</h3>
              <Button 
                size="sm" 
                variant="outline" 
                className="gap-2"
                onClick={() => handleOpenSubcategoryModal()}
                disabled={!selectedCategory}
              >
                <Plus className="w-4 h-4" />
                Nova
              </Button>
            </div>

            {selectedCategory && (
              <div className="space-y-2">
                {selectedCategory.subcategories.map((subcategory, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-white/30 rounded-[var(--radius-sm)] hover:bg-white/40 transition-colors"
                  >
                    <span>{subcategory}</span>
                    <div className="flex items-center gap-2">
                      <button 
                        className="p-1.5 hover:bg-white/50 rounded transition-colors"
                        onClick={() => handleOpenSubcategoryModal(index)}
                      >
                        <Edit2 className="w-3.5 h-3.5" style={{ color: 'var(--fg-secondary)' }} />
                      </button>
                      <button 
                        className="p-1.5 hover:bg-white/50 rounded transition-colors"
                        onClick={() => handleDeleteSubcategory(index)}
                      >
                        <Trash2 className="w-3.5 h-3.5" style={{ color: 'var(--danger)' }} />
                      </button>
                    </div>
                  </div>
                ))}
                {selectedCategory.subcategories.length === 0 && (
                  <div className="text-center py-8 text-[var(--fg-secondary)]">
                    Nenhuma subcategoria criada ainda
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Color Palette Reference */}
      <GlassCard size="md">
        <h3 className="mb-4">Paleta de Cores</h3>
        <div className="flex gap-3 flex-wrap">
          {COLOR_PALETTE.map((color, index) => (
            <button
              key={index}
              className="w-10 h-10 rounded-full border-2 border-white shadow-sm hover:scale-110 transition-transform"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </GlassCard>

      {/* Category Modal */}
      <Dialog open={categoryModalOpen} onOpenChange={setCategoryModalOpen}>
        <DialogContent className="glass-card border-[var(--glass-stroke)]">
          <DialogHeader>
            <DialogTitle>{editingCategoryId ? 'Editar Categoria' : 'Nova Categoria'}</DialogTitle>
            <DialogDescription className="sr-only">
              Formulário para {editingCategoryId ? 'editar' : 'criar nova'} categoria
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nome da Categoria</Label>
              <Input
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="Ex: Alimentação"
              />
            </div>
            <div className="space-y-2">
              <Label>Cor</Label>
              <div className="flex gap-2 flex-wrap">
                {COLOR_PALETTE.map((color) => (
                  <button
                    key={color}
                    className={`w-10 h-10 rounded-full border-2 transition-all ${
                      categoryColor === color ? 'border-[var(--accent)] scale-110' : 'border-white'
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setCategoryColor(color)}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCategoryModalOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSaveCategory}
              className="bg-[var(--accent)] hover:bg-[var(--accent)]/90 text-white"
            >
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Subcategory Modal */}
      <Dialog open={subcategoryModalOpen} onOpenChange={setSubcategoryModalOpen}>
        <DialogContent className="glass-card border-[var(--glass-stroke)]">
          <DialogHeader>
            <DialogTitle>{editingSubcategoryIndex !== null ? 'Editar Subcategoria' : 'Nova Subcategoria'}</DialogTitle>
            <DialogDescription className="sr-only">
              Formulário para {editingSubcategoryIndex !== null ? 'editar' : 'criar nova'} subcategoria
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nome da Subcategoria</Label>
              <Input
                value={subcategoryName}
                onChange={(e) => setSubcategoryName(e.target.value)}
                placeholder="Ex: Restaurante"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setSubcategoryModalOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSaveSubcategory}
              className="bg-[var(--accent)] hover:bg-[var(--accent)]/90 text-white"
            >
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Category Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="glass-card border-[var(--glass-stroke)]">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Categoria</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta categoria? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteCategory}
              className="bg-[var(--danger)] hover:bg-[var(--danger)]/90 text-white"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Subcategory Dialog */}
      <AlertDialog open={deleteSubcategoryDialogOpen} onOpenChange={setDeleteSubcategoryDialogOpen}>
        <AlertDialogContent className="glass-card border-[var(--glass-stroke)]">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Subcategoria</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta subcategoria? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteSubcategory}
              className="bg-[var(--danger)] hover:bg-[var(--danger)]/90 text-white"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
