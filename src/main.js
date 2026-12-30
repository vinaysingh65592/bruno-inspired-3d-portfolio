import './style.css';
import { Experience } from './experience/Experience.js';

const canvas = document.querySelector('#webgl');
const uiRoot = document.querySelector('#ui-root');

if (canvas && uiRoot) {
  window.__portfolioApp = new Experience(canvas, uiRoot);
}
