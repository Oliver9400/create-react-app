import { useCallback } from 'react';
import { useApp } from '../context/AppContext';
import {
  scoreEmailPriority,
  generateDraft as apiGenerateDraft,
  extractTodos as apiExtractTodos,
  analyzeAttachment as apiAnalyzeAttachment,
  generateInsights as apiGenerateInsights,
} from '../services/claude';
import { getApiKey } from '../utils/storage';

export function useClaude() {
  const { dispatch } = useApp();

  const hasApiKey = () => !!getApiKey();

  const scoreEmail = useCallback(
    async (email) => {
      dispatch({ type: 'SET_AI_LOADING', payload: { id: email.id, value: true } });
      try {
        const result = await scoreEmailPriority(email);
        dispatch({
          type: 'SET_EMAIL_PROCESSED',
          payload: {
            id: email.id,
            priority: result.priority || 'Medium',
            priorityScore: result.score || 50,
            priorityReason: result.reason || '',
            summary: result.summary || email.snippet,
            suggestedAction: result.action || '',
          },
        });
        return result;
      } catch (err) {
        dispatch({
          type: 'SET_EMAIL_PROCESSED',
          payload: { id: email.id, priority: 'Medium', priorityScore: 50, summary: email.snippet },
        });
      } finally {
        dispatch({ type: 'SET_AI_LOADING', payload: { id: email.id, value: false } });
      }
    },
    [dispatch]
  );

  const scoreEmailsBatch = useCallback(
    async (emails, batchSize = 5) => {
      for (let i = 0; i < emails.length; i += batchSize) {
        const batch = emails.slice(i, i + batchSize);
        await Promise.all(batch.map((e) => scoreEmail(e)));
      }
    },
    [scoreEmail]
  );

  const generateDraft = useCallback(
    async (email, emailId) => {
      dispatch({ type: 'SET_AI_LOADING', payload: { id: `draft_${emailId}`, value: true } });
      try {
        const draft = await apiGenerateDraft(email);
        dispatch({ type: 'SET_DRAFT', payload: { emailId, draft } });
        return draft;
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: { key: `draft_${emailId}`, message: err.message } });
        throw err;
      } finally {
        dispatch({ type: 'SET_AI_LOADING', payload: { id: `draft_${emailId}`, value: false } });
      }
    },
    [dispatch]
  );

  const extractTodos = useCallback(
    async (emails) => {
      dispatch({ type: 'SET_LOADING', payload: { todos: true } });
      try {
        const batches = [];
        for (let i = 0; i < emails.length; i += 10) {
          batches.push(emails.slice(i, i + 10));
        }
        const allTodos = [];
        for (const batch of batches) {
          const result = await apiExtractTodos(batch);
          if (result.todos) allTodos.push(...result.todos);
        }
        dispatch({ type: 'SET_TODOS', payload: allTodos });
        return allTodos;
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: { key: 'todos', message: err.message } });
        throw err;
      } finally {
        dispatch({ type: 'SET_LOADING', payload: { todos: false } });
      }
    },
    [dispatch]
  );

  const analyzeAttachment = useCallback(
    async (attachmentId, filename, content, emailContext) => {
      dispatch({ type: 'SET_ATTACHMENT_LOADING', payload: { id: attachmentId, value: true } });
      try {
        return await apiAnalyzeAttachment(filename, content, emailContext);
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: { key: `att_${attachmentId}`, message: err.message } });
        throw err;
      } finally {
        dispatch({ type: 'SET_ATTACHMENT_LOADING', payload: { id: attachmentId, value: false } });
      }
    },
    [dispatch]
  );

  const getInsights = useCallback(
    async (emails) => {
      dispatch({ type: 'SET_LOADING', payload: { insights: true } });
      try {
        const stats = computeStats(emails);
        const result = await apiGenerateInsights(stats, emails);
        dispatch({ type: 'SET_INSIGHTS', payload: result });
        return result;
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: { key: 'insights', message: err.message } });
        throw err;
      } finally {
        dispatch({ type: 'SET_LOADING', payload: { insights: false } });
      }
    },
    [dispatch]
  );

  return { hasApiKey, scoreEmail, scoreEmailsBatch, generateDraft, extractTodos, analyzeAttachment, getInsights };
}

function computeStats(emails) {
  const bySender = {};
  const byDay = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let urgent = 0, high = 0, medium = 0, low = 0;

  for (const e of emails) {
    const sender = e.from?.match(/<(.+)>/)
      ? e.from.match(/<(.+)>/)[1]
      : e.from?.split('@')[0] || 'Unknown';
    bySender[sender] = (bySender[sender] || 0) + 1;

    const d = new Date(e.date);
    if (!isNaN(d)) byDay[days[d.getDay()]] = (byDay[days[d.getDay()]] || 0) + 1;

    if (e.priority === 'Urgent') urgent++;
    else if (e.priority === 'High') high++;
    else if (e.priority === 'Medium') medium++;
    else low++;
  }

  const span = emails.length > 1
    ? Math.max(1, Math.round((new Date(emails[0].date) - new Date(emails[emails.length - 1].date)) / 86400000))
    : 1;

  return { bySender, byDay, urgent, high, medium, low, avgPerDay: Math.round(emails.length / span) };
}
