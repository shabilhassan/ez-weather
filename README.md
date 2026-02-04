# EZ Weather

A Next.js weather app with auto location (browser geolocation), city/country search, and real-time weather from [Open-Meteo](https://open-meteo.com/) (no API key required).

## Features

- **Auto location** – Uses browser geolocation to show weather for your current position
- **Search** – Search any city or country with autocomplete suggestions
- **Weather card** – Temperature, humidity, wind, weather description, and last updated time
- **Loading & error states** – Clear feedback during fetch and on failure
- **Recent searches** – Stored in `localStorage` for quick access

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Open-Meteo Geocoding + Weather APIs

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. **Push to GitHub**

   ```bash
   git init
   git add .
   git commit -m "Initial commit: EZ Weather app"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/ez-weather.git
   git push -u origin main
   ```

2. **Deploy on Vercel**

   - Go to [vercel.com](https://vercel.com) and sign in (with GitHub if you prefer)
   - Click **Add New Project**
   - Import your GitHub repo (`ez-weather` or your repo name)
   - Vercel will detect Next.js and use default settings
   - Click **Deploy**
   - Your app will be live at `https://your-project.vercel.app`

3. **Optional: Custom domain**

   - In your Vercel project → **Settings** → **Domains**
   - Add your custom domain

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── geocode/   # City search (Open-Meteo Geocoding)
│   │   └── weather/   # Weather by coordinates
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
└── lib/
    └── weather-api.ts
```

## License

MIT
