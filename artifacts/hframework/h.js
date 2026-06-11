/* ============================================================
   HFramework v1.0 — JavaScript
   Vanilla JS — no dependencies
   ============================================================ */

(function (H) {
  'use strict';

  /* ── Theme ─────────────────────────────────────────────── */
  H.theme = {
    get: function () {
      return localStorage.getItem('h-theme') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    },
    set: function (theme) {
      document.documentElement.setAttribute('data-theme', theme);
      document.body.classList.toggle('h-dark', theme === 'dark');
      localStorage.setItem('h-theme', theme);
      document.querySelectorAll('[data-h-theme-icon]').forEach(function (el) {
        el.textContent = theme === 'dark' ? '☀️' : '🌙';
      });
    },
    toggle: function () {
      H.theme.set(H.theme.get() === 'dark' ? 'light' : 'dark');
    },
    init: function () {
      H.theme.set(H.theme.get());
      document.querySelectorAll('[data-h-theme-toggle]').forEach(function (el) {
        el.addEventListener('click', H.theme.toggle);
      });
    }
  };

  /* ── Modal ─────────────────────────────────────────────── */
  H.modal = {
    open: function (id) {
      var el = typeof id === 'string' ? document.getElementById(id) : id;
      if (!el) return;
      el.classList.add('active');
      document.body.style.overflow = 'hidden';
      el.setAttribute('aria-hidden', 'false');
      var focusable = el.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (focusable) focusable.focus();
    },
    close: function (id) {
      var el = typeof id === 'string' ? document.getElementById(id) : id;
      if (!el) return;
      el.classList.remove('active');
      document.body.style.overflow = '';
      el.setAttribute('aria-hidden', 'true');
    },
    toggle: function (id) {
      var el = typeof id === 'string' ? document.getElementById(id) : id;
      if (!el) return;
      if (el.classList.contains('active')) H.modal.close(id);
      else H.modal.open(id);
    },
    init: function () {
      // Open triggers
      document.querySelectorAll('[data-h-modal]').forEach(function (trigger) {
        trigger.addEventListener('click', function () {
          H.modal.open(trigger.getAttribute('data-h-modal'));
        });
      });
      // Close triggers
      document.querySelectorAll('[data-h-modal-close]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var overlay = btn.closest('.h-modal-overlay');
          if (overlay) H.modal.close(overlay);
        });
      });
      // Close on overlay click
      document.querySelectorAll('.h-modal-overlay').forEach(function (overlay) {
        overlay.addEventListener('click', function (e) {
          if (e.target === overlay) H.modal.close(overlay);
        });
      });
      // Close on Escape
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          document.querySelectorAll('.h-modal-overlay.active').forEach(function (m) {
            H.modal.close(m);
          });
        }
      });
    }
  };

  /* ── Tabs ──────────────────────────────────────────────── */
  H.tabs = {
    init: function (container) {
      var scope = container || document;
      scope.querySelectorAll('[data-h-tabs]').forEach(function (tabGroup) {
        var groupId = tabGroup.getAttribute('data-h-tabs');
        tabGroup.querySelectorAll('.h-tab-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var target = btn.getAttribute('data-h-tab');
            // Deactivate all in group
            tabGroup.querySelectorAll('.h-tab-btn').forEach(function (b) {
              b.classList.remove('active');
              b.setAttribute('aria-selected', 'false');
            });
            // Activate clicked
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            // Show target panel
            if (groupId) {
              document.querySelectorAll('[data-h-tab-panel="' + groupId + '"]').forEach(function (panel) {
                panel.classList.toggle('active', panel.getAttribute('data-h-tab-content') === target);
              });
            } else {
              var panels = document.querySelectorAll('[data-h-tab-content]');
              panels.forEach(function (panel) {
                panel.classList.toggle('active', panel.getAttribute('data-h-tab-content') === target);
              });
            }
          });
        });
      });
    }
  };

  /* ── Accordion ─────────────────────────────────────────── */
  H.accordion = {
    toggle: function (btn) {
      var body = btn.nextElementSibling;
      var isOpen = btn.classList.contains('active');
      // Close siblings if data-h-accordion-single
      var accordion = btn.closest('.h-accordion');
      if (accordion && accordion.hasAttribute('data-h-single')) {
        accordion.querySelectorAll('.h-accordion-btn.active').forEach(function (b) {
          b.classList.remove('active');
          b.nextElementSibling.classList.remove('open');
        });
      }
      if (!isOpen) {
        btn.classList.add('active');
        body.classList.add('open');
      } else {
        btn.classList.remove('active');
        body.classList.remove('open');
      }
    },
    init: function () {
      document.querySelectorAll('.h-accordion-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          H.accordion.toggle(btn);
        });
      });
    }
  };

  /* ── Dropdown ──────────────────────────────────────────── */
  H.dropdown = {
    open: function (trigger) {
      var dropdown = trigger.closest('.h-dropdown') || trigger.nextElementSibling;
      if (dropdown) dropdown.classList.add('open');
    },
    close: function (dropdown) {
      if (dropdown) dropdown.classList.remove('open');
    },
    init: function () {
      document.querySelectorAll('[data-h-dropdown]').forEach(function (trigger) {
        trigger.addEventListener('click', function (e) {
          e.stopPropagation();
          var dropdown = document.getElementById(trigger.getAttribute('data-h-dropdown'));
          if (!dropdown) dropdown = trigger.nextElementSibling;
          var isOpen = dropdown.classList.contains('open');
          // Close all
          document.querySelectorAll('.h-dropdown-menu.open').forEach(function (m) {
            m.classList.remove('open');
          });
          if (!isOpen) dropdown.classList.add('open');
        });
      });
      // Close on outside click
      document.addEventListener('click', function () {
        document.querySelectorAll('.h-dropdown-menu.open').forEach(function (m) {
          m.classList.remove('open');
        });
      });
    }
  };

  /* ── Toast ─────────────────────────────────────────────── */
  H.toast = {
    container: null,
    _getContainer: function () {
      if (!H.toast.container) {
        H.toast.container = document.querySelector('.h-toast-container');
        if (!H.toast.container) {
          H.toast.container = document.createElement('div');
          H.toast.container.className = 'h-toast-container';
          document.body.appendChild(H.toast.container);
        }
      }
      return H.toast.container;
    },
    show: function (message, options) {
      options = options || {};
      var type = options.type || 'default';
      var duration = options.duration !== undefined ? options.duration : 3500;
      var icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ', default: '●' };

      var toast = document.createElement('div');
      toast.className = 'h-toast' + (type !== 'default' ? ' h-toast-' + type : '');
      toast.innerHTML =
        '<span class="h-toast-icon">' + (icons[type] || icons.default) + '</span>' +
        '<span class="h-toast-msg">' + message + '</span>' +
        '<button class="h-toast-close" aria-label="Close">✕</button>';

      toast.querySelector('.h-toast-close').addEventListener('click', function () {
        H.toast._remove(toast);
      });

      H.toast._getContainer().appendChild(toast);

      if (duration > 0) {
        setTimeout(function () { H.toast._remove(toast); }, duration);
      }
      return toast;
    },
    success: function (msg, opts) { return H.toast.show(msg, Object.assign({ type: 'success' }, opts)); },
    error:   function (msg, opts) { return H.toast.show(msg, Object.assign({ type: 'error' }, opts)); },
    warning: function (msg, opts) { return H.toast.show(msg, Object.assign({ type: 'warning' }, opts)); },
    info:    function (msg, opts) { return H.toast.show(msg, Object.assign({ type: 'info' }, opts)); },
    _remove: function (toast) {
      toast.classList.add('removing');
      toast.addEventListener('animationend', function () { toast.remove(); }, { once: true });
      setTimeout(function () { if (toast.parentNode) toast.remove(); }, 400);
    }
  };

  /* ── Chips ─────────────────────────────────────────────── */
  H.chips = {
    init: function () {
      document.querySelectorAll('.h-chip[data-h-chip-toggle]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          chip.classList.toggle('h-chip-selected');
          chip.classList.toggle('selected');
        });
      });
      document.querySelectorAll('.h-chip-close').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var chip = btn.closest('.h-chip');
          if (chip) {
            chip.style.opacity = '0';
            chip.style.transform = 'scale(0.8)';
            chip.style.transition = 'all 0.2s';
            setTimeout(function () { chip.remove(); }, 200);
          }
        });
      });
    }
  };

  /* ── Alert dismiss ─────────────────────────────────────── */
  H.alert = {
    init: function () {
      document.querySelectorAll('.h-alert-close').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var alert = btn.closest('.h-alert');
          if (alert) {
            alert.style.opacity = '0';
            alert.style.transition = 'opacity 0.25s';
            setTimeout(function () { alert.remove(); }, 250);
          }
        });
      });
    }
  };

  /* ── Switch ────────────────────────────────────────────── */
  H.switch = {
    init: function () {
      document.querySelectorAll('.h-switch input').forEach(function (input) {
        // Ensure the thumb is a child of track for CSS to work
        var track = input.parentElement.querySelector('.h-switch-track');
        if (track && !track.querySelector('.h-switch-thumb')) {
          var thumb = document.createElement('span');
          thumb.className = 'h-switch-thumb';
          track.appendChild(thumb);
        }
      });
    }
  };

  /* ── Code copy ─────────────────────────────────────────── */
  H.codeCopy = {
    init: function () {
      document.querySelectorAll('.h-code-copy').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var block = btn.closest('.h-code-block');
          var code = block ? block.querySelector('pre code, pre') : null;
          if (!code) return;
          var text = code.innerText || code.textContent;
          navigator.clipboard.writeText(text).then(function () {
            var orig = btn.textContent;
            btn.textContent = 'Copied!';
            btn.classList.add('copied');
            setTimeout(function () {
              btn.textContent = orig;
              btn.classList.remove('copied');
            }, 2000);
          }).catch(function () {
            var range = document.createRange();
            range.selectNodeContents(code);
            window.getSelection().removeAllRanges();
            window.getSelection().addRange(range);
            document.execCommand('copy');
            window.getSelection().removeAllRanges();
          });
        });
      });
    }
  };

  /* ── Progress ──────────────────────────────────────────── */
  H.progress = {
    set: function (el, value) {
      if (typeof el === 'string') el = document.querySelector(el);
      if (!el) return;
      var bar = el.querySelector('.h-progress-bar');
      if (bar) {
        bar.style.width = Math.min(100, Math.max(0, value)) + '%';
        bar.setAttribute('aria-valuenow', value);
      }
    },
    animate: function (el, from, to, duration) {
      from = from || 0;
      to = to || 100;
      duration = duration || 1000;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var ease = 1 - Math.pow(1 - progress, 3);
        H.progress.set(el, from + (to - from) * ease);
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
  };

  /* ── Scroll animations ─────────────────────────────────── */
  H.scrollReveal = {
    init: function () {
      if (!window.IntersectionObserver) return;
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('h-revealed');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
      document.querySelectorAll('[data-h-reveal]').forEach(function (el) {
        el.classList.add('h-reveal');
        observer.observe(el);
      });
    }
  };

  /* ── Navbar mobile hamburger ───────────────────────────── */
  H.navbar = {
    init: function () {
      var toggleBtn = document.querySelector('[data-h-navbar-toggle]');
      var mobileNav = document.querySelector('.h-mobile-nav');
      if (!toggleBtn || !mobileNav) return;

      function openNav() {
        mobileNav.classList.add('open');
        toggleBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
      }
      function closeNav() {
        mobileNav.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }

      toggleBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        mobileNav.classList.contains('open') ? closeNav() : openNav();
      });

      // Close on any link click inside mobile nav
      mobileNav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', closeNav);
      });

      // Close on outside click
      document.addEventListener('click', function (e) {
        if (mobileNav.classList.contains('open') &&
            !mobileNav.contains(e.target) &&
            !toggleBtn.contains(e.target)) {
          closeNav();
        }
      });

      // Close on Escape
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeNav();
      });
    }
  };

  /* ── Sidebar mobile toggle ─────────────────────────────── */
  H.sidebar = {
    open: function () {
      var sidebar = document.querySelector('.h-sidebar');
      var overlay = document.querySelector('.h-sidebar-overlay');
      if (sidebar) sidebar.classList.add('open');
      if (overlay) overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    },
    close: function () {
      var sidebar = document.querySelector('.h-sidebar');
      var overlay = document.querySelector('.h-sidebar-overlay');
      if (sidebar) sidebar.classList.remove('open');
      if (overlay) overlay.classList.remove('open');
      document.body.style.overflow = '';
    },
    init: function () {
      document.querySelectorAll('[data-h-sidebar-toggle]').forEach(function (btn) {
        btn.addEventListener('click', H.sidebar.open);
      });
      document.querySelectorAll('[data-h-sidebar-close]').forEach(function (el) {
        el.addEventListener('click', H.sidebar.close);
      });
      // Close sidebar when clicking a nav link (on mobile)
      var sidebar = document.querySelector('.h-sidebar');
      if (sidebar) {
        sidebar.querySelectorAll('.h-sidebar-link').forEach(function (link) {
          link.addEventListener('click', function () {
            if (window.innerWidth <= 768) H.sidebar.close();
          });
        });
      }
    }
  };

  /* ── Ripple effect (Android) ───────────────────────────── */
  H.ripple = {
    create: function (el, e) {
      var ripple = document.createElement('span');
      var rect = el.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var x = (e.clientX || rect.left + rect.width / 2) - rect.left - size / 2;
      var y = (e.clientY || rect.top + rect.height / 2) - rect.top - size / 2;
      ripple.style.cssText =
        'position:absolute;width:' + size + 'px;height:' + size + 'px;' +
        'left:' + x + 'px;top:' + y + 'px;' +
        'border-radius:50%;background:rgba(255,255,255,0.3);' +
        'transform:scale(0);animation:h-ripple 0.6s ease-out;pointer-events:none;z-index:9999;';
      if (!document.getElementById('h-ripple-style')) {
        var style = document.createElement('style');
        style.id = 'h-ripple-style';
        style.textContent = '@keyframes h-ripple{to{transform:scale(2.5);opacity:0;}}';
        document.head.appendChild(style);
      }
      el.style.position = el.style.position || 'relative';
      el.style.overflow = 'hidden';
      el.appendChild(ripple);
      ripple.addEventListener('animationend', function () { ripple.remove(); });
    },
    init: function () {
      document.querySelectorAll('[data-h-ripple], .h-btn-primary, .h-btn-dark, .h-fab').forEach(function (el) {
        el.addEventListener('click', function (e) { H.ripple.create(el, e); });
      });
    }
  };

  /* ── Docs sidebar highlight ────────────────────────────── */
  H.docsSidebar = {
    init: function () {
      var links = document.querySelectorAll('.h-sidebar-link');
      var current = window.location.pathname.split('/').pop() || 'index.html';
      links.forEach(function (link) {
        var href = link.getAttribute('href') || '';
        if (href && href.split('/').pop() === current) {
          link.classList.add('active');
        }
      });
    }
  };

  /* ── Wireframe Custom Element ──────────────────────────── */
  H.wireframe = {

    /* Tag icon map */
    _tagIcons: {
      header:  '▤ header',  nav:     '≡ nav',      hero:    '★ hero',
      section: '§ section', footer:  '◫ footer',   sidebar: '⊟ sidebar',
      cta:     '▲ cta',     grid:    '⊞ grid',      card:    '▣ card',
      form:    '⊡ form',    aside:   '◈ aside',     banner:  '◉ banner',
      modal:   '⧠ modal',   list:    '≔ list',       media:   '⬡ media'
    },

    /* Process a single <wireframe> element */
    _process: function (el) {
      if (el.getAttribute('data-h-wire-init')) return;
      el.setAttribute('data-h-wire-init', '1');

      var wireId   = el.getAttribute('wire') || '';
      var wireName = el.getAttribute('wire-name') || '';
      var wireTag  = el.getAttribute('wire-tag') || '';
      var wireNote = el.getAttribute('wire-note') || '';

      /* ARIA */
      el.setAttribute('role', 'region');
      if (wireName) el.setAttribute('aria-label', wireName);

      /* ① Tag pill — top right */
      if (wireTag) {
        var tagEl = document.createElement('span');
        tagEl.className = 'h-wire-tag-pill';
        tagEl.textContent = H.wireframe._tagIcons[wireTag] || wireTag;
        el.insertBefore(tagEl, el.firstChild);
      }

      /* ② Name label — top center */
      if (wireName) {
        var nameEl = document.createElement('span');
        nameEl.className = 'h-wire-name';
        nameEl.textContent = wireName;
        el.insertBefore(nameEl, el.firstChild);
      }

      /* ③ Section badge — top left */
      if (wireId) {
        var badge = document.createElement('span');
        badge.className = 'h-wire-badge';
        badge.textContent = '#' + wireId;
        el.insertBefore(badge, el.firstChild);
      }

      /* ④ Note — bottom, full-width in grid */
      if (wireNote) {
        var noteEl = document.createElement('span');
        noteEl.className = 'h-wire-note';
        noteEl.textContent = '📌 ' + wireNote;
        el.appendChild(noteEl);
      }

      /* ⑤ Placeholder when no real content */
      var hasRealChild = Array.from(el.children).some(function (c) {
        return !c.classList.contains('h-wire-badge') &&
               !c.classList.contains('h-wire-name') &&
               !c.classList.contains('h-wire-tag-pill') &&
               !c.classList.contains('h-wire-note') &&
               !c.classList.contains('h-wire-placeholder');
      });
      if (!hasRealChild) {
        var ph = document.createElement('div');
        ph.className = 'h-wire-placeholder';
        ph.innerHTML =
          '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">' +
          '<rect x="3" y="3" width="18" height="18" rx="2"/>' +
          '<line x1="3" y1="9" x2="21" y2="9"/>' +
          '<line x1="9" y1="21" x2="9" y2="9"/>' +
          '</svg>' +
          '<span>' + (wireName || 'Empty section') + '</span>';
        el.appendChild(ph);
      }
    },

    /* Render all <wireframe> elements in scope */
    render: function (root) {
      (root || document).querySelectorAll('wireframe').forEach(H.wireframe._process);
    },

    /* Toggle wireframe borders/labels visibility globally */
    toggle: function () {
      var hidden = document.body.classList.toggle('h-wireframe-hidden');
      document.querySelectorAll('[data-h-wireframe-toggle]').forEach(function (btn) {
        btn.textContent = hidden ? '⬜ Show Wireframe' : '⬛ Hide Wireframe';
      });
      return !hidden;
    },

    show: function () { document.body.classList.remove('h-wireframe-hidden'); },
    hide: function () { document.body.classList.add('h-wireframe-hidden'); },

    /* Briefly highlight a section by wire id */
    highlight: function (wireId) {
      document.querySelectorAll('wireframe.h-wire-highlighted').forEach(function (el) {
        el.classList.remove('h-wire-highlighted');
      });
      var target = document.querySelector('wireframe[wire="' + wireId + '"]');
      if (!target) return;
      target.classList.add('h-wire-highlighted');
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { target.classList.remove('h-wire-highlighted'); }, 2200);
    },

    /* Return an array of all wireframe metadata */
    list: function () {
      return Array.from(document.querySelectorAll('wireframe')).map(function (el) {
        return {
          id:     el.getAttribute('wire'),
          name:   el.getAttribute('wire-name'),
          tag:    el.getAttribute('wire-tag'),
          cols:   el.getAttribute('wire-cols'),
          height: el.getAttribute('wire-height'),
          color:  el.getAttribute('wire-color'),
          el:     el
        };
      });
    },

    init: function () {
      H.wireframe.render();
      document.querySelectorAll('[data-h-wireframe-toggle]').forEach(function (btn) {
        btn.addEventListener('click', H.wireframe.toggle);
      });
      document.querySelectorAll('[data-h-wireframe-highlight]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          H.wireframe.highlight(btn.getAttribute('data-h-wireframe-highlight'));
        });
      });
    }
  };

  /* ── Network Custom Element — Data Layer ───────────────── */
  H.network = {

    Store: {},          /* H.Store alias — live state objects          */
    _cache: {},         /* {cacheKey: {data, expires}}                  */
    _states: {},        /* {id: {data, loading, error}}                 */
    _timers: {},        /* polling intervals                            */
    _wss: {},           /* WebSocket instances                          */
    _sses: {},          /* EventSource instances                        */

    /* ── Helpers ──────────────────────────────────────── */

    _parseDuration: function (str) {
      if (str === '' || str === true || str === 'true') return 300000;
      var m = String(str).match(/^(\d+(?:\.\d+)?)(ms|s|m|h|d)?$/i);
      if (!m) return 300000;
      var n = parseFloat(m[1]);
      var u = (m[2] || 'ms').toLowerCase();
      return Math.round(n * ({ms:1,s:1e3,m:6e4,h:36e5,d:864e5}[u] || 1));
    },

    _resolve: function (obj, path) {
      if (!path) return obj;
      return String(path).split('.').reduce(function (a, k) {
        return a != null ? a[k] : undefined;
      }, obj);
    },

    /* Replace {{#id.path}} in src strings with live state values */
    _interpolateSrc: function (src) {
      return src.replace(/\{\{#([^.}\s]+)\.?([^}\s]*)\}\}/g, function (_, id, path) {
        var s = H.network._states[id];
        if (!s || s.data == null) return '';
        return path ? (H.network._resolve(s.data, path) || '') : s.data;
      });
    },

    /* Replace {{field}} in for-templates with item values */
    _interpolateTmpl: function (tmpl, item, itemKey) {
      return tmpl.replace(/\{\{([^}]+)\}\}/g, function (_, key) {
        key = key.trim();
        if (itemKey) {
          if (key === itemKey) return typeof item === 'object' ? JSON.stringify(item) : item;
          if (key.startsWith(itemKey + '.')) {
            var v = H.network._resolve(item, key.slice(itemKey.length + 1));
            return v != null ? v : '';
          }
        }
        var v = H.network._resolve(item, key);
        return v != null ? v : '';
      });
    },

    _getId: function (el) {
      return el.id || el.getAttribute('network') || '';
    },

    /* ── State management ─────────────────────────────── */

    _setState: function (id, patch) {
      if (!id) return;
      if (!H.network._states[id]) H.network._states[id] = {data:null,loading:false,error:null};
      var s = H.network._states[id];
      if ('data'    in patch) s.data    = patch.data;
      if ('loading' in patch) s.loading = patch.loading;
      if ('error'   in patch) s.error   = patch.error;
      H.network.Store[id] = s;
      H.network._updateFor(id);
    },

    /* ── Template rendering ───────────────────────────── */

    _getTemplate: function (el) {
      var t = el.getAttribute('data-h-tmpl');
      if (!t && t !== '') {
        t = el.innerHTML;
        el.setAttribute('data-h-tmpl', t);
      }
      return t;
    },

    /* Re-render all <for> and <data> elements bound to networkId */
    _updateFor: function (networkId) {
      var state = H.network._states[networkId];
      document.querySelectorAll('for[data]').forEach(function (el) {
        var raw = el.getAttribute('data').replace(/^#/, '');
        if (raw.split('.')[0] === networkId) H.network._renderFor(el, networkId, state);
      });
      document.querySelectorAll('data[source]').forEach(function (el) {
        var srcId = el.getAttribute('source').replace(/^#/, '');
        if (srcId === networkId) H.network._renderDataEl(el, networkId, state);
      });
    },

    _getNetworkEl: function (id) {
      return document.getElementById(id) ||
             document.querySelector('network[network="'+id+'"],network-query[network="'+id+'"],network-mutation[network="'+id+'"]');
    },

    _renderFor: function (forEl, networkId, state) {
      var netEl = H.network._getNetworkEl(networkId);
      var tmpl  = H.network._getTemplate(forEl);

      /* Loading */
      if (state && state.loading) {
        var loadTmpl = netEl && netEl.querySelector('loading');
        forEl.innerHTML = loadTmpl
          ? loadTmpl.innerHTML
          : '<span class="h-net-loading"><spinner size="sm"></spinner>&nbsp;Loading…</span>';
        return;
      }

      /* Error */
      if (state && state.error) {
        var errTmpl = netEl && netEl.querySelector('error');
        forEl.innerHTML = errTmpl
          ? errTmpl.innerHTML.replace('{{error}}', state.error)
          : '<span class="h-net-error">⚠ ' + state.error + '</span>';
        return;
      }

      if (!state || state.data == null) return;

      /* Resolve path: data="#id.data.items" */
      var attr  = forEl.getAttribute('data').replace(/^#/, '');
      var parts = attr.split('.');
      var path  = parts.slice(1).join('.');
      var items = path ? H.network._resolve(state.data, path) : state.data;

      if (items == null) { forEl.innerHTML = ''; return; }

      /* Scalar value */
      if (!Array.isArray(items)) {
        if (typeof items === 'object') items = [items];
        else { forEl.innerHTML = H.network._interpolateTmpl(tmpl, items, null); return; }
      }

      /* Empty array */
      if (items.length === 0) {
        var emptyTmpl = netEl && netEl.querySelector('empty');
        forEl.innerHTML = emptyTmpl
          ? emptyTmpl.innerHTML
          : '<span class="h-net-empty">No data</span>';
        return;
      }

      var itemKey = forEl.getAttribute('item') || null;
      forEl.innerHTML = items.map(function (item) {
        return H.network._interpolateTmpl(tmpl, item, itemKey);
      }).join('');
    },

    _renderDataEl: function (container, networkId, state) {
      var netEl = H.network._getNetworkEl(networkId);
      if (state && state.loading) {
        var loadTmpl = netEl && netEl.querySelector('loading');
        if (loadTmpl) { container.innerHTML = loadTmpl.innerHTML; return; }
      }
      if (state && state.error) {
        var errTmpl = netEl && netEl.querySelector('error');
        if (errTmpl) { container.innerHTML = errTmpl.innerHTML.replace('{{error}}', state.error); return; }
      }
      /* Let inner <for> elements re-render themselves */
      container.querySelectorAll('for[data]').forEach(function (forEl) {
        H.network._renderFor(forEl, networkId, state);
      });
    },

    /* ── Fetch / HTTP ─────────────────────────────────── */

    _doFetch: function (el) {
      var id       = H.network._getId(el);
      var src      = H.network._interpolateSrc(el.getAttribute('src') || '');
      var method   = (el.getAttribute('method') || 'GET').toUpperCase();
      var bodyAttr = el.getAttribute('body');
      var hdrsAttr = el.getAttribute('headers');
      var maxRetry = parseInt(el.getAttribute('retry') || '0');
      var cacheAttr = el.getAttribute('cache');
      var cacheKey  = method + ':' + src;

      /* Cache hit */
      if (cacheAttr !== null && method === 'GET') {
        var cached = H.network._cache[cacheKey];
        if (cached && Date.now() < cached.expires) {
          if (id) H.network._setState(id, {data: cached.data, loading: false, error: null});
          return Promise.resolve(cached.data);
        }
      }

      if (id) H.network._setState(id, {loading: true, error: null});

      var attempt = 0;
      function _try() {
        var opts = {method: method};
        if (bodyAttr) {
          opts.body = bodyAttr;
          opts.headers = {'Content-Type': 'application/json'};
        }
        if (hdrsAttr) {
          try { opts.headers = Object.assign(opts.headers || {}, JSON.parse(hdrsAttr)); } catch(e) {}
        }

        return fetch(src, opts)
          .then(function (res) {
            var ct = res.headers.get('content-type') || '';
            var parse = ct.includes('json') ? res.json() : res.text();
            return parse.then(function (data) {
              if (!res.ok) throw new Error((data && (data.message || data.error)) || res.statusText);
              return data;
            });
          })
          .then(function (data) {
            /* Write cache */
            if (cacheAttr !== null && method === 'GET') {
              H.network._cache[cacheKey] = {
                data: data,
                expires: Date.now() + H.network._parseDuration(cacheAttr)
              };
            }
            if (id) H.network._setState(id, {data: data, loading: false, error: null});

            /* on-success event */
            var onOk = el.getAttribute('on-success');
            if (onOk) document.dispatchEvent(new CustomEvent(onOk, {detail: {data: data, id: id}}));

            /* Flash <success> child */
            var succEl = el.querySelector('success');
            if (succEl) {
              succEl.style.display = 'block';
              setTimeout(function () { succEl.style.display = 'none'; }, 3000);
            }
            return data;
          })
          .catch(function (err) {
            attempt++;
            if (attempt <= maxRetry) {
              return new Promise(function (resolve) {
                setTimeout(function () { resolve(_try()); }, 1000 * attempt);
              });
            }
            var msg = err.message || String(err);
            if (id) H.network._setState(id, {loading: false, error: msg});
            var onErr = el.getAttribute('on-error');
            if (onErr) document.dispatchEvent(new CustomEvent(onErr, {detail: {error: err, id: id}}));
            return Promise.reject(err);
          });
      }
      return _try();
    },

    /* ── WebSocket ────────────────────────────────────── */

    _connectWS: function (el) {
      var id = H.network._getId(el);
      try {
        var ws = new WebSocket(el.getAttribute('src'));
        ws.onopen    = function () { if (id) H.network._setState(id, {loading: false, error: null}); };
        ws.onmessage = function (e) {
          var data; try { data = JSON.parse(e.data); } catch(_) { data = e.data; }
          if (id) H.network._setState(id, {data: data, loading: false, error: null});
          var onOk = el.getAttribute('on-success');
          if (onOk) document.dispatchEvent(new CustomEvent(onOk, {detail: {data: data, id: id}}));
        };
        ws.onerror   = function () { if (id) H.network._setState(id, {loading: false, error: 'WebSocket error'}); };
        ws.onclose   = function () {
          if (!el._netDestroyed) setTimeout(function () { H.network._connectWS(el); }, 3000);
        };
        if (id) H.network._wss[id] = ws;
      } catch(e) {
        if (id) H.network._setState(id, {loading: false, error: e.message});
      }
    },

    /* ── SSE ──────────────────────────────────────────── */

    _connectSSE: function (el) {
      var id  = H.network._getId(el);
      var src = H.network._interpolateSrc(el.getAttribute('src') || '');
      try {
        var sse = new EventSource(src);
        sse.onmessage = function (e) {
          var data; try { data = JSON.parse(e.data); } catch(_) { data = e.data; }
          if (id) H.network._setState(id, {data: data, loading: false, error: null});
          var onOk = el.getAttribute('on-success');
          if (onOk) document.dispatchEvent(new CustomEvent(onOk, {detail: {data: data, id: id}}));
        };
        sse.onerror = function () { if (id) H.network._setState(id, {loading: false, error: 'SSE error'}); };
        if (id) H.network._sses[id] = sse;
      } catch(e) {
        if (id) H.network._setState(id, {loading: false, error: e.message});
      }
    },

    /* ── Process a single <network> element ───────────── */

    _process: function (el) {
      if (el.getAttribute('data-h-net-init')) return;
      el.setAttribute('data-h-net-init', '1');

      var id       = H.network._getId(el);
      var tag      = el.tagName.toLowerCase();
      var type     = el.getAttribute('type') || 'http';
      var method   = (el.getAttribute('method') || 'GET').toUpperCase();
      var src      = el.getAttribute('src') || '';
      var auto     = el.getAttribute('auto') !== 'false';
      var interval = parseInt(el.getAttribute('interval') || '0');

      /* Semantic tag overrides */
      if (tag === 'network-mutation')     { if (method === 'GET') method = 'POST'; auto = false; }
      if (tag === 'network-subscription') { if (type === 'http') type = 'sse'; }

      /* Init state */
      if (id) H.network._setState(id, {data: null, loading: false, error: null});

      /* Debug badge */
      if (document.body.classList.contains('h-net-debug') && id) {
        var badge = document.createElement('span');
        badge.className = 'h-net-debug-tag';
        badge.textContent = tag.replace('network','net') + (id ? ':'+id : '');
        el.insertBefore(badge, el.firstChild);
        var srcSpan = document.createElement('span');
        srcSpan.textContent = (method !== 'GET' ? method + ' ' : '') + (src || '…');
        el.appendChild(srcSpan);
      }

      /* Realtime */
      if (type === 'websocket') {
        if (id) H.network._setState(id, {loading: true});
        H.network._connectWS(el);
        return;
      }
      if (type === 'sse') {
        if (id) H.network._setState(id, {loading: true});
        H.network._connectSSE(el);
        return;
      }

      /* Dependency check: src contains {{#otherId...}} */
      var depMatch = src.match(/\{\{#([^.}\s]+)/);
      if (auto && depMatch) {
        var depId = depMatch[1];
        var depTimer = setInterval(function () {
          var ds = H.network._states[depId];
          if (ds && !ds.loading && ds.data !== null) {
            clearInterval(depTimer);
            H.network._doFetch(el);
          }
        }, 100);
        return;
      }

      /* Auto-fetch GET/HEAD */
      if (auto && (method === 'GET' || method === 'HEAD')) {
        H.network._doFetch(el);
        if (interval > 0) {
          H.network._timers[id] = setInterval(function () {
            H.network._doFetch(el);
          }, interval);
        }
      }
    },

    /* ── Public API ───────────────────────────────────── */

    /* Manually trigger fetch for a network element */
    fetch: function (idOrEl) {
      var el = typeof idOrEl === 'string'
        ? (document.getElementById(idOrEl) || document.querySelector(
            'network[network="'+idOrEl+'"],network-query[id="'+idOrEl+'"]'))
        : idOrEl;
      if (!el) return Promise.reject(new Error('Network "'+idOrEl+'" not found'));
      return H.network._doFetch(el);
    },

    /* Submit data to a network-mutation */
    submit: function (id, body) {
      var el = document.getElementById(id) || document.querySelector(
        'network[id="'+id+'"],network-mutation[id="'+id+'"]');
      if (!el) return Promise.reject(new Error('Network "'+id+'" not found'));
      if (body) el.setAttribute('body', typeof body === 'string' ? body : JSON.stringify(body));
      return H.network._doFetch(el);
    },

    /* Get current state */
    state: function (id) {
      return H.network._states[id] || null;
    },

    /* Cancel polling / close connections */
    cancel: function (id) {
      if (H.network._timers[id]) { clearInterval(H.network._timers[id]); delete H.network._timers[id]; }
      if (H.network._wss[id])   { H.network._wss[id]._netDestroyed = true; H.network._wss[id].close(); }
      if (H.network._sses[id])  { H.network._sses[id].close(); delete H.network._sses[id]; }
    },

    /* Re-render <for> for a specific network */
    refresh: function (id) {
      H.network._updateFor(id);
    },

    /* Toggle debug mode */
    debug: function (on) {
      document.body.classList.toggle('h-net-debug', on !== false);
    },

    render: function (root) {
      (root || document).querySelectorAll(
        'network, network-query, network-mutation, network-subscription'
      ).forEach(H.network._process);
    },

    init: function () {
      H.network.render();

      /* Form binding: <form bind="#networkId"> */
      document.querySelectorAll('form[bind]').forEach(function (form) {
        if (form.getAttribute('data-h-net-bound')) return;
        form.setAttribute('data-h-net-bound', '1');
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var netId = (form.getAttribute('bind') || '').replace(/^#/, '');
          var el    = document.getElementById(netId) ||
                      document.querySelector('network[network="'+netId+'"],network-mutation[network="'+netId+'"]');
          if (!el) return;
          var data  = {};
          new FormData(form).forEach(function (val, key) { data[key] = val; });
          el.setAttribute('body', JSON.stringify(data));
          H.network._doFetch(el);
        });
      });

      /* data-h-net-fetch buttons */
      document.querySelectorAll('[data-h-net-fetch]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          H.network.fetch(btn.getAttribute('data-h-net-fetch'));
        });
      });
    }
  };

  /* H.Store is a live alias to H.network.Store */
  H.Store = H.network.Store;

  /* ── Init all ──────────────────────────────────────── */
  H.init = function () {
    H.theme.init();
    H.navbar.init();
    H.modal.init();
    H.tabs.init();
    H.accordion.init();
    H.dropdown.init();
    H.chips.init();
    H.alert.init();
    H.switch.init();
    H.codeCopy.init();
    H.scrollReveal.init();
    H.sidebar.init();
    H.ripple.init();
    H.docsSidebar.init();
    H.wireframe.init();
    H.network.init();
  };

  /* Auto-init on DOM ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', H.init);
  } else {
    H.init();
  }

}(window.H = window.H || {}));
