import { ReactNode, useState } from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  BarChart3, 
  Target, 
  FolderOpen, 
  CreditCard, 
  Settings,
  Search,
  Plus,
  HelpCircle,
  User,
  ChevronLeft,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from './ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useApp } from '../lib/AppContext';

interface AppShellProps {
  children: ReactNode;
  activePage: string;
  onNavigate: (page: string) => void;
  onNewTransaction?: () => void;
}

export function AppShell({ children, activePage, onNavigate, onNewTransaction }: AppShellProps) {
  const { vSelectedYear, vSelectedMonth, setSelectedYear, setSelectedMonth, signOut: authSignOut, currentUser, vTheme } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'lancamentos', label: 'Lançamentos', icon: Receipt },
    { id: 'analises', label: 'Análises', icon: BarChart3 },
    { id: 'planos', label: 'Planos', icon: Target },
    { id: 'categorias', label: 'Categorias', icon: FolderOpen },
    { id: 'contas', label: 'Contas & Cartões', icon: CreditCard },
    { id: 'config', label: 'Configurações', icon: Settings },
  ];

  const months = [
    { value: 'all', label: 'Ano inteiro' },
    { value: '2025-01', label: 'Janeiro' },
    { value: '2025-02', label: 'Fevereiro' },
    { value: '2025-03', label: 'Março' },
    { value: '2025-04', label: 'Abril' },
    { value: '2025-05', label: 'Maio' },
    { value: '2025-06', label: 'Junho' },
    { value: '2025-07', label: 'Julho' },
    { value: '2025-08', label: 'Agosto' },
    { value: '2025-09', label: 'Setembro' },
    { value: '2025-10', label: 'Outubro' },
    { value: '2025-11', label: 'Novembro' },
    { value: '2025-12', label: 'Dezembro' },
  ];

  const handlePreviousMonth = () => {
    if (vSelectedMonth === 'all') return;
    
    const [year, month] = vSelectedMonth.split('-').map(Number);
    if (month === 1) {
      setSelectedMonth(`${year - 1}-12`);
      setSelectedYear((year - 1).toString());
    } else {
      setSelectedMonth(`${year}-${String(month - 1).padStart(2, '0')}`);
    }
  };

  const handleNextMonth = () => {
    if (vSelectedMonth === 'all') return;
    
    const [year, month] = vSelectedMonth.split('-').map(Number);
    if (month === 12) {
      setSelectedMonth(`${year + 1}-01`);
      setSelectedYear((year + 1).toString());
    } else {
      setSelectedMonth(`${year}-${String(month + 1).padStart(2, '0')}`);
    }
  };

  const handleLogout = async () => {
    try {
      await authSignOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 glass-card rounded-none border-r border-[var(--glass-stroke)] flex flex-col">
        {/* Logo */}
        <div className="p-[var(--space-6)] border-b border-[var(--glass-stroke)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)] flex items-center justify-center">
              <span className="text-white">FG</span>
            </div>
            <span className="font-semibold" style={{ color: 'var(--fg-primary)' }}>FinGlass</span>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-[var(--space-3)] space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`
                  w-full flex items-center gap-3 px-[var(--space-3)] py-[var(--space-2)] 
                  rounded-[var(--radius-sm)] transition-all
                  ${isActive 
                    ? 'bg-[var(--accent)] text-white shadow-sm' 
                    : 'text-[var(--fg-secondary)] hover:bg-white/50'
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="glass-card rounded-none border-b border-[var(--glass-stroke)] p-[var(--space-4)]">
          <div className="flex items-center justify-between">
            {/* Left: Month/Year Navigation */}
            <div className="flex items-center gap-3">
              {vSelectedMonth !== 'all' && (
                <>
                  <button
                    onClick={handlePreviousMonth}
                    className="p-2 rounded-[var(--radius-sm)] hover:bg-white/50 transition-colors"
                    style={{ minWidth: '36px', minHeight: '36px' }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleNextMonth}
                    className="p-2 rounded-[var(--radius-sm)] hover:bg-white/50 transition-colors"
                    style={{ minWidth: '36px', minHeight: '36px' }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              <Select value={vSelectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="w-[120px]" style={{ minHeight: '44px' }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2024">2024</SelectItem>
                  <SelectItem value="2025">2025</SelectItem>
                  <SelectItem value="2026">2026</SelectItem>
                </SelectContent>
              </Select>

              <Select value={vSelectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-[160px]" style={{ minHeight: '44px' }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--fg-secondary)]" />
                <input
                  type="text"
                  placeholder="Buscar..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 rounded-[var(--radius-sm)] bg-white/50 border border-[var(--glass-stroke)] outline-none focus:border-[var(--accent)] transition-colors w-64"
                  style={{ minHeight: '44px' }}
                />
              </div>

              {/* New Transaction Button */}
              {onNewTransaction && (
                <Button 
                  onClick={onNewTransaction}
                  className="bg-[var(--accent)] hover:bg-[var(--accent)]/90 text-white gap-2"
                  style={{ minHeight: '44px' }}
                >
                  <Plus className="w-4 h-4" />
                  Novo lançamento
                </Button>
              )}

              {/* Help */}
              <button 
                className="p-2 rounded-[var(--radius-sm)] hover:bg-white/50 transition-colors"
                style={{ minWidth: '44px', minHeight: '44px' }}
              >
                <HelpCircle className="w-5 h-5 text-[var(--fg-secondary)]" />
              </button>

              {/* User Avatar with Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="outline-none" style={{ minWidth: '44px', minHeight: '44px' }}>
                    <Avatar>
                      <AvatarFallback className="bg-gradient-to-br from-[var(--accent)] to-[var(--danger)] text-white">
                        <User className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="glass-card w-48">
                  <DropdownMenuItem onClick={() => onNavigate('config')}>
                    <Settings className="w-4 h-4 mr-2" />
                    Minha conta
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-[var(--danger)]">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-[var(--space-6)]">
          {children}
        </main>
      </div>
    </div>
  );
}
