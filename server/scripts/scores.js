import dotenv from 'dotenv';
dotenv.config();

import { supabase } from '../src/config/supabase.js';
import { config } from '../src/config/env.js';
import * as aiService from '../src/services/ai.service.js';

async function main() {
  const args = process.argv.slice(2);
  const topic = args[0];

  if (!topic) {
    console.log('Usage: npm run scores -- "<syllabus topic>" [optional_branch]');
    console.log('Example: npm run scores -- "Heat Transfer" Mechanical');
    process.exit(1);
  }

  const branch = args[1] || '';

  console.log(`\nEvaluating Topic: "${topic}" ${branch ? `(Branch: ${branch})` : ''}`);
  console.log(`Current SIMILARITY_THRESHOLD: ${config.similarityThreshold}\n`);

  console.log('Generating embedding for query...');
  const queryEmbedding = await aiService.embed(topic, 'RETRIEVAL_QUERY');

  const { data: apps, error } = await supabase.from('ai_applications').select('*');

  if (error) {
    console.error('Database query error:', error);
    process.exit(1);
  }

  const scored = [];
  for (const app of apps || []) {
    let appVector = app.embedding;
    if (typeof appVector === 'string') {
      try {
        appVector = JSON.parse(appVector);
      } catch {
        appVector = null;
      }
    }

    if (!appVector || !Array.isArray(appVector)) continue;

    const rawScore = aiService.cosineSimilarity(queryEmbedding, appVector);
    const isSameBranch =
      branch &&
      app.branch &&
      app.branch.trim().toLowerCase() === branch.trim().toLowerCase();
    const boostedScore = isSameBranch ? rawScore + 0.05 : rawScore;

    scored.push({
      title: app.title,
      branch: app.branch,
      ai_technique: app.ai_technique,
      rawScore: rawScore.toFixed(4),
      boostedScore: boostedScore.toFixed(4),
      scoreVal: boostedScore,
    });
  }

  scored.sort((a, b) => b.scoreVal - a.scoreVal);

  console.log('=== TOP 5 MATCHES ===');
  scored.slice(0, 5).forEach((item, idx) => {
    const isAbove = item.scoreVal >= config.similarityThreshold;
    const marker = isAbove ? '✅ [PASS]' : '❌ [FAIL]';
    console.log(
      `${idx + 1}. ${marker} Boosted: ${item.boostedScore} (Raw: ${item.rawScore}) | [${item.branch}] ${item.title}`
    );
  });
  console.log('=====================\n');
}

main().catch((err) => {
  console.error('Scores error:', err);
  process.exit(1);
});
