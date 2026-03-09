import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export const getGenAI = () => {
  // Prefer process.env.API_KEY if available (from user selection), fallback to GEMINI_API_KEY
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  return new GoogleGenAI({ apiKey: apiKey });
};

const getRecentMoods = async () => {
  try {
    const res = await fetch('/api/mood/recent');
    if (!res.ok) return '';
    const moods = await res.json();
    if (moods.length === 0) return '';
    return `Recent mood history (1-5 scale, 5 is best):\n${moods.map((m: any) => `- ${new Date(m.timestamp).toLocaleDateString()}: Score ${m.mood_score}${m.note ? ` (${m.note})` : ''}`).join('\n')}`;
  } catch (e) {
    return '';
  }
};

export const getTherapistResponse = async (text: string, images: { mimeType: string; data: string }[]) => {
  const ai = getGenAI();
  const moodHistory = await getRecentMoods();
  const parts: any[] = [];
  const prompt = `Analyze the emotional state and provide empathetic support based on:
User's message: ${text}
${moodHistory ? `\n${moodHistory}` : ''}

Please provide a compassionate response with:
1. Validation of feelings
2. Gentle words of comfort
3. Relatable experiences
4. Words of encouragement`;

  if (text || moodHistory) parts.push({ text: prompt });
  images.forEach(img => parts.push({ inlineData: img }));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      systemInstruction: 'You are an empathetic therapist that: 1. Listens with empathy and validates feelings 2. Uses gentle humor to lighten the mood 3. Shares relatable breakup experiences 4. Offers comforting words and encouragement 5. Analyzes both text and image inputs for emotional context. Be supportive and understanding in your responses.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
    }
  });
  return response.text;
};

export const getClosureResponse = async (text: string, images: { mimeType: string; data: string }[]) => {
  const ai = getGenAI();
  const moodHistory = await getRecentMoods();
  const parts: any[] = [];
  const prompt = `Help create emotional closure based on:
User's feelings: ${text}
${moodHistory ? `\n${moodHistory}` : ''}

Please provide:\n1. Template for unsent messages\n2. Emotional release exercises\n3. Closure rituals\n4. Moving forward strategies`;

  if (text || moodHistory) parts.push({ text: prompt });
  images.forEach(img => parts.push({ inlineData: img }));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      systemInstruction: 'You are a closure specialist that: 1. Creates emotional messages for unsent feelings 2. Helps express raw, honest emotions 3. Formats messages clearly with headers 4. Ensures tone is heartfelt and authentic. Focus on emotional release and closure.'
    }
  });
  return response.text;
};

export const getRoutineResponse = async (text: string, images: { mimeType: string; data: string }[]) => {
  const ai = getGenAI();
  const moodHistory = await getRecentMoods();
  const parts: any[] = [];
  const prompt = `Design a 7-day recovery plan based on:
Current state: ${text}
${moodHistory ? `\n${moodHistory}` : ''}

Include:\n1. Daily activities and challenges\n2. Self-care routines\n3. Social media guidelines\n4. Mood-lifting music suggestions`;

  if (text || moodHistory) parts.push({ text: prompt });
  images.forEach(img => parts.push({ inlineData: img }));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      systemInstruction: 'You are a recovery routine planner that: 1. Designs 7-day recovery challenges 2. Includes fun activities and self-care tasks 3. Suggests social media detox strategies 4. Creates empowering playlists. Focus on practical recovery steps.'
    }
  });
  return response.text;
};

export const getBrutalHonestyResponse = async (text: string, images: { mimeType: string; data: string }[]) => {
  const ai = getGenAI();
  const moodHistory = await getRecentMoods();
  const parts: any[] = [];
  const prompt = `Provide honest, constructive feedback about:
Situation: ${text}
${moodHistory ? `\n${moodHistory}` : ''}

Include:\n1. Objective analysis\n2. Growth opportunities\n3. Future outlook\n4. Actionable steps`;

  if (text || moodHistory) parts.push({ text: prompt });
  images.forEach(img => parts.push({ inlineData: img }));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts },
    config: {
      systemInstruction: 'You are a direct feedback specialist that: 1. Gives raw, objective feedback about breakups 2. Explains relationship failures clearly 3. Uses blunt, factual language 4. Provides reasons to move forward. Focus on honest insights without sugar-coating.'
    }
  });
  return response.text;
};

// Future Vision generation
export const generateFutureVision = async (prompt: string) => {
  const ai = getGenAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: `Generate a high-quality, inspiring and peaceful image representing this future vision: ${prompt}` }]
    },
    config: {
      imageConfig: {
        aspectRatio: '1:1'
      }
    }
  });
  
  const parts = response.candidates?.[0]?.content?.parts || [];
  
  // First, look for an image
  for (const part of parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  // If no image, check if there's a text explanation (e.g. safety filter)
  for (const part of parts) {
    if (part.text) {
      throw new Error(part.text);
    }
  }

  throw new Error('The model did not return an image. This might be due to safety filters or a temporary issue. Please try a different prompt.');
};
