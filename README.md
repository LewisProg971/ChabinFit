# ChabinFit

PWA d'entraînement à domicile. Les programmes, séances, exercices et objectifs de durée sont modifiables. L'historique est conservé localement sur l'appareil via IndexedDB et peut être exporté en JSON.

Deux programmes sont proposés au départ : **Fondations maison** (3 jours, 60 min) et **Reprise progressive** (2 jours, 45 min). Le second programme est ajouté une seule fois aux profils créés avant son arrivée, sans modifier le programme actif ni l'historique. Chaque programme reste personnalisable ou supprimable.

Les dix exercices fournis ont des photos réalistes dans `public/exercises/`, incluses dans le cache hors ligne. Une photo personnelle peut être ajoutée à un nouvel exercice depuis les réglages ; elle reste dans la base locale et dans les sauvegardes exportées.

## Développement

```bash
npm install
npm run dev
```

## Production et Cloudflare Pages

```bash
npm run build
```

Dans Cloudflare Pages : commande de build `npm run build`, dossier de sortie `dist`, framework `Vite`. Le site doit être servi en HTTPS pour l'installation PWA. Aucun serveur ni clé API n'est nécessaire pour cette version.

Les données sont propres au navigateur et à l'installation utilisée. Exporter régulièrement une sauvegarde dans les réglages ; l'import permet de la restaurer sur un autre appareil.
