// Responsabilité unique : interroger l'IA pour détecter une catégorie.

import { OPENROUTER_URL, OPENROUTER_MODEL, OPENROUTER_KEY, VALID_CATEGORIES } from './config.js';

function buildPrompt(titre, description) {
    return `Tu es un classificateur d'idées. Ton seul rôle est d'analyser un titre et une description, puis d'assigner la catégorie la plus pertinente parmi une liste stricte.

CATÉGORIES AUTORISÉES (valeurs exactes à retourner) :
- "pedagogie"
- "evenement"
- "cadre_vie"
- "amelioration_technique"
- "autre"

RÈGLES ABSOLUES :
1. Tu dois TOUJOURS retourner exactement une de ces 5 valeurs, sans exception.
2. Si le contenu est ambigu, choisis la catégorie la plus probable.
3. Ta réponse doit être UNIQUEMENT du JSON valide, sans texte avant ni après.
4. N'invente JAMAIS une nouvelle catégorie.

FORMAT DE RÉPONSE (strict) :
{"categorie": "<valeur exacte parmi les 5>"}

---
TITRE : ${titre}
DESCRIPTION : ${description}`;
}

export async function detectCategory(titre, description) {
    try {
        const response = await fetch(OPENROUTER_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENROUTER_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: OPENROUTER_MODEL,
                messages: [{ role: 'user', content: buildPrompt(titre, description) }],
                temperature: 0,
            }),
        });

        if (!response.ok) throw new Error(`OpenRouter HTTP ${response.status}`);

        const data     = await response.json();
        const text    = data.choices[0].message.content?.trim() ?? '';
        const cleanedText   = text.replace(/```json|```/gi, '').trim();
        const parsed   = JSON.parse(cleanedText);
        const category = parsed?.categorie;

        // Correspondance exacte puis insensible à la casse
        if (VALID_CATEGORIES.includes(category)) return { category, source: 'ia' };

        const match = VALID_CATEGORIES.find(
            c => c.toLowerCase() === category?.toLowerCase()?.trim()
        );
        return match
            ? { category: match, source: 'ia' }
            : { category: 'autre', source: 'fallback' };

    } catch (err) {
        console.warn('[IA] Erreur de catégorisation :', err.message);
        return { category: 'autre', source: 'fallback' };
    }
}
