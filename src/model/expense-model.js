// src/model/expense-model.js
import Observable from '../framework/observable.js';
import { DEFAULT_BUDGET, DEFAULT_LANG, STORAGE_KEYS } from '../const.js';
import { DEMO_EXPENSES } from '../mock/demo-expenses.js';

export const UpdateType = {
  INIT: 'INIT',
  EXPENSES: 'EXPENSES',
  BUDGET: 'BUDGET',
  LANG: 'LANG',
  RESET: 'RESET'
};

export default class ExpenseModel extends Observable {
  constructor() {
    super();
    this._expenses = [];
    this._budget = DEFAULT_BUDGET;
    this._lang = DEFAULT_LANG;
  }

  init() {
    try {
      // ✅ Always start from demo data
      this._expenses = [...DEMO_EXPENSES];

      // ❌ DO NOT override expenses from localStorage anymore
      // const storedExpenses = localStorage.getItem(STORAGE_KEYS.EXPENSES);
      // if (storedExpenses) {
      //   const parsed = JSON.parse(storedExpenses);
      //   if (Array.isArray(parsed) && parsed.length > 0) {
      //     this._expenses = parsed;
      //   }
      // }

      // Budget still loads from storage
      const storedBudget = localStorage.getItem(STORAGE_KEYS.BUDGET);
      if (storedBudget !== null && storedBudget !== '') {
        const num = Number(storedBudget);
        if (!Number.isNaN(num) && num >= 0) {
          this._budget = num;
        }
      }

      // Lang still loads from storage
      const storedLang = localStorage.getItem(STORAGE_KEYS.LANG);
      if (storedLang === 'ru' || storedLang === 'en') {
        this._lang = storedLang;
      }
    } catch (e) {
      console.error('Failed to load data:', e);
      localStorage.removeItem(STORAGE_KEYS.EXPENSES);
      localStorage.removeItem(STORAGE_KEYS.BUDGET);
      localStorage.removeItem(STORAGE_KEYS.LANG);
      this._expenses = [...DEMO_EXPENSES];
      this._budget = DEFAULT_BUDGET;
      this._lang = DEFAULT_LANG;
    }

    this._notify(UpdateType.INIT);
  }

  get expenses() {
    return [...this._expenses];
  }

  get budget() {
    return this._budget;
  }

  get lang() {
    return this._lang;
  }

  setLang(newLang) {
    if (newLang !== 'ru' && newLang !== 'en') return;
    this._lang = newLang;
    this._saveLang();
    this._notify(UpdateType.LANG, this._lang);
  }

  setBudget(budgetValue) {
    const num = Number(budgetValue);
    this._budget = !Number.isNaN(num) && num >= 0 ? num : 0;
    this._saveBudget();
    this._notify(UpdateType.BUDGET, this._budget);
  }

  addExpense(raw) {
    const amountNum = Number(raw.amount);

    const expense = {
      id: 'e' + Date.now() + Math.random().toString(36).slice(2, 11),
      date: raw.date,
      category: raw.category,
      desc: raw.desc,
      amount: amountNum,
      person: raw.person
    };

    this._expenses.push(expense);
    this._saveExpenses();
    this._notify(UpdateType.EXPENSES, this.expenses);
  }

  removeExpense(id) {
    const idx = this._expenses.findIndex((e) => e.id === id);
    if (idx === -1) return;
    this._expenses.splice(idx, 1);
    this._saveExpenses();
    this._notify(UpdateType.EXPENSES, this.expenses);
  }

  // update an existing expense
  updateExpense(id, patch) {
    const idx = this._expenses.findIndex((e) => e.id === id);
    if (idx === -1) return;

    this._expenses[idx] = {
      ...this._expenses[idx],
      ...patch
    };

    this._saveExpenses();
    this._notify(UpdateType.EXPENSES, this.expenses);
  }

  resetAll() {
    this._expenses = [...DEMO_EXPENSES];
    this._budget = DEFAULT_BUDGET;
    this._saveExpenses();
    this._saveBudget();
    this._notify(UpdateType.RESET, { expenses: this.expenses, budget: this._budget });
  }

  _saveExpenses() {
    try {
      // This still saves to localStorage, but since we NEVER load it in init(),
      // reloading the page will always show DEMO_EXPENSES.
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(this._expenses));
    } catch (e) {
      console.error('Failed to save expenses:', e);
    }
  }

  _saveBudget() {
    try {
      localStorage.setItem(STORAGE_KEYS.BUDGET, String(this._budget));
    } catch (e) {
      console.error('Failed to save budget:', e);
    }
  }

  _saveLang() {
    try {
      localStorage.setItem(STORAGE_KEYS.LANG, this._lang);
    } catch (e) {
      console.error('Failed to save lang:', e);
    }
  }
}
