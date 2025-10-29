# 🔧 Troubleshooting - FinGlass

## Como Verificar se está Funcionando

### 1. Abrir o Console do Navegador
Pressione **F12** e vá na aba **Console**

### 2. Verificar Modo de Operação

Quando você abre o app, você deve ver uma das seguintes mensagens:

**Modo Supabase (Configurado):**
```
📥 Loading user data for: [seu-user-id]
📊 Data loaded: { transactions: 0, categories: 0, accounts: 0, cards: 0 }
```

**Modo Demo (Sem Supabase):**
```
📦 Modo Demo ativado - usando dados mock
🎭 Iniciando em modo demo
```

---

## Problemas Comuns e Soluções

### ❌ "Aparecem dados mock quando faço login no Supabase"

**Causa**: O sistema não detectou que o Supabase está configurado.

**Solução**:
1. Verifique se o arquivo `/lib/config.ts` tem as credenciais corretas
2. Verifique no console se aparece: `📦 Modo Demo ativado - usando dados mock`
3. Se aparecer essa mensagem, significa que `VITE_SUPABASE_URL` ou `VITE_SUPABASE_ANON_KEY` estão vazios
4. Configure as variáveis de ambiente corretamente

---

### ❌ "Lançamentos não aparecem após salvar"

**Verifique no Console**:

Quando você clica em "Salvar", deve aparecer:
```
📝 Adding transaction: { ... }
💾 Saving to Supabase...
✅ Transaction saved to Supabase: { id: '...', ... }
🔄 Data refreshed
📥 Loading user data for: [seu-user-id]
📊 Data loaded: { transactions: 1, categories: X, accounts: Y, cards: Z }
```

**Se não aparecer "💾 Saving to Supabase..."**:
- Significa que o sistema está em modo demo
- Verifique a configuração do Supabase

**Se aparecer erro após "💾 Saving to Supabase..."**:
- Verifique se o schema SQL foi executado no Supabase
- Verifique se as RLS (Row Level Security) estão configuradas
- Veja o erro específico no console

---

### ❌ "Contas não aparecem após criar"

**Verifique no Console**:
```
🏦 Adding account: { ... }
💾 Saving to Supabase...
✅ Account saved to Supabase: { id: '...', ... }
🔄 Data refreshed
📥 Loading user data for: [seu-user-id]
📊 Data loaded: { transactions: X, categories: X, accounts: 1, cards: Z }
```

**Se o número de accounts não aumentou**:
- Pode haver erro no trigger do banco
- Verifique a aba Network (F12) para ver se a requisição foi bem sucedida
- Verifique no painel do Supabase > Table Editor > accounts se o registro foi criado

---

### ❌ "Cartões não aparecem após criar"

Mesmo processo das contas. Verifique:
```
💳 Adding card: { ... }
💾 Saving to Supabase...
✅ Card saved to Supabase: { id: '...', ... }
🔄 Data refreshed
```

---

### ❌ "Erro: You need to configure Supabase"

**Causa**: As variáveis de ambiente não estão configuradas.

**Solução**:
1. Abra `/lib/config.ts`
2. Substitua os valores de exemplo pelas suas credenciais reais do Supabase
3. Reinicie o servidor de desenvolvimento

---

### ❌ "Erro ao fazer login: Invalid login credentials"

**Causas possíveis**:
1. Email ou senha incorretos
2. Usuário não existe no banco
3. Confirmação de email ainda ativada

**Soluções**:
1. Tente fazer cadastro primeiro
2. Verifique no Supabase > Authentication > Users se o usuário existe
3. Verifique se a confirmação de email está desabilitada (veja SUPABASE_SETUP.md)

---

### ❌ "Erro: relation 'transactions' does not exist"

**Causa**: O schema SQL não foi executado no Supabase.

**Solução**:
1. Copie TODO o conteúdo de `/lib/supabase-schema.sql`
2. No Supabase, vá em SQL Editor
3. Cole e execute o script
4. Aguarde a execução completa

---

### ❌ "Saldos das contas não atualizam"

**Causa**: Trigger do banco de dados pode não estar funcionando.

**Verificação**:
1. Abra o Supabase > SQL Editor
2. Execute:
```sql
SELECT * FROM pg_trigger WHERE tgname = 'update_account_balance_on_transaction_trigger';
```
3. Deve retornar um registro

**Se não retornar**:
- Execute novamente o schema SQL completo

---

### ❌ "Novo usuário vê dados de outros usuários"

**GRAVE - Problema de segurança!**

**Causa**: RLS (Row Level Security) não está ativa.

**Solução URGENTE**:
1. Vá no Supabase > Table Editor
2. Para CADA tabela (transactions, categories, accounts, cards, profiles):
   - Clique na tabela
   - Clique em "RLS" (Row Level Security)
   - Certifique-se que está **ENABLED**
3. Execute novamente o schema SQL para garantir que as policies estão criadas

---

## Verificações de Saúde do Sistema

### Teste 1: Criar uma Conta
1. Vá em "Contas & Cartões"
2. Clique em "Nova Conta"
3. Preencha: Nome="Teste", Tipo="Banco Digital", Saldo=100
4. Clique em "Criar Conta"
5. **Esperado**: A conta aparece na lista imediatamente

**Console deve mostrar**:
```
🏦 Adding account: { name: 'Teste', type: 'Banco Digital', balance: 100, ... }
💾 Saving to Supabase...
✅ Account saved to Supabase: { id: '...', ... }
🔄 Data refreshed
📊 Data loaded: { ..., accounts: 1, ... }
```

---

### Teste 2: Criar uma Categoria
1. Vá em "Categorias"
2. Clique em "Nova Categoria"
3. Preencha: Nome="Teste", Tipo=Despesa, Cor qualquer
4. Clique em "Salvar"
5. **Esperado**: A categoria aparece na lista imediatamente

---

### Teste 3: Criar um Lançamento
1. Vá em "Lançamentos"
2. Clique em "Novo lançamento"
3. Preencha todos os campos obrigatórios
4. Clique em "Salvar"
5. **Esperado**: O lançamento aparece na lista imediatamente
6. **Esperado**: O saldo da conta muda (se status = Concluído)

---

### Teste 4: Editar um Lançamento
1. Na aba "Lançamentos", clique nos 3 pontinhos (⋮) de um lançamento
2. Modal de edição abre com dados preenchidos
3. Altere algum valor
4. Clique em "Salvar"
5. **Esperado**: Lançamento atualizado aparece na lista
6. Modal fecha

**Console deve mostrar**:
```
✏️ Updating transaction: [id] { ... }
💾 Updating in Supabase...
✅ Transaction updated in Supabase
🔄 Data refreshed
```

---

### Teste 5: Logout e Login
1. Faça logout
2. Faça login novamente
3. **Esperado**: Todos os seus dados aparecem (contas, categorias, lançamentos)
4. **Esperado**: Dados de exemplo/mock NÃO aparecem

---

## Logs Úteis para Debug

Sempre que algo não funcionar, copie os logs do console e verifique:

1. **Modo de operação**: Demo ou Supabase?
2. **Erros em vermelho**: Qual o erro exato?
3. **Sequência de logs**: O fluxo está completo? (Adding → Saving → Saved → Refreshed)
4. **Network tab**: As requisições ao Supabase foram bem sucedidas? (Status 200/201)

---

## Ainda com Problemas?

1. Limpe o localStorage: 
   - Console > Application > Local Storage > Limpar tudo
   - Recarregue a página

2. Verifique se está usando a versão mais recente do código

3. Execute o schema SQL novamente (é seguro executar múltiplas vezes)

4. Verifique os logs do Supabase:
   - Supabase > Logs
   - Procure por erros recentes

5. Teste com um novo usuário para ver se o problema persiste
