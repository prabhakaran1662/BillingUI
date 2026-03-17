export type MainCategory =
  | 'Household Essentials'
  | 'Transportation'
  | 'Health & Medical'
  | 'Education'
  | 'Food & Dining'
  | 'Housing & Bills'
  | 'Personal & Lifestyle'
  | 'Entertainment & Events'
  | 'Travel'
  | 'Family & Kids'
  | 'Financial'
  | 'Miscellaneous';

export interface CategoryDefinition {
  name: MainCategory;
  icon: string;
  subcategories: string[];
}

export interface CustomCategoryDefinition {
  id: string;
  name: string;
  icon: string;
  subcategories: string[];
  isCustom: true;
}

// Unified category type used in dropdowns (built-in or custom)
export type AnyCategory = CategoryDefinition | CustomCategoryDefinition;

export const CATEGORY_TREE: CategoryDefinition[] = [
  {
    name: 'Household Essentials',
    icon: 'home',
    subcategories: [
      'Groceries',
      'Dairy products',
      'Cooking gas',
      'Drinking water',
      'Cleaning supplies',
      'Home maintenance',
      'Others',
    ],
  },
  {
    name: 'Transportation',
    icon: 'car',
    subcategories: [
      'Petrol/Diesel',
      'Public transport',
      'Cab/Auto',
      'Vehicle maintenance',
      'Parking fees',
      'Others',
    ],
  },
  {
    name: 'Health & Medical',
    icon: 'heartbeat',
    subcategories: [
      'Doctor consultation',
      'Medicines',
      'Hospital expenses',
      'Health insurance',
      'Lab tests',
      'Others',
    ],
  },
  {
    name: 'Education',
    icon: 'graduation-cap',
    subcategories: [
      'School/College fees',
      'Books & stationery',
      'Online courses',
      'Tuition fees',
      'Others',
    ],
  },
  {
    name: 'Food & Dining',
    icon: 'cutlery',
    subcategories: [
      'Restaurants',
      'Takeaway/Swiggy/Zomato',
      'Snacks/tea/coffee',
      'Others',
    ],
  },
  {
    name: 'Housing & Bills',
    icon: 'building',
    subcategories: [
      'Rent/EMI',
      'Electricity bill',
      'Water bill',
      'Internet/Wi-Fi',
      'Mobile recharge',
      'Property tax',
      'Others',
    ],
  },
  {
    name: 'Personal & Lifestyle',
    icon: 'user',
    subcategories: [
      'Clothing',
      'Grooming',
      'Gym/fitness',
      'Subscriptions',
      'Others',
    ],
  },
  {
    name: 'Entertainment & Events',
    icon: 'film',
    subcategories: [
      'Movies',
      'Outings',
      'Functions/festivals',
      'Gifts',
      'Others',
    ],
  },
  {
    name: 'Travel',
    icon: 'plane',
    subcategories: [
      'Tickets',
      'Hotel stay',
      'Trip expenses',
      'Others',
    ],
  },
  {
    name: 'Family & Kids',
    icon: 'child',
    subcategories: [
      'Baby products',
      'School items',
      'Toys',
      'Others',
    ],
  },
  {
    name: 'Financial',
    icon: 'bank',
    subcategories: [
      'Loan EMI',
      'Savings/investments',
      'Insurance premium',
      'Donations/charity',
      'Others',
    ],
  },
  {
    name: 'Miscellaneous',
    icon: 'ellipsis-h',
    subcategories: [
      'Unexpected expenses',
      'Small purchases',
      'Others',
    ],
  },
];

export const MAIN_CATEGORIES: MainCategory[] = CATEGORY_TREE.map(c => c.name);

export function getCategoryIcon(categoryName: string): string {
  return (
    CATEGORY_TREE.find(c => c.name === categoryName)?.icon ?? 'tag'
  );
}

export function getSubcategories(categoryName: string): string[] {
  return (
    CATEGORY_TREE.find(c => c.name === categoryName)?.subcategories ?? []
  );
}

// Icons available for custom categories
export const CUSTOM_CATEGORY_ICONS: string[] = [
  'tag', 'star', 'heart', 'bolt', 'gift', 'coffee',
  'music', 'leaf', 'paint-brush', 'briefcase',
];

export const CURRENCY_SYMBOL = '₹';

export interface Expense {
  id: string;
  amount: number;
  category: string; // MainCategory name OR custom category name
  subCategory: string;
  note: string;
  date: string; // 'YYYY-MM-DD'
  createdAt: number;
}

export interface ExpenseState {
  expenses: Expense[];
  customCategories: CustomCategoryDefinition[];
  // budgets: key is 'YYYY-MM', value is the budget amount for that month
  budgets: Record<string, number>;
  isLoaded: boolean;
}

export type ExpenseAction =
  | { type: 'LOAD_EXPENSES'; payload: Expense[] }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'LOAD_CUSTOM_CATEGORIES'; payload: CustomCategoryDefinition[] }
  | { type: 'ADD_CUSTOM_CATEGORY'; payload: CustomCategoryDefinition }
  | { type: 'DELETE_CUSTOM_CATEGORY'; payload: string } // payload = id
  | { type: 'ADD_SUBCATEGORY'; payload: { categoryId: string; subcategory: string } }
  | { type: 'DELETE_SUBCATEGORY'; payload: { categoryId: string; subcategory: string } }
  | { type: 'LOAD_BUDGETS'; payload: Record<string, number> }
  | { type: 'SET_BUDGET'; payload: { monthKey: string; amount: number } };
