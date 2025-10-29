import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, getCurrentUserId } from './supabase';
import { getCurrentUser, signIn as authSignIn, signOut as authSignOut, signUp as authSignUp } from './auth';
import * as transactionService from './services/transactions';
import * as categoryService from './services/categories';
import * as accountService from './services/accounts';
import * as cardService from './services/cards';
import { config } from './config';
import { calculateCardSpending } from './utils/calculateBalances';

// Data types
export interface Transaction {
  id: string;
  eventDate: string;
  effectiveDate: string;
  type: 'income' | 'expense' | 'transfer';
  category: string;
  subcategory: string;
  account: string;
  card?: string;
  description: string;
  amount: number;
  status: 'pending' | 'completed';
}

export interface Category {
  id: string;
  name: string;
  color: string;
  type: 'income' | 'expense';
  subcategories: string[];
}

export interface Account {
  id: string;
  name: string;
  type: string;
  balance: number;
  isDefault: boolean;
}

export interface Card {
  id: string;
  name: string;
  brand: string;
  limit: number;
  spent: number;
  closingDay: number;
  dueDay: number;
  paymentAccount: string;
}

interface AppState {
  // Prototype Variables
  vUserLogged: boolean;
  vSelectedYear: string;
  vSelectedMonth: string; // "YYYY-MM" or "all"
  vSelectedMonths: string[]; // For Analises multi-select
  vSelectedYears: string[]; // For Analises multi-select
  vEntrySelectedId: string;
  vTheme: 'light' | 'dark';
  
  // Data
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  cards: Card[];
}

interface AppContextType extends AppState {
  // User & Auth
  currentUser: { id: string; email: string; name?: string } | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  signOut: () => Promise<void>;
  
  // State setters
  setUserLogged: (logged: boolean) => void;
  setSelectedYear: (year: string) => void;
  setSelectedMonth: (month: string) => void;
  setSelectedMonths: (months: string[]) => void;
  setSelectedYears: (years: string[]) => void;
  setEntrySelectedId: (id: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  
  // Data mutations
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, category: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addAccount: (account: Omit<Account, 'id'>) => Promise<void>;
  updateAccount: (id: string, account: Partial<Account>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  addCard: (card: Omit<Card, 'id'>) => Promise<void>;
  updateCard: (id: string, card: Partial<Card>) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  
  // Data refresh
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial mock data
const initialTransactions: Transaction[] = [
  // Outubro 2025
  { id: '1', eventDate: '2025-10-01', effectiveDate: '2025-10-01', type: 'income', category: 'Salário', subcategory: 'CLT', account: 'Nubank', description: 'Salário outubro', amount: 5500, status: 'completed' },
  { id: '2', eventDate: '2025-10-05', effectiveDate: '2025-10-05', type: 'expense', category: 'Moradia', subcategory: 'Aluguel', account: 'Nubank', description: 'Aluguel outubro', amount: 1200, status: 'completed' },
  { id: '3', eventDate: '2025-10-08', effectiveDate: '2025-10-08', type: 'expense', category: 'Alimentação', subcategory: 'Mercado', account: 'Nubank', card: 'Nubank Crédito', description: 'Compras mensais', amount: 450, status: 'completed' },
  { id: '4', eventDate: '2025-10-10', effectiveDate: '2025-10-12', type: 'expense', category: 'Transporte', subcategory: 'Uber', account: 'Inter', description: 'Corridas do mês', amount: 180, status: 'completed' },
  { id: '5', eventDate: '2025-10-12', effectiveDate: '2025-10-12', type: 'expense', category: 'Alimentação', subcategory: 'Restaurante', account: 'Nubank', card: 'Nubank Crédito', description: 'Almoço com cliente', amount: 85.50, status: 'completed' },
  { id: '6', eventDate: '2025-10-15', effectiveDate: '2025-10-15', type: 'expense', category: 'Lazer', subcategory: 'Cinema', account: 'Inter', description: 'Cinema + pipoca', amount: 75, status: 'completed' },
  { id: '7', eventDate: '2025-10-18', effectiveDate: '2025-10-18', type: 'expense', category: 'Saúde', subcategory: 'Farmácia', account: 'Nubank', description: 'Medicamentos', amount: 120, status: 'completed' },
  { id: '8', eventDate: '2025-10-20', effectiveDate: '2025-10-20', type: 'transfer', category: 'Transferência', subcategory: 'Investimento', account: 'Nubank → Inter', description: 'Aporte mensal', amount: 1000, status: 'completed' },
  { id: '9', eventDate: '2025-10-22', effectiveDate: '2025-10-22', type: 'expense', category: 'Educação', subcategory: 'Cursos Online', account: 'Inter', description: 'Udemy - React', amount: 89.90, status: 'completed' },
  { id: '10', eventDate: '2025-10-25', effectiveDate: '2025-10-28', type: 'expense', category: 'Assinaturas', subcategory: 'Streaming', account: 'Nubank', card: 'Nubank Crédito', description: 'Netflix + Spotify', amount: 55, status: 'pending' },
  
  // Setembro 2025
  { id: '11', eventDate: '2025-09-01', effectiveDate: '2025-09-01', type: 'income', category: 'Salário', subcategory: 'CLT', account: 'Nubank', description: 'Salário setembro', amount: 5500, status: 'completed' },
  { id: '12', eventDate: '2025-09-05', effectiveDate: '2025-09-05', type: 'expense', category: 'Moradia', subcategory: 'Aluguel', account: 'Nubank', description: 'Aluguel setembro', amount: 1200, status: 'completed' },
  { id: '13', eventDate: '2025-09-10', effectiveDate: '2025-09-10', type: 'expense', category: 'Alimentação', subcategory: 'Mercado', account: 'Nubank', card: 'Nubank Crédito', description: 'Compras mensais', amount: 420, status: 'completed' },
  { id: '14', eventDate: '2025-09-15', effectiveDate: '2025-09-15', type: 'income', category: 'Freelance', subcategory: 'Projetos', account: 'Inter', description: 'Website cliente XYZ', amount: 800, status: 'completed' },
  { id: '15', eventDate: '2025-09-20', effectiveDate: '2025-09-20', type: 'expense', category: 'Transporte', subcategory: 'Combustível', account: 'Inter', description: 'Gasolina', amount: 200, status: 'completed' },
  
  // Agosto 2025
  { id: '16', eventDate: '2025-08-01', effectiveDate: '2025-08-01', type: 'income', category: 'Salário', subcategory: 'CLT', account: 'Nubank', description: 'Salário agosto', amount: 5500, status: 'completed' },
  { id: '17', eventDate: '2025-08-05', effectiveDate: '2025-08-05', type: 'expense', category: 'Moradia', subcategory: 'Aluguel', account: 'Nubank', description: 'Aluguel agosto', amount: 1200, status: 'completed' },
  { id: '18', eventDate: '2025-08-12', effectiveDate: '2025-08-12', type: 'expense', category: 'Compras Online', subcategory: 'Eletrônicos', account: 'Inter', card: 'Inter Crédito', description: 'Fone Bluetooth', amount: 250, status: 'completed' },
  { id: '19', eventDate: '2025-08-18', effectiveDate: '2025-08-18', type: 'expense', category: 'Lazer', subcategory: 'Viagens', account: 'Nubank', description: 'Final de semana litoral', amount: 600, status: 'completed' },
  { id: '20', eventDate: '2025-08-25', effectiveDate: '2025-08-25', type: 'income', category: 'Investimentos', subcategory: 'Dividendos', account: 'Inter', description: 'Dividendos ações', amount: 150, status: 'completed' },
];

const initialCategories: Category[] = [
  // Expense categories
  { id: 'c1', name: 'Alimentação', color: 'hsl(18, 84%, 56%)', type: 'expense', subcategories: ['Restaurante', 'Mercado', 'Delivery', 'Lanchonete'] },
  { id: 'c2', name: 'Transporte', color: 'hsl(192, 70%, 45%)', type: 'expense', subcategories: ['Uber', 'Combustível', 'Manutenção', 'Estacionamento'] },
  { id: 'c3', name: 'Moradia', color: 'hsl(158, 62%, 42%)', type: 'expense', subcategories: ['Aluguel', 'Condomínio', 'IPTU', 'Manutenção'] },
  { id: 'c4', name: 'Lazer', color: 'hsl(42, 95%, 55%)', type: 'expense', subcategories: ['Cinema', 'Streaming', 'Viagens', 'Eventos'] },
  { id: 'c5', name: 'Saúde', color: 'hsl(350, 75%, 48%)', type: 'expense', subcategories: ['Médico', 'Farmácia', 'Plano de Saúde', 'Academia'] },
  { id: 'c6', name: 'Educação', color: 'hsl(270, 50%, 50%)', type: 'expense', subcategories: ['Cursos Online', 'Livros', 'Material', 'Mensalidade'] },
  { id: 'c7', name: 'Assinaturas', color: 'hsl(30, 80%, 55%)', type: 'expense', subcategories: ['Streaming', 'Software', 'Academia', 'Outros'] },
  { id: 'c8', name: 'Compras Online', color: 'hsl(120, 50%, 45%)', type: 'expense', subcategories: ['Eletrônicos', 'Roupas', 'Casa', 'Outros'] },
  
  // Income categories
  { id: 'c9', name: 'Salário', color: 'hsl(158, 62%, 42%)', type: 'income', subcategories: ['CLT', 'Férias', '13º Salário', 'Bônus'] },
  { id: 'c10', name: 'Freelance', color: 'hsl(192, 70%, 45%)', type: 'income', subcategories: ['Projetos', 'Consultoria', 'Palestras', 'Outros'] },
  { id: 'c11', name: 'Investimentos', color: 'hsl(42, 95%, 55%)', type: 'income', subcategories: ['Dividendos', 'Juros', 'Aluguel', 'Outros'] },
  { id: 'c12', name: 'Outros', color: 'hsl(210, 16%, 80%)', type: 'income', subcategories: ['Presentes', 'Reembolsos', 'Vendas', 'Diversos'] },
];

const initialAccounts: Account[] = [
  { id: 'a1', name: 'Nubank', type: 'Banco Digital', balance: 3500.50, isDefault: true },
  { id: 'a2', name: 'Inter', type: 'Banco Digital', balance: 2200.00, isDefault: false },
  { id: 'a3', name: 'Banco do Brasil', type: 'Banco Tradicional', balance: 1500.75, isDefault: false },
  { id: 'a4', name: 'Carteira', type: 'Dinheiro', balance: 300.00, isDefault: false },
];

const initialCards: Card[] = [
  { id: 'cc1', name: 'Nubank Crédito', brand: 'Mastercard', limit: 5000, spent: 2250, closingDay: 10, dueDay: 17, paymentAccount: 'Nubank' },
  { id: 'cc2', name: 'Inter Crédito', brand: 'Visa', limit: 3000, spent: 900, closingDay: 5, dueDay: 15, paymentAccount: 'Inter' },
];

export function AppProvider({ children }: { children: ReactNode }) {
  // Auth & User state
  const [currentUser, setCurrentUser] = useState<{ id: string; email: string; name?: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Prototype Variables
  const [vUserLogged, setUserLogged] = useState(false);
  const [vSelectedYear, setSelectedYear] = useState('2025');
  const [vSelectedMonth, setSelectedMonth] = useState('2025-10');
  const [vSelectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [vSelectedYears, setSelectedYears] = useState<string[]>([]);
  const [vEntrySelectedId, setEntrySelectedId] = useState('');
  const [vTheme, setTheme] = useState<'light' | 'dark'>('light');
  
  // Data state - Start empty if using Supabase, use mock data for demo mode
  const [transactions, setTransactions] = useState<Transaction[]>(config.supabase.isConfigured ? [] : initialTransactions);
  const [categories, setCategories] = useState<Category[]>(config.supabase.isConfigured ? [] : initialCategories);
  const [accounts, setAccounts] = useState<Account[]>(config.supabase.isConfigured ? [] : initialAccounts);
  const [cards, setCards] = useState<Card[]>(config.supabase.isConfigured ? [] : initialCards);

  // Initialize auth state and fetch data
  useEffect(() => {
    initializeAuth();
    
    // Only listen for auth changes if Supabase is configured
    if (!config.supabase.isConfigured) {
      console.log('📦 Modo Demo ativado - usando dados mock');
      return;
    }
    
    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const user = await getCurrentUser();
        setCurrentUser(user);
        setUserLogged(true);
        await loadUserData(session.user.id);
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setUserLogged(false);
        // Reset to EMPTY data on logout (not mock data)
        setTransactions([]);
        setCategories([]);
        setAccounts([]);
        setCards([]);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Recalculate card spending whenever transactions change
  useEffect(() => {
    if (cards.length > 0 && transactions.length > 0) {
      const updatedCards = calculateCardSpending(cards, transactions);
      // Only update if spending actually changed to avoid infinite loops
      const hasChanged = updatedCards.some((card, idx) => {
        const oldCard = cards[idx];
        return oldCard && Math.abs(card.spent - oldCard.spent) > 0.01;
      });
      if (hasChanged) {
        setCards(updatedCards);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions]);

  async function initializeAuth() {
    try {
      if (!config.supabase.isConfigured) {
        // Use mock data if Supabase is not configured
        console.log('🎭 Iniciando em modo demo');
        setTransactions(initialTransactions);
        setCategories(initialCategories);
        setAccounts(initialAccounts);
        setCards(initialCards);
        setUserLogged(false);
        setIsLoading(false);
        return;
      }

      const user = await getCurrentUser();
      if (user) {
        setCurrentUser(user);
        setUserLogged(true);
        await loadUserData(user.id);
      } else {
        // Don't load mock data when logged out with Supabase configured
        setUserLogged(false);
      }
    } catch (error) {
      console.warn('Error initializing auth:', error);
      // Continue with empty data for Supabase mode
      setUserLogged(false);
    } finally {
      setIsLoading(false);
    }
  }

  async function loadUserData(userId: string) {
    try {
      console.log('📥 Loading user data for:', userId);
      const [fetchedTransactions, fetchedCategories, fetchedAccounts, fetchedCards] = await Promise.all([
        transactionService.fetchTransactions(userId),
        categoryService.fetchCategories(userId),
        accountService.fetchAccounts(userId),
        cardService.fetchCards(userId),
      ]);

      console.log('📊 Data loaded:', {
        transactions: fetchedTransactions.length,
        categories: fetchedCategories.length,
        accounts: fetchedAccounts.length,
        cards: fetchedCards.length
      });

      setTransactions(fetchedTransactions);
      setCategories(fetchedCategories);
      setAccounts(fetchedAccounts);
      setCards(fetchedCards);
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }

  async function refreshData() {
    if (currentUser) {
      await loadUserData(currentUser.id);
    }
  }

  // Auth functions
  async function signIn(email: string, password: string) {
    try {
      await authSignIn({ email, password });
      // User will be set by the onAuthStateChange listener
    } catch (error: any) {
      // If Supabase is not configured, use mock login
      if (error?.message === 'SUPABASE_NOT_CONFIGURED') {
        console.log('🔐 Mock login - Supabase não configurado');
        setCurrentUser({ id: 'mock-user', email, name: 'Demo User' });
        setUserLogged(true);
        return;
      }
      throw error;
    }
  }

  async function signUp(email: string, password: string, name?: string) {
    try {
      await authSignUp({ email, password, name });
      // User will be set by the onAuthStateChange listener
      // Após o signup bem-sucedido no Supabase, o usuário já estará autenticado
    } catch (error: any) {
      // If Supabase is not configured, use mock signup
      if (error?.message === 'SUPABASE_NOT_CONFIGURED') {
        console.log('📝 Mock signup - Supabase não configurado');
        setCurrentUser({ id: 'mock-user', email, name: name || 'Demo User' });
        setUserLogged(true);
        setTransactions(initialTransactions);
        setCategories(initialCategories);
        setAccounts(initialAccounts);
        setCards(initialCards);
        return;
      }
      throw error;
    }
  }

  async function signOut() {
    try {
      await authSignOut();
      // State will be reset by the onAuthStateChange listener
    } catch (error: any) {
      // If Supabase is not configured, do mock logout
      if (error?.message === 'SUPABASE_NOT_CONFIGURED') {
        console.log('👋 Mock logout - Supabase não configurado');
        setCurrentUser(null);
        setUserLogged(false);
        // In demo mode, keep showing mock data after logout
        setTransactions(initialTransactions);
        setCategories(initialCategories);
        setAccounts(initialAccounts);
        setCards(initialCards);
        return;
      }
      throw error;
    }
  }

  // Transaction functions
  async function addTransaction(transaction: Omit<Transaction, 'id'>) {
    console.log('📝 Adding transaction:', transaction);
    
    if (!currentUser) {
      // Mock mode - add locally
      const newTransaction = { ...transaction, id: Date.now().toString() } as Transaction;
      setTransactions([newTransaction, ...transactions]);
      console.log('✅ Transaction added in mock mode');
      
      // Update account balance in mock mode
      if (transaction.status === 'completed') {
        const account = accounts.find(a => a.name === transaction.account);
        if (account) {
          const balanceChange = transaction.type === 'income' ? transaction.amount : -transaction.amount;
          updateAccount(account.id, { balance: account.balance + balanceChange });
        }
      }
      return;
    }

    console.log('💾 Saving to Supabase...');
    const newTransaction = await transactionService.createTransaction(currentUser.id, transaction);
    if (newTransaction) {
      console.log('✅ Transaction saved to Supabase:', newTransaction);
      setTransactions([newTransaction, ...transactions]);
      
      // Reload all data to ensure consistency
      await refreshData();
      console.log('🔄 Data refreshed');
    }
  }

  async function updateTransaction(id: string, updates: Partial<Transaction>) {
    console.log('✏️ Updating transaction:', id, updates);
    const oldTransaction = transactions.find(t => t.id === id);
    
    if (!currentUser) {
      // Mock mode - update locally
      setTransactions(transactions.map(t => t.id === id ? { ...t, ...updates } : t));
      console.log('✅ Transaction updated in mock mode');
      
      // Update account balance if amount or status changed
      if (oldTransaction && (updates.amount !== undefined || updates.status !== undefined)) {
        const account = accounts.find(a => a.name === (updates.account || oldTransaction.account));
        if (account) {
          // Reverse old transaction
          if (oldTransaction.status === 'completed') {
            const oldChange = oldTransaction.type === 'income' ? -oldTransaction.amount : oldTransaction.amount;
            await updateAccount(account.id, { balance: account.balance + oldChange });
          }
          
          // Apply new transaction
          const newStatus = updates.status !== undefined ? updates.status : oldTransaction.status;
          if (newStatus === 'completed') {
            const newAmount = updates.amount !== undefined ? updates.amount : oldTransaction.amount;
            const newType = updates.type !== undefined ? updates.type : oldTransaction.type;
            const newChange = newType === 'income' ? newAmount : -newAmount;
            await updateAccount(account.id, { balance: account.balance + newChange });
          }
        }
      }
      return;
    }

    console.log('💾 Updating in Supabase...');
    await transactionService.updateTransaction(id, updates);
    console.log('✅ Transaction updated in Supabase');
    
    // Reload all data to ensure consistency
    await refreshData();
    console.log('🔄 Data refreshed');
  }

  async function deleteTransaction(id: string) {
    const transaction = transactions.find(t => t.id === id);
    
    if (!currentUser) {
      // Mock mode - delete locally
      setTransactions(transactions.filter(t => t.id !== id));
      
      // Update account balance
      if (transaction && transaction.status === 'completed') {
        const account = accounts.find(a => a.name === transaction.account);
        if (account) {
          const balanceChange = transaction.type === 'income' ? -transaction.amount : transaction.amount;
          await updateAccount(account.id, { balance: account.balance + balanceChange });
        }
      }
      return;
    }

    await transactionService.deleteTransaction(id);
    setTransactions(transactions.filter(t => t.id !== id));
    
    // Update account balance
    if (transaction && transaction.status === 'completed') {
      const account = accounts.find(a => a.name === transaction.account);
      if (account) {
        const balanceChange = transaction.type === 'income' ? -transaction.amount : transaction.amount;
        await updateAccount(account.id, { balance: account.balance + balanceChange });
      }
    }
  }

  // Category functions
  async function addCategory(category: Omit<Category, 'id'>) {
    console.log('📁 Adding category:', category);
    
    if (!currentUser) {
      // Mock mode - add locally
      const newCategory = { ...category, id: Date.now().toString() } as Category;
      setCategories([...categories, newCategory]);
      console.log('✅ Category added in mock mode');
      return;
    }

    console.log('💾 Saving to Supabase...');
    const newCategory = await categoryService.createCategory(currentUser.id, category);
    if (newCategory) {
      console.log('✅ Category saved to Supabase:', newCategory);
      setCategories([...categories, newCategory]);
      await refreshData();
      console.log('🔄 Data refreshed');
    }
  }

  async function updateCategory(id: string, updates: Partial<Category>) {
    if (!currentUser) {
      // Mock mode - update locally
      setCategories(categories.map(c => c.id === id ? { ...c, ...updates } : c));
      return;
    }

    await categoryService.updateCategory(id, updates);
    setCategories(categories.map(c => c.id === id ? { ...c, ...updates } : c));
  }

  async function deleteCategory(id: string) {
    if (!currentUser) {
      // Mock mode - delete locally
      setCategories(categories.filter(c => c.id !== id));
      return;
    }

    await categoryService.deleteCategory(id);
    setCategories(categories.filter(c => c.id !== id));
  }

  // Account functions
  async function addAccount(account: Omit<Account, 'id'>) {
    console.log('🏦 Adding account:', account);
    
    if (!currentUser) {
      // Mock mode - add locally
      const newAccount = { ...account, id: Date.now().toString() } as Account;
      setAccounts([...accounts, newAccount]);
      console.log('✅ Account added in mock mode');
      return;
    }

    console.log('💾 Saving to Supabase...');
    const newAccount = await accountService.createAccount(currentUser.id, account);
    if (newAccount) {
      console.log('✅ Account saved to Supabase:', newAccount);
      setAccounts([...accounts, newAccount]);
      await refreshData();
      console.log('🔄 Data refreshed');
    }
  }

  async function updateAccount(id: string, updates: Partial<Account>) {
    if (!currentUser) {
      // Mock mode - update locally
      setAccounts(accounts.map(a => a.id === id ? { ...a, ...updates } : a));
      return;
    }

    await accountService.updateAccount(id, updates);
    setAccounts(accounts.map(a => a.id === id ? { ...a, ...updates } : a));
  }

  async function deleteAccount(id: string) {
    if (!currentUser) {
      // Mock mode - delete locally
      setAccounts(accounts.filter(a => a.id !== id));
      return;
    }

    await accountService.deleteAccount(id);
    setAccounts(accounts.filter(a => a.id !== id));
  }

  // Card functions
  async function addCard(card: Omit<Card, 'id'>) {
    console.log('💳 Adding card:', card);
    
    if (!currentUser) {
      // Mock mode - add locally
      const newCard = { ...card, id: Date.now().toString() } as Card;
      setCards([...cards, newCard]);
      console.log('✅ Card added in mock mode');
      return;
    }

    console.log('💾 Saving to Supabase...');
    const newCard = await cardService.createCard(currentUser.id, card);
    if (newCard) {
      console.log('✅ Card saved to Supabase:', newCard);
      setCards([...cards, newCard]);
      await refreshData();
      console.log('🔄 Data refreshed');
    }
  }

  async function updateCard(id: string, updates: Partial<Card>) {
    if (!currentUser) {
      // Mock mode - update locally
      setCards(cards.map(c => c.id === id ? { ...c, ...updates } : c));
      return;
    }

    await cardService.updateCard(id, updates);
    setCards(cards.map(c => c.id === id ? { ...c, ...updates } : c));
  }

  async function deleteCard(id: string) {
    if (!currentUser) {
      // Mock mode - delete locally
      setCards(cards.filter(c => c.id !== id));
      return;
    }

    await cardService.deleteCard(id);
    setCards(cards.filter(c => c.id !== id));
  }

  return (
    <AppContext.Provider
      value={{
        // User & Auth
        currentUser,
        isLoading,
        signIn,
        signUp,
        signOut,
        
        // State
        vUserLogged,
        vSelectedYear,
        vSelectedMonth,
        vSelectedMonths,
        vSelectedYears,
        vEntrySelectedId,
        vTheme,
        
        // Data
        transactions,
        categories,
        accounts,
        cards,
        
        // State setters
        setUserLogged,
        setSelectedYear,
        setSelectedMonth,
        setSelectedMonths,
        setSelectedYears,
        setEntrySelectedId,
        setTheme,
        
        // Data mutations
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addCategory,
        updateCategory,
        deleteCategory,
        addAccount,
        updateAccount,
        deleteAccount,
        addCard,
        updateCard,
        deleteCard,
        
        // Data refresh
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
