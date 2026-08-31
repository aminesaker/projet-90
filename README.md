# PROJET 90

Application de suivi de recomposition physique : entraînement (minuteur de repos, séries à cocher), journal alimentaire avec macros automatiques, liste de courses et budget.

Stack : **Next.js 14** (App Router) · **Supabase** (auth + base de données) · **Tailwind CSS** · déployé sur **Vercel**.

## Fonctionnalités

- **Aujourd'hui** : poids, résumé nutrition du jour, avancement de la séance.
- **Nutrition** : recherche d'aliment → macros calculées automatiquement (kcal / protéines / glucides / lipides), suivi vs quotas journaliers, repas (petit-déj, déjeuner, dîner, collation), aliments perso.
- **Séance** : programme PROJET 90 (split lun/mar/mer/sam), cases à cocher par série, minuteur de repos avec bip + vibration.
- **Courses** : liste avec catégories, cases à cocher, suggestions rapides.
- **Budget** : prix par article, total prévu / acheté / reste.
- **Profil** : suivi du poids et de la masse grasse, objectifs nutritionnels modifiables.

Données synchronisées dans le cloud (Supabase) et protégées par utilisateur (RLS) : accessibles sur téléphone et ordinateur.

## Configuration

Les clés Supabase (URL + clé publishable/anon) sont publiques par conception (protégées par RLS). Elles sont dans `lib/config.ts`, et peuvent être surchargées par variables d'environnement :

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

Le schéma de base de données se trouve dans `db/schema.sql`.

## Développement

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
