/**
 * AGRINEGROW - UX Screen Flow Board Interactive Script
 * Features: Infinite canvas pan & zoom, dynamic SVG curve connectors,
 * focus navigation, fit-screen bounding box math, dark/light theme switch,
 * and Play App interactive prototype simulation engine.
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const viewport = document.getElementById('canvas-viewport');
  const world = document.getElementById('canvas-world');
  const svgOverlay = document.getElementById('svg-connectors');
  const zoomBadge = document.getElementById('zoom-badge');
  const btnZoomIn = document.getElementById('btn-zoom-in');
  const btnZoomOut = document.getElementById('btn-zoom-out');
  const btnReset = document.getElementById('btn-reset');
  const btnFit = document.getElementById('btn-fit');
  const navButtons = document.querySelectorAll('.nav-item');
  const phoneNodes = document.querySelectorAll('.phone-node');

  // Theme Toggle Engine
  const btnThemeToggle = document.getElementById('btn-theme-toggle');
  const themeLabel = document.getElementById('theme-label');

  const savedTheme = localStorage.getItem('agrinegrow_theme') || 'dark';
  applyTheme(savedTheme);

  if (btnThemeToggle) {
    btnThemeToggle.addEventListener('click', () => {
      const currentTheme = document.body.getAttribute('data-theme') || 'dark';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(newTheme);
    });
  }

  function applyTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('agrinegrow_theme', theme);
    if (themeLabel) {
      themeLabel.textContent = theme === 'dark' ? 'Dark Mode' : 'Light Mode';
    }
  }

  // Canvas Transform State
  let scale = 0.65;
  let panX = 100;
  let panY = 220;
  let isDragging = false;
  let startX = 0;
  let startY = 0;

  // Flow Connections Mapping
  const connections = [
    { from: 'screen-splash', to: 'screen-login', fromDir: 'right', toDir: 'left' },
    { from: 'screen-login', to: 'screen-dashboard', fromDir: 'right', toDir: 'left' },
    { from: 'screen-dashboard', to: 'screen-income', fromDir: 'right', toDir: 'left' },
    { from: 'screen-dashboard', to: 'screen-expenses', fromDir: 'right', toDir: 'left' },
    { from: 'screen-dashboard', to: 'screen-profit', fromDir: 'right', toDir: 'left' },
    { from: 'screen-dashboard', to: 'screen-sales', fromDir: 'right', toDir: 'left' },
    { from: 'screen-dashboard', to: 'screen-inventory', fromDir: 'right', toDir: 'left' },
    { from: 'screen-inventory', to: 'screen-trade', fromDir: 'bottom', toDir: 'top' },
    { from: 'screen-dashboard', to: 'screen-reports', fromDir: 'right', toDir: 'left' },
    { from: 'screen-dashboard', to: 'screen-profile', fromDir: 'bottom', toDir: 'left' }
  ];

  // Patch Notes Modal Engine
  const btnPatchNotes = document.getElementById('btn-patch-notes');
  const patchModal = document.getElementById('patch-modal');
  const patchModalBackdrop = document.getElementById('patch-modal-backdrop');
  const btnClosePatch = document.getElementById('btn-close-patch');
  const btnDismissPatch = document.getElementById('btn-dismiss-patch');

  if (btnPatchNotes) {
    btnPatchNotes.addEventListener('click', () => {
      if (patchModal) patchModal.classList.add('open');
    });
  }

  function closePatchModal() {
    if (patchModal) patchModal.classList.remove('open');
  }

  if (btnClosePatch) btnClosePatch.addEventListener('click', closePatchModal);
  if (btnDismissPatch) btnDismissPatch.addEventListener('click', closePatchModal);
  if (patchModalBackdrop) patchModalBackdrop.addEventListener('click', closePatchModal);

  // Initialize SVG Marker definitions & Initial Transform
  initSVGDefs();
  updateTransform();
  drawConnectors();

  // Fit screen on initial load
  setTimeout(() => {
    fitToScreen();
  }, 250);

  /* ==========================================================================
     1. PAN & ZOOM ENGINE
     ========================================================================== */

  function updateTransform() {
    if (world) {
      world.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
    }
    if (zoomBadge) {
      zoomBadge.textContent = `${Math.round(scale * 100)}%`;
    }
  }

  // Mouse Drag Panning
  if (viewport) {
    viewport.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      isDragging = true;
      startX = e.clientX - panX;
      startY = e.clientY - panY;
      viewport.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      panX = e.clientX - startX;
      panY = e.clientY - startY;
      updateTransform();
    });

    window.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        viewport.style.cursor = 'grab';
      }
    });

    // Wheel Zoom (Centered on Mouse Cursor)
    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      const zoomFactor = 1.1;
      let newScale = scale;

      if (e.deltaY < 0) {
        newScale = Math.min(scale * zoomFactor, 2.5);
      } else {
        newScale = Math.max(scale / zoomFactor, 0.2);
      }

      if (newScale === scale) return;

      const rect = viewport.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      panX = mouseX - (mouseX - panX) * (newScale / scale);
      panY = mouseY - (mouseY - panY) * (newScale / scale);
      scale = newScale;

      updateTransform();
    }, { passive: false });
  }

  // Zoom Button Controls
  if (btnZoomIn) {
    btnZoomIn.addEventListener('click', () => {
      zoomAtCenter(1.2);
    });
  }

  if (btnZoomOut) {
    btnZoomOut.addEventListener('click', () => {
      zoomAtCenter(1 / 1.2);
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      scale = 1.0;
      if (viewport) {
        panX = (viewport.clientWidth - 1600 * scale) / 2;
        panY = (viewport.clientHeight - 800 * scale) / 2;
      }
      updateTransform();
    });
  }

  if (btnFit) {
    btnFit.addEventListener('click', () => {
      fitToScreen();
    });
  }

  function zoomAtCenter(factor) {
    const newScale = Math.min(Math.max(scale * factor, 0.2), 2.5);
    const centerX = viewport ? viewport.clientWidth / 2 : window.innerWidth / 2;
    const centerY = viewport ? viewport.clientHeight / 2 : window.innerHeight / 2;

    panX = centerX - (centerX - panX) * (newScale / scale);
    panY = centerY - (centerY - panY) * (newScale / scale);
    scale = newScale;

    updateTransform();
  }

  // Fit Screen Algorithm: Calculates bounding box of all 10 phone mockups
  function fitToScreen() {
    const nodes = document.querySelectorAll('.phone-node');
    if (!nodes || nodes.length === 0) return;

    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;

    nodes.forEach(node => {
      const x = parseFloat(node.style.left) || 0;
      const y = parseFloat(node.style.top) || 0;
      const width = node.offsetWidth || 380;
      const height = node.offsetHeight || 760;

      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x + width > maxX) maxX = x + width;
      if (y + height > maxY) maxY = y + height;
    });

    const padding = 120;
    const contentWidth = (maxX - minX) + padding * 2;
    const contentHeight = (maxY - minY) + padding * 2;

    const vpWidth = viewport ? viewport.clientWidth - 320 : window.innerWidth - 320;
    const vpHeight = viewport ? viewport.clientHeight : window.innerHeight;

    const scaleX = vpWidth / contentWidth;
    const scaleY = vpHeight / contentHeight;
    scale = Math.min(scaleX, scaleY, 1.0);
    scale = Math.max(scale, 0.25);

    panX = 300 + (vpWidth - contentWidth * scale) / 2 - minX * scale + padding * scale;
    panY = (vpHeight - contentHeight * scale) / 2 - minY * scale + padding * scale;

    updateTransform();
  }

  /* ==========================================================================
     2. SIDEBAR FOCUS & SCREEN NAVIGATION
     ========================================================================== */

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      focusScreen(targetId);

      navButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const allNodes = document.querySelectorAll('.phone-node');
  allNodes.forEach(node => {
    node.addEventListener('click', () => {
      const id = node.id;
      focusScreen(id);

      navButtons.forEach(b => {
        if (b.getAttribute('data-target') === id) {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });
    });
  });

  function focusScreen(screenId) {
    const targetNode = document.getElementById(screenId);
    if (!targetNode) return;

    allNodes.forEach(n => n.classList.remove('focused'));
    targetNode.classList.add('focused');

    const nodeX = parseFloat(targetNode.style.left) || 0;
    const nodeY = parseFloat(targetNode.style.top) || 0;
    const nodeW = targetNode.offsetWidth || 380;
    const nodeH = targetNode.offsetHeight || 760;

    scale = 0.85;
    const vpWidth = viewport ? viewport.clientWidth : window.innerWidth;
    const vpHeight = viewport ? viewport.clientHeight : window.innerHeight;

    panX = (vpWidth / 2) - (nodeX + nodeW / 2) * scale + 100;
    panY = (vpHeight / 2) - (nodeY + nodeH / 2) * scale;

    updateTransform();
    highlightConnectedPaths(screenId);
  }

  /* ==========================================================================
     3. DYNAMIC SVG FLOW CONNECTOR ARROWS
     ========================================================================== */

  function initSVGDefs() {
    if (!svgOverlay) return;
    svgOverlay.innerHTML = `
      <defs>
        <marker id="arrowhead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#43A047" />
        </marker>
        <marker id="arrowhead-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1B5E20" />
        </marker>
      </defs>
    `;
  }

  function drawConnectors() {
    if (!svgOverlay) return;
    const defs = svgOverlay.querySelector('defs');
    svgOverlay.innerHTML = '';
    if (defs) svgOverlay.appendChild(defs);

    connections.forEach((conn) => {
      const fromEl = document.getElementById(conn.from);
      const toEl = document.getElementById(conn.to);
      if (!fromEl || !toEl) return;

      const p1 = getPortCoordinates(fromEl, conn.fromDir);
      const p2 = getPortCoordinates(toEl, conn.toDir);

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const d = createCubicBezierPath(p1, p2, conn.fromDir, conn.toDir);

      path.setAttribute('d', d);
      path.setAttribute('class', 'flow-path');
      path.setAttribute('id', `path-${conn.from}-${conn.to}`);
      path.setAttribute('marker-end', 'url(#arrowhead)');

      svgOverlay.appendChild(path);
    });
  }

  function getPortCoordinates(el, direction) {
    const x = parseFloat(el.style.left) || 0;
    const y = parseFloat(el.style.top) || 0;
    const w = el.offsetWidth || 380;
    const h = el.offsetHeight || 760;

    switch (direction) {
      case 'right': return { x: x + w, y: y + h / 2 };
      case 'left': return { x: x, y: y + h / 2 };
      case 'bottom': return { x: x + w / 2, y: y + h };
      case 'top': return { x: x + w / 2, y: y };
      default: return { x: x + w / 2, y: y + h / 2 };
    }
  }

  function createCubicBezierPath(p1, p2, dir1, dir2) {
    const dx = Math.abs(p2.x - p1.x) * 0.5;
    const dy = Math.abs(p2.y - p1.y) * 0.5;

    let cp1x = p1.x, cp1y = p1.y;
    let cp2x = p2.x, cp2y = p2.y;

    if (dir1 === 'right') cp1x += Math.max(dx, 80);
    if (dir1 === 'left') cp1x -= Math.max(dx, 80);
    if (dir1 === 'bottom') cp1y += Math.max(dy, 80);
    if (dir1 === 'top') cp1y -= Math.max(dy, 80);

    if (dir2 === 'left') cp2x -= Math.max(dx, 80);
    if (dir2 === 'right') cp2x += Math.max(dx, 80);
    if (dir2 === 'top') cp2y -= Math.max(dy, 80);
    if (dir2 === 'bottom') cp2y += Math.max(dy, 80);

    return `M ${p1.x} ${p1.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }

  function highlightConnectedPaths(nodeId) {
    if (!svgOverlay) return;
    const paths = svgOverlay.querySelectorAll('.flow-path');
    paths.forEach(p => p.classList.remove('highlight'));

    connections.forEach(conn => {
      if (conn.from === nodeId || conn.to === nodeId) {
        const pathEl = document.getElementById(`path-${conn.from}-${conn.to}`);
        if (pathEl) {
          pathEl.classList.add('highlight');
        }
      }
    });
  }

  window.addEventListener('resize', () => {
    drawConnectors();
  });

  /* ==========================================================================
     4. INTERACTIVE PLAY APP SIMULATOR ENGINE
     ========================================================================== */
  const btnPlayApp = document.getElementById('btn-play-app');
  const playModal = document.getElementById('play-modal');
  const playModalBackdrop = document.getElementById('play-modal-backdrop');
  const btnClosePlay = document.getElementById('btn-close-play');
  const btnRestartFlow = document.getElementById('btn-restart-flow');
  const playScreenSelect = document.getElementById('play-screen-select');
  const playScreenHost = document.getElementById('play-screen-host');

  let currentPlayScreen = 'screen-splash';

  if (btnPlayApp) {
    btnPlayApp.addEventListener('click', () => {
      openPlaySimulator(currentPlayScreen);
    });
  }

  if (btnClosePlay) btnClosePlay.addEventListener('click', closePlaySimulator);
  if (playModalBackdrop) playModalBackdrop.addEventListener('click', closePlaySimulator);

  if (btnRestartFlow) {
    btnRestartFlow.addEventListener('click', () => {
      openPlaySimulator('screen-splash');
    });
  }

  if (playScreenSelect) {
    playScreenSelect.addEventListener('change', (e) => {
      openPlaySimulator(e.target.value);
    });
  }

  function openPlaySimulator(screenId) {
    currentPlayScreen = screenId;
    if (playScreenSelect) playScreenSelect.value = screenId;

    const sourceNode = document.getElementById(screenId);
    if (!sourceNode) return;

    const screenContent = sourceNode.querySelector('.screen-content');
    if (!screenContent) return;

    if (playScreenHost) {
      playScreenHost.innerHTML = '';
      const clonedContent = screenContent.cloneNode(true);
      playScreenHost.appendChild(clonedContent);

      bindInteractiveEvents(screenId);
    }

    if (playModal) playModal.classList.add('open');
    focusScreen(screenId);
  }

  function closePlaySimulator() {
    if (playModal) playModal.classList.remove('open');
  }

  function bindInteractiveEvents(screenId) {
    if (!playScreenHost) return;

    // 1. Splash Screen Events: "Get Started" -> Login
    if (screenId === 'screen-splash') {
      const getStartedBtn = playScreenHost.querySelector('.mobile-primary-btn');
      if (getStartedBtn) {
        getStartedBtn.addEventListener('click', () => openPlaySimulator('screen-login'));
      }
    }

    // 2. Login Screen Events: "Sign In" / Biometric -> Dashboard
    if (screenId === 'screen-login') {
      const loginBtn = playScreenHost.querySelector('.mobile-primary-btn');
      const bioBox = playScreenHost.querySelector('.biometric-box');
      
      if (loginBtn) loginBtn.addEventListener('click', () => openPlaySimulator('screen-dashboard'));
      if (bioBox) bioBox.addEventListener('click', () => openPlaySimulator('screen-dashboard'));
    }

    // 3. Dashboard Screen Events: Quick Grid Icons -> Features
    if (screenId === 'screen-dashboard') {
      const qItems = playScreenHost.querySelectorAll('.q-item');
      qItems.forEach((item, idx) => {
        item.addEventListener('click', () => {
          if (idx === 0) openPlaySimulator('screen-income');
          if (idx === 1) openPlaySimulator('screen-expenses');
          if (idx === 2) openPlaySimulator('screen-profit');
          if (idx === 3) openPlaySimulator('screen-sales');
          if (idx === 4) openPlaySimulator('screen-trade');
          if (idx === 5) openPlaySimulator('screen-inventory');
        });
      });
    }

    // 4. Back Arrow Navigation (Top Nav Back -> Dashboard)
    const backBtn = playScreenHost.querySelector('.nav-back');
    if (backBtn) {
      backBtn.addEventListener('click', () => openPlaySimulator('screen-dashboard'));
    }

    // 5. Bottom Navigation Bar Tabs
    const tabs = playScreenHost.querySelectorAll('.tab-item');
    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        if (idx === 0) openPlaySimulator('screen-dashboard');
        if (idx === 1) openPlaySimulator('screen-income');
        if (idx === 2) openPlaySimulator('screen-trade');
        if (idx === 3) openPlaySimulator('screen-inventory');
        if (idx === 4) openPlaySimulator('screen-profile');
      });
    });

    // 6. Action buttons navigation helpers
    const addCta = playScreenHost.querySelector('.add-mini-cta');
    if (addCta) addCta.addEventListener('click', () => openPlaySimulator('screen-income'));

    const logoutBtn = playScreenHost.querySelector('.logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', () => openPlaySimulator('screen-login'));
  }
});
