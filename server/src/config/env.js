import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  supabase: {
    url: process.env.SUPABASE_URL || '',
    secretKey: process.env.SUPABASE_SECRET_KEY || '',
  },
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  similarityThreshold: process.env.SIMILARITY_THRESHOLD
    ? parseFloat(process.env.SIMILARITY_THRESHOLD)
    : 0.63,
};
