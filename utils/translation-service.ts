// utils/translation-service.ts
// In-app translation service — GOOD: full locale awareness throughout

const SUPPORTED_LOCALES = ['en', 'es', 'fr', 'de', 'ja', 'zh', 'pt', 'it', 'ko', 'ar'];

interface TranslationRequest {
  text: string;
  sourceLocale: string;
  targetLocale: string;
}

// GOOD: both source and target locale explicitly in prompt
async function translateText(req: TranslationRequest): Promise<string> {
  const { text, sourceLocale, targetLocale } = req;

  if (!SUPPORTED_LOCALES.includes(targetLocale)) {
    throw new Error(`Unsupported locale: ${targetLocale}`);
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Accept-Language': targetLocale
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `Translate from ${sourceLocale} to ${targetLocale}. Return only the translated text.`
        },
        { role: 'user', content: text }
      ]
    })
  });

  const data = await response.json();
  return data.choices[0].message.content;
}

// GOOD: locale in system prompt and Accept-Language header
async function localizeUIString(key: string, locale: string, context?: string): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01',
      'Accept-Language': locale
    },
    body: JSON.stringify({
      model: 'claude-3-haiku-20240307',
      max_tokens: 100,
      system: `Localize UI strings for locale: ${locale}. Be concise and natural. ${context || ''}`,
      messages: [{ role: 'user', content: `Localize: "${key}"` }]
    })
  });

  const data = await response.json();
  return data.content[0].text.trim();
}

export { translateText, localizeUIString };
