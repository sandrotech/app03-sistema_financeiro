-- FinGlass Database Schema for Supabase
-- Execute this script in the Supabase SQL Editor

-- Enable Row Level Security
ALTER DATABASE postgres SET timezone TO 'America/Sao_Paulo';

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  event_date DATE NOT NULL,
  effective_date DATE NOT NULL,
  type TEXT CHECK (type IN ('income', 'expense', 'transfer')) NOT NULL,
  category TEXT NOT NULL,
  subcategory TEXT NOT NULL,
  account TEXT NOT NULL,
  card TEXT,
  description TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  status TEXT CHECK (status IN ('pending', 'completed')) NOT NULL DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create categories table
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  type TEXT CHECK (type IN ('income', 'expense')) NOT NULL,
  subcategories JSONB DEFAULT '[]'::jsonb NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, name, type)
);

-- Create accounts table
CREATE TABLE IF NOT EXISTS public.accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  balance NUMERIC(12, 2) NOT NULL DEFAULT 0,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, name)
);

-- Create cards table
CREATE TABLE IF NOT EXISTS public.cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  limit NUMERIC(12, 2) NOT NULL,
  spent NUMERIC(12, 2) NOT NULL DEFAULT 0,
  closing_day INTEGER NOT NULL CHECK (closing_day >= 1 AND closing_day <= 31),
  due_day INTEGER NOT NULL CHECK (due_day >= 1 AND due_day <= 31),
  payment_account TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, name)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_event_date ON public.transactions(event_date);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON public.transactions(type);
CREATE INDEX IF NOT EXISTS idx_categories_user_id ON public.categories(user_id);
CREATE INDEX IF NOT EXISTS idx_categories_type ON public.categories(type);
CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON public.accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_cards_user_id ON public.cards(user_id);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies for profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Create RLS Policies for transactions
CREATE POLICY "Users can view own transactions" ON public.transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions" ON public.transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions" ON public.transactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own transactions" ON public.transactions
  FOR DELETE USING (auth.uid() = user_id);

-- Create RLS Policies for categories
CREATE POLICY "Users can view own categories" ON public.categories
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own categories" ON public.categories
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own categories" ON public.categories
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own categories" ON public.categories
  FOR DELETE USING (auth.uid() = user_id);

-- Create RLS Policies for accounts
CREATE POLICY "Users can view own accounts" ON public.accounts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own accounts" ON public.accounts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own accounts" ON public.accounts
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own accounts" ON public.accounts
  FOR DELETE USING (auth.uid() = user_id);

-- Create RLS Policies for cards
CREATE POLICY "Users can view own cards" ON public.cards
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cards" ON public.cards
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cards" ON public.cards
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own cards" ON public.cards
  FOR DELETE USING (auth.uid() = user_id);

-- Function to automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_transactions
  BEFORE UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_categories
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_accounts
  BEFORE UPDATE ON public.accounts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_cards
  BEFORE UPDATE ON public.cards
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Insert default categories for new users
CREATE OR REPLACE FUNCTION public.create_default_categories(p_user_id UUID)
RETURNS void AS $$
BEGIN
  -- Expense categories
  INSERT INTO public.categories (user_id, name, color, type, subcategories) VALUES
    (p_user_id, 'Alimentação', 'hsl(18, 84%, 56%)', 'expense', '["Restaurante", "Mercado", "Delivery", "Lanchonete"]'::jsonb),
    (p_user_id, 'Transporte', 'hsl(192, 70%, 45%)', 'expense', '["Uber", "Combustível", "Manutenção", "Estacionamento"]'::jsonb),
    (p_user_id, 'Moradia', 'hsl(158, 62%, 42%)', 'expense', '["Aluguel", "Condomínio", "IPTU", "Manutenção"]'::jsonb),
    (p_user_id, 'Lazer', 'hsl(42, 95%, 55%)', 'expense', '["Cinema", "Streaming", "Viagens", "Eventos"]'::jsonb),
    (p_user_id, 'Saúde', 'hsl(350, 75%, 48%)', 'expense', '["Médico", "Farmácia", "Plano de Saúde", "Academia"]'::jsonb),
    (p_user_id, 'Educação', 'hsl(270, 50%, 50%)', 'expense', '["Cursos Online", "Livros", "Material", "Mensalidade"]'::jsonb),
    (p_user_id, 'Assinaturas', 'hsl(30, 80%, 55%)', 'expense', '["Streaming", "Software", "Academia", "Outros"]'::jsonb),
    (p_user_id, 'Compras Online', 'hsl(120, 50%, 45%)', 'expense', '["Eletrônicos", "Roupas", "Casa", "Outros"]'::jsonb);
  
  -- Income categories
  INSERT INTO public.categories (user_id, name, color, type, subcategories) VALUES
    (p_user_id, 'Salário', 'hsl(158, 62%, 42%)', 'income', '["CLT", "Férias", "13º Salário", "Bônus"]'::jsonb),
    (p_user_id, 'Freelance', 'hsl(192, 70%, 45%)', 'income', '["Projetos", "Consultoria", "Palestras", "Outros"]'::jsonb),
    (p_user_id, 'Investimentos', 'hsl(42, 95%, 55%)', 'income', '["Dividendos", "Juros", "Aluguel", "Outros"]'::jsonb),
    (p_user_id, 'Outros', 'hsl(210, 16%, 80%)', 'income', '["Presentes", "Reembolsos", "Vendas", "Diversos"]'::jsonb);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to initialize user data on first login (SISTEMA VAZIO)
CREATE OR REPLACE FUNCTION public.initialize_user_data()
RETURNS TRIGGER AS $$
BEGIN
  -- Não criar nada! Sistema começa 100% vazio
  -- O usuário criará suas próprias categorias, contas e cartões
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to initialize user data
DROP TRIGGER IF EXISTS on_profile_created ON public.profiles;
CREATE TRIGGER on_profile_created
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.initialize_user_data();

-- Function to update account balance when transaction is created/updated/deleted
CREATE OR REPLACE FUNCTION public.update_account_balance_on_transaction()
RETURNS TRIGGER AS $$
DECLARE
  v_account_id UUID;
  v_balance_change NUMERIC(12, 2);
BEGIN
  -- Only process completed transactions
  IF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') AND NEW.status = 'completed' THEN
    -- Find the account
    SELECT id INTO v_account_id
    FROM public.accounts
    WHERE user_id = NEW.user_id AND name = NEW.account;
    
    IF v_account_id IS NOT NULL THEN
      -- Calculate balance change
      IF NEW.type = 'income' THEN
        v_balance_change := NEW.amount;
      ELSIF NEW.type = 'expense' THEN
        v_balance_change := -NEW.amount;
      ELSE
        v_balance_change := 0; -- transfers handled separately
      END IF;
      
      -- If updating, reverse the old transaction first
      IF TG_OP = 'UPDATE' AND OLD.status = 'completed' THEN
        IF OLD.type = 'income' THEN
          v_balance_change := v_balance_change - OLD.amount;
        ELSIF OLD.type = 'expense' THEN
          v_balance_change := v_balance_change + OLD.amount;
        END IF;
      END IF;
      
      -- Update account balance
      UPDATE public.accounts
      SET balance = balance + v_balance_change
      WHERE id = v_account_id;
    END IF;
  END IF;
  
  -- If deleting a completed transaction, reverse it
  IF TG_OP = 'DELETE' AND OLD.status = 'completed' THEN
    SELECT id INTO v_account_id
    FROM public.accounts
    WHERE user_id = OLD.user_id AND name = OLD.account;
    
    IF v_account_id IS NOT NULL THEN
      IF OLD.type = 'income' THEN
        v_balance_change := -OLD.amount;
      ELSIF OLD.type = 'expense' THEN
        v_balance_change := OLD.amount;
      ELSE
        v_balance_change := 0;
      END IF;
      
      UPDATE public.accounts
      SET balance = balance + v_balance_change
      WHERE id = v_account_id;
    END IF;
    
    RETURN OLD;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers for account balance updates
DROP TRIGGER IF EXISTS update_account_on_transaction_insert ON public.transactions;
CREATE TRIGGER update_account_on_transaction_insert
  AFTER INSERT ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_account_balance_on_transaction();

DROP TRIGGER IF EXISTS update_account_on_transaction_update ON public.transactions;
CREATE TRIGGER update_account_on_transaction_update
  AFTER UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_account_balance_on_transaction();

DROP TRIGGER IF EXISTS update_account_on_transaction_delete ON public.transactions;
CREATE TRIGGER update_account_on_transaction_delete
  BEFORE DELETE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_account_balance_on_transaction();

-- Function to update card spending when transaction is created/updated/deleted
CREATE OR REPLACE FUNCTION public.update_card_spending_on_transaction()
RETURNS TRIGGER AS $$
DECLARE
  v_card_id UUID;
BEGIN
  -- Only process expense transactions with cards
  IF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') AND NEW.type = 'expense' AND NEW.card IS NOT NULL AND NEW.status = 'completed' THEN
    -- Find the card
    SELECT id INTO v_card_id
    FROM public.cards
    WHERE user_id = NEW.user_id AND name = NEW.card;
    
    IF v_card_id IS NOT NULL THEN
      -- If updating, reverse old spending first
      IF TG_OP = 'UPDATE' AND OLD.card IS NOT NULL AND OLD.status = 'completed' THEN
        UPDATE public.cards
        SET spent = spent - OLD.amount
        WHERE id = v_card_id;
      END IF;
      
      -- Add new spending
      UPDATE public.cards
      SET spent = spent + NEW.amount
      WHERE id = v_card_id;
    END IF;
  END IF;
  
  -- If deleting, reverse the spending
  IF TG_OP = 'DELETE' AND OLD.type = 'expense' AND OLD.card IS NOT NULL AND OLD.status = 'completed' THEN
    SELECT id INTO v_card_id
    FROM public.cards
    WHERE user_id = OLD.user_id AND name = OLD.card;
    
    IF v_card_id IS NOT NULL THEN
      UPDATE public.cards
      SET spent = spent - OLD.amount
      WHERE id = v_card_id;
    END IF;
    
    RETURN OLD;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers for card spending updates
DROP TRIGGER IF EXISTS update_card_on_transaction_insert ON public.transactions;
CREATE TRIGGER update_card_on_transaction_insert
  AFTER INSERT ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_card_spending_on_transaction();

DROP TRIGGER IF EXISTS update_card_on_transaction_update ON public.transactions;
CREATE TRIGGER update_card_on_transaction_update
  AFTER UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_card_spending_on_transaction();

DROP TRIGGER IF EXISTS update_card_on_transaction_delete ON public.transactions;
CREATE TRIGGER update_card_on_transaction_delete
  BEFORE DELETE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_card_spending_on_transaction();
