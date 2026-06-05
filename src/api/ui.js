// Responsabilité unique : tout ce qui touche au DOM.

import { CATEGORIES } from './config.js';

// Badge de catégorie 

function buildCategoryBadge(idea) {
    const label  = CATEGORIES[idea.category] ?? idea.category;
    const isIA   = idea.category_source === 'ia';
    const style  = isIA ? 'background:#ede9fe;color:#5b21b6;' : '';
    const suffix = isIA ? ' <span style="font-size:10px;opacity:0.75">IA</span>' : '';

    return `<span class="inline-block px-3 py-1 rounded-full text-sm font-medium mb-4" style="${style}">${label}${suffix}</span>`;
}

// Rendu de la liste

export function renderIdeas(ideas, { onEdit, onDelete }) {
    const container = document.getElementById('ideas-container');
    container.innerHTML = '';

    if (ideas.length === 0) {
        container.innerHTML = `<p>Aucune idée pour l'instant</p>`;
        return;
    }

    ideas.forEach(idea => {
        const dateAffichage = new Date(idea.created_at).toLocaleDateString('fr-FR', {
            day: '2-digit', month: 'short', year: 'numeric',
        });

        const card = document.createElement('div');
        card.className = 'bg-white rounded-2xl border-t-4 p-5 shadow-sm border-t-green-700';
        card.innerHTML = `
            ${buildCategoryBadge(idea)}
            <h3 class="text-xl font-bold text-slate-800 leading-tight mb-4">${idea.title}</h3>
            <p class="text-slate-500 leading-relaxed mb-6">${idea.description}</p>
            <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span class="text-sm text-slate-400">${dateAffichage}</span>
                <div class="flex gap-3">
                    <button data-action="edit" data-id="${idea.id}" class="border border-green-300 text-green-700 px-4 py-2 rounded-xl hover:bg-green-50 transition">Modifier</button>
                    <button data-action="delete" data-id="${idea.id}" class="border border-red-300 text-red-500 px-4 py-2 rounded-xl hover:bg-red-50 transition">Supprimer</button>
                </div>
            </div>
        `;

        card.querySelector('[data-action="edit"]').addEventListener('click', () => onEdit(idea.id));
        card.querySelector('[data-action="delete"]').addEventListener('click', () => onDelete(idea.id));

        container.appendChild(card);
    });
}


/** Pré-remplit le formulaire avec les données d'une idée existante. */
export function fillForm(idea) {
    document.getElementById('titre').value = idea.title;
    document.getElementById('categorie').value = idea.category;
    document.getElementById('description').value = idea.description;
    setSubmitLabel('edit');
}

/** Remet le formulaire à zéro. */
export function resetForm() {
    document.getElementById('xalaat-form').reset();
    setSubmitLabel('submit');
}

// État du bouton de soumission

const SUBMIT_LABELS = {
    submit: '<i class="fa-solid fa-share fa-lg"></i> Soumettre mon idée',
    edit: '<i class="fa-solid fa-pen fa-lg"></i> Modifier',
    loading: '<i class="fa-solid fa-spinner fa-spin fa-lg"></i> Catégorisation IA...',
};

export function setSubmitLabel(state) {
    const btn = document.getElementById('submit-btn');
    btn.disabled = state === 'loading';
    btn.innerHTML = SUBMIT_LABELS[state] ?? SUBMIT_LABELS.submit;
}
