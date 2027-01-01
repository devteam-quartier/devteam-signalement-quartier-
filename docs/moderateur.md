# Espace modérateur

## Démarrage
1. Créer un compte normal depuis `/register`.
2. Lui donner le rôle : `cd backend && node scripts/definirRole.js email@exemple.dz MODERATEUR`
   (avec Docker : `docker compose exec backend node scripts/definirRole.js email@exemple.dz MODERATEUR`).
3. Se connecter : redirection vers `/moderateur`.

## Base Neon
Mettre dans `.env` : `DATABASE_URL=postgresql://USER:MDP@HOTE.neon.tech/BASE?sslmode=require`
Si la base Neon est vide, importer une fois le schéma : `psql "<DATABASE_URL>" -f database/init.sql`
(client psql 17 recommandé).

## Variables facultatives (backend)
| Variable | Défaut | Rôle |
|---|---|---|
| `RAYON_DOUBLONS` | 200 | rayon de détection des doublons (mètres) |
| `MOTS_INTERDITS` | vide | mots ajoutés à la liste, séparés par des virgules |

Avec Docker Compose, les ajouter aussi dans `environment` du service `backend`.

## Choix techniques (schéma de base inchangé)
| Besoin | Stockage |
|---|---|
| Journal de modération | `notification`, type `JOURNAL` (+ `moderation`, `historique_statut`) |
| Contenus dénoncés | `notification`, type `DENONCIATION` (texte JSON) |
| Commentaire masqué | `commentaire.type_commentaire = 'INTERNE'` |
| Doublons | `signalement_similaire` |

## Limites connues
- Visages et plaques : vérification visuelle par le modérateur, sans détection automatique.
- Urgence : calculée (plus de 48 h, eau/assainissement ou mot « danger »).
- Précisions : le citoyen répond par un commentaire sur son signalement.

## Un seul modérateur
`definirRole.js <email> MODERATEUR` rétrograde automatiquement les autres modérateurs en citoyens.
Vérification dans Neon (SQL Editor) :
```sql
SELECT u.email FROM utilisateur u JOIN role r USING (id_role) WHERE r.nom_role = 'MODERATEUR';
```

## Suppression
La suppression d'un signalement efface ses lignes dans la base (photo, localisation, commentaires,
soutiens, historique de statut, modération). La trace reste dans le journal (`notification`, type `JOURNAL`).
