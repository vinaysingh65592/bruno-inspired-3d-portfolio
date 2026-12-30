import './style.css';
import './admin.css';
import { Experience } from './experience/Experience.js';
import { AdminPanel } from './ui/AdminPanel.js';

const uiRoot = document.querySelector('#ui-root');
const canvas = document.querySelector('#webgl');
const path = window.location.pathname.replace(/\/+$/, '');

if (path === '/admin') {
  window.__adminApp = new AdminPanel(uiRoot);
} else if (canvas && uiRoot) {
  window.__portfolioApp = new Experience(canvas, uiRoot);
}
