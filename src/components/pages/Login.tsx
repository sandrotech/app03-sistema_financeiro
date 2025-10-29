import { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useApp } from '../../lib/AppContext';
import { toast } from 'sonner@2.0.3';

export function Login() {
  const { signIn, signUp, setUserLogged } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Preencha todos os campos');
      return;
    }

    setIsLoading(true);

    try {
      if (isSignUp) {
        await signUp(email, password, name);
        toast.success('Conta criada com sucesso! Verifique seu e-mail para confirmar.');
      } else {
        await signIn(email, password);
        toast.success('Login realizado com sucesso!');
      }
    } catch (error: any) {
      // If auth fails, fallback to mock mode
      console.error('Auth error:', error);
      toast.info('Entrando no modo demonstração');
      setUserLogged(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleMode = () => {
    setIsSignUp(!isSignUp);
    setName('');
  };

  const handleDemoMode = () => {
    toast.info('Entrando no modo demonstração');
    setUserLogged(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <GlassCard className="w-full max-w-md" size="lg">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--danger)] flex items-center justify-center shadow-lg">
              <span className="text-white text-xl font-bold">FG</span>
            </div>
            <div>
              <h1 className="text-2xl" style={{ color: 'var(--fg-primary)' }}>FinGlass</h1>
              <p className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                Gestão Financeira Pessoal
              </p>
            </div>
          </div>
        </div>

        {/* Login/Signup Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          {isSignUp && (
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                type="text"
                placeholder="Seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ minHeight: '44px' }}
                disabled={isLoading}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              placeholder="teste@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ minHeight: '44px' }}
              disabled={isLoading}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              type="password"
              placeholder="teste"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ minHeight: '44px' }}
              disabled={isLoading}
              required
            />
          </div>

          {!isSignUp && (
            <div className="flex justify-end">
              <button
                type="button"
                className="fg-caption hover:underline"
                style={{ color: 'var(--accent)' }}
                disabled={isLoading}
              >
                Esqueci a senha
              </button>
            </div>
          )}

          <div className="space-y-3 pt-2">
            <Button
              type="submit"
              className="w-full bg-[var(--accent)] hover:bg-[var(--accent)]/90 text-white"
              style={{ minHeight: '44px' }}
              disabled={isLoading}
            >
              {isLoading ? 'Aguarde...' : isSignUp ? 'Criar conta' : 'Entrar'}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleToggleMode}
              style={{ minHeight: '44px' }}
              disabled={isLoading}
            >
              {isSignUp ? 'Já tenho conta' : 'Criar nova conta'}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t" style={{ borderColor: 'var(--separator)' }}></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white/50 px-2" style={{ color: 'var(--fg-tertiary)' }}>ou</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleDemoMode}
              style={{ minHeight: '44px' }}
              disabled={isLoading}
            >
              Entrar em modo demonstração
            </Button>
          </div>
        </form>

        {/* Info */}
        <div className="mt-8 p-4 bg-white/30 rounded-[var(--radius-sm)]">
          <p className="fg-caption text-center" style={{ color: 'var(--fg-secondary)' }}>
            {isSignUp
              ? 'Seus dados serão armazenados de forma segura no Supabase com criptografia.'
              : 'Use sua conta Supabase ou o modo demonstração com dados locais.'
            }
          </p>
        </div>
      </GlassCard>
    </div>
  );
}
