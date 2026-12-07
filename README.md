# ChabinFit

PWA d'entraînement à domicile. Les programmes, séances, exercices et objectifs de durée sont modifiables. L'historique est conservé localement sur l'appareil via IndexedDB et peut être exporté en JSON.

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
