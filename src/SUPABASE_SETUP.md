# Configuração do Supabase para FinGlass

Este guia explica como configurar o Supabase para usar o FinGlass com dados persistentes.

## Passo 1: Criar um Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Crie uma conta ou faça login
3. Clique em "New Project"
4. Preencha os dados:
   - Nome do projeto: `finglass` (ou outro nome de sua preferência)
   - Database Password: Escolha uma senha forte
   - Region: Escolha a região mais próxima (ex: South America - São Paulo)
5. Aguarde a criação do projeto (pode levar alguns minutos)

## Passo 2: Executar o Schema SQL

1. No painel do Supabase, vá em **SQL Editor** (menu lateral)
2. Clique em "New Query"
3. Copie todo o conteúdo do arquivo `/lib/supabase-schema.sql`
4. Cole no editor SQL
5. Clique em "Run" ou pressione `Ctrl/Cmd + Enter`
6. Aguarde a execução (deve aparecer "Success. No rows returned")

Este script irá:
- Criar todas as tabelas necessárias (profiles, transactions, categories, accounts, cards)
- Configurar as políticas de segurança (RLS)
- Criar triggers para atualização automática de saldos
- Configurar função para criação automática de perfil ao cadastrar

## Passo 3: Desabilitar Confirmação de Email

**IMPORTANTE**: Para que os usuários possam entrar imediatamente após o cadastro sem confirmar email:

1. No painel do Supabase, vá em **Authentication** (menu lateral)
2. Clique em **Settings** (dentro de Authentication)
3. Em **Email Auth**, procure por:
   - **Enable email confirmations**: Desligue este toggle (deve ficar OFF/cinza)
4. Em **Advanced Settings**:
   - **Enable secure email change**: Pode deixar ativado se desejar
   - **Enable secure password change**: Recomendado deixar ativado
5. Clique em **Save** no final da página

Com isso, novos usuários poderão fazer login imediatamente após o cadastro.

## Passo 4: Obter as Credenciais

1. No painel do Supabase, vá em **Project Settings** (ícone de engrenagem)
2. Clique em **API** no menu lateral
3. Copie as seguintes informações:
   - **Project URL** (URL do projeto)
   - **anon public** (chave pública/anon key)

## Passo 5: Configurar no FinGlass

### Opção A: Via Interface (Recomendado)
1. Execute o aplicativo FinGlass
2. Na tela de login, procure pelo botão "Conectar Supabase"
3. Cole as credenciais obtidas no Passo 3
4. Clique em "Conectar"

### Opção B: Via Código
1. Abra o arquivo `/lib/config.ts`
2. Substitua os valores de exemplo pelas suas credenciais:

```typescript
export const config = {
  supabase: {
    url: 'SUA_PROJECT_URL_AQUI',
    anonKey: 'SUA_ANON_KEY_AQUI',
    // ... resto do arquivo
  }
};
```

## Passo 6: Testar a Conexão

1. Abra o FinGlass
2. Faça o cadastro de um novo usuário
3. Faça login com as credenciais criadas
4. Após o login, você deverá:
   - Ver o sistema **completamente vazio** (sem categorias, contas ou lançamentos)
   - Poder criar suas próprias categorias via aba "Categorias"
   - Poder criar suas próprias contas via aba "Contas & Cartões"
   - Começar a usar do zero com seus próprios dados!

## Funcionalidades com Supabase Conectado

✅ **Dados persistentes**: Todos os lançamentos, categorias, contas e cartões são salvos no banco de dados

✅ **Sincronização automática**: Alterações são refletidas em tempo real

✅ **Multi-dispositivo**: Acesse seus dados de qualquer lugar

✅ **Segurança**: Row Level Security (RLS) garante que cada usuário veja apenas seus próprios dados

✅ **Atualização automática de saldos**: 
- Saldos das contas são atualizados automaticamente ao criar/editar/excluir lançamentos
- Gastos dos cartões são calculados automaticamente baseado nos lançamentos

✅ **Filtros funcionais**: 
- Filtro de meses na aba Análises funciona com todos os 12 meses
- Filtros de categorias e períodos funcionam corretamente

## Modo Demo (Sem Supabase)

Se você não configurar o Supabase, o FinGlass funcionará em **modo demo**:
- ✅ Todas as funcionalidades disponíveis
- ✅ Dados mock pré-carregados para demonstração
- ❌ Dados não persistem (perdidos ao recarregar a página)
- ❌ Sem cadastro de usuários
- ❌ Sem sincronização

## Resolução de Problemas

### Erro "Failed to fetch" ao fazer login
- **Causa**: Credenciais do Supabase não configuradas ou incorretas
- **Solução**: Verifique se copiou corretamente a URL e a anon key

### Tabelas não foram criadas
- **Causa**: Erro ao executar o schema SQL
- **Solução**: Execute o script novamente e verifique se há erros no console

### Dados não aparecem após cadastro
- **Causa**: Triggers não foram criados corretamente
- **Solução**: Execute novamente o script SQL completo

### RLS bloqueando operações
- **Causa**: Políticas de segurança muito restritivas
- **Solução**: Verifique se as políticas estão corretas no schema SQL

## Suporte

Para mais informações sobre o Supabase, consulte a [documentação oficial](https://supabase.com/docs).

Para problemas específicos do FinGlass, verifique os logs no console do navegador (F12).
