import { createClient } from '@supabase/supabase-js';
import { config } from './env.js';

const getClient = () => {
  const { url, secretKey } = config.supabase;
  if (!url || !secretKey) {
    throw new Error(
      'Missing Supabase credentials: SUPABASE_URL and SUPABASE_SECRET_KEY must be set in your environment.'
    );
  }
  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
    },
  });
};

let instance = null;

export const supabase = new Proxy(
  {},
  {
    get(_target, prop) {
      if (!instance) {
        instance = getClient();
      }
      const val = instance[prop];
      return typeof val === 'function' ? val.bind(instance) : val;
    },
  }
);

export default supabase;
