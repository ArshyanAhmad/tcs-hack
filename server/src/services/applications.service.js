import { supabase } from '../config/supabase.js';
import { config } from '../config/env.js';
import * as aiService from './ai.service.js';

export const getAllApplications = async () => {
  const { data, error } = await supabase
    .from('ai_applications')
    .select('id, title, branch, description, ai_technique, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data;
};

export const createApplication = async ({
  title,
  branch,
  description,
  ai_technique,
}) => {
  // Combine title, branch, and description to embed
  const textToEmbed = `${title}. Engineering Branch: ${branch}. Industrial AI Technique: ${ai_technique}. Description: ${description}`;
  const embedding = await aiService.embed(textToEmbed, 'RETRIEVAL_DOCUMENT');

  const { data, error } = await supabase
    .from('ai_applications')
    .insert([
      {
        title,
        branch,
        description,
        ai_technique,
        embedding,
      },
    ])
    .select('id, title, branch, description, ai_technique, created_at')
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const searchApplications = async ({ branch, topic }) => {
  // 1. Embed topic using RETRIEVAL_QUERY
  const queryEmbedding = await aiService.embed(topic, 'RETRIEVAL_QUERY');

  // 2. Fetch all applications including their embeddings
  const { data: apps, error } = await supabase
    .from('ai_applications')
    .select('*');

  if (error) {
    throw error;
  }

  if (!apps || apps.length === 0) {
    return {
      matched: false,
      message: 'No good match found in our knowledge base',
      matches: [],
    };
  }

  // 3. Compute cosine similarity for each application
  const scoredApps = [];
  for (const app of apps) {
    let appVector = app.embedding;
    // In case embedding is stringified json
    if (typeof appVector === 'string') {
      try {
        appVector = JSON.parse(appVector);
      } catch {
        appVector = null;
      }
    }

    if (!appVector || !Array.isArray(appVector)) {
      continue;
    }

    const rawScore = aiService.cosineSimilarity(queryEmbedding, appVector);

    // Give a small boost to same-branch applications (+0.05)
    const isSameBranch =
      branch &&
      app.branch &&
      app.branch.trim().toLowerCase() === branch.trim().toLowerCase();
    const boostedScore = isSameBranch ? rawScore + 0.05 : rawScore;

    scoredApps.push({
      id: app.id,
      title: app.title,
      branch: app.branch,
      description: app.description,
      ai_technique: app.ai_technique,
      score: Math.min(1, Math.max(0, boostedScore)),
      raw_score: rawScore,
    });
  }

  // 4. Sort descending by score and take top 3
  scoredApps.sort((a, b) => b.score - a.score);
  const top3 = scoredApps.slice(0, 3);

  const bestScore = top3.length > 0 ? top3[0].score : 0;
  const threshold = config.similarityThreshold;

  // 5. Check threshold
  if (bestScore < threshold) {
    return {
      matched: false,
      message: 'No good match found in our knowledge base',
      best_score: bestScore,
      threshold,
      matches: top3,
    };
  }

  // 6. Call LLM for explanation and project ideas
  const explanationResult = await aiService.explain(topic, branch, top3);

  return {
    matched: true,
    best_score: bestScore,
    threshold,
    matches: top3,
    explanation: explanationResult ? explanationResult.link_explanation : null,
    project_ideas: explanationResult ? explanationResult.project_ideas : [],
  };
};
