// Fonctions de validation. Aucun effet de bord.

/** Retourne les champs du formulaire ou null si invalide. */
export function getFormValues() {
    const title       = document.getElementById('titre').value.trim();
    const category    = document.getElementById('categorie').value;
    const description = document.getElementById('description').value.trim();

    if (!title || !description) return null;

    return { title, category, description };
}
