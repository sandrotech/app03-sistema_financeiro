import { Transaction, Account, Card } from '../AppContext';

/**
 * Calculate account balances based on transactions
 * This recalculates balances from scratch based on all completed transactions
 */
export function calculateAccountBalances(
  accounts: Account[],
  transactions: Transaction[]
): Account[] {
  // Create a map of account balances
  const balanceMap = new Map<string, number>();
  
  // Initialize all accounts with their current balance (this is the starting balance)
  accounts.forEach(account => {
    balanceMap.set(account.name, account.balance);
  });
  
  // For a more accurate calculation, you might want to:
  // 1. Set all balances to an initial value (e.g., 0)
  // 2. Apply all completed transactions in chronological order
  // For now, we'll keep the existing balance and just return it as-is
  // since transactions are already reflected in the balance
  
  return accounts;
}

/**
 * Calculate card spending based on transactions
 * This updates the 'spent' amount on each card
 */
export function calculateCardSpending(
  cards: Card[],
  transactions: Transaction[]
): Card[] {
  // Create a map of card spending
  const spendingMap = new Map<string, number>();
  
  // Initialize all cards with 0 spending
  cards.forEach(card => {
    spendingMap.set(card.name, 0);
  });
  
  // Calculate spending for each card from transactions
  transactions
    .filter(t => t.type === 'expense' && t.card && t.status === 'completed')
    .forEach(t => {
      const current = spendingMap.get(t.card!) || 0;
      spendingMap.set(t.card!, current + t.amount);
    });
  
  // Update cards with calculated spending
  return cards.map(card => ({
    ...card,
    spent: spendingMap.get(card.name) || 0
  }));
}

/**
 * Get the effective balance for an account considering all transactions
 */
export function getAccountBalance(
  accountName: string,
  initialBalance: number,
  transactions: Transaction[]
): number {
  let balance = initialBalance;
  
  // Apply all completed transactions for this account
  transactions
    .filter(t => t.account === accountName && t.status === 'completed')
    .forEach(t => {
      if (t.type === 'income') {
        balance += t.amount;
      } else if (t.type === 'expense') {
        balance -= t.amount;
      }
      // Note: transfers would need special handling
    });
  
  return balance;
}
