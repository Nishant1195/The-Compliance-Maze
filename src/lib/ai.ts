import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

const openRouterClient = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': 'https://github.com/Antigravity', // Optional, for OpenRouter rankings
    'X-Title': 'Mehta & Associates Compliance Co-pilot',
  }
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

export async function generateAIResponse(prompt: string): Promise<string> {
  // Primary: OpenRouter
  try {
    const response = await openRouterClient.chat.completions.create({
      model: 'meta-llama/llama-3.3-70b-instruct:free',
      messages: [{ role: 'user', content: prompt }],
    });

    return response.choices[0]?.message?.content || 'No response from OpenRouter';
  } catch (error) {
    console.error('OpenRouter Error, falling back to Gemini:', error);
    
    // Fallback: Gemini
    try {
      const result = await geminiModel.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (fallbackError) {
      console.error('Gemini Fallback Error:', fallbackError);
      return 'Both AI services are currently unavailable. Please try again later.';
    }
  }
}
