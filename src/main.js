// Pas de logique métier ici - uniquement des appels vers les modules.

import { fetchIdeas, createIdea, updateIdea, deleteIdea, subscribeToIdeas } from './api/supabase.js';
import { detectCategory } from './api/ia.js';
import { renderIdeas, fillForm, resetForm, setSubmitLabel } from './api/ui.js';
import { getFormValues } from './api/validation.js';


let ideas   = [];
let editingId = null; // null = création sinon ID de l'idée en cours d'édition

// Rendu filtré

function applyFilters() {
    const search   = document.getElementById('search-input').value.toLowerCase();
    const category = document.getElementById('filter-categorie').value;

    const filtered = ideas.filter(idea => {
        const matchSearch   = idea.title.toLowerCase().includes(search) || idea.description.toLowerCase().includes(search);
        const matchCategory = category === 'toutes' || idea.category === category;
        return matchSearch && matchCategory;
    });

    renderIdeas(filtered, { onEdit: handleEdit, onDelete: handleDelete });
}

// Chargement initial

async function loadIdeas() {
    try {
        ideas = await fetchIdeas();
        applyFilters();
    } catch (err) {
        console.error(err.message);
    }
}

// Soumission du formulaire

async function handleSubmit(e) {
    e.preventDefault();

    const values = getFormValues();
    if (!values) return alert('Remplissez tous les champs avant de continuer');

    const { title, category, description } = values;

    // Détection IA si aucune catégorie choisie manuellement
    let categorieFinale = category || 'autre';
    let categorieSource = category ? 'user' : 'fallback';

    if (!category) {
        setSubmitLabel('loading');
        const result    = await detectCategory(title, description);
        categorieFinale = result.category;
        categorieSource = result.source;
        document.getElementById('categorie').value = categorieFinale;
    }

    const payload = {
        title,
        description,
        category: categorieFinale,
        category_source: categorieSource,
    };

    try {
        if (editingId) {
            const updated = await updateIdea(editingId, payload);
            ideas = ideas.map(idea => idea.id === editingId ? updated : idea);
        } else {
            const created = await createIdea(payload);
            ideas.unshift(created);
        }
    } catch (err) {
        console.error(err.message);
        setSubmitLabel(editingId ? 'edit' : 'submit');
        return;
    }

    editingId = null;
    resetForm();
    applyFilters();
}

// Édition

function handleEdit(id) {
    const idea = ideas.find(i => i.id === id);
    if (!idea) return;

    editingId = id;
    fillForm(idea);
}

// Suppression

async function handleDelete(id) {
    try {
        await deleteIdea(id);
        ideas = ideas.filter(i => i.id !== id);
        applyFilters();
    } catch (err) {
        console.error(err.message);
    }
}

// Initialisation

window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('xalaat-form').addEventListener('submit', handleSubmit);
    document.getElementById('search-input').addEventListener('input', applyFilters);
    document.getElementById('filter-categorie').addEventListener('change', applyFilters);

    loadIdeas();
    subscribeToIdeas(loadIdeas); // Temps réel : recharge à chaque changement
});
