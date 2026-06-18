import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useClaude } from '../hooks/useClaude';
import { getCompletedTodos, saveCompletedTodos } from '../utils/storage';

const PRIORITY_COLORS = { Urgent: '#dc3545', High: '#fd7e14', Medium: '#0d6efd', Low: '#6c757d' };
const CATEGORY_ICONS = { Reply: '↩️', Meeting: '📅', Review: '👁️', Decision: '⚖️', 'Follow-up': '🔔', Other: '📌' };

export default function TodoPanel() {
  const { state, dispatch } = useApp();
  const { extractTodos, hasApiKey } = useClaude();
  const [completed, setCompleted] = useState(getCompletedTodos());
  const [showCompleted, setShowCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const { todos, emails, loading: loadingState } = state;
  const isLoading = loadingState?.todos || loading;

  useEffect(() => {
    saveCompletedTodos(completed);
  }, [completed]);

  const toggleTodo = (index) => {
    const key = `${todos[index].emailId}_${index}`;
    const next = new Set(completed);
    next.has(key) ? next.delete(key) : next.add(key);
    setCompleted(next);
  };

  const isCompleted = (index) => completed.has(`${todos[index].emailId}_${index}`);

  const handleExtractAll = async () => {
    if (!hasApiKey()) return alert('Add your Claude API key in Settings first.');
    if (emails.length === 0) return alert('Load your emails first.');
    setLoading(true);
    try {
      await extractTodos(emails);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(todos.map((t) => t.category).filter(Boolean))];
  const filtered = todos.filter((t) => {
    if (filter !== 'all' && t.category !== filter) return false;
    if (!showCompleted && isCompleted(todos.indexOf(t))) return false;
    return true;
  });

  const sortedTodos = [...filtered].sort((a, b) => {
    const order = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
    return (order[a.priority] ?? 4) - (order[b.priority] ?? 4);
  });

  const pendingCount = todos.filter((_, i) => !isCompleted(i)).length;
  const completedCount = todos.length - pendingCount;

  return (
    <div className="todo-panel">
      <div className="panel-header">
        <div>
          <h2>Action Items</h2>
          <span className="panel-subtitle">
            {pendingCount} pending · {completedCount} completed
          </span>
        </div>
        <button
          className="btn-primary"
          onClick={handleExtractAll}
          disabled={isLoading}
        >
          {isLoading ? '🔄 Extracting…' : '🤖 Extract from all emails'}
        </button>
      </div>

      {todos.length > 0 && (
        <div className="todo-filters">
          <div className="category-filters">
            {categories.map((c) => (
              <button
                key={c}
                className={`filter-chip ${filter === c ? 'active' : ''}`}
                onClick={() => setFilter(c)}
              >
                {c === 'all' ? 'All' : `${CATEGORY_ICONS[c] || '•'} ${c}`}
              </button>
            ))}
          </div>
          <button
            className="btn-ghost btn-small"
            onClick={() => setShowCompleted(!showCompleted)}
          >
            {showCompleted ? 'Hide completed' : 'Show completed'}
          </button>
        </div>
      )}

      {sortedTodos.length === 0 && !isLoading && (
        <div className="empty-state">
          <span>✅</span>
          <h3>{todos.length === 0 ? 'No action items yet' : 'All done!'}</h3>
          {todos.length === 0 && (
            <p>Click "Extract from all emails" to automatically find tasks and action items from your inbox.</p>
          )}
        </div>
      )}

      <div className="todo-list">
        {sortedTodos.map((todo, i) => {
          const origIndex = todos.indexOf(todo);
          const done = isCompleted(origIndex);
          return (
            <div key={i} className={`todo-item ${done ? 'completed' : ''}`}>
              <button
                className={`todo-checkbox ${done ? 'checked' : ''}`}
                onClick={() => toggleTodo(origIndex)}
              >
                {done ? '✓' : ''}
              </button>
              <div className="todo-content">
                <div className="todo-text">{todo.text}</div>
                <div className="todo-meta">
                  {todo.category && (
                    <span className="todo-category">
                      {CATEGORY_ICONS[todo.category]} {todo.category}
                    </span>
                  )}
                  {todo.dueDate && (
                    <span className="todo-due">📅 {todo.dueDate}</span>
                  )}
                  {todo.emailSubject && (
                    <span
                      className="todo-source"
                      onClick={() => {
                        const email = state.emails.find((e) => e.id === todo.emailId);
                        if (email) {
                          dispatch({ type: 'SET_VIEW', payload: 'inbox' });
                          dispatch({ type: 'SET_SELECTED_EMAIL', payload: todo.emailId });
                        }
                      }}
                    >
                      ✉️ {todo.emailSubject}
                    </span>
                  )}
                </div>
              </div>
              {todo.priority && (
                <span
                  className="todo-priority"
                  style={{ background: PRIORITY_COLORS[todo.priority] }}
                >
                  {todo.priority}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
