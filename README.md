# ChabinFit

PWA d'entraînement à domicile. Les programmes, séances, exercices et objectifs de durée sont modifiables. L'historique est conservé localement sur l'appareil via IndexedDB et peut être exporté en JSON.

Trois programmes sont proposés au départ : **Fondations maison** (3 jours, 60 min), **Reprise progressive** (2 jours, 45 min) et **Prépa armée · sans matériel** (3 jours, 35 min). Le troisième prépare le souffle, le dos et la chaise de Killy sans haltères, tapis, vélo, barre ou poulie. La course sur place ne reproduit pas le Luc Léger sur 20 m et le balayage dorsal ne remplace pas les tractions : ces épreuves doivent être essayées dans les conditions réelles dès qu'elles sont accessibles. Les nouveaux programmes sont ajoutés une seule fois aux profils existants sans modifier le programme actif ni l'historique. Chacun reste personnalisable ou supprimable.

Les exercices fournis ont des photos réalistes dans `public/exercises/`, incluses dans le cache hors ligne. Une photo personnelle peut être ajoutée à un nouvel exercice depuis les réglages ; elle reste dans la base locale et dans les sauvegardes exportées.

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
