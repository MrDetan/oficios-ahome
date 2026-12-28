/**
 * Staggered Menu (inspirado en ReactBits StaggeredMenu)
 * Controla el menú móvil/tablet en la esquina superior derecha para todas las páginas.
 */
(function () {
  'use strict';

  function initStaggeredMenu() {
    var toggleBtn = document.getElementById('sm-toggle-btn');
    if (!toggleBtn) return;

    var path = (window.location.pathname || '').toLowerCase();
    var isHome =
      path === '/' ||
      path.endsWith('/index.html') ||
      (!path.endsWith('sobre-nosotros.html') &&
        !path.endsWith('sumar-oficio.html') &&
        !path.endsWith('terminos-y-privacidad.html'));

    var prefix = isHome ? '' : './index.html';

    var svgWrap = function (paths) {
      return '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0" aria-hidden="true">' + paths + '</svg>';
    };

    var items = [
      {
        label: 'Directorio',
        icon: svgWrap('<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'),
        href: isHome ? '#directorio' : './index.html#directorio',
        active: isHome
      },
      {
        label: 'Mapa en Vivo',
        icon: svgWrap('<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>'),
        href: prefix + '#seccion-mapa-central',
        active: false
      },
      {
        label: 'Sumar Oficio',
        icon: svgWrap('<path d="M5 12h14"/><path d="M12 5v14"/>'),
        href: './sumar-oficio.html',
        active: path.endsWith('sumar-oficio.html')
      },
      {
        label: 'Sobre Nosotros',
        icon: svgWrap('<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>'),
        href: './sobre-nosotros.html',
        active: path.endsWith('sobre-nosotros.html')
      },
      {
        label: 'Términos',
        icon: svgWrap('<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>'),
        href: './terminos-y-privacidad.html',
        active: path.endsWith('terminos-y-privacidad.html')
      }
    ];

    // Construir overlay una sola vez
    var root = document.createElement('div');
    root.id = 'sm-overlay-root';
    root.className = 'sm-overlay-root';
    root.setAttribute('aria-hidden', 'true');

    var listHtml = items
      .map(function (item, idx) {
        var num = String(idx + 1).padStart(2, '0');
        var activeClass = item.active ? ' is-active' : '';
        var currentAttr = item.active ? ' aria-current="page"' : '';
        return (
          '<li class="sm-panel-itemWrap">' +
          '  <a href="' + item.href + '" class="sm-panel-item' + activeClass + '"' + currentAttr + ' style="--sm-index:' + idx + '">' +
          '    <span class="sm-panel-itemLabel">' + item.icon + '<span>' + item.label + '</span></span>' +
          '    <span class="sm-panel-itemNum">' + num + '</span>' +
          '  </a>' +
          '</li>'
        );
      })
      .join('');

    root.innerHTML =
      '<div class="sm-backdrop" data-sm-close="true"></div>' +
      '<div class="sm-prelayers" aria-hidden="true">' +
      '  <div class="sm-prelayer sm-prelayer-1"></div>' +
      '  <div class="sm-prelayer sm-prelayer-2"></div>' +
      '</div>' +
      '<aside id="sm-panel" class="staggered-menu-panel" role="dialog" aria-modal="true" aria-label="Menú de navegación">' +
      '  <div>' +
      '    <p class="sm-panel-kicker">Navegación · Oficios Ahome</p>' +
      '    <nav aria-label="Menú móvil">' +
      '      <ul class="sm-panel-list">' + listHtml + '</ul>' +
      '    </nav>' +
      '  </div>' +
      '  <div class="sm-panel-footer">' +
      '    <span class="sm-panel-brand">Oficios Ahome · Los Mochis y Sindicaturas</span>' +
      '    <span class="sm-panel-sub">Directorio cívico gratuito desarrollado por PolyLab - Ramsses García.</span>' +
      '  </div>' +
      '</aside>';

    document.body.appendChild(root);

    var isOpen = false;
    var previousOverflow = '';

    function setOpen(nextState) {
      isOpen = Boolean(nextState);
      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      toggleBtn.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
      root.setAttribute('aria-hidden', isOpen ? 'false' : 'true');

      if (isOpen) {
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        root.classList.add('is-open');
      } else {
        root.classList.remove('is-open');
        document.body.style.overflow = previousOverflow;
      }
    }

    toggleBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!isOpen);
    });

    root.addEventListener('click', function (e) {
      if (e.target && e.target.closest('[data-sm-close="true"]')) {
        setOpen(false);
        return;
      }
      var link = e.target && e.target.closest('.sm-panel-item');
      if (link) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) {
        setOpen(false);
        toggleBtn.focus();
      }
    });

    // Cerrar automáticamente si se redimensiona a desktop
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && isOpen) {
        setOpen(false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStaggeredMenu);
  } else {
    initStaggeredMenu();
  }
})();
