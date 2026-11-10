/**
 * The landing page's bar waits above the window and rides in with the first 50 px of scrolling,
 * bound to the scroll in CSS (SiteNav.astro, review P30). Once in, it stays (the owner, 2026-11-10):
 * back at the top the visitor still has the menu and the notice. This only remembers, for this
 * view of the page, that the bar has come; without it the bar simply waits again at the top.
 */
const ARRIVED_PX = 50;

function arrived(): void {
  if (window.scrollY < ARRIVED_PX) return;
  document.documentElement.dataset.barArrived = '';
  window.removeEventListener('scroll', arrived);
}

window.addEventListener('scroll', arrived, { passive: true });
// a reload in the middle of the page starts there
arrived();
