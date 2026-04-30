import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const geminiModel = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });

export async function generateAIResponse(
  prompt: string,
  systemPrompt?: string,
  temperature: number = 0.7
): Promise<string> {
  try {
    // Combine system prompt if present
    const combinedPrompt = systemPrompt ? `${systemPrompt}\n\nUSER QUESTION: ${prompt}` : prompt;

    const result = await geminiModel.generateContent({
      contents: [{ role: 'user', parts: [{ text: combinedPrompt }] }],
      generationConfig: {
        temperature: temperature,
      }
    });

    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini Error:', error);
    return 'The AI service is currently unavailable. Please try again later.';
  }
}
