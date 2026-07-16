const marketCarousel = document.querySelector('[data-market-carousel]');
const capabilityTabs = document.querySelector('[data-capability-tabs]');

if (capabilityTabs) {
  const tabs = [...capabilityTabs.querySelectorAll('[data-capability-tab]')];
  const visuals = [...capabilityTabs.querySelectorAll('[data-capability-visual]')];
  let activeCapability = tabs.findIndex(tab => tab.classList.contains('active'));

  if (activeCapability < 0) activeCapability = 0;

  const setCapability = index => {
    activeCapability = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, tabIndex) => {
      const isActive = tabIndex === activeCapability;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });
    visuals.forEach((visual, visualIndex) => {
      const isActive = visualIndex === activeCapability;
      visual.classList.toggle('active', isActive);
      visual.setAttribute('aria-hidden', String(!isActive));
    });
  };

  setCapability(activeCapability);
  tabs.forEach((tab, tabIndex) => {
    tab.addEventListener('click', () => setCapability(tabIndex));
  });
}

if (marketCarousel) {
  const slides = [...marketCarousel.querySelectorAll('[data-market-slide]')];
  const visuals = [...marketCarousel.querySelectorAll('[data-market-visual]')];
  const prevButton = marketCarousel.querySelector('[data-market-prev]');
  const nextButton = marketCarousel.querySelector('[data-market-next]');
  let activeSlide = slides.findIndex(slide => slide.classList.contains('active'));

  if (activeSlide < 0) activeSlide = 0;

  const setSlide = index => {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeSlide;
      slide.classList.toggle('active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
    });
    visuals.forEach((visual, visualIndex) => {
      const isActive = visualIndex === activeSlide;
      visual.classList.toggle('active', isActive);
      visual.setAttribute('aria-hidden', String(!isActive));
    });
  };

  setSlide(activeSlide);
  prevButton?.addEventListener('click', () => setSlide(activeSlide - 1));
  nextButton?.addEventListener('click', () => setSlide(activeSlide + 1));
}
