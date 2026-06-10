export interface Transaction {
  id: string;
  title: string;
  category: string;
  icon: string;
  date: string;
  amount: number; // Положительное число для дохода, отрицательное — для расхода
  type: 'income' | 'expense';
  account: string;
}