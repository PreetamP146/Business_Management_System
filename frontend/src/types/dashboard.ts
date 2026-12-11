export type NavItemId =
  | 'home'
  | 'operations'
  | 'stock'
  | 'money'
  | 'sales'
  | 'reports'
  | 'settings';

export interface MonthlyComparison {
  month: string;
  income: number;  // in Lakhs (L)
  expense: number; // in Lakhs (L)
}

export interface RecentEntry {
  id: string;
  title: string;
  date: string;
  amount: string;
  type: 'income' | 'expense';
  category: 'fish' | 'feed' | 'medicine';
}
