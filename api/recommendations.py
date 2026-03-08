# api/recommendations.py
# AI-powered product recommendation engine
# BAD: Multiple locale issues across different functions

import os
import requests

OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY')
ANTHROPIC_API_KEY = os.environ.get('ANTHROPIC_API_KEY')


# BAD: No locale context — recommendations always in English
def get_product_recommendations(user_history: list, category: str) -> str:
    response = requests.post(
        'https://api.openai.com/v1/chat/completions',
        headers={
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {OPENAI_API_KEY}'
        },
        json={
            'model': 'gpt-4',
            'messages': [
                {
                    'role': 'system',
                    'content': 'You are a shopping assistant. Recommend products based on user history.'
                },
                {
                    'role': 'user',
                    'content': f'Recommend products in {category} based on: {user_history}'
                }
            ]
        },
        timeout=30
    )
    return response.json()['choices'][0]['message']['content']


# BAD: locale param received, never forwarded
def generate_product_explanation(product_id: str, locale: str) -> str:
    response = requests.post(
        'https://api.anthropic.com/v1/messages',
        headers={
            'Content-Type': 'application/json',
            'x-api-key': ANTHROPIC_API_KEY,
            'anthropic-version': '2023-06-01'
        },
        json={
            'model': 'claude-3-haiku-20240307',
            'max_tokens': 200,
            'system': 'Explain why this product matches the user\'s preferences.',
            'messages': [{'role': 'user', 'content': f'Explain product: {product_id}'}]
        },
        timeout=20
    )
    # locale was passed in but never used above!
    return response.json()['content'][0]['text']


# GOOD: locale properly threaded through
def get_search_suggestions(query: str, locale: str, max_results: int = 5) -> list:
    response = requests.post(
        'https://api.openai.com/v1/chat/completions',
        headers={
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {OPENAI_API_KEY}',
            'Accept-Language': locale
        },
        json={
            'model': 'gpt-3.5-turbo',
            'messages': [
                {
                    'role': 'system',
                    'content': f'You are a search assistant. Respond in the language for locale: {locale}. Return {max_results} search suggestions as a JSON array.'
                },
                {'role': 'user', 'content': f'Suggest searches related to: {query}'}
            ]
        },
        timeout=15
    )
    import json
    return json.loads(response.json()['choices'][0]['message']['content'])
