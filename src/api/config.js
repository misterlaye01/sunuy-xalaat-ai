// Toutes les constantes de l'application. Aucune logique ici.

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const OPENROUTER_URL = import.meta.env.VITE_OPENROUTER_URL;
export const OPENROUTER_MODEL = import.meta.env.VITE_OPENROUTER_MODEL
export const OPENROUTER_KEY = import.meta.env.VITE_OPENROUTER_KEY

export const CATEGORIES = {
    pedagogie: 'Pédagogie',
    evenement: 'Événement',
    cadre_vie: 'Cadre de vie',
    amelioration_technique: 'Amélioration technique',
    autre: 'Autre',
};

export const VALID_CATEGORIES = Object.keys(CATEGORIES);
