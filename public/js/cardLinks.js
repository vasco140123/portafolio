/* Enhance cards after the public data is rendered. */
window.addEventListener('portfolio-data-rendered', () => {
  document.querySelectorAll('.projects .magic-bento-card').forEach(card => {
    const link = card.querySelector('a');
    const label = card.querySelector('.magic-bento-card__tech');
    if (!link || !label) return;
    const profile = link.hostname === 'github.com' && link.pathname.split('/').filter(Boolean).length === 1;
    label.textContent = profile ? 'Perfil de GitHub ↗' : 'Ver código ↗';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', profile ? 'Perfil de GitHub' : 'Ver código de ' + card.querySelector('h2').textContent);
  });
  document.querySelectorAll('#certifications-grid .magic-bento-card').forEach((card, i) => {
    if (!card.hasAttribute('data-has-certificate') || card.querySelector('a')) return;
    const url = globalData?.certifications?.[i]?.url?.trim();
    if (!url || url.startsWith('#')) return;
    const link = document.createElement('a');
    link.href = url;
    if (!['https:', 'http:'].includes(link.protocol)) return;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'magic-bento-card__link';
    link.setAttribute('aria-label', 'Ver certificado de ' + card.querySelector('h2').textContent);
    const label = document.createElement('div');
    label.className = 'magic-bento-card__tech';
    label.textContent = 'Ver certificado ↗';
    card.querySelector('.magic-bento-card__content').append(label, link);
  });
});
