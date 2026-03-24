# Mathematique

A sophisticated mathematical assistant with advanced solvers, graphing, and step-by-step explanations.

## Features

- **Advanced Algebra Solver:** Step-by-step solutions for complex algebraic problems.
- **MathBuddy Chatbot:** A real-time, streaming chatbot powered by **Gemini 3 Flash** for instant math help.
- **Scientific Calculator:** Full-featured calculator for basic and advanced operations.
- **Interactive Graphing:** Visualize mathematical functions with dynamic graphing tools.
- **Practice Problems:** Generate custom practice problems with varying difficulty levels.
- **History Tracking:** Save and review your previous calculations and chat history.
- **Dark Mode Support:** Elegant dark and light themes for a comfortable user experience.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS 4.
- **AI Engine:** Google Gemini 3 Flash (via `@google/genai`).
- **Backend/Database:** Firebase Authentication & Firestore.
- **Animations:** Motion (Framer Motion).
- **Math Logic:** Math.js & D3.js for visualization.

## Deployment on Netlify

### Build Settings

- **Build Command:** `npm run build`
- **Publish Directory:** `dist`

### Environment Variables

Ensure the following environment variables are set in your **Netlify dashboard** (Site settings > Build & deploy > Environment variables):

- `GEMINI_API_KEY`: Your Google Gemini API Key.
- `VITE_FIREBASE_API_KEY`: Your Firebase API Key.
- `VITE_FIREBASE_AUTH_DOMAIN`: Your Firebase Auth Domain.
- `VITE_FIREBASE_PROJECT_ID`: Your Firebase Project ID.
- `VITE_FIREBASE_APP_ID`: Your Firebase App ID.
- `VITE_FIREBASE_DATABASE_ID`: Your Firestore Database ID (e.g., `ai-studio-...`).

*Note: The application includes a built-in cleaning function for these variables, so they will work correctly even if they contain accidental quotes or trailing commas from copy-pasting.*

### Netlify Configuration

The project includes a `netlify.toml` file that handles:
- **Build Command:** `npm run build`
- **Publish Directory:** `dist`
- **SPA Redirects:** Ensures all routes are handled by `index.html`.

## Local Development

1. Clone the repository.
2. Install dependencies: `npm install`.
3. Create a `.env` file based on `.env.example`.
4. Start the development server: `npm run dev`.
