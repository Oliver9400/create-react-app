import { useCallback, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  fetchEmails as apiFetchEmails,
  fetchAttachmentContent,
  createDraft,
  sendEmail,
  getUserProfile,
  loadGoogleScript,
  initGmailAuth,
} from '../services/gmail';
import { getOAuthClientId, setCachedEmails } from '../utils/storage';

export function useGmail() {
  const { state, dispatch } = useApp();
  const tokenClientRef = useRef(null);

  const checkToken = useCallback(() => {
    if (!state.auth.accessToken) return false;
    if (state.auth.tokenExpiry && Date.now() > state.auth.tokenExpiry - 60000) {
      dispatch({ type: 'CLEAR_AUTH' });
      return false;
    }
    return true;
  }, [state.auth, dispatch]);

  const initAuth = useCallback(async () => {
    await loadGoogleScript();
    const clientId = getOAuthClientId();
    if (!clientId) throw new Error('No OAuth Client ID configured');

    tokenClientRef.current = initGmailAuth(
      clientId,
      async (accessToken) => {
        const expiry = Date.now() + 3500 * 1000;
        dispatch({ type: 'SET_AUTH', payload: { accessToken, tokenExpiry: expiry } });
        try {
          const profile = await getUserProfile(accessToken);
          dispatch({ type: 'SET_AUTH', payload: { userProfile: profile } });
        } catch {}
      },
      (error) => {
        dispatch({ type: 'SET_ERROR', payload: { key: 'auth', message: error } });
      }
    );
    return tokenClientRef.current;
  }, [dispatch]);

  const signIn = useCallback(async () => {
    const client = tokenClientRef.current || (await initAuth());
    client.requestAccessToken({ prompt: 'consent' });
  }, [initAuth]);

  const signOut = useCallback(() => {
    if (state.auth.accessToken && window.google?.accounts?.oauth2) {
      window.google.accounts.oauth2.revoke(state.auth.accessToken);
    }
    dispatch({ type: 'CLEAR_AUTH' });
  }, [state.auth.accessToken, dispatch]);

  const loadEmails = useCallback(
    async (maxResults = 30) => {
      if (!checkToken()) return;
      dispatch({ type: 'SET_LOADING', payload: { emails: true } });
      dispatch({ type: 'CLEAR_ERROR', payload: 'emails' });
      try {
        const emails = await apiFetchEmails(state.auth.accessToken, maxResults);
        dispatch({ type: 'SET_EMAILS', payload: emails });
        setCachedEmails(emails);
        return emails;
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: { key: 'emails', message: err.message } });
        return [];
      } finally {
        dispatch({ type: 'SET_LOADING', payload: { emails: false } });
      }
    },
    [checkToken, state.auth.accessToken, dispatch]
  );

  const getAttachment = useCallback(
    async (messageId, attachmentId) => {
      if (!checkToken()) return null;
      return fetchAttachmentContent(state.auth.accessToken, messageId, attachmentId);
    },
    [checkToken, state.auth.accessToken]
  );

  const saveDraft = useCallback(
    async (to, subject, body, inReplyTo) => {
      if (!checkToken()) return;
      return createDraft(state.auth.accessToken, to, subject, body, inReplyTo);
    },
    [checkToken, state.auth.accessToken]
  );

  const send = useCallback(
    async (to, subject, body, inReplyTo) => {
      if (!checkToken()) return;
      return sendEmail(state.auth.accessToken, to, subject, body, inReplyTo);
    },
    [checkToken, state.auth.accessToken]
  );

  return { initAuth, signIn, signOut, loadEmails, getAttachment, saveDraft, send };
}
