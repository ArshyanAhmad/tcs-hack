import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { config } from '../config/env.js';

let aiInstance = null;

const getAIClient = () => {
  if (!aiInstance) {
    if (!config.geminiApiKey) {
      throw new Error(
        'Missing Gemini API key: GEMINI_API_KEY must be set in your environment.'
      );
    }
    aiInstance = new GoogleGenAI({ apiKey: config.geminiApiKey });
  }
  return aiInstance;
};

export const embed = async (text, taskType = 'RETRIEVAL_DOCUMENT') => {
  const ai = getAIClient();
  const response = await ai.models.embedContent({
    model: 'gemini-embedding-001',
    contents: text,
    config: {
      taskType,
    },
  });

  const embeddingObj = response.embeddings?.[0] || response.embedding;
  if (!embeddingObj || !embeddingObj.values) {
    throw new Error('Failed to retrieve embedding vector from Gemini API.');
  }

  return embeddingObj.values;
};

export const embedBatch = async (texts, taskType = 'RETRIEVAL_DOCUMENT') => {
  if (!texts || texts.length === 0) return [];
  const ai = getAIClient();
  const response = await ai.models.embedContent({
    model: 'gemini-embedding-001',
    contents: texts,
    config: {
      taskType,
    },
  });

  if (!response.embeddings || response.embeddings.length === 0) {
    throw new Error('Failed to retrieve batch embeddings from Gemini API.');
  }

  return response.embeddings.map((e) => e.values);
};

export const cosineSimilarity = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

const explanationSchema = z.object({
  link_explanation: z.string(),
  project_ideas: z.array(
    z.object({
      title: z.string(),
      difficulty: z.string(),
      tools: z.string(),
    })
  ),
});

export const explain = async (topic, branch, matches) => {
  try {
    const ai = getAIClient();

    const matchesContext = matches
      .map(
        (m, idx) =>
          `[Application ${idx + 1}] Title: ${m.title}\nBranch: ${
            m.branch
          }\nAI Technique: ${m.ai_technique}\nDescription: ${m.description}`
      )
      .join('\n\n');

    const prompt = `You are an AI assistant connecting an engineering student's syllabus topic to real-world industrial AI applications.

Student's Branch: ${branch}
Syllabus Topic: ${topic}

Matched Industrial AI Applications from Database:
${matchesContext}

CRITICAL RULES:
1. Use ONLY the supplied application data above. Do NOT invent facts or claim applications that are not supported by the provided data.
2. Clearly explain the connection between the syllabus topic principles and these specific industrial applications.
3. Suggest 2 to 3 practical, buildable project ideas appropriate for an engineering student.
4. Output MUST be valid JSON adhering strictly to this format:
{
  "link_explanation": "Detailed explanation of the link between the syllabus topic and the industrial AI applications...",
  "project_ideas": [
    {
      "title": "Project Title",
      "difficulty": "Beginner | Intermediate | Advanced",
      "tools": "e.g. Python, Scikit-learn, Arduino, etc."
    }
  ]
}`;

    // Prefer gemini-3.5-flash-lite, fallback to gemini-2.5-flash or gemini-3.5-flash
    let rawText = '';
    const candidateModels = [
      'gemini-3.5-flash-lite',
      'gemini-2.5-flash',
      'gemini-3.5-flash',
    ];

    for (const model of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });
        rawText = response.text || '';
        if (rawText) break;
      } catch (e) {
        console.warn(`Model ${model} failed, attempting next if available...`, e.message);
      }
    }

    if (!rawText) {
      return null;
    }

    // Strip markdown codeblocks if returned
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsedJson = JSON.parse(cleaned);
    const validated = explanationSchema.parse(parsedJson);
    return validated;
  } catch (error) {
    console.error('LLM explain call failed:', error.message);
    return null;
  }
};
