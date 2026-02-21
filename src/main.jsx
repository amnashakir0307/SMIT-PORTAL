import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App' // Agar .jsx likhne se error aaye toh sirf './App' rehne dein

const rootElement = document.getElementById('root');

if (!rootElement) {
  console.error("Root element nahi mila! index.html check karein.");
} else {
  createRoot(rootElement).render(
    <App />
  );
}