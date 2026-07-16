const engineFeatures = document.querySelector('[data-engine-features]');

if (engineFeatures) {
  const featureCards = [...engineFeatures.querySelectorAll('[data-engine-feature]')];
  const featureKicker = engineFeatures.querySelector('[data-engine-feature-kicker]');
  const featureTitle = engineFeatures.querySelector('[data-engine-feature-title]');
  const featureDesc = engineFeatures.querySelector('[data-engine-feature-desc]');
  const featureDetail = engineFeatures.querySelector('[data-engine-feature-detail]');
  const featureTags = engineFeatures.querySelector('[data-engine-feature-tags]');
  const featurePreview = engineFeatures.querySelector('[data-engine-preview]');
  const previewLines = engineFeatures.querySelector('[data-engine-preview-lines]');

  const setEngineFeature = activeIndex => {
    featureCards.forEach((card, index) => {
      const active = index === activeIndex;
      card.classList.toggle('active', active);
      card.setAttribute('aria-selected', String(active));

      if (active) {
        if (featureKicker) featureKicker.textContent = card.dataset.kicker || '';
        if (featureTitle) featureTitle.textContent = card.dataset.title || card.querySelector('h3')?.textContent || '';
        if (featureDesc) featureDesc.textContent = card.dataset.desc || '';
        if (featureDetail) featureDetail.textContent = card.dataset.detail || '';
        if (featureTags) {
          featureTags.innerHTML = '';
          (card.dataset.tags || '').split('|').filter(Boolean).forEach(tag => {
            const tagEl = document.createElement('span');
            tagEl.textContent = tag;
            featureTags.appendChild(tagEl);
          });
        }
        if (featurePreview) {
          featurePreview.className = `engine-preview-panel preview-${card.dataset.preview || 'script'} is-switching`;
          window.setTimeout(() => featurePreview.classList.remove('is-switching'), 220);
        }
        if (previewLines) {
          previewLines.innerHTML = '';
          (card.dataset.lines || '').split('|').filter(Boolean).forEach(line => {
            const [label, value = ''] = line.split(':');
            const lineEl = document.createElement('span');
            lineEl.innerHTML = `<b>${label}</b><em>${value}</em>`;
            previewLines.appendChild(lineEl);
          });
        }
      }
    });
  };

  featureCards.forEach((card, index) => {
    card.addEventListener('click', () => setEngineFeature(index));
    card.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') setEngineFeature(index);
    });
    card.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        const next = (index + 1) % featureCards.length;
        featureCards[next].focus();
        setEngineFeature(next);
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        const prev = (index - 1 + featureCards.length) % featureCards.length;
        featureCards[prev].focus();
        setEngineFeature(prev);
      }
    });
  });

  setEngineFeature(Math.max(0, featureCards.findIndex(card => card.classList.contains('active'))));
}
