/* ==========================================================================
   Abishith Reddy portfolio — Round 4 "final polish"
   Plain script (defer) that runs after the site bundle. It reads the exposed
   globals (window.gsap, window.ScrollTrigger, window.__mmData, window.__mmLenis)
   and layers the polished interactions on top of the original markup.
   ========================================================================== */
(function () {
  'use strict';

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var DATA = window.__mmData;
  var lenis = window.__mmLenis;
  if (!gsap || !Array.isArray(DATA)) return;

  /* Shared motion tokens (mirrored as CSS custom properties in polish.css) */
  var MOTION = {
    ease: {
      out: 'power4.out',      // ~ --pv-ease-out-strong
      inOut: 'power4.inOut',  // ~ --pv-ease-in-out
      soft: 'power3.out',     // ~ --pv-ease-out
      swift: 'power2.out',
      inp: 'power2.in'
    },
    dur: {
      fast: 0.3,        // --pv-dur-fast
      base: 0.6,        // --pv-dur-base
      slow: 0.9,        // --pv-dur-slow
      hero: 1.1,
      transition: 0.95,
      close: 0.75
    }
  };

  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function reduced() { return mqReduce.matches; }

  /* ------------------------------------------------------------------ */
  /* ITEM 1 — Project view                                              */
  /* ------------------------------------------------------------------ */

  var ln = document.querySelector('.case-study-side-bar');
  if (!ln) return;

  // The template moves its X button with the cursor on desktop. Replace the
  // node once so those listeners are dropped and the button becomes a normal,
  // keyboard-focusable action inside the sticky top bar.
  var templateClose = ln.querySelector('.close-sidebar');
  if (templateClose) templateClose.replaceWith(templateClose.cloneNode(true));

  var bar = ln.querySelector('.pv-bar');
  var content = ln.querySelector('.pv-content');
  var closeBtn = ln.querySelector('.close-sidebar');
  var nextBtn = ln.querySelector('.next-project');
  var nextName = ln.querySelector('.next-project-name');
  var countEl = ln.querySelector('.pv-count');
  var totalEl = ln.querySelector('.pv-total');
  var heroBox = ln.querySelector('.image-hero-side');
  var heroImg = ln.querySelector('.image-hero-side img');
  var bgImg = ln.querySelector('.image-bg-hero img');
  var dateEl = ln.querySelector('.sidebar-date');
  var titleEl = ln.querySelector('.sidebar-h1');
  var descEl = ln.querySelector('.sidebar-p');
  var tagsEl = ln.querySelector('.project-tags');
  var roleEl = ln.querySelector('.role-list');
  var galleryEl = ln.querySelector('.gallery-grid');

  var current = 0;
  var isOpen = false;
  var busy = false;
  var closing = false;
  var swapping = false;
  var openerEl = null;
  var activeTl = null;
  var fly = null;
  var scrim = null;

  function pad(n) { return String(n).padStart(2, '0'); }

  function escAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function fill(i) {
    var e = DATA[i];
    if (!e) return;

    galleryEl.innerHTML = e.gallery.map(function (src, idx) {
      return '<div class="gallery-item"><img src="' + src + '" alt="' + escAttr(e.title) + ' — gallery image ' + (idx + 1) + '" loading="eager" decoding="async" draggable="false"></div>';
    }).join('');
    roleEl.innerHTML = e.role.map(function (r) { return '<li>' + r + '</li>'; }).join('');
    heroImg.src = e.img;
    heroImg.alt = e.title + ' — project cover';
    bgImg.src = e.bgImg;
    dateEl.textContent = e.date;
    titleEl.textContent = e.title;
    descEl.textContent = e.desc;
    tagsEl.innerHTML = e.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('');

    var next = DATA[(i + 1) % DATA.length];
    nextName.textContent = next.title;
    nextBtn.setAttribute('aria-label', 'Next project: ' + next.title);
    countEl.textContent = pad(i + 1);
    totalEl.textContent = ' / ' + pad(DATA.length);

    galleryReset();
  }

  function sectionEls() {
    return {
      titles: [dateEl, titleEl, descEl],
      tags: Array.prototype.slice.call(tagsEl.children),
      roles: Array.prototype.slice.call(roleEl.children),
      gallery: Array.prototype.slice.call(galleryEl.children)
    };
  }

  function resetContent() {
    var s = sectionEls();
    gsap.set(heroImg, { clipPath: 'inset(14% 10% 14% 10%)', scale: 1.12, transformOrigin: '50% 50%' });
    gsap.set(s.titles, { y: 46, opacity: 0 });
    gsap.set(s.tags, { y: 16, opacity: 0, scale: 0.94 });
    gsap.set(s.roles, { x: 14, opacity: 0 });
    gsap.set(s.gallery, { y: 64, opacity: 0 });
  }

  function showAllInstant() {
    var s = sectionEls();
    gsap.set(ln, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
    gsap.set([content, bar, heroImg].concat(s.titles, s.tags, s.roles, s.gallery), { clearProps: 'transform,opacity,clipPath' });
    bar.style.opacity = '1';
    ln.style.pointerEvents = 'all';
  }

  function revealContent(tl, t, fast) {
    var k = fast ? 0.8 : 1;
    var s = sectionEls();
    tl.to(bar, { opacity: 1, y: 0, duration: 0.55, ease: MOTION.ease.soft }, t)
      .to(heroImg, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: MOTION.dur.hero * k, ease: MOTION.ease.out }, t)
      .to(s.titles, { y: 0, opacity: 1, duration: 0.8 * k, stagger: 0.08, ease: MOTION.ease.soft }, t + 0.1)
      .to(s.tags, { y: 0, opacity: 1, scale: 1, duration: 0.5 * k, stagger: 0.035, ease: MOTION.ease.soft }, t + 0.25)
      .to(s.roles, { x: 0, opacity: 1, duration: 0.55 * k, stagger: 0.04, ease: MOTION.ease.soft }, t + 0.28)
      .to(s.gallery, { y: 0, opacity: 1, duration: 0.9 * k, stagger: 0.09, ease: MOTION.ease.out }, t + 0.2);
  }

  function removeLayers() {
    if (fly) { gsap.killTweensOf(fly); fly.remove(); fly = null; }
    if (scrim) { gsap.killTweensOf(scrim); scrim.remove(); scrim = null; }
  }

  function setPanelInert(on) {
    if (!ln) return;
    if (on) {
      if (!ln.hasAttribute('inert')) ln.setAttribute('inert', '');
      if (ln.getAttribute('aria-hidden') !== 'true') ln.setAttribute('aria-hidden', 'true');
    } else {
      if (ln.hasAttribute('inert')) ln.removeAttribute('inert');
      if (ln.hasAttribute('aria-hidden')) ln.removeAttribute('aria-hidden');
    }
  }
  // Closed project view: out of the tab order and the accessibility tree.
  setPanelInert(true);

  function openProject(i, sourceEl) {
    if (isOpen || closing) return;
    if (activeTl) { activeTl.kill(); activeTl = null; }
    removeLayers();

    openerEl = sourceEl || document.activeElement;
    current = i;
    isOpen = true;
    busy = true;

    if (lenis && lenis.stop) lenis.stop();
    document.body.classList.add('sidebar-open');
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    fill(i);
    ln.scrollTop = 0;
    ln.style.pointerEvents = 'all';
    setPanelInert(false);
    gsap.killTweensOf([ln, bar, content, heroImg, dateEl, titleEl, descEl]);
    gsap.set(ln, { opacity: 1 });

    if (reduced()) {
      showAllInstant();
      gsap.fromTo(ln, { opacity: 0.35 }, { opacity: 1, duration: 0.2, ease: 'power1.out', overwrite: 'auto', onComplete: function () { busy = false; } });
      focusClose();
      return;
    }

    // Source rectangle = the project card that was clicked.
    var r = sourceEl && sourceEl.getBoundingClientRect ? sourceEl.getBoundingClientRect() : null;
    if (!r || r.width < 20 || r.height < 20) {
      var w = Math.min(320, window.innerWidth * 0.6), h = w * 0.62;
      r = { left: (window.innerWidth - w) / 2, top: (window.innerHeight - h) / 2, width: w, height: h };
    }

    scrim = document.createElement('div');
    scrim.className = 'pv-scrim';
    document.body.appendChild(scrim);

    fly = document.createElement('div');
    fly.className = 'pv-fly';
    var flyImg = document.createElement('img');
    flyImg.alt = '';
    flyImg.src = DATA[i].img;
    fly.appendChild(flyImg);
    document.body.appendChild(fly);
    gsap.set(fly, { left: r.left, top: r.top, width: r.width, height: r.height, opacity: 1 });
    gsap.set(scrim, { opacity: 0 });

    gsap.set(bar, { opacity: 0, y: -16 });
    resetContent();
    gsap.set(ln, { clipPath: 'inset(100% 0% 0% 0%)' });

    var tl = gsap.timeline({
      defaults: { ease: MOTION.ease.soft },
      onComplete: function () { busy = false; activeTl = null; }
    });
    activeTl = tl;
    tl.to(scrim, { opacity: 1, duration: 0.5, ease: MOTION.ease.swift }, 0)
      .to(fly, { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, duration: MOTION.dur.transition, ease: MOTION.ease.inOut }, 0)
      .set(ln, { clipPath: 'inset(0% 0% 0% 0%)' }, 0.84)
      .to(fly, { opacity: 0, duration: 0.5, ease: 'power2.inOut', onComplete: function () { if (fly) { fly.remove(); fly = null; } } }, 0.88)
      .to(scrim, { opacity: 0, duration: 0.4, ease: 'power2.inOut', onComplete: function () { if (scrim) { scrim.remove(); scrim = null; } } }, 0.9)
      .call(function () { busy = false; focusClose(); }, null, 1.02);
    revealContent(tl, 1.02, false);
  }

  function focusClose() {
    if (!closeBtn || !isOpen) return;
    try { closeBtn.focus({ preventScroll: true }); } catch (e) { /* older browsers */ }
  }

  function closeProject() {
    if (!isOpen || closing) return;
    closing = true;
    if (activeTl) { activeTl.kill(); activeTl = null; }
    removeLayers();
    isOpen = false;
    busy = false;
    swapping = false;
    ln.classList.remove('pv-is-open');
    gsap.killTweensOf([ln, bar, content, heroImg, dateEl, titleEl, descEl]);

    function finish() {
      gsap.set(ln, { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 });
      gsap.set([content, bar], { clearProps: 'opacity,transform' });
      ln.style.pointerEvents = 'none';
      document.body.classList.remove('sidebar-open');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      setPanelInert(true);
      if (lenis && lenis.start) lenis.start();
      if (ScrollTrigger && ScrollTrigger.refresh) ScrollTrigger.refresh(true);
      closing = false;
      if (openerEl && openerEl.focus) {
        try { openerEl.focus({ preventScroll: true }); } catch (e) { /* noop */ }
        // ScrollTrigger's deferred "safe" refresh re-applies pinned sections a
        // moment later; when it does, a focused card inside the pin can be
        // dropped back to <body>. Put focus back if nothing else took it.
        var restore = openerEl;
        setTimeout(function () {
          if (document.body.classList.contains('sidebar-open')) return;
          var a = document.activeElement;
          if (!a || a === document.body) {
            try { restore.focus({ preventScroll: true }); } catch (e) { /* noop */ }
          }
        }, 380);
      }
    }

    if (reduced()) {
      gsap.to(ln, { opacity: 0, duration: 0.2, ease: 'power1.out', overwrite: true, onComplete: finish });
      return;
    }

    gsap.timeline({ onComplete: finish })
      .to([content, bar], { opacity: 0, y: -24, duration: MOTION.dur.fast, ease: MOTION.ease.inp, overwrite: true }, 0)
      .to(ln, { clipPath: 'inset(0% 0% 100% 0%)', duration: MOTION.dur.close, ease: MOTION.ease.inOut }, 0.16);
  }

  function swapTo(i) {
    if (!isOpen || closing) return;
    if (activeTl) { activeTl.kill(); activeTl = null; }
    swapping = false;
    removeLayers();

    if (reduced()) {
      fill(i);
      current = i;
      ln.scrollTop = 0;
      showAllInstant();
      focusClose();
      return;
    }

    swapping = true;
    // If the previous swap was still finishing, make sure the content wrapper
    // and hero are in a clean state before sliding the next project in.
    gsap.killTweensOf([content, heroImg, dateEl, titleEl, descEl]);
    gsap.set(content, { clearProps: 'x' });
    if (parseFloat(getComputedStyle(content).opacity) < 0.99) {
      // mid-swap interrupt: snap to the finished layout of the current project
      gsap.set(content, { opacity: 1, x: 0 });
      gsap.set([heroImg, dateEl, titleEl, descEl].concat(sectionEls().tags, sectionEls().roles, sectionEls().gallery), { clearProps: 'transform,opacity,clipPath' });
      gsap.set(bar, { opacity: 1, y: 0 });
    }

    var tl = gsap.timeline({
      defaults: { ease: MOTION.ease.soft },
      onComplete: function () { swapping = false; activeTl = null; focusClose(); }
    });
    activeTl = tl;
    tl.to(content, { opacity: 0, x: -36, duration: 0.28, ease: MOTION.ease.inp, overwrite: true }, 0)
      .add(function () {
        fill(i);
        current = i;
        ln.scrollTop = 0;
        gsap.set(content, { x: 40 });
        resetContent();
        gsap.set(bar, { opacity: 1, y: 0 });
      }, 0.29)
      .to(content, { opacity: 1, x: 0, duration: 0.6, ease: MOTION.ease.out, overwrite: true }, 0.3);
    revealContent(tl, 0.34, true);
  }

  /* ---- events ---- */
  closeBtn.addEventListener('click', closeProject);
  nextBtn.addEventListener('click', function () { swapTo((current + 1) % DATA.length); });

  // Take over project-card clicks before the template's own handler runs.
  document.addEventListener('click', function (ev) {
    var step = ev.target && ev.target.closest ? ev.target.closest('#work .step') : null;
    if (!step) return;
    ev.preventDefault();
    ev.stopPropagation();
    var steps = document.querySelectorAll('#work .step');
    var idx = Array.prototype.indexOf.call(steps, step);
    if (idx >= 0) openProject(idx, step);
  }, true);

  // Keyboard: Escape closes; Tab stays inside the open case study.
  document.addEventListener('keydown', function (ev) {
    if (!isOpen) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      closeProject();
      return;
    }
    if (ev.key === 'Tab') {
      var items = Array.prototype.slice.call(ln.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')).filter(function (el) {
        return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
      });
      if (!items.length) { ev.preventDefault(); return; }
      var first = items[0], last = items[items.length - 1];
      var active = document.activeElement;
      if (ev.shiftKey && (active === first || !ln.contains(active))) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && (active === last || !ln.contains(active))) { ev.preventDefault(); first.focus(); }
    }
  }, true);

  /* ------------------------------------------------------------------ */
  /* ITEM 2 — Gallery: swipe on touch, drag on desktop, gentle parallax  */
  /* ------------------------------------------------------------------ */

  var prevBtn = ln.querySelector('.pv-arrow--prev');
  var nextBtn = ln.querySelector('.pv-arrow--next');
  var galleryIndexEl = ln.querySelector('.pv-gallery-index');
  var galleryFillEl = ln.querySelector('.pv-gallery-fill');

  var gal = {
    drag: false,
    moved: false,
    startX: 0,
    startScroll: 0,
    lastX: 0,
    lastT: 0,
    vel: 0,
    raf: 0,
    tween: null
  };

  function galleryItems() {
    return Array.prototype.slice.call(galleryEl.querySelectorAll('.gallery-item'));
  }

  function galleryStep() {
    var it = galleryItems();
    return it.length > 1 ? Math.max(1, it[1].offsetLeft - it[0].offsetLeft) : 1;
  }

  // Scroll position that snaps card i to the start of the track.
  function galleryTarget(i) {
    var it = galleryItems();
    if (!it.length) return 0;
    var idx = Math.max(0, Math.min(it.length - 1, i));
    var raw = it[idx].offsetLeft - it[0].offsetLeft;
    var max = Math.max(0, galleryEl.scrollWidth - galleryEl.clientWidth);
    return Math.max(0, Math.min(max, raw));
  }

  function galleryCurrent() {
    var it = galleryItems();
    if (!it.length) return 0;
    var max = Math.max(0, galleryEl.scrollWidth - galleryEl.clientWidth);
    if (max <= 1) return 0;
    if (galleryEl.scrollLeft >= max - 2) return it.length - 1;
    var idx = Math.round(galleryEl.scrollLeft / galleryStep());
    return Math.max(0, Math.min(it.length - 1, idx));
  }

  function galleryMeta() {
    var n = galleryItems().length;
    if (!n) return;
    var idx = galleryCurrent();
    if (galleryIndexEl) galleryIndexEl.textContent = pad(idx + 1) + ' / ' + pad(n);
    if (galleryFillEl) galleryFillEl.style.transform = 'scaleX(' + ((idx + 1) / n).toFixed(4) + ')';
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= n - 1;
  }

  // Gentle parallax: each image drifts a few percent inside its frame based on
  // how far its card sits from the centre of the track viewport.
  function galleryParallax() {
    var items = galleryItems();
    if (!items.length) return;
    if (reduced()) {
      items.forEach(function (el) {
        var im = el.querySelector('img');
        if (im) im.style.transform = '';
      });
      return;
    }
    var tr = galleryEl.getBoundingClientRect();
    if (!tr.width) return;
    var cx = tr.width / 2;
    items.forEach(function (el) {
      var im = el.querySelector('img');
      if (!im) return;
      var r = el.getBoundingClientRect();
      if (r.width === 0) return;
      // Skip cards that are far outside the track viewport.
      if (r.right < tr.left - 80 || r.left > tr.right + 80) return;
      var center = (r.left - tr.left) + r.width / 2;
      var t = (center - cx) / (cx + r.width / 2);
      t = Math.max(-1, Math.min(1, t));
      var amp = r.width < 500 ? 2.2 : 2.6;
      im.style.transform = 'translate3d(' + (t * amp).toFixed(2) + '%, 0, 0)';
    });
  }

  function galleryUpdate() {
    if (gal.raf) return;
    gal.raf = requestAnimationFrame(function () {
      gal.raf = 0;
      galleryMeta();
      galleryParallax();
    });
  }

  function galleryGoTo(i, animate) {
    var n = galleryItems().length;
    if (!n) return;
    var idx = Math.max(0, Math.min(n - 1, i));
    var left = galleryTarget(idx);
    if (gal.tween) { gal.tween.kill(); gal.tween = null; }
    if (!animate || reduced()) {
      galleryEl.classList.remove('is-dragging');
      galleryEl.scrollLeft = left;
      galleryUpdate();
      return;
    }
    galleryEl.classList.add('is-dragging'); // let the tween own the motion (CSS snap paused)
    gal.tween = gsap.to(galleryEl, {
      scrollLeft: left,
      duration: 0.55,
      ease: MOTION.ease.soft,
      overwrite: true,
      onUpdate: galleryUpdate,
      onComplete: function () {
        gal.tween = null;
        galleryEl.classList.remove('is-dragging');
        galleryUpdate();
      }
    });
  }

  function galleryReset() {
    if (gal.tween) { gal.tween.kill(); gal.tween = null; }
    gal.drag = false;
    gal.moved = false;
    galleryEl.classList.remove('is-dragging');
    galleryEl.scrollLeft = 0;
    galleryUpdate();
    requestAnimationFrame(function () { galleryMeta(); galleryParallax(); });
  }

  function initGallery() {
    if (!galleryEl) return;

    // Mouse / pen drag. Touch input is left to native horizontal scroll + snap.
    galleryEl.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return;
      if (e.button !== undefined && e.button !== 0) return;
      if (gal.tween) { gal.tween.kill(); gal.tween = null; }
      gal.drag = true;
      gal.moved = false;
      gal.startX = e.clientX;
      gal.startScroll = galleryEl.scrollLeft;
      gal.lastX = e.clientX;
      gal.lastT = performance.now();
      gal.vel = 0;
      galleryEl.classList.add('is-dragging');
      try { galleryEl.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    });

    galleryEl.addEventListener('pointermove', function (e) {
      if (!gal.drag) return;
      var dx = e.clientX - gal.startX;
      if (Math.abs(dx) > 5) gal.moved = true;
      var now = performance.now();
      var dt = now - gal.lastT;
      if (dt > 0) gal.vel = 0.75 * gal.vel + 0.25 * ((e.clientX - gal.lastX) / dt);
      gal.lastX = e.clientX;
      gal.lastT = now;
      if (gal.moved) {
        e.preventDefault();
        galleryEl.scrollLeft = gal.startScroll - dx;
      }
    });

    function endDrag(e) {
      if (!gal.drag) return;
      gal.drag = false;
      try { galleryEl.releasePointerCapture(e.pointerId); } catch (err) { /* noop */ }
      if (!gal.moved) {
        galleryEl.classList.remove('is-dragging');
        galleryUpdate();
        return;
      }
      // Project the throw briefly, then settle on the nearest card.
      var step = galleryStep();
      var projected = galleryEl.scrollLeft - gal.vel * 180;
      var idx = step > 0 ? Math.round(projected / step) : 0;
      galleryGoTo(idx, true);
    }
    galleryEl.addEventListener('pointerup', endDrag);
    galleryEl.addEventListener('pointercancel', endDrag);
    galleryEl.addEventListener('dragstart', function (e) { e.preventDefault(); });

    galleryEl.addEventListener('scroll', galleryUpdate, { passive: true });

    // Keyboard: arrows step one card at a time.
    galleryEl.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k !== 'ArrowLeft' && k !== 'ArrowRight' && k !== 'Home' && k !== 'End') return;
      e.preventDefault();
      var idx = galleryCurrent();
      if (k === 'ArrowLeft') galleryGoTo(idx - 1, true);
      else if (k === 'ArrowRight') galleryGoTo(idx + 1, true);
      else if (k === 'Home') galleryGoTo(0, true);
      else galleryGoTo(galleryItems().length - 1, true);
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { galleryGoTo(galleryCurrent() - 1, true); });
    if (nextBtn) nextBtn.addEventListener('click', function () { galleryGoTo(galleryCurrent() + 1, true); });
    window.addEventListener('resize', galleryUpdate);
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', galleryUpdate);
  }

  galleryReset();
  initGallery();

  // Expose a tiny hook for later polish modules (gallery) without globals leaking.
  window.__pv = {
    motion: MOTION,
    reduced: reduced,
    data: DATA,
    panel: ln,
    gallery: { goTo: galleryGoTo, current: galleryCurrent, items: galleryItems, update: galleryUpdate },
    get current() { return current; },
    isOpen: function () { return isOpen; }
  };

  /* ------------------------------------------------------------------ */
  /* ITEM 4 — Performance: pause off-screen / covered WebGL, videos,    */
  /* lazy-loaded images (markup) and smooth touch scrolling (Lenis).    */
  /* The three render loops in assets/index-BXnpqJiu.js now consult     */
  /* window.__mmVisible(el) before doing any GPU work.                  */
  /* ------------------------------------------------------------------ */

  var visMap = new WeakMap();

  window.__mmVisible = function (el) {
    if (!el) return true;
    var v = visMap.get(el);
    return v === undefined ? true : v;
  };

  (function initPerf() {
    var fluid = document.getElementById('fluid2');
    var statue = document.querySelector('.roman-statue-viewer');
    var awards = document.querySelector('.regonizations-canvas');
    var fixedTargets = [statue, fluid].filter(Boolean);
    var overlays = ['.modal-contact-us', '.modal-blogs', '.navigation-menu'];

    // True while a full-screen layer covers the fixed WebGL canvases.
    function covered() {
      if (document.body.classList.contains('sidebar-open')) return true;
      for (var i = 0; i < overlays.length; i++) {
        var el = document.querySelector(overlays[i]);
        if (!el) continue;
        var cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        if (overlays[i] === '.modal-blogs') {
          if (cs.pointerEvents !== 'none') return true;
        } else {
          // Clip-path panels (contact modal) are "open" only while the top
          // inset is small; closed they sit at inset(100% 0% 0% 0%).
          var cp = cs.clipPath || '';
          var m = cp.match(/inset\(\s*([\d.]+)%/);
          var topInset = m ? parseFloat(m[1]) : 0;
          if (topInset >= 50) continue;
          if (parseFloat(cs.opacity || '1') > 0.04) return true;
        }
      }
      return false;
    }

    var ioFlag = new WeakMap();

    function sync() {
      var cov = covered();
      for (var i = 0; i < fixedTargets.length; i++) {
        var el = fixedTargets[i];
        var shown = ioFlag.get(el) !== false && el.getClientRects().length > 0;
        visMap.set(el, shown && !cov);
      }
      if (awards) visMap.set(awards, ioFlag.get(awards) !== false && !cov);
    }

    // Any <video> added now or later: play only while on screen.
    var videos = new WeakMap();
    function trackVideo(v) {
      if (!v || videos.has(v)) return;
      videos.set(v, { want: false });
      if (io) io.observe(v);
      v.addEventListener('play', function () { videos.get(v).want = true; });
      v.addEventListener('pause', function () { if (!v.__pvAutoPaused) videos.get(v).want = false; });
    }

    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var el = en.target;
          ioFlag.set(el, en.isIntersecting);
          if (el.tagName === 'VIDEO') {
            var st = videos.get(el);
            if (!st) return;
            if (en.isIntersecting) {
              if (st.want && el.paused && !el.ended) {
                el.__pvAutoPaused = false;
                var pr = el.play();
                if (pr && pr.catch) pr.catch(function () {});
              }
            } else if (!el.paused) {
              st.want = true;
              el.__pvAutoPaused = true;
              el.pause();
            }
          }
        });
        sync();
      }, { rootMargin: '120px 0px', threshold: 0.01 });
      [statue, fluid, awards].forEach(function (el) { if (el && !ioFlag.has(el)) io.observe(el); });
    }

    function scanVideos(root) {
      if (!root || root.nodeType !== 1) return;
      if (root.tagName === 'VIDEO') trackVideo(root);
      if (root.querySelectorAll) Array.prototype.forEach.call(root.querySelectorAll('video'), trackVideo);
    }
    scanVideos(document.body);

    if ('MutationObserver' in window) {
      var mo = new MutationObserver(function (muts) {
        var needsScan = false;
        muts.forEach(function (m) {
          if (m.type === 'childList') { needsScan = true; }
        });
        if (needsScan) {
          muts.forEach(function (m) {
            Array.prototype.forEach.call(m.addedNodes, scanVideos);
          });
        }
        sync();
      });
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      overlays.forEach(function (sel) {
        var el = document.querySelector(sel);
        if (el) mo.observe(el, { attributes: true, attributeFilter: ['style', 'class'] });
      });
      mo.observe(document.body, { childList: true });
    }

    window.addEventListener('resize', sync);
    document.addEventListener('visibilitychange', sync);
    // First pass once layout/observer callbacks have settled.
    sync();
    requestAnimationFrame(sync);

    // Phone scrolling: the build already runs Lenis with syncTouch enabled
    // (smooth, inertial touch scrolling). Keep the touch response in sync with
    // the site's 1.2s easing rhythm and allow nested scrollers (project view,
    // gallery) to keep their own native scrolling.
    if (lenis && lenis.options) {
      lenis.options.syncTouch = true;
      lenis.options.syncTouchLerp = 0.085;
      lenis.options.touchInertiaExponent = 1.6;
      lenis.options.allowNestedScroll = true;
    }
  })();

  /* ------------------------------------------------------------------ */
  /* ITEM 5 — Accessibility: keyboard operation, dialogs, focus return, */
  /* visible focus rings and reduced-motion support.                     */
  /* ------------------------------------------------------------------ */

  (function initA11y() {
    var blogModal = document.querySelector('.modal-blogs');
    var blogClose = document.querySelector('.close-sidebar-blog');
    var contactModal = document.querySelector('.modal-contact-us');
    var closeContact = document.querySelector('.close-sidebar-contact');
    var ctaConnect = document.querySelector('.cta-connect');
    var ctaFooter = document.getElementById('contactopen');
    var menuBar = document.querySelector('.menu-2-bar');
    var navMenu = document.querySelector('.navigation-menu');
    var cards = Array.prototype.slice.call(document.querySelectorAll('.card-1'));
    var steps = Array.prototype.slice.call(document.querySelectorAll('#work .step'));
    var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

    /* ---- Decorative layers: hidden from assistive tech ----------------- */
    ['.custom-cursor', '.circle-follow-view', '#fluid2', '.roman-statue-viewer',
     '.regonizations-canvas', '.site-pre-loader', '#loader-canvas', '.bars-overlays',
     '.sound-follow'].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) el.setAttribute('aria-hidden', 'true');
    });

    /* ---- Dialog semantics ---------------------------------------------- */
    function asDialog(el, label) {
      if (!el) return;
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-label', label);
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    }
    asDialog(contactModal, 'Contact form');
    asDialog(blogModal, 'Journal preview');
    if (navMenu) {
      if (!navMenu.id) navMenu.id = 'site-menu';
      asDialog(navMenu, 'Site menu');
    }

    /* ---- Keyboard activation for elements that are <div>s in the build -- */
    function onKeyActivate(el, activate) {
      if (!el || el.__pvKey) return;
      el.__pvKey = true;
      el.addEventListener('keydown', function (ev) {
        if (ev.target !== el) return;
        if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
          if (ev.repeat) return;
          ev.preventDefault();
          if (activate) activate(); else el.click();
        }
      });
    }
    function asButton(el, label, activate) {
      if (!el) return;
      if (el.tagName !== 'BUTTON' && el.tagName !== 'A') {
        el.setAttribute('role', 'button');
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      }
      if (label && !el.hasAttribute('aria-label')) el.setAttribute('aria-label', label);
      onKeyActivate(el, activate);
    }

    // The template ignores close requests for the journal preview while its
    // ~2.1s opening tween is still running (a flag shared by open/close).
    // Keyboard users should not have to wait for that animation: ask to close
    // right away and keep asking until the template accepts it.
    var blogRetry = 0;
    function insistBlogClose() {
      if (!blogClose || !blogIsOpen()) return;
      blogClose.click();
      if (!blogIsOpen() || blogRetry) return;
      var tries = 0;
      blogRetry = setInterval(function () {
        if (!blogIsOpen() || ++tries > 32) { clearInterval(blogRetry); blogRetry = 0; return; }
        blogClose.click();
      }, 120);
    }

    asButton(ctaConnect, "Let's connect — open contact form");
    asButton(ctaFooter, "Let's be creative — open contact form");
    asButton(menuBar, 'Open menu');
    if (menuBar && navMenu) menuBar.setAttribute('aria-controls', navMenu.id);
    asButton(blogClose, 'Close journal preview', insistBlogClose);
    asButton(closeContact, 'Close contact form');

    cards.forEach(function (card, i) {
      var p = card.querySelector('p');
      var name = p && p.textContent ? p.textContent.replace(/\s+/g, ' ').trim() : 'journal post ' + (i + 1);
      asButton(card, 'Open journal preview: ' + name);
    });

    steps.forEach(function (step, i) {
      step.setAttribute('tabindex', '-1');
      var d = DATA[i];
      var name = (d && (d.title || d.side)) || 'Project ' + (i + 1);
      asButton(step, 'Open case study: ' + name);
    });

    /* ---- Inert + focus handling for the template's three overlays ------ */
    function setInert(el, on) {
      if (!el) return;
      if (on) {
        if (!el.hasAttribute('inert')) el.setAttribute('inert', '');
        if (el.getAttribute('aria-hidden') !== 'true') el.setAttribute('aria-hidden', 'true');
      } else {
        if (el.hasAttribute('inert')) el.removeAttribute('inert');
        if (el.hasAttribute('aria-hidden')) el.removeAttribute('aria-hidden');
      }
    }

    function shown(el) {
      if (!el) return false;
      var cs = getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden';
    }
    function contactIsOpen() {
      if (!shown(contactModal)) return false;
      // Closed = fully clipped (top inset 100%) or hidden. As soon as the
      // opening tween starts moving the clip, treat the dialog as open so the
      // panel leaves the inert state and receives focus right away.
      var m = (getComputedStyle(contactModal).clipPath || '').match(/inset\(\s*([\d.]+)%/);
      return !(m && parseFloat(m[1]) >= 99);
    }
    function blogIsOpen() {
      return shown(blogModal) && getComputedStyle(blogModal).pointerEvents !== 'none';
    }
    function menuIsOpen() {
      return shown(navMenu) && getComputedStyle(navMenu).pointerEvents !== 'none';
    }

    function focusables(root) {
      if (!root) return [];
      return Array.prototype.slice.call(root.querySelectorAll(FOCUSABLE)).filter(function (el) {
        if (el.closest && el.closest('[inert]')) return false;
        var cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        var r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
    }
    function focusEl(el) {
      if (!el || !el.focus) return false;
      try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) { return false; } }
      return document.activeElement === el;
    }

    /* ---- Remember which control opened each overlay -------------------- */
    var blogTrigger = null;
    var contactTrigger = null;
    cards.forEach(function (card) {
      card.addEventListener('click', function () { blogTrigger = card; }, true);
    });
    document.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('.cta-connect, #contactopen') : null;
      if (t) contactTrigger = t;
    }, true);

    var overlay = { contact: false, blog: false, menu: false };
    var timers = {};
    function later(key, fn, ms) {
      if (timers[key]) clearTimeout(timers[key]);
      timers[key] = setTimeout(function () { timers[key] = 0; fn(); }, ms);
    }
    function restoreFocus(container, target) {
      var active = document.activeElement;
      var idle = !active || active === document.body || active === document.documentElement;
      if (!(idle || (container && container.contains(active)) || active === container)) return;
      if (target && target.focus) { try { target.focus({ preventScroll: true }); } catch (e) { /* noop */ } }
    }
    function focusFirstLink(root) {
      var list = focusables(root);
      if (list.length) focusEl(list[0]); else focusEl(root);
    }

    function syncOverlays() {
      var cOpen = contactIsOpen();
      setInert(contactModal, !cOpen);
      if (cOpen !== overlay.contact) {
        overlay.contact = cOpen;
        if (cOpen) {
          later('contactOpen', function () { if (contactIsOpen()) focusEl(contactModal); }, 120);
        } else {
          later('contactClose', function () { restoreFocus(contactModal, contactTrigger); }, 40);
        }
      }

      var bOpen = blogIsOpen();
      setInert(blogModal, !bOpen);
      if (bOpen !== overlay.blog) {
        overlay.blog = bOpen;
        if (bOpen) {
          if (blogRetry) { clearInterval(blogRetry); blogRetry = 0; }
          later('blogOpen', function () { if (blogIsOpen()) focusEl(blogModal); }, 120);
        } else {
          later('blogClose', function () { restoreFocus(blogModal, blogTrigger); }, 40);
        }
      }

      var mOpen = menuIsOpen();
      setInert(navMenu, !mOpen);
      if (menuBar) {
        menuBar.setAttribute('aria-expanded', mOpen ? 'true' : 'false');
        menuBar.setAttribute('aria-label', mOpen ? 'Close menu' : 'Open menu');
      }
      if (mOpen !== overlay.menu) {
        overlay.menu = mOpen;
        if (mOpen) {
          later('menuOpen', function () { if (menuIsOpen()) focusFirstLink(navMenu); }, 380);
        } else {
          later('menuClose', function () { restoreFocus(navMenu, menuBar); }, 40);
        }
      }
    }

    if ('MutationObserver' in window) {
      var mo = new MutationObserver(syncOverlays);
      [contactModal, blogModal, navMenu].forEach(function (el) {
        if (el) mo.observe(el, { attributes: true, attributeFilter: ['style', 'class'] });
      });
    }

    // Escape closes the open overlay; Tab stays inside it (project view has its own trap).
    document.addEventListener('keydown', function (ev) {
      if (isOpen) return;
      if (ev.key === 'Escape' || ev.key === 'Esc') {
        if (blogIsOpen()) {
          ev.preventDefault();
          insistBlogClose();
          return;
        }
        if (menuIsOpen()) {
          ev.preventDefault();
          if (menuBar) menuBar.click();
          return;
        }
        if (contactIsOpen()) {
          ev.preventDefault();
          if (closeContact) closeContact.click();
          return;
        }
        return;
      }
      if (ev.key !== 'Tab') return;
      var container = contactIsOpen() ? contactModal : blogIsOpen() ? blogModal : menuIsOpen() ? navMenu : null;
      if (!container) return;
      var items = focusables(container);
      if (!items.length) { ev.preventDefault(); focusEl(container); return; }
      var first = items[0];
      var last = items[items.length - 1];
      var active = document.activeElement;
      if (!container.contains(active)) { ev.preventDefault(); focusEl(first); return; }
      if (ev.shiftKey) {
        if (active === first || active === container) { ev.preventDefault(); focusEl(last); }
      } else if (active === last) {
        ev.preventDefault();
        focusEl(first);
      }
    }, true);

    /* ---- Tab order follows what is actually on screen ------------------ */
    var rafId = 0;
    var settleId = 0;
    function syncInteractiveVisibility() {
      rafId = 0;
      // Project cards: only the card currently featured on screen is tabbable.
      var best = -1, bestOp = 0, bestArea = 0;
      for (var i = 0; i < steps.length; i++) {
        var el = steps[i];
        var cs = getComputedStyle(el);
        var r = el.getBoundingClientRect();
        var op = parseFloat(cs.opacity || '1');
        if (op < 0.9 || cs.pointerEvents === 'none') continue;
        if (r.width < 1 || r.height < 1) continue;
        if (r.bottom <= 0 || r.top >= window.innerHeight || r.right <= 0 || r.left >= window.innerWidth) continue;
        var area = r.width * r.height;
        if (op > bestOp + 0.01 || (Math.abs(op - bestOp) <= 0.01 && area > bestArea)) { best = i; bestOp = op; bestArea = area; }
      }
      for (var j = 0; j < steps.length; j++) steps[j].tabIndex = j === best ? 0 : -1;

      // Floating CTA: skip it in the tab order while the build slides it off-screen.
      if (ctaConnect) {
        var c = ctaConnect.getBoundingClientRect();
        var ccs = getComputedStyle(ctaConnect);
        var inView = c.width > 0 && c.right > 8 && c.left < window.innerWidth - 8 && c.bottom > 8 && c.top < window.innerHeight - 8;
        ctaConnect.tabIndex = inView && ccs.pointerEvents !== 'none' ? 0 : -1;
      }
    }
    function queueInteractiveSync() {
      if (!rafId) rafId = requestAnimationFrame(syncInteractiveVisibility);
    }
    function onScrollOrResize() {
      queueInteractiveSync();
      if (settleId) clearTimeout(settleId);
      settleId = setTimeout(queueInteractiveSync, 420);
    }
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);

    // First paint + after the loader / fonts / intro tweens have settled.
    syncOverlays();
    queueInteractiveSync();
    [500, 1800, 4200, 9000].forEach(function (ms) {
      setTimeout(function () { syncOverlays(); queueInteractiveSync(); }, ms);
    });

    /* ---- Reduced motion: no smooth scrolling / inertia ----------------- */
    function applyMotionPrefs() {
      if (!lenis || !lenis.options) return;
      var o = lenis.options;
      if (reduced()) {
        o.smoothWheel = false;
        o.syncTouchLerp = 1;
        o.touchInertiaExponent = 1;
      } else {
        o.smoothWheel = true;
        o.syncTouchLerp = 0.085;
        o.touchInertiaExponent = 1.6;
      }
    }
    applyMotionPrefs();
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', applyMotionPrefs);
  })();
})();
