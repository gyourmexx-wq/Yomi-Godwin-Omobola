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

Ensure the following environment variables are set in your Netlify dashboard:

- `GEMINI_API_KEY`: Your Google Gemini API Key.
- `VITE_FIREBASE_API_KEY`: (If using client-side Firebase config directly)
- `VITE_FIREBASE_AUTH_DOMAIN`: ...
- `VITE_FIREBASE_PROJECT_ID`: ...
- `VITE_FIREBASE_STORAGE_BUCKET`: ...
- `VITE_FIREBASE_MESSAGING_SENDER_ID`: ...
- `VITE_FIREBASE_APP_ID`: ...

*Note: The app currently uses `firebase-applet-config.json` for Firebase configuration. For production deployment, ensure this file is present or move its contents to environment variables.*

## Local Development

1. Clone the repository.
2. Install dependencies: `npm install`.
3. Create a `.env` file based on `.env.example`.
4. Start the development server: `npm run dev`.
