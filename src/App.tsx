import { useState, useEffect } from 'react';
import { AppProvider, useApp } from './lib/AppContext';
import { AppShell } from './components/AppShell';
import { TransactionModal } from './components/TransactionModal';
import { TransactionDrawer } from './components/TransactionDrawer';
import { Login } from './components/pages/Login';
import { Dashboard } from './components/pages/Dashboard';
import { Lancamentos } from './components/pages/Lancamentos';
import { Analises } from './components/pages/Analises';
import { Planos } from './components/pages/Planos';
import { Categorias } from './components/pages/Categorias';
import { ContasCartoes } from './components/pages/ContasCartoes';
import { Configuracoes } from './components/pages/Configuracoes';
import { Toaster } from './components/ui/sonner';
import { Plus } from 'lucide-react';

function AppContent() {
  const { vUserLogged, vTheme } = useApp();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [transactionModalOpen, setTransactionModalOpen] = useState(false);
  const [transactionDrawerOpen, setTransactionDrawerOpen] = useState(false);
  const [editingTransactionId, setEditingTransactionId] = useState<string | undefined>();

  // Apply theme
  useEffect(() => {
    if (vTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [vTheme]);

  const handleOpenNewTransaction = () => {
    setEditingTransactionId(undefined);
    setTransactionModalOpen(true);
  };

  const handleEditTransaction = (transactionId: string) => {
    setEditingTransactionId(transactionId);
    setTransactionModalOpen(true); // Use modal for editing too
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'lancamentos':
        return <Lancamentos onEditTransaction={handleEditTransaction} />;
      case 'analises':
        return <Analises />;
      case 'planos':
        return <Planos />;
      case 'categorias':
        return <Categorias />;
      case 'contas':
        return <ContasCartoes />;
      case 'config':
        return <Configuracoes />;
      default:
        return <Dashboard />;
    }
  };

  if (!vUserLogged) {
    return <Login />;
  }

  return (
    <>
      <AppShell
        activePage={currentPage}
        onNavigate={setCurrentPage}
        onNewTransaction={handleOpenNewTransaction}
      >
        {renderPage()}
      </AppShell>

      {/* Floating Action Button (visible on list pages) */}
      {(currentPage === 'lancamentos' || currentPage === 'planos' || currentPage === 'categorias') && (
        <button
          onClick={handleOpenNewTransaction}
          className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--danger)] text-white hover:scale-110 transition-transform flex items-center justify-center z-50"
          style={{ 
            boxShadow: 'var(--shadow-soft)',
            minWidth: '56px',
            minHeight: '56px'
          }}
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Transaction Modal (for new and editing transactions) */}
      <TransactionModal
        open={transactionModalOpen}
        onClose={() => {
          setTransactionModalOpen(false);
          setEditingTransactionId(undefined);
        }}
        editingId={editingTransactionId}
      />

      {/* Toast Notifications */}
      <Toaster position="bottom-right" />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
