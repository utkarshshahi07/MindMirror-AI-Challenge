🧠 MindMirror – AI-Powered Reflection Companion

Submitted for the Google Chrome Built-in AI Challenge 2025.

MindMirror helps users analyze, improve, and rewrite their text. It runs 100% locally using Chrome's built-in Gemini Nano AI APIs, ensuring total privacy, high speed, and offline access.

This project includes two parts:

A Standalone Web App: (mindmirror-webapp folder) A single-page application for quick text analysis.

A Chrome Extension: (mindmirror-extension folder) A popup extension for on-the-go analysis while browsing.

✨ The Solution: MindMirror

MindMirror leverages Chrome's built-in chrome.ai (Gemini Nano) API. All AI processing happens directly on your device. Your text never leaves your computer, ensuring total privacy.

🔧 How It Works (Simulation Mode)

Since the chrome.ai API is not yet available in all public browsers, this project runs in a "Future-Ready Simulation Mode".

The code first checks if window.chrome.ai (for Web App) or chrome.ai (for Extension) exists.

If it doesn't exist, the app runs a high-fidelity simulation that mimics the exact behavior of the official API.

This demonstrates that the app is built correctly and will work automatically as soon as the real API is enabled in Chrome.

We simulate all the core chrome.ai APIs:

createPrompt() (for Tone Detection)

createRewriter() (for Rewriting)

createSummarizer() (for Summarization)

createProofreader() (for Grammar)

createTranslator() (for Translation)

📦 Setup & Installation

1. Web App (Local Demo)

Open the mindmirror-webapp folder.

Double-click index.html to open it in your Chrome browser.

The app will run in "Simulated AI Mode."

2. Chrome Extension

Open Chrome and navigate to chrome://extensions.

Turn on "Developer mode" (top-right toggle).

Click "Load unpacked".

Select the entire mindmirror-extension folder.

The MindMirror icon 🧠 will appear in your toolbar. Click it to use the extension.