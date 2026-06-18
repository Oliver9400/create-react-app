const GMAIL_API = 'https://gmail.googleapis.com/gmail/v1/users/me';

export function loadGoogleScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts) return resolve();
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export function initGmailAuth(clientId, onSuccess, onError) {
  const client = window.google.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope: [
      'https://www.googleapis.com/auth/gmail.modify',
      'https://www.googleapis.com/auth/gmail.compose',
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
    ].join(' '),
    callback: (response) => {
      if (response.error) return onError(response.error);
      onSuccess(response.access_token);
    },
  });
  return client;
}

async function gmailFetch(token, path, options = {}) {
  const res = await fetch(`${GMAIL_API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`Gmail API error: ${res.status}`);
  return res.json();
}

export async function fetchEmails(token, maxResults = 50) {
  const data = await gmailFetch(token, `/messages?maxResults=${maxResults}&labelIds=INBOX`);
  if (!data.messages) return [];
  const messages = await Promise.all(
    data.messages.slice(0, 30).map((m) => fetchEmailDetail(token, m.id))
  );
  return messages.filter(Boolean);
}

export async function fetchEmailDetail(token, messageId) {
  try {
    const msg = await gmailFetch(token, `/messages/${messageId}?format=full`);
    return parseMessage(msg);
  } catch {
    return null;
  }
}

export async function fetchThread(token, threadId) {
  const thread = await gmailFetch(token, `/threads/${threadId}?format=full`);
  return thread.messages.map(parseMessage);
}

function parseMessage(msg) {
  const headers = msg.payload?.headers || [];
  const get = (name) => headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

  const subject = get('Subject');
  const from = get('From');
  const to = get('To');
  const date = get('Date');

  let body = '';
  const attachments = [];

  function extractParts(parts = []) {
    for (const part of parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        body += atob(part.body.data.replace(/-/g, '+').replace(/_/g, '/'));
      } else if (part.mimeType === 'text/html' && !body && part.body?.data) {
        const html = atob(part.body.data.replace(/-/g, '+').replace(/_/g, '/'));
        body += html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      } else if (part.filename && part.body?.attachmentId) {
        attachments.push({
          id: part.body.attachmentId,
          messageId: msg.id,
          filename: part.filename,
          mimeType: part.mimeType,
          size: part.body.size,
        });
      }
      if (part.parts) extractParts(part.parts);
    }
  }

  if (msg.payload?.body?.data) {
    body = atob(msg.payload.body.data.replace(/-/g, '+').replace(/_/g, '/'));
  }
  extractParts(msg.payload?.parts);

  return {
    id: msg.id,
    threadId: msg.threadId,
    subject: subject || '(No Subject)',
    from,
    to,
    date,
    snippet: msg.snippet || '',
    body: body.trim().slice(0, 5000),
    attachments,
    labelIds: msg.labelIds || [],
    isRead: !msg.labelIds?.includes('UNREAD'),
  };
}

export async function fetchAttachmentContent(token, messageId, attachmentId) {
  const data = await gmailFetch(token, `/messages/${messageId}/attachments/${attachmentId}`);
  if (!data.data) return null;
  return atob(data.data.replace(/-/g, '+').replace(/_/g, '/'));
}

export async function createDraft(token, to, subject, body, inReplyTo) {
  const raw = buildRawEmail(to, subject, body, inReplyTo);
  return gmailFetch(token, '/drafts', {
    method: 'POST',
    body: JSON.stringify({ message: { raw } }),
  });
}

export async function sendEmail(token, to, subject, body, inReplyTo) {
  const raw = buildRawEmail(to, subject, body, inReplyTo);
  return gmailFetch(token, '/messages/send', {
    method: 'POST',
    body: JSON.stringify({ raw }),
  });
}

export async function markAsRead(token, messageId) {
  return gmailFetch(token, `/messages/${messageId}/modify`, {
    method: 'POST',
    body: JSON.stringify({ removeLabelIds: ['UNREAD'] }),
  });
}

export async function archiveEmail(token, messageId) {
  return gmailFetch(token, `/messages/${messageId}/modify`, {
    method: 'POST',
    body: JSON.stringify({ removeLabelIds: ['INBOX'] }),
  });
}

export async function getUserProfile(token) {
  return gmailFetch(token, '/profile');
}

function buildRawEmail(to, subject, body, inReplyTo) {
  const lines = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
  ];
  if (inReplyTo) {
    lines.push(`In-Reply-To: ${inReplyTo}`);
    lines.push(`References: ${inReplyTo}`);
  }
  lines.push('', body);
  const raw = lines.join('\r\n');
  return btoa(unescape(encodeURIComponent(raw)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}
