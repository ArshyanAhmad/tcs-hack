import dotenv from 'dotenv';
dotenv.config();

import { supabase } from '../src/config/supabase.js';
import * as aiService from '../src/services/ai.service.js';

const BATCH_SIZE = 15;

async function runEmbedAndDeduplicate() {
  console.log('--- Starting Embedding & Deduplication Process ---');

  // 1. Fetch all rows ordered by created_at ascending
  const { data: rows, error: fetchError } = await supabase
    .from('ai_applications')
    .select('id, title, branch, description, ai_technique, embedding, created_at')
    .order('created_at', { ascending: true });

  if (fetchError) {
    console.error('Error fetching applications:', fetchError);
    process.exit(1);
  }

  console.log(`Total rows currently in public.ai_applications: ${rows.length}`);

  // 2. Identify and remove any duplicates by title (keep the oldest)
  const seenTitles = new Map();
  const duplicateIds = [];

  for (const row of rows) {
    const normalizedTitle = row.title ? row.title.trim().toLowerCase() : '';
    if (!normalizedTitle) continue;

    if (seenTitles.has(normalizedTitle)) {
      duplicateIds.push({
        id: row.id,
        title: row.title,
        keptId: seenTitles.get(normalizedTitle).id,
      });
    } else {
      seenTitles.set(normalizedTitle, row);
    }
  }

  if (duplicateIds.length > 0) {
    console.log(`Found ${duplicateIds.length} duplicate row(s) to remove (keeping oldest):`);
    duplicateIds.forEach((d) => console.log(`  - Deleting ID: ${d.id} | Title: "${d.title}"`));

    const idsToDelete = duplicateIds.map((d) => d.id);
    const { error: deleteError } = await supabase
      .from('ai_applications')
      .delete()
      .in('id', idsToDelete);

    if (deleteError) {
      console.error('Error deleting duplicate rows:', deleteError);
      process.exit(1);
    }
    console.log(`Successfully removed ${duplicateIds.length} duplicate row(s).`);
  } else {
    console.log('No duplicate titles found.');
  }

  // 3. Re-fetch or filter rows that are missing embeddings
  const remainingRows = rows.filter((r) => !duplicateIds.some((d) => d.id === r.id));
  const missingEmbeddings = remainingRows.filter((row) => {
    if (!row.embedding) return true;
    if (Array.isArray(row.embedding) && row.embedding.length === 0) return true;
    if (typeof row.embedding === 'string') {
      try {
        const parsed = JSON.parse(row.embedding);
        return !Array.isArray(parsed) || parsed.length === 0;
      } catch {
        return true;
      }
    }
    return false;
  });

  console.log(`Rows needing vector embeddings: ${missingEmbeddings.length}`);

  if (missingEmbeddings.length === 0) {
    console.log('All remaining rows already have valid vector embeddings. Nothing to embed.');
    console.log('--- Process Finished Successfully ---');
    return;
  }

  // 4. Process missing embeddings in batches
  for (let i = 0; i < missingEmbeddings.length; i += BATCH_SIZE) {
    const batch = missingEmbeddings.slice(i, i + BATCH_SIZE);
    console.log(
      `Processing batch ${Math.floor(i / BATCH_SIZE) + 1} (${batch.length} row(s))...`
    );

    const textsToEmbed = batch.map(
      (app) =>
        `${app.title}. Engineering Branch: ${app.branch}. Industrial AI Technique: ${app.ai_technique}. Description: ${app.description}`
    );

    const vectors = await aiService.embedBatch(textsToEmbed, 'RETRIEVAL_DOCUMENT');

    for (let j = 0; j < batch.length; j++) {
      const app = batch[j];
      const vector = vectors[j];

      const { error: updateError } = await supabase
        .from('ai_applications')
        .update({ embedding: vector })
        .eq('id', app.id);

      if (updateError) {
        console.error(`Failed to save embedding for ID ${app.id} ("${app.title}"):`, updateError);
      }
    }
  }

  console.log('Successfully generated and saved all missing embeddings!');
  console.log('--- Process Finished Successfully ---');
}

runEmbedAndDeduplicate().catch((err) => {
  console.error('Fatal error in seed script:', err);
  process.exit(1);
});
