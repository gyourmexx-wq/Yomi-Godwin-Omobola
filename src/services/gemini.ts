import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const getApiKey = () => {
  return process.env.GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY || '';
};

export const getStepByStepSolution = async (problem: string, type: string, operation?: string, solveFor?: string) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.error('GEMINI_API_KEY is missing');
    return "The Gemini API key is missing. If you're deploying on Netlify, ensure you've set the GEMINI_API_KEY environment variable. In AI Studio, check the Secrets panel.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    let operationPrompt = operation ? `Perform the ${operation} operation on the following` : `Solve the following`;
    if (solveFor && operation === 'solve') {
      operationPrompt = `Solve the following equation for ${solveFor}`;
    }
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `${operationPrompt} ${type} problem step-by-step. Provide clear explanations for each step. Use Markdown for formatting.
      
      Problem: ${problem}`,
      config: {
        systemInstruction: "You are an expert mathematics tutor. Provide clear, elegant, and accurate step-by-step solutions to math problems. Use LaTeX for mathematical notation where appropriate (e.g., $x^2 + y^2 = z^2$).",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      }
    });
    
    if (!response.text) {
      throw new Error('Empty response from Gemini');
    }

    return response.text;
  } catch (error) {
    console.error('Gemini API error:', error);
    return "Sorry, I couldn't generate a step-by-step solution at this time.";
  }
};

export const generatePracticeProblem = async (topic: string, difficulty: 'easy' | 'medium' | 'hard' = 'medium') => {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.error('GEMINI_API_KEY is missing');
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a ${difficulty} difficulty practice problem for the topic: ${topic}. 
      Return the response in JSON format with the following structure:
      {
        "problem": "The problem description in Markdown/LaTeX",
        "answer": "The final numerical or algebraic answer",
        "explanation": "A brief, simplified explanation of how to solve it"
      }`,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a math problem generator. Create clear, challenging, and accurate practice problems. Use LaTeX for math notation.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      }
    });
    
    if (!response.text) {
      console.error('Empty response from Gemini for practice problem');
      throw new Error('Empty response from Gemini');
    }

    try {
      return JSON.parse(response.text);
    } catch (parseError) {
      console.error('Failed to parse Gemini response as JSON:', response.text);
      throw new Error('Invalid JSON response from Gemini');
    }
  } catch (error) {
    console.error('Practice problem error:', error);
    return null;
  }
};

export const mathChatStream = async (message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[], onChunk: (chunk: string) => void) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.error('GEMINI_API_KEY is missing');
    onChunk("The Gemini API key is missing. Please ensure it's configured in your environment variables.");
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      history: history.slice(0, -1),
      config: {
        systemInstruction: "You are 'MathBuddy', a friendly and helpful math assistant. Your goal is to help users understand math concepts and solve problems. Always provide simplified, easy-to-understand explanations. Use LaTeX for math notation. If a user asks a non-math question, politely redirect them to math topics.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
      }
    });

    const response = await chat.sendMessageStream({ message });
    let fullText = "";
    for await (const chunk of response) {
      const text = chunk.text || "";
      fullText += text;
      onChunk(text);
    }
    return fullText;
  } catch (error) {
    console.error('MathChat error:', error);
    onChunk("I'm having a bit of trouble connecting right now. Can we try that again?");
  }
};
