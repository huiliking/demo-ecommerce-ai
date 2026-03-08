// api/content-moderator.ts
// AI content moderation with full locale support
// GOOD: locale is properly forwarded to every LLM call

const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;

interface ModerationRequest {
  content: string;
  locale: string;
  userId: string;
}

// GOOD: locale injected into system prompt
async function moderateContent(req: ModerationRequest): Promise<{
  approved: boolean;
  reason: string;
}> {
  const { content, locale } = req;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_KEY!,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-3-haiku-20240307',
      max_tokens: 200,
      system: `You are a content moderator. Respond in the language for locale: ${locale}.
               Analyze content for policy violations. Return JSON: {"approved": bool, "reason": string}`,
      messages: [{ role: 'user', content: `Review this content: ${content}` }]
    })
  });

  const data = await response.json();
  return JSON.parse(data.content[0].text);
}

// GOOD: Accept-Language header + locale in prompt
async function generateWarningMessage(violation: string, locale: string): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_KEY!,
      'anthropic-version': '2023-06-01',
      'Accept-Language': locale
    },
    body: JSON.stringify({
      model: 'claude-3-haiku-20240307',
      max_tokens: 150,
      system: `Write user-facing warning messages in the language for locale: ${locale}. Be clear and non-accusatory.`,
      messages: [{ role: 'user', content: `Write a warning for violation type: ${violation}` }]
    })
  });

  const data = await response.json();
  return data.content[0].text;
}

export { moderateContent, generateWarningMessage };
