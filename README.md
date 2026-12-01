# Weather Intelligence

A responsive React, Vite, and TypeScript weather intelligence dashboard built with Tailwind CSS and Recharts. It fetches live meteorological data directly from the public **Open-Meteo Geocoding** and **Open-Meteo Forecast** APIs with zero API keys, secrets, or backend proxy requirements.

## Features

- **Live City Search & Quick Select**: Search any global city via the Open-Meteo Geocoding API, switch between preset cities (**Chennai**, **London**), and toggle between **°C** and **°F**.
- **Robust States & Validation**: Smooth layout-matched loading skeletons and a clear `"City not found"` alert banner with quick recovery actions for invalid city inputs.
- **Current Weather Telemetry**: Displays temperature, today's high/low, feels-like temperature, relative humidity, wind speed and compass direction, surface pressure, local observation time, and WMO condition icons.
- **Rule-Based Planning Recommendations**: Evaluates live observations and daily peaks to generate actionable guidance for:
  - **Umbrella & Rain Gear** (precipitation probability, daily rainfall sum, and active precipitation codes)
  - **Hydration & Thermal Comfort** (apparent temperature, peak heat index, and humidity)
  - **Outdoor & Weather Alerts** (UV index peak, wind gusts, and severe weather codes)
- **7-Day Forecast & Interactive Chart**: Synchronized 7-day daily cards and a Recharts dual-axis `ComposedChart` comparing High/Low temperatures against Rain Chance (%) or Rainfall Volume (mm).

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4
- **Charts**: Recharts
- **Icons**: Lucide React
- **Weather Data**: [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) & [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs)

## Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server** (runs on `http://localhost:3000`):
   ```bash
   npm run dev
   ```

3. **Type-check and build for production** (outputs static bundle to `dist/`):
   ```bash
   npm run lint
   npm run build
   ```

4. **Preview the production build locally**:
   ```bash
   npm run preview
   ```

## SPA Routing for Cloudflare Pages

`public/_redirects` is included with the rule:

```text
/* /index.html 200
```

During `npm run build`, Vite automatically copies `public/_redirects` into `dist/_redirects` so Cloudflare Pages serves `index.html` cleanly for all client-side routes.

## Deploying to GitHub & Cloudflare Pages

### 1. Push the Project to GitHub

1. Create a new repository on [GitHub](https://github.com/new) (for example, `weather-intelligence`).
2. Initialize Git (if not already initialized) and push your code:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Weather Intelligence app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/weather-intelligence.git
   git push -u origin main
   ```

### 2. Deploy on Cloudflare Pages

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and navigate to **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**.
2. Select your GitHub account and choose the `weather-intelligence` repository.
3. Configure the build settings:
   - **Production branch**: `main`
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. **Environment variables**: None required. Leave environment variables empty (zero API keys or secrets are needed).
5. Click **Save and Deploy**.

Cloudflare Pages will install dependencies, run `npm run build`, publish the `dist/` directory (including `dist/_redirects`), and automatically redeploy whenever you push new commits to `main`.
