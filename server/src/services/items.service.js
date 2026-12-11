import { supabase } from '../config/supabase.js';

export const getAllItems = async ({ search } = {}) => {
  let query = supabase
    .from('items')
    .select('*')
    .order('created_at', { ascending: false });

  if (search && search.trim()) {
    query = query.ilike('title', `%${search.trim()}%`);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return data;
};

export const getItemById = async (id) => {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
};

export const createItem = async ({ title, description, status }) => {
  const payload = {
    title,
    description: description ?? null,
    status: status || 'active',
  };

  const { data, error } = await supabase
    .from('items')
    .insert([payload])
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const updateItem = async (id, updateFields) => {
  const { data, error } = await supabase
    .from('items')
    .update(updateFields)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
};

export const deleteItem = async (id) => {
  const { data, error } = await supabase
    .from('items')
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
};
