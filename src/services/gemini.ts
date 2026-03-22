import { GoogleGenAI } from "@google/genai";

export const getStepByStepSolution = async (problem: string, type: string, operation?: string, solveFor?: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    let operationPrompt = operation ? `Perform the ${operation} operation on the following` : `Solve the following`;
    if (solveFor && operation === 'solve') {
      operationPrompt = `Solve the following equation for ${solveFor}`;
    }
    
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `${operationPrompt} ${type} problem step-by-step. Provide clear explanations for each step. Use Markdown for formatting.
      
      Problem: ${problem}`,
      config: {
        systemInstruction: "You are an expert mathematics tutor. Provide clear, elegant, and accurate step-by-step solutions to math problems. Use LaTeX for mathematical notation where appropriate (e.g., $x^2 + y^2 = z^2$)."
      }
    });
    
    return response.text;
  } catch (error) {
    console.error('Gemini API error:', error);
    return "Sorry, I couldn't generate a step-by-step solution at this time.";
  }
};

export const generatePracticeProblem = async (topic: string, difficulty: 'easy' | 'medium' | 'hard' = 'medium') => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Generate a ${difficulty} difficulty practice problem for the topic: ${topic}. 
      Return the response in JSON format with the following structure:
      {
        "problem": "The problem description in Markdown/LaTeX",
        "answer": "The final numerical or algebraic answer",
        "explanation": "A brief, simplified explanation of how to solve it"
      }`,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a math problem generator. Create clear, challenging, and accurate practice problems. Use LaTeX for math notation."
      }
    });
    
    return JSON.parse(response.text);
  } catch (error) {
    console.error('Practice problem error:', error);
    return null;
  }
};

export const mathChat = async (message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    const chat = ai.chats.create({
      model: "gemini-3.1-pro-preview",
      config: {
        systemInstruction: "You are 'MathBuddy', a friendly and helpful math assistant. Your goal is to help users understand math concepts and solve problems. Always provide simplified, easy-to-understand explanations. Use LaTeX for math notation. If a user asks a non-math question, politely redirect them to math topics."
      }
    });

    // Note: The SDK might handle history differently, but for simplicity with sendMessage:
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error('MathChat error:', error);
    return "I'm having a bit of trouble connecting right now. Can we try that again?";
  }
};
