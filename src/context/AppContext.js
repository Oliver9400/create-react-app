import React, { createContext, useContext, useReducer } from 'react';

const initialState = {
  auth: { accessToken: null, tokenExpiry: null, userProfile: null },
  emails: [],
  selectedEmailId: null,
  view: 'inbox',
  drafts: {},
  todos: [],
  insights: null,
  loading: { emails: false, ai: {}, attachments: {} },
  errors: {},
  priorityFilter: 'all',
  showSettings: false,
  tokenClient: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_AUTH':
      return { ...state, auth: { ...state.auth, ...action.payload } };
    case 'CLEAR_AUTH':
      return { ...state, auth: { accessToken: null, tokenExpiry: null, userProfile: null }, emails: [], selectedEmailId: null };
    case 'SET_TOKEN_CLIENT':
      return { ...state, tokenClient: action.payload };
    case 'SET_EMAILS':
      return { ...state, emails: action.payload };
    case 'SET_EMAIL_PROCESSED': {
      const emails = state.emails.map((e) =>
        e.id === action.payload.id ? { ...e, ...action.payload } : e
      );
      return { ...state, emails };
    }
    case 'SET_SELECTED_EMAIL':
      return { ...state, selectedEmailId: action.payload };
    case 'SET_VIEW':
      return { ...state, view: action.payload, selectedEmailId: null };
    case 'SET_DRAFT':
      return { ...state, drafts: { ...state.drafts, [action.payload.emailId]: action.payload.draft } };
    case 'SET_TODOS':
      return { ...state, todos: action.payload };
    case 'MERGE_TODOS': {
      const existing = new Set(state.todos.map((t) => t.text));
      const newTodos = action.payload.filter((t) => !existing.has(t.text));
      return { ...state, todos: [...state.todos, ...newTodos] };
    }
    case 'SET_INSIGHTS':
      return { ...state, insights: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: { ...state.loading, ...action.payload } };
    case 'SET_AI_LOADING':
      return { ...state, loading: { ...state.loading, ai: { ...state.loading.ai, [action.payload.id]: action.payload.value } } };
    case 'SET_ATTACHMENT_LOADING':
      return { ...state, loading: { ...state.loading, attachments: { ...state.loading.attachments, [action.payload.id]: action.payload.value } } };
    case 'SET_ERROR':
      return { ...state, errors: { ...state.errors, [action.payload.key]: action.payload.message } };
    case 'CLEAR_ERROR':
      return { ...state, errors: { ...state.errors, [action.payload]: null } };
    case 'SET_PRIORITY_FILTER':
      return { ...state, priorityFilter: action.payload };
    case 'TOGGLE_SETTINGS':
      return { ...state, showSettings: !state.showSettings };
    default:
      return state;
  }
}

export const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
