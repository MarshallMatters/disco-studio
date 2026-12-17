# Disco Studio

A warm, vinyl-lounge discography listening checklist, scoring archive, and stats studio built with **React**, **Vite**, **Tailwind CSS**, **Recharts**, **Firebase**, and **Netlify Functions**.

## Folder Structure
```text
disco-studio/
├── netlify/
│   └── functions/
│       └── lookup.mjs      # On-demand iTunes Search API proxy (no API key needed)
├── public/
│   └── favicon.svg         # Disco Studio logo icon
├── src/
│   ├── App.jsx             # Main app (Vinyl Lounge UI, flurry banner, checklist, stats)
│   ├── firebase.js         # Firebase Auth & Firestore config
│   ├── index.css           # Tailwind + custom floating note animations
│   └── main.jsx            # Entry point
├── .env.example            # Copy to .env and add your Firebase keys
├── .gitignore
├── index.html
├── netlify.toml            # Netlify build + SPA redirect + functions config
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

## Deploy to GitHub & Netlify
1. Unzip `disco-studio.zip` and push the folder contents to a new GitHub repository.
2. In **Netlify**, click **Add new site → Import an existing project** and select the repo.
   - Build command: `npm run build` (auto-detected from `netlify.toml`)
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`
3. *(Optional for cross-device sync)* Create a Firebase project, enable **Authentication** (Anonymous + Google) and **Firestore Database**, then add the variables from `.env.example` inside **Netlify → Site configuration → Environment variables**.
   - Without Firebase keys set, the app runs seamlessly using `localStorage`.
