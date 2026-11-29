# PROJET 90

Application de suivi de recomposition physique : entraînement (minuteur de repos, séries à cocher), journal alimentaire avec macros automatiques, liste de courses et budget.

Stack : **Next.js 14** (App Router) · **Supabase** (auth + base de données) · **Tailwind CSS** · déployé sur **Vercel**.

Application **multi-utilisateur** : chacun crée son compte, construit son propre
programme et ne voit que ses données.

## Fonctionnalités

- **Aujourd'hui** : poids, résumé nutrition du jour, avancement de la séance.
- **Nutrition** : recherche d'aliment → macros calculées automatiquement (kcal / protéines / glucides / lipides), suivi vs quotas journaliers, repas (petit-déj, déjeuner, dîner, collation), aliments perso.
- **Séance** : programme PROJET 90 (split lun/mar/mer/sam), cases à cocher par série, minuteur de repos avec bip + vibration.
- **Courses** : liste avec catégories, cases à cocher, suggestions rapides.
- **Budget** : prix par article, total prévu / acheté / reste.
- **Programme** : chaque utilisateur crée ses séances et ses exercices (séries, reps, repos), ou part d'un modèle qu'il adapte ensuite.
- **Profil** : suivi du poids et de la masse grasse, objectifs nutritionnels modifiables, prénom affiché.
- **Coach** : suivi des athlètes (poids, séries de la semaine, macros du jour).

Données synchronisées dans le cloud (Supabase) et protégées par utilisateur (RLS) : accessibles sur téléphone et ordinateur.

## Coaching

Chaque profil possède un **code coach** à 6 caractères. Pour être suivi par quelqu'un,
c'est l'**athlète** qui saisit le code de son coach depuis son profil : le consentement
vient toujours de la personne dont les données sont lues, jamais du coach. L'accès est
en **lecture seule** et révocable des deux côtés à tout moment.

Cette règle est appliquée par la base de données, pas seulement par l'interface :
seul un athlète peut créer un lien le concernant (politique RLS en insertion), et
aucune politique n'autorise un coach à écrire dans les données d'un autre utilisateur.

## Configuration

Les clés Supabase (URL + clé publishable/anon) sont publiques par conception (protégées par RLS). Elles sont dans `lib/config.ts`, et peuvent être surchargées par variables d'environnement :

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

Schéma de base de données : `db/schema_p90.sql` (tables de base), puis
`db/schema_multi_user.sql` (programmes personnalisés et coaching).

## Développement

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
