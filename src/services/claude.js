import { getApiKey } from '../utils/storage';
import * as prompts from '../utils/claudePrompts';

const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-6';

async function callClaude(systemPrompt, userContent, maxTokens = 1024) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('No Claude API key configured. Please add it in Settings.');

  const response = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: 'user', content: userContent }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `Claude API error ${response.status}`);
  }

  const data = await response.json();
  return data.content[0].text;
}

function parseJsonResponse(text) {
  const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || text.match(/(\{[\s\S]*\})/);
  if (match) {
    return JSON.parse(match[1]);
  }
  return JSON.parse(text);
}

export async function scoreEmailPriority(email) {
  const content = `Subject: ${email.subject}
From: ${email.from}
Date: ${email.date}
Body preview: ${(email.body || email.snippet || '').slice(0, 600)}`;

  const text = await callClaude(prompts.PRIORITY_SYSTEM, content, 512);
  return parseJsonResponse(text);
}

export async function generateDraft(email, threadHistory = '') {
  const content = `Email to reply to:
From: ${email.from}
Subject: ${email.subject}
Date: ${email.date}

${threadHistory ? `Thread history:\n${threadHistory}\n\n` : ''}Latest message:
${email.body || email.snippet}`;

  return callClaude(prompts.DRAFT_SYSTEM, content, 1024);
}

export async function extractTodos(emails) {
  const content = emails
    .map(
      (e, i) =>
        `[Email ${i + 1}] ID:${e.id}\nFrom: ${e.from}\nSubject: ${e.subject}\n${(e.body || e.snippet || '').slice(0, 800)}`
    )
    .join('\n\n---\n\n');

  const text = await callClaude(prompts.TODO_SYSTEM, content, 2048);
  return parseJsonResponse(text);
}

export async function analyzeAttachment(filename, content, emailContext) {
  const userContent = `Attachment: ${filename}
From email by: ${emailContext.from}
Subject: ${emailContext.subject}

Attachment content:
${content.slice(0, 3000)}`;

  const text = await callClaude(prompts.ATTACHMENT_SYSTEM, userContent, 1024);
  return parseJsonResponse(text);
}

export async function generateInsights(stats, emails) {
  const topSenders = Object.entries(stats.bySender || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([s, c]) => `${s}: ${c}`)
    .join(', ');

  const content = `Email statistics:
- Total emails analyzed: ${emails.length}
- Unread: ${emails.filter((e) => !e.isRead).length}
- Priority breakdown: Urgent=${stats.urgent || 0}, High=${stats.high || 0}, Medium=${stats.medium || 0}, Low=${stats.low || 0}
- Top senders: ${topSenders}
- Emails by day: ${JSON.stringify(stats.byDay || {})}
- Average emails per day: ${stats.avgPerDay || 0}
- Emails with attachments: ${emails.filter((e) => e.attachments?.length > 0).length}`;

  const text = await callClaude(prompts.INSIGHTS_SYSTEM, content, 1500);
  return parseJsonResponse(text);
}

export async function summarizeEmail(email) {
  const content = `Subject: ${email.subject}
From: ${email.from}
Body: ${(email.body || email.snippet || '').slice(0, 2000)}`;

  return callClaude(prompts.SUMMARY_SYSTEM, content, 256);
}
