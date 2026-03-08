// src/chatbot.js
// Customer support chatbot
// BAD: No locale handling — always responds in whatever language the model prefers

const API_KEY = process.env.OPENAI_API_KEY;

async function getAIResponse(userMessage) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful customer support assistant for an e-commerce platform.'
        },
        { role: 'user', content: userMessage }
      ]
    })
  });

  const data = await response.json();
  return data.choices[0].message.content;
}

// BAD: Hardcoded English — French/Spanish users get English responses
async function summarizeComplaint(complaintText) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'Always respond in English. Summarize the following customer complaint in 2 sentences.'
        },
        { role: 'user', content: complaintText }
      ]
    })
  });

  const data = await response.json();
  return data.choices[0].message.content;
}

module.exports = { getAIResponse, summarizeComplaint };
