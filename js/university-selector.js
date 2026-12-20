/* CoverLab Bangladesh University Logo Library selector (Course step).
 *
 * Compact, mobile-friendly, single source of truth for university preset selection.
 * Works together with manual logo upload (#logoUpload), default reset (#logoDefault),
 * logo removal (#logoNone), and the #showLogo toggle without duplicating controls.
 * Inlines selected preset logos as data URIs so SVG <foreignObject> PDF/PNG exports
 * and offline mode always render logos cleanly.
 */
(function () {
  'use strict';

  var dataUriCache = Object.create(null);

  function list() {
    return Array.isArray(window.CL_UNIVERSITIES) ? window.CL_UNIVERSITIES : [];
  }

  function findById(id) {
    if (!id) return null;
    var items = list();
    for (var i = 0; i < items.length; i++) {
      if (items[i].id === id) return items[i];
    }
    return null;
  }

  function fetchAsDataUri(url) {
    if (!url) return Promise.reject(new Error('No logo URL'));
    if (/^data:/i.test(url)) return Promise.resolve(url);
    if (dataUriCache[url]) return Promise.resolve(dataUriCache[url]);

    return fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.blob();
      })
      .then(function (blob) {
        return new Promise(function (resolve, reject) {
          var fr = new FileReader();
          fr.onload = function () {
            var res = String(fr.result || '');
            dataUriCache[url] = res;
            resolve(res);
          };
          fr.onerror = function () { reject(new Error('FileReader failed')); };
          fr.readAsDataURL(blob);
        });
      });
  }

  function inlineImagesInNode(node) {
    var imgs = Array.prototype.slice.call(node.querySelectorAll('img.logo'));
    if (!imgs.length) return Promise.resolve();
    return Promise.all(imgs.map(function (img) {
      var src = img.getAttribute('src') || '';
      if (!src || /^data:/i.test(src)) return Promise.resolve();
      return fetchAsDataUri(src).then(function (uri) {
        img.setAttribute('src', uri);
      }).catch(function () {
        // Leave unchanged if offline and uncached; never swap in another university's logo
      });
    }));
  }

  function labelForId(id, logoType) {
    if (logoType === 'none' || id === 'none') {
      var tu = findById(id);
      if (tu) return tu.name + (tu.shortName ? ' (' + tu.shortName + ')' : '');
      return 'No logo selected';
    }
    if (logoType === 'custom' || id === 'custom') return 'Custom uploaded logo';
    var u = findById(id);
    if (u) return u.name + (u.shortName ? ' (' + u.shortName + ')' : '');
    return 'No logo selected';
  }

  function mount(opts) {
    var root = document.getElementById('uniSelector');
    if (!root) return;

    var items = list();
    var query = '';
    var searchTimer = 0;
    var activeDivision = 'all';
    var isOpen = false;
    var pickSeq = 0;

    var divisions = ['all', 'Dhaka', 'Sylhet', 'Chattogram', 'Rajshahi', 'Khulna', 'Other'];

    root.innerHTML = '';

    // Recent universities row (optional, up to 3 chips)
    var recentRow = document.createElement('div');
    recentRow.className = 'uni-recent';
    recentRow.id = 'uniRecent';
    recentRow.setAttribute('aria-label', 'Recent universities');
    recentRow.hidden = true;

    // Search row + Browse toggle (keeps Course tab compact on both desktop and mobile)
    var top = document.createElement('div');
    top.className = 'uni-top-row';

    var searchWrap = document.createElement('div');
    searchWrap.className = 'uni-search';
    var searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.id = 'uniSearch';
    searchInput.placeholder = 'Search university name, short form (DU, BUET, NSU, MU…) or city';
    searchInput.setAttribute('aria-label', 'Search universities');
    searchInput.setAttribute('aria-expanded', 'false');
    searchInput.setAttribute('aria-controls', 'uniPanel');
    searchInput.autocomplete = 'off';
    searchWrap.append(searchInput);

    var toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'btn btn--sm uni-browse-btn';
    toggleBtn.id = 'uniBrowseBtn';
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-controls', 'uniPanel');
    toggleBtn.textContent = 'Browse';

    top.append(searchWrap, toggleBtn);

    // Collapsible results drawer
    var panel = document.createElement('div');
    panel.className = 'uni-panel';
    panel.id = 'uniPanel';
    panel.hidden = true;

    var filterBar = document.createElement('div');
    filterBar.className = 'uni-filter-bar';

    var tabs = document.createElement('div');
    tabs.className = 'uni-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Filter universities by division');

    function selectDivisionTab(div, focus) {
      activeDivision = div;
      tabs.querySelectorAll('.uni-tab').forEach(function (x) {
        var on = x.dataset.div === div;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        if (on && focus) x.focus();
      });
      render();
    }

    divisions.forEach(function (div, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'uni-tab';
      b.dataset.div = div;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', div === activeDivision ? 'true' : 'false');
      b.tabIndex = div === activeDivision ? 0 : -1;
      b.textContent = div === 'all' ? 'All' : div;
      b.onclick = function () { selectDivisionTab(div, false); };
      b.onkeydown = function (e) {
        var all = tabs.querySelectorAll('.uni-tab');
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var next = (idx + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length;
          selectDivisionTab(divisions[next], true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          selectDivisionTab(divisions[0], true);
        } else if (e.key === 'End') {
          e.preventDefault();
          selectDivisionTab(divisions[divisions.length - 1], true);
        }
      };
      tabs.append(b);
    });

    var count = document.createElement('span');
    count.className = 'uni-count';
    count.id = 'uniCount';
    count.setAttribute('aria-live', 'polite');

    filterBar.append(tabs, count);

    var grid = document.createElement('div');
    grid.className = 'uni-grid';
    grid.id = 'uniGrid';
    grid.setAttribute('role', 'listbox');
    grid.setAttribute('aria-label', 'University list');

    // Keyboard arrow navigation inside result listbox
    grid.addEventListener('keydown', function (e) {
      var cards = Array.prototype.slice.call(grid.querySelectorAll('.uni-card'));
      if (!cards.length) return;
      var idx = cards.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        cards[(idx + 1) % cards.length].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (idx <= 0) searchInput.focus();
        else cards[idx - 1].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        cards[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        cards[cards.length - 1].focus();
      }
    });

    // Clear "continue without a preset" action inside the panel
    var panelFoot = document.createElement('div');
    panelFoot.className = 'uni-panel-foot';
    var skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.className = 'link';
    skipBtn.textContent = 'Continue without a university preset';
    skipBtn.onclick = function () {
      pickSeq++;
      setOpen(false);
      if (opts.onSkip) opts.onSkip();
    };
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn--sm';
    closeBtn.textContent = 'Done';
    closeBtn.onclick = function () { setOpen(false); toggleBtn.focus(); };
    panelFoot.append(skipBtn, closeBtn);

    panel.append(filterBar, grid, panelFoot);

    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
        toggleBtn.focus();
      }
    });

    var optRow = document.createElement('label');
    optRow.className = 'tgl uni-sync';
    var optCb = document.createElement('input');
    optCb.type = 'checkbox';
    optCb.id = 'uniSyncLine';
    optCb.checked = true;
    var optSpan = document.createElement('span');
    optSpan.textContent = 'Update university line on cover when selected';
    optRow.append(optCb, optSpan);

    root.append(recentRow, top, panel, optRow);

    function renderRecent(ids) {
      var listIds = Array.isArray(ids) ? ids : (opts.getRecentIds ? opts.getRecentIds() : []);
      var valid = [];
      (listIds || []).forEach(function (id) {
        var u = findById(id);
        if (u && valid.indexOf(u) === -1) valid.push(u);
      });
      valid = valid.slice(0, 3);
      recentRow.textContent = '';
      if (!valid.length) {
        recentRow.hidden = true;
        return;
      }
      var lbl = document.createElement('span');
      lbl.className = 'uni-recent-lbl';
      lbl.textContent = 'Recent:';
      recentRow.append(lbl);
      valid.forEach(function (u) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'uni-chip';
        chip.textContent = u.shortName || u.name;
        chip.title = u.name;
        chip.onclick = function () { handlePick(u, chip); };
        recentRow.append(chip);
      });
      recentRow.hidden = false;
    }

    function setOpen(open) {
      isOpen = !!open;
      panel.hidden = !isOpen;
      searchInput.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.textContent = isOpen ? 'Hide' : 'Browse';
      if (isOpen) render();
    }

    function matchDivision(u) {
      if (activeDivision === 'all') return true;
      if (activeDivision === 'Other') {
        return ['Mymensingh', 'Barishal', 'Rangpur'].indexOf(u.division) !== -1;
      }
      return u.division === activeDivision;
    }

    function matchQuery(u, q) {
      if (!q) return true;
      var typeMatch = (q === 'public' || q === 'private' || q === 'international') && String(u.type || '').toLowerCase() === q;
      if (typeMatch) return true;
      var hay = [u.name, u.shortName, u.city, u.division].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    }

    function rankMatch(u, q) {
      if (!q) return 0;
      var sn = String(u.shortName || '').toLowerCase();
      var nm = String(u.name || '').toLowerCase();
      if (sn === q) return 0;
      if (nm.indexOf(q) === 0 || sn.indexOf(q) === 0) return 1;
      return 2;
    }

    function sortedFiltered(q) {
      var arr = items.filter(function (u) {
        return matchDivision(u) && matchQuery(u, q);
      });
      arr.sort(function (a, b) {
        if (q) {
          var ra = rankMatch(a, q);
          var rb = rankMatch(b, q);
          if (ra !== rb) return ra - rb;
        }
        var av = (a.verified && a.logo) ? 0 : 1;
        var bv = (b.verified && b.logo) ? 0 : 1;
        if (av !== bv) return av - bv;
        return a.name.localeCompare(b.name);
      });
      return arr;
    }

    function render() {
      var q = query.trim().toLowerCase();
      var selectedId = opts.getSelectedId ? opts.getSelectedId() : null;
      var filtered = sortedFiltered(q);
      var withLogo = filtered.filter(function (u) { return u.verified && u.logo; }).length;
      count.textContent = filtered.length + ' universities · ' + withLogo + ' with logo';

      grid.textContent = '';

      if (!filtered.length) {
        var empty = document.createElement('div');
        empty.className = 'uni-empty';
        empty.textContent = 'No match for "' + query.trim() + '". You can continue without a preset or upload a custom logo.';
        grid.append(empty);
        return;
      }

      filtered.forEach(function (u) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'uni-card' + (u.verified && u.logo ? '' : ' is-missing') + (selectedId === u.id ? ' is-selected' : '');
        btn.dataset.uni = u.id;
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', selectedId === u.id ? 'true' : 'false');

        var frame = document.createElement('span');
        frame.className = 'uni-logo-box';
        if (u.verified && u.logo) {
          var img = document.createElement('img');
          img.src = u.logo;
          img.alt = u.name + ' logo';
          img.loading = 'lazy';
          img.decoding = 'async';
          frame.append(img);
        } else {
          var ph = document.createElement('span');
          ph.className = 'uni-ph';
          ph.textContent = u.shortName || 'UNI';
          frame.append(ph);
        }

        var meta = document.createElement('span');
        meta.className = 'uni-meta';
        var nm = document.createElement('b');
        nm.textContent = u.name;
        var sub = document.createElement('small');
        sub.textContent = (u.verified && u.logo)
          ? (u.shortName + ' · ' + u.city + ' · ' + u.type)
          : (u.shortName + ' · ' + u.city + ' · Logo unavailable');
        meta.append(nm, sub);

        btn.append(frame, meta);
        btn.onclick = function () { handlePick(u, btn); };
        grid.append(btn);
      });
    }

    function clearLoading() {
      root.querySelectorAll('.is-loading').forEach(function (el) {
        el.classList.remove('is-loading');
      });
    }

    function handlePick(u, btn, syncOverride) {
      var token = ++pickSeq;
      var syncLine = typeof syncOverride === 'boolean' ? syncOverride : optCb.checked;
      clearLoading();

      if (window.CLAnalytics) {
        window.CLAnalytics.track('university_selected', {
          university_id: u.id,
          division: u.division,
          logo_type: (u.verified && u.logo) ? 'preset' : 'unavailable'
        });
      }

      if (!u.verified || !u.logo) {
        if (opts.onSelectTextOnly) opts.onSelectTextOnly(u, syncLine);
        markSelected(u.id, 'none');
        setOpen(false);
        return;
      }

      if (btn) btn.classList.add('is-loading');
      fetchAsDataUri(u.logo)
        .then(function (dataUri) {
          if (token !== pickSeq) return;
          clearLoading();
          if (opts.onSelect) opts.onSelect(u, dataUri, syncLine);
          markSelected(u.id, 'preset');
          setOpen(false);
          if (window.CLAnalytics) {
            window.CLAnalytics.track('university_logo_applied', {
              university_id: u.id,
              division: u.division,
              logo_type: 'preset'
            });
          }
        })
        .catch(function () {
          if (token !== pickSeq) return;
          clearLoading();
          if (u.id === 'metropolitan-university' && window.CL_LOGO) {
            if (opts.onSelect) opts.onSelect(u, window.CL_LOGO, syncLine);
            markSelected(u.id, 'preset');
            setOpen(false);
          } else if (opts.onError) {
            opts.onError('Could not load ' + u.shortName + ' logo while offline. Upload a custom image instead.');
          }
        });
    }

    function pickById(id, syncOverride) {
      var u = findById(id);
      if (!u) return false;
      handlePick(u, null, syncOverride);
      return true;
    }

    function markSelected(id, logoType) {
      grid.querySelectorAll('.uni-card').forEach(function (c) {
        var on = c.dataset.uni === id;
        c.classList.toggle('is-selected', on);
        c.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      var nmEl = document.getElementById('uniSelectedName');
      if (nmEl) nmEl.textContent = labelForId(id, logoType);
      var subEl = document.getElementById('uniSelectedMeta');
      if (subEl) {
        if (logoType === 'custom' || id === 'custom') {
          subEl.textContent = 'Stored locally in this browser';
        } else {
          var u = findById(id);
          if (u) {
            subEl.textContent = (u.verified && u.logo)
              ? (u.city + ' · ' + u.type)
              : (u.city + ' · Logo unavailable — upload custom image');
          } else {
            subEl.textContent = 'Continuing without a university logo';
          }
        }
      }
    }

    toggleBtn.onclick = function () { setOpen(!isOpen); };
    searchInput.addEventListener('focus', function () {
      if (!isOpen && query.trim().length > 0) setOpen(true);
    });
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!isOpen) setOpen(true);
        var first = grid.querySelector('.uni-card');
        if (first) first.focus();
      } else if (e.key === 'Escape' && isOpen) {
        e.stopPropagation();
        setOpen(false);
      }
    });
    searchInput.addEventListener('input', function () {
      query = searchInput.value;
      if (!isOpen) setOpen(true);
      else render();
      clearTimeout(searchTimer);
      if (query.trim().length >= 2) {
        searchTimer = setTimeout(function () {
          var q = query.trim().toLowerCase();
          var any = sortedFiltered(q).length > 0;
          if (window.CLAnalytics) {
            window.CLAnalytics.track('university_search', { search_has_results: any }, 'uni_search', 2000);
          }
        }, 700);
      }
    });

    root._markSelected = markSelected;
    root._renderRecent = renderRecent;
    root._pickById = pickById;
    renderRecent();
    if (opts.getSelectedId) {
      markSelected(opts.getSelectedId(), opts.getLogoType ? opts.getLogoType() : 'preset');
    }
  }

  function syncSelected(id, logoType) {
    var root = document.getElementById('uniSelector');
    if (root && typeof root._markSelected === 'function') root._markSelected(id, logoType);
  }

  function syncRecent(ids) {
    var root = document.getElementById('uniSelector');
    if (root && typeof root._renderRecent === 'function') root._renderRecent(ids);
  }

  function pickById(id, syncOverride) {
    var root = document.getElementById('uniSelector');
    if (root && typeof root._pickById === 'function') return root._pickById(id, syncOverride);
    return false;
  }

  window.CLUniversity = {
    list: list,
    findById: findById,
    fetchAsDataUri: fetchAsDataUri,
    inlineImagesInNode: inlineImagesInNode,
    labelForId: labelForId,
    mount: mount,
    syncSelected: syncSelected,
    syncRecent: syncRecent,
    pickById: pickById
  };
})();
