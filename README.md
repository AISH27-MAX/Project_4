Live Weather Dashboard with Fetch API

InternCircle Online Internship | Fullstack Web Development — Project 04

A responsive, real-time weather dashboard powered by the Open-Meteo Geocoding and Forecast APIs. Users can search for any city worldwide to view current temperature, weather conditions, and a 5-day high/low forecast with persistent city memory and resilient error handling.

Features

Live City Search & Geocoding: Resolves city names into geographic coordinates using Open-Meteo's Geocoding API with encodeURIComponent query sanitization.

Current Conditions & 5-Day Forecast: Fetches real-time temperatures, WMO weather codes mapped to clean condition labels, and daily minimum/maximum temperatures formatted with toLocaleDateString().

Complete UI State Handling: Displays dedicated states for empty input validation, active loading (with disabled form controls to prevent duplicate requests), unknown cities, and network failures.

Last City Persistence: Automatically saves the last successfully searched city to localStorage and loads its latest forecast on revisit.

XSS-Safe DOM Injection: Builds all dynamic weather and forecast cards using document.createElement and textContent.

Tech Stack

HTML5: Semantic structure (<main>, <header>, <form>, <section>) and accessible aria-live status announcements.

CSS3: Responsive CSS Grid (5-column desktop, 2-column tablet, 1-column mobile), custom properties (:root), and accessible :focus-visible states.

JavaScript (ES6+): Asynchronous fetch with async/await, response.ok validation, try/catch error handling, and Window.localStorage.

Folder Structure

project-4-weather/
├── index.html   # Semantic dashboard layout and empty dynamic containers
├── style.css    # Responsive grid layout, status banners, and card styling
├── app.js       # Geocoding/Forecast API calls, WMO code mapping, and state handling
└── README.md    # Project documentation


How to Run Locally

Clone or download this repository:

git clone https://github.com/AISH27-MAX/Project_4.git


Open the project folder in VS Code.

Open index.html in your browser or launch it using the Live Server extension.

Error Handling & API Architecture

All API endpoints are centralized inside API_CONFIG. Before sending a request, user input is trimmed and validated so empty submissions never trigger unnecessary network calls. Both findCity() and getWeather() wrap fetch() inside try/catch blocks to catch offline/network issues, verify res.ok before reading JSON, and throw descriptive errors when no matching city is found.
