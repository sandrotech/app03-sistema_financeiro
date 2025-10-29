import { GlassCard } from '../GlassCard';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { User, Upload, Download, Database, AlertCircle, CheckCircle2 } from 'lucide-react';
import { config } from '../../lib/config';

export function Configuracoes() {
  return (
    <div className="max-w-4xl space-y-6">
      <h1>Configurações</h1>

      {/* Profile Section */}
      <GlassCard size="lg">
        <h2 className="mb-6">Perfil</h2>
        
        <div className="flex items-start gap-6 mb-6">
          <div className="flex flex-col items-center gap-3">
            <Avatar className="w-24 h-24">
              <AvatarFallback className="bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)] text-white text-2xl">
                <User className="w-10 h-10" />
              </AvatarFallback>
            </Avatar>
            <Button variant="outline" size="sm">Alterar Foto</Button>
          </div>

          <div className="flex-1 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome Completo</Label>
                <Input defaultValue="João da Silva" />
              </div>
              <div className="space-y-2">
                <Label>E-mail</Label>
                <Input type="email" defaultValue="joao@exemplo.com" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button className="bg-[var(--accent)] text-white">Salvar Alterações</Button>
        </div>
      </GlassCard>

      {/* Preferences Section */}
      <GlassCard size="lg">
        <h2 className="mb-6">Preferências</h2>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Moeda</Label>
              <Select defaultValue="brl">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="brl">Real Brasileiro (R$)</SelectItem>
                  <SelectItem value="usd">Dólar Americano (US$)</SelectItem>
                  <SelectItem value="eur">Euro (€)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Separador Decimal</Label>
              <Select defaultValue="comma">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="comma">Vírgula (1.234,56)</SelectItem>
                  <SelectItem value="dot">Ponto (1,234.56)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Início da Semana</Label>
              <Select defaultValue="monday">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sunday">Domingo</SelectItem>
                  <SelectItem value="monday">Segunda-feira</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Primeiro Dia do Mês Fiscal</Label>
              <Select defaultValue="1">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 28 }, (_, i) => i + 1).map(day => (
                    <SelectItem key={day} value={day.toString()}>
                      Dia {day}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Theme Toggle */}
          <div className="flex items-center justify-between p-4 bg-white/30 rounded-[var(--radius-sm)]">
            <div>
              <Label>Tema Escuro</Label>
              <p className="fg-caption mt-1" style={{ color: 'var(--fg-secondary)' }}>
                Ativar modo escuro com glassmorphism ajustado
              </p>
            </div>
            <Switch />
          </div>
        </div>
      </GlassCard>

      {/* Data Management Section */}
      <GlassCard size="lg">
        <h2 className="mb-6">Gerenciamento de Dados</h2>

        <div className="space-y-4">
          <div className="p-4 bg-white/30 rounded-[var(--radius-sm)]">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="mb-2">Exportar Dados</h3>
                <p className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                  Exporte todos os seus lançamentos em formato CSV ou OFX para backup ou uso em outras ferramentas.
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="gap-2">
                  <Download className="w-4 h-4" />
                  CSV
                </Button>
                <Button variant="outline" size="sm" className="gap-2">
                  <Download className="w-4 h-4" />
                  OFX
                </Button>
              </div>
            </div>
          </div>

          <div className="p-4 bg-white/30 rounded-[var(--radius-sm)]">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="mb-2">Importar Dados</h3>
                <p className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                  Importe lançamentos de arquivos CSV ou OFX. Por ora, os lançamentos são manuais.
                </p>
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Upload className="w-4 h-4" />
                Importar
              </Button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Database Status Section */}
      <GlassCard size="lg">
        <h2 className="mb-6">Status do Banco de Dados</h2>

        <div className={`p-4 rounded-[var(--radius-sm)] border ${
          config.supabase.isConfigured 
            ? 'bg-[var(--accent)]/10 border-[var(--accent)]/20' 
            : 'bg-orange-500/10 border-orange-500/20'
        }`}>
          <div className="flex items-start gap-3">
            {config.supabase.isConfigured ? (
              <CheckCircle2 className="w-5 h-5 mt-0.5" style={{ color: 'var(--accent)' }} />
            ) : (
              <AlertCircle className="w-5 h-5 mt-0.5 text-orange-500" />
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 style={{ color: config.supabase.isConfigured ? 'var(--accent)' : '#f97316' }}>
                  {config.supabase.isConfigured ? 'Supabase Conectado' : 'Modo Demo (Dados Mock)'}
                </h3>
                <Badge variant={config.supabase.isConfigured ? 'default' : 'secondary'}>
                  {config.supabase.isConfigured ? 'Online' : 'Offline'}
                </Badge>
              </div>
              <p className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
                {config.supabase.isConfigured 
                  ? 'Seus dados estão sendo salvos no Supabase. Todos os lançamentos, categorias e configurações são persistidos de forma segura na nuvem.'
                  : 'Você está usando dados de demonstração locais. Para salvar seus dados de forma permanente, conecte seu projeto Supabase nas variáveis de ambiente.'
                }
              </p>
              {!config.supabase.isConfigured && (
                <p className="fg-caption mt-2" style={{ color: 'var(--fg-secondary)' }}>
                  Configure as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para ativar o modo online.
                </p>
              )}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Security & Privacy Section */}
      <GlassCard size="lg">
        <h2 className="mb-6">Segurança e Privacidade</h2>

        <div className="p-4 bg-[var(--accent)]/10 border border-[var(--accent)]/20 rounded-[var(--radius-sm)]">
          <h3 className="mb-2" style={{ color: 'var(--accent)' }}>Nota sobre Privacidade</h3>
          <p className="fg-caption" style={{ color: 'var(--fg-secondary)' }}>
            Esta aplicação não possui integrações com bancos ou instituições financeiras. 
            {config.supabase.isConfigured 
              ? ' Seus dados são armazenados de forma segura no Supabase com criptografia e políticas de segurança.'
              : ' Todos os dados são armazenados localmente no seu navegador.'
            } Seus lançamentos são manuais e suas informações permanecem privadas e sob seu controle.
          </p>
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between p-4 bg-white/30 rounded-[var(--radius-sm)]">
            <div>
              <Label>Bloquear com senha</Label>
              <p className="fg-caption mt-1" style={{ color: 'var(--fg-secondary)' }}>
                Proteja o acesso à aplicação com senha
              </p>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between p-4 bg-white/30 rounded-[var(--radius-sm)]">
            <div>
              <Label>Backup automático</Label>
              <p className="fg-caption mt-1" style={{ color: 'var(--fg-secondary)' }}>
                Criar backup automático dos dados mensalmente
              </p>
            </div>
            <Switch />
          </div>
        </div>
      </GlassCard>

      {/* Danger Zone */}
      <GlassCard size="lg">
        <h2 className="mb-6" style={{ color: 'var(--danger)' }}>Zona de Perigo</h2>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 bg-[var(--danger)]/10 border border-[var(--danger)]/20 rounded-[var(--radius-sm)]">
            <div>
              <Label style={{ color: 'var(--danger)' }}>Limpar todos os dados</Label>
              <p className="fg-caption mt-1" style={{ color: 'var(--fg-secondary)' }}>
                Esta ação é irreversível. Todos os lançamentos, categorias e configurações serão excluídos.
              </p>
            </div>
            <Button variant="destructive">Limpar Dados</Button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
