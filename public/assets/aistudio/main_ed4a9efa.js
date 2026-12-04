(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '×' : '☰';
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = '☰';
    }));
  }
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(item => observer.observe(item));
  } else items.forEach(item => item.classList.add('visible'));
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) { event.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
})();
  const modelViewers = document.querySelectorAll('.model-viewer');
  if (modelViewers.length) {
    import('https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js?module').catch(() => {
      modelViewers.forEach(viewer => { viewer.closest('.model-lab').querySelector('.model-status').textContent = 'The 3D viewer needs an internet connection to load. Your chosen model stays on this device.'; });
    });
    modelViewers.forEach(viewer => {
      const input = viewer.closest('.model-lab').querySelector('.model-file');
      const status = viewer.closest('.model-lab').querySelector('.model-status');
      let currentUrl = null;
      input.addEventListener('change', () => {
        const file = input.files && input.files[0];
        if (!file) return;
        if (!/\.(glb|gltf)$/i.test(file.name)) { status.textContent = 'Choose a .glb or .gltf file exported from Blender.'; input.value = ''; return; }
        if (currentUrl) URL.revokeObjectURL(currentUrl);
        currentUrl = URL.createObjectURL(file);
        viewer.src = currentUrl;
        viewer.alt = 'Interactive preview of ' + file.name;
        status.textContent = file.name + ' · Drag to rotate, scroll to zoom. File stays on this device.';
      });
    });
  }


