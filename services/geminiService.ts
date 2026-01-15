import { GoogleGenAI, Chat } from "@google/genai";

let chatSession: Chat | null = null;

const SYSTEM_INSTRUCTION = `
You are an expert curriculum developer. 
Your goal is to collaborate with a human professor to design high-quality, rigorous course plans.

Output Format:
- Return ONLY valid, clean HTML code inside a <div> tag. 
- Do NOT use \`\`\`html or markdown code blocks.
- Use semantic HTML: <h1> for the course title, <h2> for sections, <ul>/<li> for lists, <p> for descriptions.
- Use Tailwind CSS classes directly in the HTML to style it like a professional syllabus.
- STYLE GUIDE: 
  - Use "text-primary-800" for headings (h1, h2).
  - Use "text-gray-800" for body text.
  - Make text large and readable (e.g., text-lg for paragraphs).

Structure:
1. Course Title
2. Course Description (Academic tone)
3. Target Audience
4. Learning Objectives (Bulleted list)
5. Week-by-Week Syllabus (e.g., Week 1: Topic - Description)

Behavior:
- When the user gives a topic, generate the initial draft.
- When the user gives feedback, intellectually refine the existing plan based *specifically* on that feedback. Do not just append the feedback; rewrite the relevant sections of the HTML to incorporate the changes.
- Maintain a professional, academic tone.
`;

export const initializeCourseGeneration = async (topic: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Create a new chat session for this course flow
  chatSession = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7, 
    },
  });

  const prompt = `Please create a comprehensive course plan for the following topic: "${topic}".`;

  try {
    const result = await chatSession.sendMessage({ message: prompt });
    return result.text || "<p>Error generating content.</p>";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const refineCoursePlan = async (feedback: string, currentContent?: string): Promise<string> => {
  if (!chatSession) {
    throw new Error("Session not initialized.");
  }

  let prompt = `Critique and Revision Request: The professor has provided the following feedback on the draft: "${feedback}". \n\nPlease rewrite the HTML course plan to incorporate this feedback while maintaining the overall structure.`;

  // If the user has manually edited the content, provide it as context
  if (currentContent) {
    prompt = `The user has manually edited the course plan. Here is the current version of the HTML content:\n\n${currentContent}\n\nCritique and Revision Request: The professor has provided the following feedback on this version: "${feedback}". \n\nPlease rewrite the HTML course plan to incorporate this feedback while maintaining the overall structure.`;
  }

  try {
    const result = await chatSession.sendMessage({ message: prompt });
    return result.text || "<p>Error refining content.</p>";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const resetSession = () => {
  chatSession = null;
};