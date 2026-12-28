/**
 * Bento Grid Móvil + Historias de Oficios (< 1024px)
 * Sincronizado con los filtros, buscador y mapa existentes en app.js.
 */
(function () {
  'use strict';

  var STORY_ITEMS = [
    {
      key: 'todos',
      label: 'Todos',
      svg: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'
    },
    {
      key: '24h',
      label: '24h',
      svg: '<path d="M7 18v-6a5 5 0 1 1 10 0v6"/><path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2Z"/><path d="M21 12h1"/><path d="M18.5 4.5 18 5"/><path d="M2 12h1"/><path d="M12 2v1"/>'
    },
    {
      key: 'Plomería',
      label: 'Plomería',
      svg: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'
    },
    {
      key: 'Electricidad',
      label: 'Eléctrico',
      svg: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'
    },
    {
      key: 'Carpintería',
      label: 'Madera',
      svg: '<path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/>'
    },
    {
      key: 'Herrería',
      label: 'Herrería',
      svg: '<path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/>'
    },
    {
      key: 'Albañilería',
      label: 'Obra',
      svg: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 9v6"/><path d="M16 15v6"/><path d="M16 3v6"/><path d="M3 15h18"/><path d="M3 9h18"/><path d="M8 15v6"/><path d="M8 3v6"/>'
    },
    {
      key: 'Reparación de electrodomésticos',
      label: 'Climas',
      svg: '<line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/>'
    },
    {
      key: 'Cerrajería',
      label: 'Cerrajería',
      svg: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>'
    },
    {
      key: 'Pintura',
      label: 'Pintura',
      svg: '<path d="m14.622 17.897-10.68-2.913"/><path d="M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z"/>'
    },
    {
      key: 'Mecánica ligera',
      label: 'Mecánica',
      svg: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>'
    },
    {
      key: 'Miscelánea',
      label: 'Miscelánea',
      svg: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M2 7h20"/>'
    }
  ];

  function initMobileBento() {
    var hub = document.getElementById('mobile-bento-hub');
    if (!hub) return;

    var strip = document.getElementById('mb-stories-strip');
    var mobileSearch = document.getElementById('mb-search-input');
    var mobileClear = document.getElementById('mb-search-clear');
    var desktopSearch = document.getElementById('search-input');
    var selectOficio = document.getElementById('select-oficio');
    var selectZona = document.getElementById('select-zona');
    var checkEmergencias = document.getElementById('check-emergencias');
    var btnZona = document.getElementById('mb-pill-zona');
    var zonaLabel = document.getElementById('mb-zona-label');
    var btnFav = document.getElementById('mb-pill-fav');
    var btn24h = document.getElementById('mb-pill-24h');
    var btnMapTile = document.getElementById('mb-bento-map-btn');
    var mapBadgeSrc = document.getElementById('map-workers-badge');
    var mbMapCount = document.getElementById('mb-map-count');
    var favBadgeSrc = document.getElementById('favorites-count-badge');
    var mbFavCount = document.getElementById('mb-fav-count');
    var resultsCountSrc = document.getElementById('results-count');
    var mbResultsText = document.getElementById('mb-results-text');
    var btnResetSrc = document.getElementById('btn-reset-filters');
    var mbResetBtn = document.getElementById('mb-reset-btn');

    // Bottom Sheet reutilizable para Colonias y Todas (+26) categorías
    var sheetRoot = document.createElement('div');
    sheetRoot.className = 'mb-sheet-root';
    sheetRoot.innerHTML =
      '<div class="mb-sheet-backdrop" data-mb-sheet-close="true"></div>' +
      '<div class="mb-sheet-panel" role="dialog" aria-modal="true">' +
      '  <div class="mb-sheet-header">' +
      '    <span id="mb-sheet-title" class="mb-sheet-title"></span>' +
      '    <button type="button" class="mb-sheet-close" data-mb-sheet-close="true">Cerrar</button>' +
      '  </div>' +
      '  <div id="mb-sheet-body" class="mb-sheet-body"></div>' +
      '</div>';
    document.body.appendChild(sheetRoot);

    var sheetTitle = sheetRoot.querySelector('#mb-sheet-title');
    var sheetBody = sheetRoot.querySelector('#mb-sheet-body');

    function closeSheet() {
      sheetRoot.classList.remove('is-open');
    }

    sheetRoot.addEventListener('click', function (e) {
      if (e.target && e.target.closest('[data-mb-sheet-close="true"]')) {
        closeSheet();
      }
    });

    function openCategoriesSheet() {
      if (!selectOficio) return;
      sheetTitle.textContent = 'Todas las categorías';
      var currentVal = selectOficio.value;
      var opts = Array.from(selectOficio.options).filter(function (o) { return o.value !== 'todos'; });
      var cardsHtml = opts.map(function (opt) {
        var activeCls = opt.value === currentVal ? ' is-active' : '';
        var cleanText = opt.textContent.replace(/^[^\w\s]+\s*/, '').trim();
        var iconSvg = typeof window.getOficioIconHtml === 'function'
          ? window.getOficioIconHtml(opt.value, 18)
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/></svg>';
        return '<button type="button" class="mb-cat-card' + activeCls + '" data-mb-cat="' + opt.value.replace(/"/g, '&quot;') + '">' + iconSvg + '<span>' + cleanText + '</span></button>';
      }).join('');
      sheetBody.innerHTML = '<div class="mb-cats-grid">' + cardsHtml + '</div>';
      sheetBody.querySelectorAll('[data-mb-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var val = btn.getAttribute('data-mb-cat');
          selectOficio.value = val;
          selectOficio.dispatchEvent(new Event('change', { bubbles: true }));
          closeSheet();
        });
      });
      sheetRoot.classList.add('is-open');
    }

    function openZonaSheet() {
      if (!selectZona) return;
      sheetTitle.textContent = 'Colonia o Sindicatura';
      var currentVal = selectZona.value;
      var opts = Array.from(selectZona.options);
      sheetBody.innerHTML = opts.map(function (opt) {
        var activeCls = opt.value === currentVal ? ' is-active' : '';
        var label = opt.value === 'todas' ? 'Todo el Municipio de Ahome' : opt.textContent.trim();
        return '<button type="button" class="mb-zona-opt' + activeCls + '" data-mb-zona="' + opt.value.replace(/"/g, '&quot;') + '">' + label + '</button>';
      }).join('');
      sheetBody.querySelectorAll('[data-mb-zona]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var val = btn.getAttribute('data-mb-zona');
          selectZona.value = val;
          selectZona.dispatchEvent(new Event('change', { bubbles: true }));
          closeSheet();
        });
      });
      sheetRoot.classList.add('is-open');
    }

    // Renderizar historias de oficios + botón final "Todas (+26)"
    if (strip) {
      var storiesHtml = STORY_ITEMS.map(function (item, idx) {
        var activeClass = idx === 0 ? ' is-active' : '';
        return (
          '<button type="button" class="mb-story-btn' + activeClass + '" data-story-key="' + item.key + '">' +
          '  <span class="mb-story-ring">' +
          '    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + item.svg + '</svg>' +
          '  </span>' +
          '  <span class="mb-story-label">' + item.label + '</span>' +
          '</button>'
        );
      }).join('');

      var totalCats = selectOficio ? Math.max(selectOficio.options.length - 1, 26) : 26;
      storiesHtml +=
        '<button type="button" class="mb-story-btn is-more" data-story-key="__all__">' +
        '  <span class="mb-story-ring">' +
        '    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>' +
        '  </span>' +
        '  <span class="mb-story-label">Todas (+' + totalCats + ')</span>' +
        '</button>';

      strip.innerHTML = storiesHtml;

      strip.addEventListener('click', function (e) {
        var btn = e.target.closest('.mb-story-btn');
        if (!btn) return;
        var key = btn.getAttribute('data-story-key');

        if (key === '__all__') {
          openCategoriesSheet();
          return;
        }

        strip.querySelectorAll('.mb-story-btn').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });

        if (key === '24h') {
          if (selectOficio) {
            selectOficio.value = 'todos';
            selectOficio.dispatchEvent(new Event('change', { bubbles: true }));
          }
          if (checkEmergencias && !checkEmergencias.checked) {
            checkEmergencias.checked = true;
            checkEmergencias.dispatchEvent(new Event('change', { bubbles: true }));
          }
        } else {
          if (checkEmergencias && checkEmergencias.checked) {
            checkEmergencias.checked = false;
            checkEmergencias.dispatchEvent(new Event('change', { bubbles: true }));
          }
          if (selectOficio) {
            selectOficio.value = key;
            selectOficio.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
      });
    }

    // Sincronizar buscador móvil <-> escritorio
    if (mobileSearch && desktopSearch) {
      mobileSearch.addEventListener('input', function () {
        desktopSearch.value = mobileSearch.value;
        desktopSearch.dispatchEvent(new Event('input', { bubbles: true }));
        if (mobileClear) {
          mobileClear.classList.toggle('is-visible', mobileSearch.value.trim().length > 0);
        }
      });

      mobileSearch.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (typeof window.checkEasterEggTrigger === 'function' && window.checkEasterEggTrigger(mobileSearch.value, true)) {
            mobileSearch.blur();
            return;
          }
          mobileSearch.blur();
        }
      });

      desktopSearch.addEventListener('input', function () {
        if (mobileSearch.value !== desktopSearch.value) {
          mobileSearch.value = desktopSearch.value;
          if (mobileClear) {
            mobileClear.classList.toggle('is-visible', mobileSearch.value.trim().length > 0);
          }
        }
      });
    }

    if (mobileClear && mobileSearch) {
      mobileClear.addEventListener('click', function () {
        mobileSearch.value = '';
        mobileClear.classList.remove('is-visible');
        if (desktopSearch) {
          desktopSearch.value = '';
          desktopSearch.dispatchEvent(new Event('input', { bubbles: true }));
        }
        mobileSearch.focus();
      });
    }

    // Sincronizar selección de categoría desde el select nativo hacia las historias
    if (selectOficio && strip) {
      selectOficio.addEventListener('change', function () {
        var val = selectOficio.value;
        var is24 = checkEmergencias && checkEmergencias.checked;
        var targetKey = is24 && val === 'todos' ? '24h' : val;
        strip.querySelectorAll('.mb-story-btn').forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-story-key') === targetKey);
        });
      });
    }

    // Vista de mapa como pestaña independiente en móvil/tablet (< 1024px)
    var dirSection = document.getElementById('directorio');
    var previousOverflow = '';

    function injectMapCloseBar() {
      if (!dirSection || dirSection.querySelector('.mb-map-closebar')) return;
      var bar = document.createElement('div');
      bar.className = 'mb-map-closebar';
      bar.innerHTML =
        '<button type="button" id="mb-close-map-btn" class="mb-map-back-btn">' +
        '  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>' +
        '  <span>Volver al directorio</span>' +
        '</button>' +
        '<span class="mb-section-kicker">Mapa & Filtros</span>';
      dirSection.insertBefore(bar, dirSection.firstChild);

      bar.querySelector('#mb-close-map-btn').addEventListener('click', closeMobileMapView);
    }

    function openMobileMapView() {
      if (!dirSection || window.innerWidth >= 1024) return;
      injectMapCloseBar();
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      dirSection.classList.add('mb-map-open');

      var mapWrapper = document.getElementById('map-wrapper');
      var toggleMapBtn = document.getElementById('btn-toggle-map');
      if (mapWrapper && mapWrapper.classList.contains('hidden') && toggleMapBtn) {
        toggleMapBtn.click();
      }

      if (typeof window.ensureMapInitialized === 'function') {
        window.ensureMapInitialized();
      }
      setTimeout(function () {
        window.dispatchEvent(new Event('resize'));
      }, 120);
    }

    function closeMobileMapView() {
      if (!dirSection) return;
      dirSection.classList.remove('mb-map-open');
      document.body.style.overflow = previousOverflow;
    }

    window.openMobileMapView = openMobileMapView;
    window.closeMobileMapView = closeMobileMapView;

    // Tile Mapa en Vivo -> abre la pestaña del mapa en móvil
    if (btnMapTile) {
      btnMapTile.addEventListener('click', openMobileMapView);
    }

    // Si en móvil tocan "Mapa en Vivo" (#seccion-mapa-central) desde el Staggered Menu
    document.addEventListener('click', function (e) {
      var link = e.target && e.target.closest('a[href*="#seccion-mapa-central"]');
      if (link && window.innerWidth < 1024) {
        e.preventDefault();
        openMobileMapView();
      }
    });

    // Si tocan "Ubicar en el mapa" en una tarjeta/ficha en móvil, abrir la pestaña del mapa
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest('button[onclick*="focusWorkerOnMap"]');
      if (btn && window.innerWidth < 1024) {
        openMobileMapView();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dirSection && dirSection.classList.contains('mb-map-open')) {
        closeMobileMapView();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && dirSection && dirSection.classList.contains('mb-map-open')) {
        closeMobileMapView();
      }
    });

    // Píldora rápida de Colonia / Sindicatura
    if (btnZona) {
      btnZona.addEventListener('click', openZonaSheet);
    }

    if (selectZona && btnZona && zonaLabel) {
      selectZona.addEventListener('change', function () {
        var val = selectZona.value;
        var isAll = !val || val === 'todas';
        zonaLabel.textContent = isAll ? 'Todo Ahome' : val;
        btnZona.classList.toggle('is-active', !isAll);
      });
    }

    // Sincronizar botón Limpiar filtros + contador de resultados
    if (mbResetBtn && btnResetSrc) {
      mbResetBtn.addEventListener('click', function () {
        btnResetSrc.click();
        if (mobileSearch) mobileSearch.value = '';
        if (mobileClear) mobileClear.classList.remove('is-visible');
        if (btnFav) btnFav.classList.remove('is-active');
        if (btn24h) btn24h.classList.remove('is-active');
        if (btnZona) btnZona.classList.remove('is-active');
        if (zonaLabel) zonaLabel.textContent = 'Todo Ahome';
      });
    }

    // Píldoras Guardados y Solo 24h
    if (btnFav) {
      btnFav.addEventListener('click', function () {
        if (typeof window.toggleFavoritesFilter === 'function') {
          window.toggleFavoritesFilter();
          btnFav.classList.toggle('is-active');
        }
      });
    }

    if (btn24h && checkEmergencias) {
      btn24h.addEventListener('click', function () {
        checkEmergencias.checked = !checkEmergencias.checked;
        checkEmergencias.dispatchEvent(new Event('change', { bubbles: true }));
        btn24h.classList.toggle('is-active', checkEmergencias.checked);
      });
      checkEmergencias.addEventListener('change', function () {
        btn24h.classList.toggle('is-active', checkEmergencias.checked);
      });
    }

    // Observar contadores en vivo (mapa y favoritos)
    if (typeof MutationObserver !== 'undefined') {
      if (mapBadgeSrc && mbMapCount) {
        new MutationObserver(function () {
          mbMapCount.textContent = mapBadgeSrc.textContent.trim();
        }).observe(mapBadgeSrc, { childList: true, characterData: true, subtree: true });
      }
      if (favBadgeSrc && mbFavCount) {
        new MutationObserver(function () {
          mbFavCount.textContent = favBadgeSrc.textContent.trim();
        }).observe(favBadgeSrc, { childList: true, characterData: true, subtree: true });
      }
      if (resultsCountSrc && mbResultsText) {
        var syncResultsBar = function () {
          mbResultsText.textContent = resultsCountSrc.textContent.trim();
          if (mbResetBtn && btnResetSrc) {
            mbResetBtn.classList.toggle('is-visible', !btnResetSrc.classList.contains('hidden'));
          }
        };
        syncResultsBar();
        new MutationObserver(syncResultsBar).observe(resultsCountSrc, { childList: true, characterData: true, subtree: true });
        if (btnResetSrc) {
          new MutationObserver(syncResultsBar).observe(btnResetSrc, { attributes: true, attributeFilter: ['class'] });
        }
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileBento);
  } else {
    initMobileBento();
  }
})();
