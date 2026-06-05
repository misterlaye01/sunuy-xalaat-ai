// Communication avec Supabase (CRUD + realtime).

import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

import { createClient } from "@supabase/supabase-js";

export const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/** Charge toutes les idées, triées par date décroissante. */
export async function fetchIdeas() {
    const { data, error } = await db
        .from('ideas')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw new Error(`[Supabase] fetchIdeas : ${error.message}`);
    return data;
}

/** Crée une nouvelle idée et retourne l'enregistrement créé. */
export async function createIdea(payload) {
    const { data, error } = await db
        .from('ideas')
        .insert(payload)
        .select()
        .single();

    if (error) throw new Error(`[Supabase] createIdea : ${error.message}`);
    return data;
}

/** Met à jour une idée existante et retourne l'enregistrement mis à jour. */
export async function updateIdea(id, payload) {
    const { data, error } = await db
        .from('ideas')
        .update(payload)
        .eq('id', id)
        .select()
        .single();

    if (error) throw new Error(`[Supabase] updateIdea : ${error.message}`);
    return data;
}

/** Supprime une idée par son ID. */
export async function deleteIdea(id) {
    const { error } = await db.from('ideas').delete().eq('id', id);
    if (error) throw new Error(`[Supabase] deleteIdea : ${error.message}`);
}

export function subscribeToIdeas(onChange) {
    db.channel('ideas-channel')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'ideas' }, onChange)
        .subscribe();
}
