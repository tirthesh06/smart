import { GoogleGenAI } from "@google/genai";
import { Student, UserRole, Assignment, LearningPath, PerformancePrediction, ProgressInsight, SubjectProgress, ActivitySuggestion } from '../types';

export const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const safeParseJson = <T>(jsonString: string | undefined | null): T | null => {
    if (!jsonString) return null;
    let textToParse = jsonString.trim();
    const markdownMatch = textToParse.match(/```(?:json)?\s*([\s\S]+?)\s*```/);
    if (markdownMatch && markdownMatch[1]) textToParse = markdownMatch[1].trim();
    try {
        return JSON.parse(textToParse);
    } catch (e) {
        console.error("AI Parse failure:", e);
        return null;
    }
};

/**
 * SIMPLIFIED DIRECT RESPONSE CHAT ENGINE
 * Removes complex multi-step reasoning in favor of direct, fast, and stable output.
 */
export const generateSmartChatStream = async (
  query: string,
  mode: 'Gemini' | 'ChatGPT' | 'ThickGPT' | 'QuickSolve' | 'ImageGen' | 'ChartGen',
  history: { role: 'user' | 'model', parts: { text: string }[] }[],
  attachments: { mimeType: string, data: string }[] = []
) => {
  const isImageRequest = mode === 'ImageGen' || query.toLowerCase().includes('generate image') || query.toLowerCase().includes('draw');
  const isChartRequest = mode === 'ChartGen' || query.toLowerCase().includes('show chart') || query.toLowerCase().includes('graph');

  // Simple, direct instructions based on mode
  const modeBrief = {
    'Gemini': 'Professional and balanced.',
    'ChatGPT': 'Structured and clear.',
    'ThickGPT': 'Detailed and technical.',
    'QuickSolve': 'Brief and direct.',
    'ImageGen': 'Focus on visual description.',
    'ChartGen': 'Focus on data representation.'
  };

  const systemPrompt = `You are a helpful educational assistant. 
Current Mode: ${mode} (${modeBrief[mode] || ''}).
Rules:
1. Answer the user's question directly and immediately.
2. If a chart is requested, use Markdown tables or ASCII formatting.
3. If an image is requested, describe it clearly; the visual model will generate it.
4. Always provide a text response. Never leave the response blank.
5. Keep the language simple and helpful for students.`;

  const modelName = isImageRequest ? 'gemini-2.5-flash-image' : 'gemini-3-flash-preview';
  const contents = [...history];
  const parts: any[] = [{ text: query }];
  
  attachments.forEach(att => {
    parts.push({ inlineData: { mimeType: att.mimeType, data: att.data } });
  });
  
  contents.push({ role: 'user', parts });

  return ai.models.generateContentStream({
    model: modelName,
    contents: contents,
    config: {
      systemInstruction: systemPrompt,
      ...(isImageRequest ? { imageConfig: { aspectRatio: "1:1" } } : {})
    }
  });
};

// Institutional verification logic remains isolated and stable
export const verifyFaceMatch = async (registeredImageUrl: string, liveImageUrl: string) => {
  try {
    const getMime = (url: string) => url.match(/data:([^;]+);/)?.[1] || 'image/jpeg';
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [
        { text: "Identity Verification. JSON: { \"isMatch\": boolean, \"matchPercentage\": number }." },
        { inlineData: { mimeType: getMime(registeredImageUrl), data: registeredImageUrl.split(',')[1] } },
        { inlineData: { mimeType: getMime(liveImageUrl), data: liveImageUrl.split(',')[1] } }
      ]},
      config: { responseMimeType: 'application/json' }
    });
    return safeParseJson<{ isMatch: boolean; matchPercentage: number; reason?: string }>(response.text);
  } catch (error) { return null; }
};

export const evaluateWorkWithAgent = async (subjectName: string, assignment: Assignment) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Evaluate: ${assignment.title}. JSON.`,
      config: { responseMimeType: 'application/json' }
    });
    return safeParseJson<{ score: number; feedback: string; strengths: string[]; improvements: string[] }>(response.text);
  } catch (error) { return null; }
};

export const predictStudentPerformance = async (student: Student) => {
    try {
      const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `Predict performance for ${student.name}. JSON.`,
          config: { responseMimeType: 'application/json' }
      });
      return safeParseJson<PerformancePrediction>(response.text);
    } catch (error) { return null; }
};

export const generateProgressInsights = async (progressData: SubjectProgress[], studentName: string) => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Insights for ${studentName}. JSON.`,
        config: { responseMimeType: 'application/json' }
      });
      return safeParseJson<ProgressInsight>(response.text);
    } catch (error) { return null; }
};

export const analyzeStudentEngagement = async (imageBase64: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [{ inlineData: { mimeType: 'image/jpeg', data: imageBase64 } }, { text: "Engagement scan. JSON." }] },
      config: { responseMimeType: 'application/json' }
    });
    return safeParseJson<{ status: 'Focused' | 'Losing Focus' | 'Sleeping' | 'Idle'; reason: string }>(response.text);
  } catch (error) { return null; }
};

export const verifyAttendanceAttempt = async (qrData: any) => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Verify QR. JSON: { "isVerified": boolean }.`,
        config: { responseMimeType: 'application/json' }
      });
      return safeParseJson<{ isVerified: boolean; reason?: string }>(response.text);
    } catch (error) { return null; }
};

export const generatePersonalizedLearningPath = async (student: Student) => {
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `7-day plan for ${student.name}. JSON.`,
        config: { responseMimeType: 'application/json' }
    });
    return safeParseJson<LearningPath>(response.text);
  } catch (error) { return null; }
};

export const generateStudentInitiatedLearningPath = async (formData: any, studentName: string) => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Custom 7-day plan for ${studentName}. JSON.`,
        config: { responseMimeType: 'application/json' }
    });
      return safeParseJson<LearningPath>(response.text);
    } catch (error) { return null; }
};

export const generateActivitySuggestions = async (student: Student) => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Extracurriculars for ${student.name}. JSON.`,
        config: { responseMimeType: 'application/json' }
      });
      return safeParseJson<ActivitySuggestion[]>(response.text);
    } catch (error) { return null; }
};
