// src/product-descriptions.ts
// AI-powered product description generator
// MIXED: locale param exists but is never forwarded to the LLM

interface GenerateOptions {
  productName: string;
  category: string;
  locale: string;       // received but silently ignored below
  maxWords?: number;
}

// BAD: locale is in the function signature but never reaches the prompt
async function generateDescription(options: GenerateOptions): Promise<string> {
  const { productName, category, locale, maxWords = 100 } = options;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a product copywriter. Write compelling descriptions under ${maxWords} words.`
        },
        {
          role: 'user',
          content: `Write a product description for: ${productName} in category: ${category}`
        }
      ]
    })
  });

  // locale was destructured above but never used in the prompt!
  const data = await response.json();
  return data.choices[0].message.content;
}

// BAD: same problem in the review generator
async function generateReviewSummary(reviews: string[], userLocale: string): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'Summarize the following customer reviews into 3 bullet points.'
        },
        { role: 'user', content: reviews.join('\n') }
      ]
    })
  });

  // userLocale ignored — summary always comes back in English
  const data = await response.json();
  return data.choices[0].message.content;
}

export { generateDescription, generateReviewSummary };
