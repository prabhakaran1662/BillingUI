import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useReducer } from 'react';

import {
  AnyCategory,
  CATEGORY_TREE,
  CustomCategoryDefinition,
  Expense,
  ExpenseAction,
  ExpenseState,
  MainCategory,
  getSubcategories,
} from '@/types/expense';

const STORAGE_KEY = '@expense_tracker_v1';
const CUSTOM_CATEGORIES_KEY = '@custom_categories_v1';
const BUDGETS_KEY = '@budgets_v1';

// Migration map: old 5-category format → new MainCategory + default subCategory
const OLD_CATEGORY_MAP: Record<string, { category: MainCategory; subCategory: string }> = {
  'Vegetables & Groceries': { category: 'Household Essentials',  subCategory: 'Groceries'             },
  'Petrol & Transport':     { category: 'Transportation',         subCategory: 'Petrol/Diesel'         },
  'Hospital & Medical':     { category: 'Health & Medical',       subCategory: 'Doctor consultation'   },
  'Functions & Events':     { category: 'Entertainment & Events', subCategory: 'Functions/festivals'   },
  'Other':                  { category: 'Miscellaneous',          subCategory: 'Others'                },
};

function migrateExpense(raw: any): Expense {
  const mapped = OLD_CATEGORY_MAP[raw.category as string];
  if (mapped) {
    return {
      id: raw.id,
      amount: raw.amount,
      category: mapped.category,
      subCategory: raw.subCategory ?? mapped.subCategory,
      note: raw.note ?? '',
      date: raw.date,
      createdAt: raw.createdAt,
    };
  }
  return {
    id: raw.id,
    amount: raw.amount,
    category: raw.category as string,
    subCategory: raw.subCategory ?? (getSubcategories(raw.category as MainCategory)[0] ?? 'Others'),
    note: raw.note ?? '',
    date: raw.date,
    createdAt: raw.createdAt,
  };
}

function expenseReducer(state: ExpenseState, action: ExpenseAction): ExpenseState {
  switch (action.type) {
    case 'LOAD_EXPENSES':
      return { ...state, expenses: action.payload, isLoaded: true };
    case 'ADD_EXPENSE':
      return { ...state, expenses: [action.payload, ...state.expenses] };
    case 'DELETE_EXPENSE':
      return { ...state, expenses: state.expenses.filter(e => e.id !== action.payload) };
    case 'LOAD_CUSTOM_CATEGORIES':
      return { ...state, customCategories: action.payload };
    case 'ADD_CUSTOM_CATEGORY':
      return { ...state, customCategories: [...state.customCategories, action.payload] };
    case 'DELETE_CUSTOM_CATEGORY':
      return {
        ...state,
        customCategories: state.customCategories.filter(c => c.id !== action.payload),
      };
    case 'ADD_SUBCATEGORY': {
      const { categoryId, subcategory } = action.payload;
      return {
        ...state,
        customCategories: state.customCategories.map(c =>
          c.id === categoryId
            ? { ...c, subcategories: [...c.subcategories, subcategory] }
            : c
        ),
      };
    }
    case 'DELETE_SUBCATEGORY': {
      const { categoryId, subcategory } = action.payload;
      return {
        ...state,
        customCategories: state.customCategories.map(c =>
          c.id === categoryId
            ? { ...c, subcategories: c.subcategories.filter(s => s !== subcategory) }
            : c
        ),
      };
    }
    case 'LOAD_BUDGETS':
      return { ...state, budgets: action.payload };
    case 'SET_BUDGET': {
      const { monthKey, amount } = action.payload;
      return { ...state, budgets: { ...state.budgets, [monthKey]: amount } };
    }
    default:
      return state;
  }
}

const initialState: ExpenseState = {
  expenses: [],
  customCategories: [],
  budgets: {},
  isLoaded: false,
};

interface ExpenseContextType {
  state: ExpenseState;
  addExpense: (data: Omit<Expense, 'id' | 'createdAt'>) => void;
  deleteExpense: (id: string) => void;
  getExpensesByDate: (date: string) => Expense[];
  getExpensesByMonth: (year: number, month: number) => Expense[];
  addCustomCategory: (name: string, icon: string) => void;
  deleteCustomCategory: (id: string) => void;
  addSubcategory: (categoryId: string, subcategory: string) => void;
  deleteSubcategory: (categoryId: string, subcategory: string) => void;
  getAllCategories: () => AnyCategory[];
  setBudget: (year: number, month: number, amount: number) => void;
  getBudget: (year: number, month: number) => number;
}

export const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(expenseReducer, initialState);

  // Load expenses from AsyncStorage on mount
  useEffect(() => {
    async function loadExpenses() {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        const rawExpenses: any[] = json ? JSON.parse(json) : [];
        const expenses: Expense[] = rawExpenses.map(migrateExpense);
        dispatch({ type: 'LOAD_EXPENSES', payload: expenses });
      } catch {
        dispatch({ type: 'LOAD_EXPENSES', payload: [] });
      }
    }
    loadExpenses();
  }, []);

  // Load custom categories from AsyncStorage on mount
  useEffect(() => {
    async function loadCustomCategories() {
      try {
        const json = await AsyncStorage.getItem(CUSTOM_CATEGORIES_KEY);
        const raw: CustomCategoryDefinition[] = json ? JSON.parse(json) : [];
        dispatch({ type: 'LOAD_CUSTOM_CATEGORIES', payload: raw });
      } catch {
        dispatch({ type: 'LOAD_CUSTOM_CATEGORIES', payload: [] });
      }
    }
    loadCustomCategories();
  }, []);

  // Load budgets from AsyncStorage on mount
  useEffect(() => {
    async function loadBudgets() {
      try {
        const json = await AsyncStorage.getItem(BUDGETS_KEY);
        const raw: Record<string, number> = json ? JSON.parse(json) : {};
        dispatch({ type: 'LOAD_BUDGETS', payload: raw });
      } catch {
        dispatch({ type: 'LOAD_BUDGETS', payload: {} });
      }
    }
    loadBudgets();
  }, []);

  // Persist expenses when they change (after initial load)
  useEffect(() => {
    if (state.isLoaded) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state.expenses));
    }
  }, [state.expenses, state.isLoaded]);

  // Persist custom categories when they change
  useEffect(() => {
    if (state.isLoaded) {
      AsyncStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(state.customCategories));
    }
  }, [state.customCategories, state.isLoaded]);

  // Persist budgets when they change
  useEffect(() => {
    if (state.isLoaded) {
      AsyncStorage.setItem(BUDGETS_KEY, JSON.stringify(state.budgets));
    }
  }, [state.budgets, state.isLoaded]);

  function addExpense(data: Omit<Expense, 'id' | 'createdAt'>) {
    const expense: Expense = {
      ...data,
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      createdAt: Date.now(),
    };
    dispatch({ type: 'ADD_EXPENSE', payload: expense });
  }

  function deleteExpense(id: string) {
    dispatch({ type: 'DELETE_EXPENSE', payload: id });
  }

  function getExpensesByDate(date: string): Expense[] {
    return state.expenses.filter(e => e.date === date);
  }

  function getExpensesByMonth(year: number, month: number): Expense[] {
    const prefix = `${year}-${String(month).padStart(2, '0')}`;
    return state.expenses.filter(e => e.date.startsWith(prefix));
  }

  function addCustomCategory(name: string, icon: string) {
    const newCat: CustomCategoryDefinition = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      name,
      icon,
      subcategories: [],
      isCustom: true,
    };
    dispatch({ type: 'ADD_CUSTOM_CATEGORY', payload: newCat });
  }

  function deleteCustomCategory(id: string) {
    dispatch({ type: 'DELETE_CUSTOM_CATEGORY', payload: id });
  }

  function addSubcategory(categoryId: string, subcategory: string) {
    dispatch({ type: 'ADD_SUBCATEGORY', payload: { categoryId, subcategory } });
  }

  function deleteSubcategory(categoryId: string, subcategory: string) {
    dispatch({ type: 'DELETE_SUBCATEGORY', payload: { categoryId, subcategory } });
  }

  function getAllCategories(): AnyCategory[] {
    return [...CATEGORY_TREE, ...state.customCategories];
  }

  function setBudget(year: number, month: number, amount: number) {
    const monthKey = `${year}-${String(month).padStart(2, '0')}`;
    dispatch({ type: 'SET_BUDGET', payload: { monthKey, amount } });
  }

  function getBudget(year: number, month: number): number {
    const monthKey = `${year}-${String(month).padStart(2, '0')}`;
    return state.budgets[monthKey] ?? 0;
  }

  return (
    <ExpenseContext.Provider
      value={{
        state,
        addExpense,
        deleteExpense,
        getExpensesByDate,
        getExpensesByMonth,
        addCustomCategory,
        deleteCustomCategory,
        addSubcategory,
        deleteSubcategory,
        getAllCategories,
        setBudget,
        getBudget,
      }}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses(): ExpenseContextType {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error('useExpenses must be used within ExpenseProvider');
  return ctx;
}
