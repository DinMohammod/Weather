# Weather App

A clean, responsive, glassmorphism-styled Weather App built with semantic HTML5, modern CSS3, and Vanilla JavaScript. It fetches real-time atmospheric conditions from the OpenWeatherMap Current Weather API and dynamically adapts its visual theme to match the weather.

## Key Features

- **Real-Time City Search**: Search any city worldwide by clicking **Search** or pressing **Enter**, with input validation and graceful error handling (`401`, `404`, `429`, and offline/network states).
- **Dynamic Weather Themes**: Smoothly transitions the background gradient based on current weather conditions and time of day (`Clear`, `Clouds`, `Rain`, `Thunderstorm`, `Snow`, `Mist/Haze`, and `Night`).
- **Detailed Weather Dashboard**: Displays city name, country code, city-local formatted date/time, OpenWeatherMap condition icon, current and "Feels like" temperatures, and a responsive 2×3 metrics grid (**Humidity**, **Wind Speed**, **Pressure**, **Visibility**, **Sunrise**, and **Sunset**).
- **Modern UI Controls & Layout**: Includes accessible UI markup and styling for a `°C / °F` temperature unit toggle, a **Use My Location** (GPS) button, and a **Recent Searches** chips bar, alongside dedicated loading, empty, and dismissible error states.
- **Responsive & Accessible**: Built for screens from `360px` mobile viewports up to desktop, with ARIA live regions, semantic landmarks, keyboard focus indicators, and `prefers-reduced-motion` support.

## Tech Stack

- **HTML5**: Semantic document structure and ARIA accessibility attributes
- **CSS3**: Glassmorphism cards (`backdrop-filter`), CSS Grid & Flexbox, `@property` smooth gradient transitions, and responsive breakpoints
- **Vanilla JavaScript (ES6+)**: `async`/`await` Fetch API, UTC-offset timezone formatting, and modular DOM updates
- **Weather API**: [OpenWeatherMap Current Weather Data API (v2.5)](https://openweathermap.org/current)

## Folder Structure

```text
.
├── index.html      # Semantic markup and accessible UI states
├── style.css       # Glassmorphism styling, dynamic weather themes, responsive layout
├── script.js       # OpenWeatherMap API integration, formatting, and UI rendering
├── .gitignore      # Ignored OS, editor, dependency, and environment files
└── README.md       # Project documentation
```

## Getting Started

### 1. Configure Your API Key

1. Sign up or sign in at [OpenWeatherMap](https://home.openweathermap.org/api_keys) and copy your free API key.
2. Open `script.js` and replace the placeholder on line 8 with your key:

```js
const API_KEY = 'YOUR_API_KEY';
```

> **Note:** Never commit your personal API key to a public repository. New OpenWeatherMap keys may take a few minutes to activate.

### 2. Run Locally

Because this is a zero-build static web app, you can run it locally using either option below:

**Option A — VS Code Live Server**
1. Open the project folder in VS Code.
2. Install the **Live Server** extension (if not already installed).
3. Right-click `index.html` and select **Open with Live Server**.

**Option B — `npx serve`**
```bash
npx serve .
```
Then open the local URL printed in your terminal (for example, `http://localhost:3000`).

## Screenshots & Live Demo

- **Live Demo:** _Coming soon — add your GitHub Pages / Vercel / Netlify URL here._
- **Screenshots:**

| Default Welcome State | Live Weather Dashboard |
| :---: | :---: |
| _Add screenshot here_ | _Add screenshot here_ |
