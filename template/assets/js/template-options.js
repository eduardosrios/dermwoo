/* Mount unchanged sections embedded in each alternative HTML page. */
(() => {
  'use strict';
  const initializers = new Map();
  window.DermwooSectionImports = { register: (name, initialize) => initializers.set(name, initialize) };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Cannot load ${src}`));
      document.head.append(script);
    });
  }

  function scopedEnvironment(root) {
    const body = root.querySelector('.import-body');
    const localDocument = new Proxy(document, {
      get(target, key) {
        if (key === 'body' || key === 'documentElement') return body;
        if (key === 'activeElement') return root.activeElement;
        if (key === 'querySelector' || key === 'querySelectorAll') return root[key].bind(root);
        if (key === 'getElementById') return id => root.querySelector(`#${CSS.escape(id)}`);
        if (key === 'addEventListener') return (type, callback, options) => {
          if (type === 'DOMContentLoaded') queueMicrotask(callback);
          else (type === 'visibilitychange' ? target : body).addEventListener(type, callback, options);
        };
        const value = Reflect.get(target, key, target);
        return typeof value === 'function' ? value.bind(target) : value;
      }
    });
    const jquery = new Proxy(window.jQuery, {
      apply(target, receiver, args) {
        if (args[0] === localDocument) args[0] = body;
        if (typeof args[0] === 'string' && !args[0].trim().startsWith('<')) args[1] ||= body;
        return Reflect.apply(target, receiver, args);
      }
    });
    const localWindow = new Proxy(window, {
      get(target, key) {
        if (key === 'document') return localDocument;
        if (key === 'scrollY' || key === 'pageYOffset') {
          const bounds = body.getBoundingClientRect();
          return bounds.bottom > 0 ? Math.max(0, -bounds.top) : 0;
        }
        if (key === '$' || key === 'jQuery') return jquery;
        const value = Reflect.get(target, key, target);
        return typeof value === 'function' && !/^[A-Z]/.test(String(key)) ? value.bind(target) : value;
      }
    });
    return { document: localDocument, window: localWindow, jquery };
  }

  async function mount(host) {
    const name = host.dataset.collection;
    const content = host.querySelector(':scope > template');
    if (!content) throw new Error(`Missing embedded ${name} sections`);
    const root = host.attachShadow({ mode: 'open' });
    root.append(content.content.cloneNode(true));
    root.querySelector('[data-import-key="248bz"] .barbwoo-discounts__top')?.remove();
    content.remove();
    const buttonSizes = document.querySelector('link[href*="assets/css/desktop-button-sizes.css"]');
    if (buttonSizes) root.append(buttonSizes.cloneNode());
    await Promise.all([...root.querySelectorAll('link[rel="stylesheet"]')].map(link => new Promise((resolve, reject) => {
      if (link.sheet) resolve();
      else { link.onload = resolve; link.onerror = () => reject(new Error(`Cannot load ${link.href}`)); }
    })));
    const scriptVersion = host.dataset.scriptVersion;
    await loadScript(`assets/js/imported/${name}.js${scriptVersion ? `?v=${encodeURIComponent(scriptVersion)}` : ''}`);
    const environment = scopedEnvironment(root);
    initializers.get(name)?.(environment.document, environment.window, environment.jquery, environment.jquery);
    const treatmentRail = root.querySelector('.beauty-services-section__rail');
    if (treatmentRail) {
      const scrollArea = document.createElement('div');
      scrollArea.className = 'dermwoo-services-scroll';
      treatmentRail.before(scrollArea);
      scrollArea.append(treatmentRail);
    }
    const mediaModal = root.querySelector('#mediaModal');
    if (mediaModal) {
      let previousOverflow = '';
      new MutationObserver(() => {
        if (!mediaModal.hidden) {
          previousOverflow = document.body.style.overflow;
          document.body.style.overflow = 'hidden';
        } else document.body.style.overflow = previousOverflow;
      }).observe(mediaModal, { attributes: true, attributeFilter: ['hidden'] });
    }
    root.querySelectorAll('[data-import-key]').forEach(section => {
      section.querySelectorAll('.reference-controls,.barbwoo-reference-controls,.reference-link,.section-controls').forEach(controls => controls.remove());
    });
    root.querySelectorAll('[data-bs-toggle="collapse"]').forEach(toggle => {
      const target = root.querySelector(toggle.dataset.bsTarget);
      if (!target) return;
      const synchronize = () => {
        const expanded = target.classList.contains('show');
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.classList.toggle('collapsed', !expanded);
      };
      target.addEventListener('shown.bs.collapse', synchronize);
      target.addEventListener('hidden.bs.collapse', synchronize);
      synchronize();
    });
    root.addEventListener('click', event => {
      const toggle = event.target.closest('[data-bs-toggle="collapse"]');
      if (toggle) {
        const target = root.querySelector(toggle.dataset.bsTarget);
        if (target) bootstrap.Collapse.getOrCreateInstance(target, { toggle: false }).toggle();
      }
      const link = event.target.closest('a[href^="#"],button[data-href],button[data-button-href]');
      if (!link) return;
      const hash = link.hash || link.dataset.href || link.dataset.buttonHref;
      if (!hash?.startsWith('#')) return;
      if (hash === '#') { event.preventDefault(); return; }
      const aliases = { '#contact': '#site-footer', '#news': '#site-footer' };
      const copiedAliases = { '#about': '179z', '#services': '126xz', '#spaces': '126xz', '#program-directory': '126xz', '#team-carousel-233d': '126xz', '#schedule': '78z', '#membership': '208xz', '#appointment-form': '208xz', '#grooming-booking': '208xz' };
      const copiedTarget = copiedAliases[hash] && [...document.querySelectorAll('dermwoo-section-set')].map(host => host.shadowRoot?.querySelector(`[data-import-key="${copiedAliases[hash]}"]`)).find(Boolean);
      const target = (hash === '#top' && document.querySelector('main > [data-reference-number]')) || root.getElementById(hash.slice(1)) || [...document.querySelectorAll('dermwoo-section-set')].map(host => host.shadowRoot?.getElementById(hash.slice(1))).find(Boolean) || copiedTarget || document.getElementById((aliases[hash] || hash).slice(1));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        root.querySelectorAll('.navbar-collapse.show').forEach(nav => bootstrap.Collapse.getOrCreateInstance(nav, { toggle: false }).hide());
      }
    });
    host.dataset.ready = 'true';
    document.dispatchEvent(new CustomEvent('dermwoo:sections-ready', { detail: { root } }));
  }

  async function initialize() {
    await loadScript('assets/vendor/glightbox/js/glightbox.min.js');
    for (const host of document.querySelectorAll('dermwoo-section-set')) await mount(host);
    await document.fonts.ready;
  }
  window.dermwooCopiedSectionsReady = initialize().catch(error => { console.error(error); throw error; });
})();
