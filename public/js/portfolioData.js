// Carga y muestra los datos publicados. La edición se realiza en el archivo JSON.
let globalData = null;

window.addEventListener('components-loaded', async () => {
  try {
    const res = await fetch('public/js/data.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    globalData = await res.json();
    renderPortfolioData();
  } catch (error) {
    console.error('No se pudo cargar data.json', error);
  }
}, { once: true });

function safeHttpUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? String(value).trim() : '';
  } catch {
    return '';
  }
}

function renderPortfolioData() {
  if (!globalData) return;

  // Render Bio
  const bioContainer = document.querySelector('.item-bio .about-text-card p');
  if (bioContainer && globalData.bio) {
    const ps = globalData.bio.split('\n\n').map(p => `<p>${escapeHtml(p)}</p>`).join('');
    const card = document.querySelector('.item-bio .about-text-card');
    const h3 = card.querySelector('h3');
    const socials = card.querySelector('.about-socials');
    
    // Preservar Información Académica — buscar en el DOM actual o reconstruir
    let academic = card.querySelector('.about-academic');
    if (!academic) {
      // Si no se encontró (timing de carga), reconstruir el bloque completo
      academic = document.createElement('div');
      academic.className = 'about-academic';
      academic.innerHTML = `
        <h4>Información Académica</h4>
        <ul>
          <li><span>Asignatura:</span> Desarrollo de Aplicaciones Web (IS093A)</li>
          <li><span>Institución:</span> UNCP - Facultad de Ingeniería de Sistemas</li>
          <li><span>Docente Principal:</span> Dr. Jaime Suasnabar Terrel</li>
          <li><span>Jefe de Práctica:</span> Mg. Miguel Aguilar Coronación</li>
          <li><span>Ubicación Temporal:</span> Consolidado 2 (Ciclo IX)</li>
        </ul>
      `;
    }
    
    card.innerHTML = '';
    if(h3) card.appendChild(h3);
    card.insertAdjacentHTML('beforeend', ps);
    card.appendChild(academic);
    if(socials) card.appendChild(socials);
  }

  // Render Projects
  const projContainer = document.querySelector('.bento-grid');
  if (projContainer && globalData.projects) {
    projContainer.innerHTML = '';
    globalData.projects.forEach(proj => {
      const tags = proj.tags.map(t => t).join(', ');
      projContainer.innerHTML += `
        <div class="magic-bento-card magic-bento-card--border-glow" style="background-color:#120F17;--glow-color:163,230,53">
          <div class="magic-bento-card__header">
            <div class="magic-bento-card__label">${escapeHtml(tags)}</div>
          </div>
          <div class="magic-bento-card__content">
            <h2 class="magic-bento-card__title">${escapeHtml(proj.title)}</h2>
            <p class="magic-bento-card__description">${escapeHtml(proj.description)}</p>
            <div class="magic-bento-card__tech">Ver Codigo ↗</div>
          </div>
          <a href="${escapeHtml(safeHttpUrl(proj.repoUrl))}" target="_blank" class="magic-bento-card__link" aria-label="${escapeHtml(proj.title)} GitHub"></a>
        </div>
      `;
    });
    // Re-init MagicBento on CMS-rendered cards
    window.dispatchEvent(new Event('portfolio-data-rendered'));
  }

  // Render Certifications (Bento)
  const certContainer = document.getElementById('certifications-grid');
  if (certContainer && globalData.certifications) {
    certContainer.innerHTML = '';
    globalData.certifications.forEach((cert) => {
      const certMarker = safeHttpUrl(cert.url) ? 'data-has-certificate' : '';
      certContainer.innerHTML += `
        <div class="magic-bento-card magic-bento-card--border-glow" style="--glow-color:6,182,212" ${certMarker}>
          <div class="magic-bento-card__header">
            <div class="magic-bento-card__label">${escapeHtml(cert.year)} · ${escapeHtml(cert.platform)}</div>
          </div>
          <div class="magic-bento-card__content">
            <h2 class="magic-bento-card__title">${escapeHtml(cert.title)}</h2>
            ${cert.description ? `<p class="magic-bento-card__description">${escapeHtml(cert.description)}</p>` : ''}
          </div>
        </div>
      `;
    });
    // Re-init MagicBento on CMS-rendered cards
    window.dispatchEvent(new Event('portfolio-data-rendered'));
  }

  // Actualizar Stats
  const statProjects = document.querySelectorAll('.stat-value');
  if (statProjects.length >= 3) {
    // 0 = Ciclo (no cambia acá), 1 = Semanas, 2 = Proyectos Reales
    statProjects[2].textContent = globalData.projects ? globalData.projects.length + '+' : '0';
  }

  // Refrescar GSAP y notificar a animations.js que el DOM cambió
  setTimeout(() => {
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    window.dispatchEvent(new Event('portfolio-data-rendered'));
  }, 100);
}

function escapeHtml(text) {
  if (!text) return '';
  return text.toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
