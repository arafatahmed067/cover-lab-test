/* CoverLab Studio — Mobile Photo-Editor Navigation Controller (strictly <=899px)
 *
 * Reuses all existing CoverLab control builders (CLDesignPanel, CLCanvas.panels),
 * state, undo/redo stacks, and canvas editor. Desktop (>=900px) is untouched.
 *
 * Exports: window.CLStudioMobile = { attach }
 */
(function (root) {
  'use strict';

  var CFG = root.CLDesignConfig;
  var MQ = '(max-width: 899px)';

  /* Consistent single line-icon set (24x24 viewBox, stroke-width 1.8) */
  var ICONS = {
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    chevLeft: '<path d="M15 18l-6-6 6-6"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
    more: '<circle cx="12" cy="5" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.6" fill="currentColor" stroke="none"/>',
    export: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    close: '<path d="M18 6L6 18M6 6l12 12"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    compare: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>',
    inspect: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    preflight: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    sliders: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="17" r="2"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.6-2.5 2-2.5 3.5"/><circle cx="12" cy="17" r="0.6" fill="currentColor" stroke="none"/>',
    mode: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><path d="M14 5h5v5M10 19H5v-5"/>',

    /* Home groups */
    templates: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    colors: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" fill-opacity="0.28"/>',
    text: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
    branding: '<path d="M12 3l2.6 5.3L20 9.1l-4 3.9.9 5.5L12 15.9 7.1 18.5 8 13 4 9.1l5.4-.8z"/>',
    add: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8"/>',
    page: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    layers: '<polygon points="12 3 21 8 12 13 3 8 12 3"/><polyline points="3 13 12 18 21 13"/><polyline points="3 17 12 22 21 17"/>',
    props: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="17" r="2"/>',

    /* Sub-tool icons */
    accent: '<path d="M12 3l6 8a6 6 0 1 1-12 0z"/>',
    bgFill: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 14h18"/>',
    ink: '<path d="M4 20h16M6 16l6-12 6 12M8.5 11.5h7"/>',
    gradient: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16L19 4M7 20L21 9"/>',
    pattern: '<circle cx="7" cy="7" r="1.4"/><circle cx="17" cy="7" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="7" cy="17" r="1.4"/><circle cx="17" cy="17" r="1.4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M21 16l-5-5-4 4-3-3-6 6"/>',
    styles: '<path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/>',
    save: '<path d="M5 4h11l3 3v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M8 4v5h7V4M8 21v-6h8v6"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
    scope: '<rect x="3" y="5" width="7" height="7" rx="1"/><path d="M5 8.5l1.5 1.5L9 7M13 8.5h8M13 16.5h8"/><rect x="3" y="13" width="7" height="7" rx="1"/>',
    snap: '<rect x="3" y="5" width="8" height="14" rx="1.5"/><rect x="13" y="5" width="8" height="14" rx="1.5"/>',
    font: '<path d="M4 19L9.5 5 15 19M6 14h7M17 11h3v8h-3a2 2 0 1 1 0-4h3"/>',
    scale: '<path d="M4 20h16M7 16V9M12 16V5M17 16v-4"/>',
    spacing: '<path d="M4 6h16M4 18h16M12 9v6M9.5 11.5L12 9l2.5 2.5M9.5 12.5L12 15l2.5-2.5"/>',
    align: '<path d="M4 6h16M4 12h10M4 18h14"/>',
    fields: '<path d="M4 7h10M4 12h16M4 17h12"/><circle cx="18" cy="7" r="2"/>',
    lines: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    margin: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="10" height="10" rx="1"/>',
    radius: '<path d="M4 19V11a7 7 0 0 1 7-7h8"/>',
    people: '<circle cx="9" cy="8" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3 19a6 6 0 0 1 12 0M15 19a4.5 4.5 0 0 1 6 0"/>',
    order: '<path d="M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
    frame: '<rect x="3" y="3" width="18" height="18" rx="1.5"/><rect x="6.5" y="6.5" width="11" height="11" rx="0.5"/>',
    logo: '<circle cx="12" cy="12" r="8"/><path d="M9 12l2 2 4-4"/>',
    watermark: '<path d="M4 20h16M7 16l5-11 5 11M9.2 12h5.6"/>',
    signature: '<path d="M3 18h18M5 14c2-6 4 2 6-3s3 3 5 1 2 2 3 1"/>',
    quality: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15v-4l2 2 2-2v4M15 15v-6l2 2"/>',
    filename: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 14h8M8 18h5"/>',
    guides: '<path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    code: '<path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    shapes: '<circle cx="8" cy="15" r="4"/><rect x="12" y="5" width="8" height="8" rx="1"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 4v16"/>',
    block: '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 1 1 8 0v3"/>',
    diag: '<path d="M3 12h4l3-7 4 14 3-7h4"/>'
  };

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function svgIcon(name) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '1.8');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICONS[name] || ICONS.sliders;
    return s;
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  /* Quick check whether a group has any edited setting inside (template mode) */
  function isToolDirty(tool, x, lb, api) {
    var def = CFG.defaults();
    var cur = CFG.sanitize(x);
    var s = api && api.getS ? api.getS() : {};
    var st = s.studio || {};
    var g = st.guides || {};
    var fs = api && api.getFS ? api.getFS() : {};
    switch (tool.id) {
      case 'quick-styles': return !!cur.meta.activeStyleId;
      case 'saved-styles': return !!(api.getUserPresets && api.getUserPresets().length);
      case 'snapshots': return !!(st.snapshots && (st.snapshots.a || st.snapshots.b));
      case 'c-accent': return cur.colors.accent !== def.colors.accent || cur.colors.accent2 !== def.colors.accent2;
      case 'c-bg': return cur.colors.bg !== def.colors.bg;
      case 'c-ink': return cur.colors.ink !== def.colors.ink;
      case 'c-adv': return cur.colors.muted !== def.colors.muted || cur.colors.surface !== def.colors.surface || cur.colors.line !== def.colors.line || cur.colors.contrastLock !== def.colors.contrastLock;
      case 'bg-grad': return cur.bg.mode === 'linear' || cur.bg.mode === 'radial';
      case 'bg-pattern': return cur.bg.mode === 'pattern' || cur.bg.pattern !== def.bg.pattern;
      case 'bg-image': return cur.bg.mode === 'image' || !!cur.bg.imageId;
      case 't-head': return cur.type.headFont !== def.type.headFont;
      case 't-body': return cur.type.bodyFont !== def.type.bodyFont;
      case 't-mono': return cur.type.monoFont !== def.type.monoFont;
      case 't-scale': return cur.type.titleScale !== def.type.titleScale || cur.type.bodyScale !== def.type.bodyScale;
      case 't-spacing': return cur.type.lineHeight !== def.type.lineHeight || cur.type.letterSpacing !== def.type.letterSpacing;
      case 't-style': return cur.type.titleAlign !== def.type.titleAlign || cur.type.titleTransform !== def.type.titleTransform || cur.type.titleWeight !== def.type.titleWeight || cur.type.titleItalic !== def.type.titleItalic;
      case 't-upload': return cur.type.customFonts.length > 0;
      case 'fl-sizes': return Object.keys(fs).length > 0;
      case 'fl-styles': return Object.keys(cur.fields || {}).length > 0;
      case 'ln-adv': return cur.meta.maxCd !== def.meta.maxCd || !!(api.isCustomMode && api.isCustomMode());
      case 'ln-date': return !!(s.dateFmt && s.dateFmt !== 'long');
      case 'ln-labels': {
        if (!lb) return false;
        var defs = api.getLabelDefs ? api.getLabelDefs() : {};
        var mode = api.getMode ? api.getMode() : 'assignment';
        return Object.keys(lb).some(function (k) {
          if (k.indexOf(mode + '.') !== 0) return false;
          var sub = k.slice(mode.length + 1);
          return defs[sub] === undefined || lb[k] !== defs[sub];
        });
      }
      case 'l-pad': return cur.layout.padTop !== null || cur.layout.padRight !== null || cur.layout.padBottom !== null || cur.layout.padLeft !== null;
      case 'l-gap': return cur.layout.gapScale !== def.layout.gapScale;
      case 'l-align': return cur.layout.align !== def.layout.align;
      case 'l-radius': return cur.layout.cardRadius !== def.layout.cardRadius;
      case 'l-people': return cur.layout.peopleCols !== def.layout.peopleCols;
      case 'l-order': return !!cur.layout.blockOrder;
      case 'l-hidden': return cur.layout.hidden.length > 0;
      case 'f-style': return cur.frame.style !== def.frame.style || cur.frame.width !== def.frame.width || cur.frame.inset !== def.frame.inset || cur.frame.color !== def.frame.color || cur.frame.radius !== def.frame.radius;
      case 'f-art': return cur.frame.artOpacity !== def.frame.artOpacity;
      case 'lg-size': return cur.logo.height !== def.logo.height;
      case 'lg-align': return cur.logo.align !== def.logo.align;
      case 'lg-plate': return cur.logo.shape !== def.logo.shape || cur.logo.bg !== def.logo.bg || cur.logo.pad !== def.logo.pad;
      case 'lg-gray': return cur.logo.grayscale !== def.logo.grayscale;
      case 'm-wm': return JSON.stringify(cur.wm) !== JSON.stringify(def.wm);
      case 'm-sig': return JSON.stringify(cur.sig) !== JSON.stringify(def.sig);
      case 'out-qual': return !!(s.exportScale && s.exportScale !== 2);
      case 'out-name': return !!(st.filenameTpl && st.filenameTpl !== '{type}_{code}_{name}');
      case 'out-guides': return !!(g.margin || g.center || g.grid);
      case 'out-css': return !!cur.css.custom;
      default: return false;
    }
  }

  /* Group definitions matching exact requested mapping */
  var TEMPLATE_GROUPS = [
    {
      id: 'templates', label: 'Templates', icon: 'templates', secIds: ['templates', 'styles'],
      tools: [
        { id: 'tpl-all', label: 'Templates', icon: 'templates', sec: 'templates', extract: 'tpl-all' },
        { id: 'quick-styles', label: 'Quick styles', icon: 'styles', sec: 'styles', targets: ['quick-styles'] },
        { id: 'saved-styles', label: 'Saved styles', icon: 'save', sec: 'styles', targets: ['saved-styles'] },
        { id: 'snapshots', label: 'Snapshots', icon: 'snap', sec: 'styles', targets: ['snapshots'] },
        { id: 'apply-scope', label: 'Apply scope', icon: 'scope', sec: 'styles', targets: ['apply-scope'] },
        { id: 'share-code', label: 'Share code', icon: 'share', sec: 'styles', targets: ['share-code'] },
        { id: 'tpl-canvas', label: 'Free canvas', icon: 'mode', sec: 'templates', extract: 'tpl-canvas' },
        { id: 'tpl-mytpl', label: 'My layouts', icon: 'layers', sec: 'templates', extract: 'tpl-mytpl' }
      ]
    },
    {
      id: 'colors', label: 'Colors', icon: 'colors', secIds: ['colors', 'bg'],
      tools: [
        { id: 'c-accent', label: 'Accent', icon: 'accent', sec: 'colors', targets: ['effective-accent', 'c-accent', 'c-accent2'], reset: function (d) { d.colors.accent = null; d.colors.accent2 = null; } },
        { id: 'c-bg', label: 'Background', icon: 'bgFill', sec: 'colors', targets: ['c-bg'], reset: function (d) { d.colors.bg = null; } },
        { id: 'c-ink', label: 'Text colour', icon: 'ink', sec: 'colors', targets: ['c-ink'], reset: function (d) { d.colors.ink = null; } },
        { id: 'bg-grad', label: 'Gradient', icon: 'gradient', sec: 'bg', bgMode: 'gradient', reset: function (d) { d.bg.mode = 'solid'; d.bg.gradColor2 = null; d.bg.gradAngle = 135; } },
        { id: 'bg-pattern', label: 'Pattern', icon: 'pattern', sec: 'bg', bgMode: 'pattern', reset: function (d) { d.bg.mode = 'solid'; d.bg.pattern = 'none'; d.bg.patternOpacity = 0.12; d.bg.patternSize = 24; } },
        { id: 'bg-image', label: 'Image', icon: 'image', sec: 'bg', bgMode: 'image', reset: function (d) { d.bg.mode = 'solid'; d.bg.imageId = null; d.bg.imageFit = 'cover'; d.bg.imageOpacity = 0.2; } },
        { id: 'c-adv', label: 'Advanced', icon: 'sliders', sec: 'colors', targets: ['c-muted', 'c-surface', 'c-line', 'c-contrast'], includeContrastNote: true, reset: function (d) { d.colors.muted = null; d.colors.surface = null; d.colors.line = null; d.colors.contrastLock = true; } }
      ]
    },
    {
      id: 'text', label: 'Text', icon: 'text', secIds: ['typography', 'fields', 'lines'],
      tools: [
        { id: 't-head', label: 'Heading', icon: 'font', sec: 'typography', targets: ['t-head'], reset: function (d) { d.type.headFont = null; } },
        { id: 't-body', label: 'Body font', icon: 'text', sec: 'typography', targets: ['t-body'], reset: function (d) { d.type.bodyFont = null; } },
        { id: 't-mono', label: 'Mono font', icon: 'code', sec: 'typography', targets: ['t-mono'], reset: function (d) { d.type.monoFont = null; } },
        { id: 't-scale', label: 'Scale', icon: 'scale', sec: 'typography', targets: ['t-scale'], reset: function (d) { d.type.titleScale = 1; d.type.bodyScale = 1; } },
        { id: 't-spacing', label: 'Spacing', icon: 'spacing', sec: 'typography', targets: ['t-spacing'], reset: function (d) { d.type.lineHeight = null; d.type.letterSpacing = null; } },
        { id: 't-style', label: 'Title style', icon: 'align', sec: 'typography', targets: ['t-style'], reset: function (d) { d.type.titleAlign = null; d.type.titleTransform = null; d.type.titleWeight = null; d.type.titleItalic = null; } },
        { id: 't-upload', label: 'Custom font', icon: 'upload', sec: 'typography', targets: ['t-upload'] },
        { id: 'fl-sizes', label: 'Text sizes', icon: 'scale', sec: 'fields', targets: ['fl-sizes'], customReset: 'sizes' },
        { id: 'fl-styles', label: 'Field styles', icon: 'fields', sec: 'fields', targets: ['fl-styles'], reset: function (d) { d.fields = {}; } },
        { id: 'ln-adv', label: 'Extra lines', icon: 'lines', sec: 'lines', targets: ['ln-adv', 'ln-max'], reset: function (d) { d.meta.maxCd = 8; } },
        { id: 'ln-date', label: 'Date format', icon: 'calendar', sec: 'lines', targets: ['ln-date'] },
        { id: 'ln-labels', label: 'Label text', icon: 'text', sec: 'lines', targets: ['ln-labels'], customReset: 'labels' }
      ]
    },
    {
      id: 'layout', label: 'Layout', icon: 'layout', secIds: ['layout', 'frame'],
      tools: [
        { id: 'l-pad', label: 'Margins', icon: 'margin', sec: 'layout', targets: ['l-pad'], reset: function (d) { d.layout.padTop = null; d.layout.padRight = null; d.layout.padBottom = null; d.layout.padLeft = null; } },
        { id: 'l-gap', label: 'Spacing', icon: 'spacing', sec: 'layout', targets: ['l-gap'], reset: function (d) { d.layout.gapScale = 1; } },
        { id: 'l-align', label: 'Alignment', icon: 'align', sec: 'layout', targets: ['l-align'], reset: function (d) { d.layout.align = null; } },
        { id: 'l-radius', label: 'Corners', icon: 'radius', sec: 'layout', targets: ['l-radius'], reset: function (d) { d.layout.cardRadius = null; } },
        { id: 'l-people', label: 'People', icon: 'people', sec: 'layout', targets: ['l-people'], reset: function (d) { d.layout.peopleCols = null; } },
        { id: 'l-order', label: 'Order', icon: 'order', sec: 'layout', targets: ['l-order'], reset: function (d) { d.layout.blockOrder = null; } },
        { id: 'l-hidden', label: 'Show / hide', icon: 'eye', sec: 'layout', targets: ['l-hidden'], reset: function (d) { d.layout.hidden = []; } },
        { id: 'f-style', label: 'Frame', icon: 'frame', sec: 'frame', targets: ['f-style', 'f-geom'], reset: function (d) { d.frame.style = 'template'; d.frame.width = 2; d.frame.inset = 28; d.frame.color = null; d.frame.radius = 0; } },
        { id: 'f-art', label: 'Artwork', icon: 'image', sec: 'frame', targets: ['f-art'], reset: function (d) { d.frame.artOpacity = 1; } }
      ]
    },
    {
      id: 'branding', label: 'Branding', icon: 'branding', secIds: ['logo', 'marks'],
      tools: [
        { id: 'lg-size', label: 'Logo size', icon: 'scale', sec: 'logo', targets: ['lg-size'], reset: function (d) { d.logo.height = null; } },
        { id: 'lg-align', label: 'Logo align', icon: 'align', sec: 'logo', targets: ['lg-align'], reset: function (d) { d.logo.align = null; } },
        { id: 'lg-plate', label: 'Logo plate', icon: 'logo', sec: 'logo', targets: ['lg-plate'], reset: function (d) { d.logo.shape = 'none'; d.logo.bg = null; d.logo.pad = null; } },
        { id: 'lg-gray', label: 'Grayscale', icon: 'colors', sec: 'logo', targets: ['lg-gray'], reset: function (d) { d.logo.grayscale = false; } },
        { id: 'm-wm', label: 'Watermark', icon: 'watermark', sec: 'marks', targets: ['m-wm'], reset: function (d) { d.wm = CFG.defaults().wm; } },
        { id: 'm-sig', label: 'Signature', icon: 'signature', sec: 'marks', targets: ['m-sig'], reset: function (d) { d.sig = CFG.defaults().sig; } }
      ]
    },
    {
      id: 'export', label: 'Export', icon: 'export', secIds: ['output'],
      tools: [
        { id: 'out-qual', label: 'Quality', icon: 'quality', sec: 'output', targets: ['out-qual'] },
        { id: 'out-name', label: 'Filename', icon: 'filename', sec: 'output', targets: ['out-name'], customReset: 'filename' },
        { id: 'out-guides', label: 'Guides', icon: 'guides', sec: 'output', targets: ['out-guides'], customReset: 'guides' },
        { id: 'out-workflows', label: 'Checks', icon: 'preflight', sec: 'output', targets: ['out-workflows'] },
        { id: 'out-backup', label: 'Backup', icon: 'save', sec: 'output', targets: ['out-backup'] },
        { id: 'out-diag', label: 'Diagnostics', icon: 'diag', sec: 'output', targets: ['out-diag'] },
        { id: 'out-css', label: 'Custom CSS', icon: 'code', sec: 'output', targets: ['out-css'], openDetails: true, reset: function (d) { d.css.custom = ''; } }
      ]
    }
  ];

  var CANVAS_GROUPS = [
    {
      id: 'cv-templates', label: 'Templates', icon: 'templates', secIds: ['templates'],
      tools: [
        { id: 'cv-tpl-start', label: 'Start', icon: 'mode', sec: 'templates', extract: 'cv-start' },
        { id: 'cv-tpl-starters', label: 'Starters', icon: 'block', sec: 'templates', extract: 'cv-starters' },
        { id: 'cv-tpl-mytpl', label: 'My layouts', icon: 'layers', sec: 'templates', extract: 'tpl-mytpl' },
        { id: 'cv-tpl-classic', label: 'Classic', icon: 'templates', sec: 'templates', extract: 'tpl-all' }
      ]
    },
    {
      id: 'cv-add', label: 'Add', icon: 'add', secIds: ['add'],
      tools: [
        { id: 'add-text', label: 'Text', icon: 'text', sec: 'add', cvSecIndex: 'Text' },
        { id: 'add-fields', label: 'Fields', icon: 'fields', sec: 'add', cvSecIndex: 'Fields' },
        { id: 'add-blocks', label: 'Blocks', icon: 'block', sec: 'add', cvSecIndex: 'Blocks' },
        { id: 'add-shapes', label: 'Shapes', icon: 'shapes', sec: 'add', cvSecIndex: 'Shapes' },
        { id: 'add-ornaments', label: 'Ornaments', icon: 'styles', sec: 'add', cvSecIndex: 'Ornaments' },
        { id: 'add-tables', label: 'Tables', icon: 'table', sec: 'add', cvSecIndex: 'Tables' },
        { id: 'add-image', label: 'Image', icon: 'image', sec: 'add', cvSecIndex: 'Image' }
      ]
    },
    {
      id: 'cv-style', label: 'Style', icon: 'colors', secIds: ['tokens'],
      tools: [
        { id: 'tok-colors', label: 'Colours', icon: 'colors', sec: 'tokens', cvSecIndex: 'colour' },
        { id: 'tok-fonts', label: 'Fonts', icon: 'font', sec: 'tokens', cvSecIndex: 'fonts' },
        { id: 'tok-apply', label: 'Apply all', icon: 'styles', sec: 'tokens', cvSecIndex: 'apply' }
      ]
    },
    {
      id: 'cv-page', label: 'Page', icon: 'page', secIds: ['page'],
      tools: [
        { id: 'pg-bg', label: 'Background', icon: 'bgFill', sec: 'page', cvSecIndex: 'background' },
        { id: 'pg-margins', label: 'Margins', icon: 'margin', sec: 'page', cvSecIndex: 'margins' },
        { id: 'pg-frame', label: 'Frame', icon: 'frame', sec: 'page', cvSecIndex: 'frame' },
        { id: 'pg-guides', label: 'Guides', icon: 'guides', sec: 'page', cvSecIndex: 'guides' }
      ]
    },
    {
      id: 'cv-layers', label: 'Layers', icon: 'layers', secIds: ['layers'],
      tools: [
        { id: 'layers-main', label: 'Layers', icon: 'layers', sec: 'layers', extract: 'cv-layers' }
      ]
    },
    {
      id: 'cv-export', label: 'Export', icon: 'export', secIds: ['output'],
      tools: [
        { id: 'out-qual', label: 'Quality', icon: 'quality', sec: 'output', targets: ['out-qual'] },
        { id: 'out-name', label: 'Filename', icon: 'filename', sec: 'output', targets: ['out-name'], customReset: 'filename' },
        { id: 'out-guides', label: 'Guides', icon: 'guides', sec: 'output', targets: ['out-guides'], customReset: 'guides' },
        { id: 'out-workflows', label: 'Checks', icon: 'preflight', sec: 'output', targets: ['out-workflows'] },
        { id: 'out-backup', label: 'Backup', icon: 'save', sec: 'output', targets: ['out-backup'] },
        { id: 'out-diag', label: 'Diagnostics', icon: 'diag', sec: 'output', targets: ['out-diag'] },
        { id: 'out-css', label: 'Custom CSS', icon: 'code', sec: 'output', targets: ['out-css'], openDetails: true, reset: function (d) { d.css.custom = ''; } }
      ]
    }
  ];

  /* Build dynamic Properties sub-tools for the currently selected canvas element(s) */
  function buildDynamicPropsGroup(bridge) {
    var CP = root.CLCanvas && root.CLCanvas.panels;
    var ed = bridge.getCanvasEd();
    if (!CP || !ed) return { id: 'cv-props', label: 'Properties', icon: 'props', tools: [] };
    var sel = ed.getSelectedElements();
    var label = sel.length === 1 ? (sel[0].name || 'Element') : (sel.length > 1 ? (sel.length + ' items') : 'Properties');

    var tmp = document.createElement('div');
    CP.buildPropertiesPanel(tmp, bridge.canvasCtx);
    var secs = Array.prototype.slice.call(tmp.querySelectorAll('.clc-prop-sec'));
    var tools = secs.map(function (secEl, idx) {
      var h = secEl.querySelector('h3');
      var rawTitle = h ? (h.childNodes[0] ? h.childNodes[0].textContent : h.textContent) : ('Options ' + (idx + 1));
      var cleanTitle = rawTitle.trim();
      var shortLbl = cleanTitle;
      var icon = 'props';
      if (idx === 0 && sel.length === 1) { shortLbl = 'Transform'; icon = 'layout'; }
      else if (/group/i.test(cleanTitle)) { shortLbl = 'Group'; icon = 'block'; }
      else if (/binding/i.test(cleanTitle)) { shortLbl = 'Binding'; icon = 'fields'; }
      else if (/typography/i.test(cleanTitle)) { shortLbl = 'Font'; icon = 'font'; }
      else if (/shape|border/i.test(cleanTitle)) { shortLbl = 'Shape'; icon = 'shapes'; }
      else if (/image/i.test(cleanTitle)) { shortLbl = 'Image'; icon = 'image'; }
      else if (/table/i.test(cleanTitle)) { shortLbl = 'Table'; icon = 'table'; }
      else if (/selected/i.test(cleanTitle)) { shortLbl = 'Arrange'; icon = 'align'; }
      else if (/no element/i.test(cleanTitle)) { shortLbl = 'Properties'; icon = 'props'; }
      return { id: 'prop-' + idx, label: shortLbl, fullTitle: cleanTitle, icon: icon, sec: 'props', propIndex: idx };
    });
    return { id: 'cv-props', label: label, icon: 'props', secIds: ['props'], isProps: true, tools: tools };
  }

  function attach(bridge) {
    if (!bridge || !bridge.ws) return null;
    var ws = bridge.ws;
    var api = bridge.api;
    var mq = window.matchMedia(MQ);

    var isMobile = mq.matches;
    var level = 1; // 1 = Home, 2 = Group, 3 = Control
    var activeGroup = null;
    var activeTool = null;
    var skippedLevel2 = false;
    var menuOpen = false;
    var searchOpen = false;
    var groupStartSnap = null;

    /* Per-row scroll & last-selected memory */
    var rowScrollMem = {};
    var rowLastMem = {};

    /* History stack tracking for Android back / swipe back */
    var ignoringPop = 0;
    var histSeq = 0;

    /* Save desktop search element home so resizing back restores it cleanly */
    var searchInp = bridge.searchInp;
    var searchHomeParent = searchInp ? searchInp.parentNode : null;
    var searchHomeNext = searchInp ? searchInp.nextSibling : null;

    /* Build Mobile Chrome DOM (hidden on desktop by CSS media query) */
    var topbar = el('header', 'stm-topbar');
    topbar.setAttribute('aria-label', 'Studio mobile toolbar');

    var btnBack = el('button', 'stm-icon-btn');
    btnBack.type = 'button';
    btnBack.setAttribute('aria-label', 'Back to editor');
    btnBack.appendChild(svgIcon('back'));

    var btnUndo = el('button', 'stm-icon-btn');
    btnUndo.type = 'button';
    btnUndo.setAttribute('aria-label', 'Undo');
    btnUndo.appendChild(svgIcon('undo'));

    var btnRedo = el('button', 'stm-icon-btn');
    btnRedo.type = 'button';
    btnRedo.setAttribute('aria-label', 'Redo');
    btnRedo.appendChild(svgIcon('redo'));

    var spacer = el('div', 'stm-spacer');

    var btnMore = el('button', 'stm-icon-btn');
    btnMore.type = 'button';
    btnMore.setAttribute('aria-label', 'More tools');
    btnMore.setAttribute('aria-haspopup', 'menu');
    btnMore.setAttribute('aria-expanded', 'false');
    btnMore.appendChild(svgIcon('more'));

    var btnExport = el('button', 'stm-export-btn');
    btnExport.type = 'button';
    btnExport.setAttribute('aria-label', 'Export PDF');
    btnExport.appendChild(svgIcon('export'));
    btnExport.appendChild(el('span', null, 'Export'));

    topbar.append(btnBack, btnUndo, btnRedo, spacer, btnMore, btnExport);

    /* Search bar overlay (toggled from ⋮ menu) */
    var searchBar = el('div', 'stm-search-bar');
    searchBar.hidden = true;
    var searchRow = el('div', 'stm-search-row');
    var searchClose = el('button', 'stm-icon-btn');
    searchClose.type = 'button';
    searchClose.setAttribute('aria-label', 'Close search');
    searchClose.appendChild(svgIcon('close'));
    searchRow.appendChild(searchClose);
    var searchHitsEl = el('div', 'stm-search-hits');
    searchHitsEl.hidden = true;
    searchHitsEl.setAttribute('aria-live', 'polite');
    searchBar.append(searchRow, searchHitsEl);

    /* Overflow ⋮ menu */
    var menuBackdrop = el('div', 'stm-menu-backdrop');
    menuBackdrop.hidden = true;
    var menu = el('div', 'stm-menu');
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', 'Studio options');
    menu.hidden = true;

    /* Floating status chip (Compare / Inspect active indicator) & zoom reset chip inside preview */
    var statusChip = el('div', 'stm-status-chip');
    statusChip.hidden = true;
    statusChip.setAttribute('role', 'status');
    var statusChipTxt = el('span');
    var statusChipBtn = el('button', null, 'Done');
    statusChipBtn.type = 'button';
    statusChip.append(statusChipTxt, statusChipBtn);

    var zoomBadge = el('button', 'stm-zoom-badge', 'Fit');
    zoomBadge.type = 'button';
    zoomBadge.hidden = true;
    zoomBadge.setAttribute('aria-label', 'Reset preview zoom to fit');

    /* Bottom Dock */
    var dock = el('div', 'stm-dock');
    dock.setAttribute('aria-label', 'Studio tool dock');

    var controlPanel = el('div', 'stm-control-panel');
    controlPanel.hidden = true;
    var controlBody = el('div', 'stm-control-body');
    controlPanel.appendChild(controlBody);

    var railWrap = el('div', 'stm-rail-wrap');
    var rail = el('div', 'stm-rail');
    rail.setAttribute('role', 'tablist');
    rail.setAttribute('aria-orientation', 'horizontal');
    railWrap.appendChild(rail);

    var actionBar = el('div', 'stm-action-bar');
    actionBar.hidden = true;
    var barLeft = el('button', 'stm-bar-btn is-left');
    barLeft.type = 'button';
    var barTitle = el('span', 'stm-bar-title');
    var barRight = el('button', 'stm-bar-btn is-right');
    barRight.type = 'button';
    actionBar.append(barLeft, barTitle, barRight);

    dock.append(controlPanel, railWrap, actionBar);

    /* Mount mobile DOM into #studioWorkspace */
    ws.insertBefore(topbar, ws.firstChild);
    ws.insertBefore(searchBar, topbar.nextSibling);
    ws.append(dock, menuBackdrop, menu);
    if (bridge.canvasWrap) {
      bridge.canvasWrap.append(statusChip, zoomBadge);
    }

    /* ---------- History management (Android back / swipe back) ---------- */
    function isOurState(st) {
      return !!(st && st.__clMobile === true);
    }
    function curHistDepth() {
      return isOurState(history.state) ? (history.state.depth || 0) : 0;
    }
    function pushHistLayer(layerName) {
      if (!isMobile || !bridge.isOpen()) return;
      try {
        histSeq++;
        var nextDepth = curHistDepth() + 1;
        history.pushState({ __clMobile: true, layer: layerName, depth: nextDepth, seq: histSeq }, '');
      } catch (err) { /* ignore sandboxed history errors */ }
    }
    function replaceHistLayer(layerName) {
      if (!isMobile || !bridge.isOpen()) return;
      try {
        histSeq++;
        var d = curHistDepth();
        if (d > 0) {
          history.replaceState({ __clMobile: true, layer: layerName, depth: d, seq: histSeq }, '');
        } else {
          history.pushState({ __clMobile: true, layer: layerName, depth: 1, seq: histSeq }, '');
        }
      } catch (err) { /* ignore sandboxed history errors */ }
    }
    function popHistLayer(silent) {
      if (curHistDepth() <= 0) return;
      if (silent) {
        ignoringPop++;
        try { history.back(); } catch (err) { ignoringPop = Math.max(0, ignoringPop - 1); }
      }
    }
    function unwindAllHist() {
      var n = curHistDepth();
      if (n <= 0) return;
      ignoringPop++;
      try { history.go(-n); } catch (err) { ignoringPop = Math.max(0, ignoringPop - 1); }
    }

    /* ---------- Overflow Menu ---------- */
    function addMenuItem(opts) {
      var b = el('button', 'stm-menu-item' + (opts.danger ? ' is-danger' : ''));
      b.type = 'button';
      b.setAttribute('role', opts.role || 'menuitem');
      if (opts.checked !== undefined) b.setAttribute(opts.role === 'menuitemcheckbox' ? 'aria-checked' : 'aria-pressed', String(!!opts.checked));
      if (opts.icon) b.appendChild(svgIcon(opts.icon));
      b.appendChild(el('span', 'stm-menu-lbl', opts.label));
      if (opts.value) b.appendChild(el('span', 'stm-menu-val', opts.value));
      b.onclick = function () {
        closeMenu(!opts.keepHist);
        if (opts.onClick) opts.onClick();
      };
      menu.appendChild(b);
    }

    function buildMenu() {
      menu.textContent = '';
      var cv = bridge.isCanvasMode();
      addMenuItem({
        icon: 'mode',
        label: cv ? 'Switch to Template mode' : 'Switch to Free canvas',
        value: cv ? 'Canvas' : 'Template',
        onClick: function () {
          if (cv) bridge.canvasCtx.exitCanvasMode();
          else bridge.switchToCanvasMode();
        }
      });

      menu.appendChild(el('div', 'stm-menu-sep'));

      if (!cv) {
        addMenuItem({
          icon: 'compare',
          label: 'Compare with default',
          role: 'menuitemcheckbox',
          checked: bridge.isCompareActive(),
          onClick: function () {
            bridge.setCompare(!bridge.isCompareActive());
            syncStatusChip();
          }
        });
        addMenuItem({
          icon: 'inspect',
          label: 'Inspect cover element',
          role: 'menuitemcheckbox',
          checked: bridge.isInspectActive(),
          onClick: function () {
            bridge.setInspect(!bridge.isInspectActive());
            syncStatusChip();
          }
        });
      }

      addMenuItem({
        icon: 'preflight',
        label: 'Check cover',
        onClick: function () {
          if (root.CLWorkflows && root.CLWorkflows.openPreflight) root.CLWorkflows.openPreflight();
        }
      });
      addMenuItem({
        icon: 'search',
        label: 'Search controls',
        keepHist: true,
        onClick: function () { openSearch(true); }
      });

      if (!cv) {
        menu.appendChild(el('div', 'stm-menu-sep'));
        addMenuItem({
          icon: 'filter',
          label: 'Edited only',
          role: 'menuitemcheckbox',
          checked: bridge.isChangedOnly(),
          value: bridge.isChangedOnly() ? 'On' : 'Off',
          onClick: function () {
            bridge.toggleChangedOnly();
            renderCurrent();
          }
        });
        addMenuItem({
          icon: 'sliders',
          label: bridge.isAdvMode() ? 'Mode: Advanced' : 'Mode: Essentials',
          value: 'Switch',
          onClick: function () {
            bridge.toggleAdvMode();
            renderCurrent();
          }
        });
        addMenuItem({
          icon: 'reset',
          label: 'Reset all to template',
          danger: true,
          onClick: function () {
            bridge.triggerResetAll();
          }
        });
      }

      menu.appendChild(el('div', 'stm-menu-sep'));
      addMenuItem({
        icon: 'help',
        label: 'Help & shortcuts',
        onClick: function () { bridge.openHelp(); }
      });
    }

    function openMenu() {
      if (menuOpen) return;
      var replacing = searchOpen;
      if (searchOpen) closeSearch(false);
      buildMenu();
      menuOpen = true;
      menuBackdrop.hidden = false;
      menu.hidden = false;
      requestAnimationFrame(function () { menuBackdrop.classList.add('is-open'); });
      btnMore.setAttribute('aria-expanded', 'true');
      if (replacing) replaceHistLayer('menu');
      else pushHistLayer('menu');
    }

    function closeMenu(fromAction) {
      if (!menuOpen) return;
      menuOpen = false;
      menuBackdrop.classList.remove('is-open');
      menu.hidden = true;
      setTimeout(function () { if (!menuOpen) menuBackdrop.hidden = true; }, 160);
      btnMore.setAttribute('aria-expanded', 'false');
      if (fromAction && isOurState(history.state) && history.state.layer === 'menu') {
        popHistLayer(true);
      }
    }

    /* ---------- Search Overlay (reusing live #clxSearch input) ---------- */
    function moveSearchIntoMobile() {
      if (!searchInp || searchInp.parentNode === searchRow) return;
      searchRow.insertBefore(searchInp, searchClose);
      searchInp.placeholder = 'Search controls…';
    }
    function restoreSearchToDesktop() {
      if (!searchInp || !searchHomeParent || searchInp.parentNode === searchHomeParent) return;
      searchHomeParent.insertBefore(searchInp, searchHomeNext);
    }

    function renderMobileSearchHits() {
      searchHitsEl.textContent = '';
      var q = searchInp ? searchInp.value.trim().toLowerCase() : '';
      if (!q) { searchHitsEl.hidden = true; return; }
      var words = q.split(/\s+/).filter(Boolean);
      var cv = bridge.isCanvasMode();
      var groups = cv ? CANVAS_GROUPS : TEMPLATE_GROUPS;
      var hits = [];
      var seen = {};
      groups.forEach(function (grp) {
        grp.tools.forEach(function (tool) {
          var hay = (grp.label + ' ' + tool.label + ' ' + (tool.id || '')).toLowerCase();
          var idxMatch = (CFG.SEARCH_INDEX || []).some(function (it) {
            if (it.sec !== tool.sec) return false;
            if (tool.targets && it.target && tool.targets.indexOf(it.target) === -1) return false;
            var tHay = it.text.toLowerCase();
            return words.every(function (w) { return tHay.indexOf(w) !== -1; }) || words.some(function (w) { return tHay.indexOf(w) !== -1; });
          });
          var lblMatch = words.some(function (w) { return hay.indexOf(w) !== -1; });
          if (idxMatch || lblMatch) {
            var key = grp.id + ':' + tool.id;
            if (!seen[key]) { seen[key] = 1; hits.push({ grp: grp, tool: tool }); }
          }
        });
      });
      searchHitsEl.hidden = false;
      if (!hits.length) {
        searchHitsEl.appendChild(el('span', 'clx-help', 'No matches for "' + q + '"'));
        return;
      }
      hits.slice(0, 10).forEach(function (h) {
        var chip = el('button', 'stm-hit-chip', h.grp.label + ' › ' + h.tool.label);
        chip.type = 'button';
        chip.onclick = function () {
          closeSearch(false);
          openGroup(h.grp, h.tool, true);
        };
        searchHitsEl.appendChild(chip);
      });
    }

    function openSearch(replaceCurrent) {
      if (searchOpen) return;
      var replacing = !!replaceCurrent || menuOpen;
      if (menuOpen) closeMenu(false);
      moveSearchIntoMobile();
      searchOpen = true;
      searchBar.hidden = false;
      renderMobileSearchHits();
      if (replacing) replaceHistLayer('search');
      else pushHistLayer('search');
      setTimeout(function () { if (searchInp) searchInp.focus(); }, 40);
      requestAnimationFrame(fitPreviewSoon);
    }

    function closeSearch(fromAction) {
      if (!searchOpen) return;
      searchOpen = false;
      searchBar.hidden = true;
      if (searchInp && document.activeElement === searchInp) searchInp.blur();
      if (fromAction && isOurState(history.state) && history.state.layer === 'search') {
        popHistLayer(true);
      }
      requestAnimationFrame(fitPreviewSoon);
    }

    /* ---------- Status chip (Compare / Inspect) ---------- */
    function syncStatusChip() {
      if (!isMobile || !bridge.isOpen()) { statusChip.hidden = true; return; }
      if (bridge.isCompareActive()) {
        statusChipTxt.textContent = 'Comparing default';
        statusChipBtn.textContent = 'Exit';
        statusChipBtn.onclick = function () { bridge.setCompare(false); syncStatusChip(); };
        statusChip.hidden = false;
      } else if (bridge.isInspectActive()) {
        statusChipTxt.textContent = 'Tap cover to inspect';
        statusChipBtn.textContent = 'Exit';
        statusChipBtn.onclick = function () { bridge.setInspect(false); syncStatusChip(); };
        statusChip.hidden = false;
      } else {
        statusChip.hidden = true;
      }
    }

    /* ---------- Preview fit & pinch-to-zoom / double-tap to fit ---------- */
    var fitRaf = 0;
    function fitPreviewSoon() {
      if (fitRaf) cancelAnimationFrame(fitRaf);
      fitRaf = requestAnimationFrame(function () {
        fitRaf = 0;
        if (!isMobile || !bridge.isOpen()) return;
        if (api.layoutPreview) api.layoutPreview();
        if (bridge.isCanvasMode() && bridge.getCanvasEd()) bridge.getCanvasEd().syncOverlay();
        syncZoomBadge();
      });
    }

    function syncZoomBadge() {
      if (!isMobile || !bridge.isOpen()) { zoomBadge.hidden = true; return; }
      var s = api.getS ? api.getS() : {};
      var z = s.zoom;
      if (z === 'fit' || z === undefined) {
        zoomBadge.hidden = true;
      } else {
        var sc = api.getScale ? api.getScale() : 1;
        zoomBadge.textContent = Math.round(sc * 100) + '% · Fit';
        zoomBadge.hidden = false;
      }
    }

    zoomBadge.onclick = function () {
      if (api.setZoomMode) api.setZoomMode('fit');
      syncZoomBadge();
    };

    /* Pinch-to-zoom & double-tap-to-fit for Template mode (Canvas mode has its own pinch handler) */
    (function wirePreviewGestures() {
      var slot = bridge.canvasSlot;
      if (!slot) return;
      var activePts = new Map();
      var pinch = null;
      var lastTap = { t: 0, x: 0, y: 0 };

      slot.addEventListener('pointerdown', function (e) {
        if (!isMobile || !bridge.isOpen() || e.pointerType !== 'touch') return;
        activePts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activePts.size === 2 && !bridge.isCanvasMode()) {
          var arr = Array.from(activePts.values());
          var stg = bridge.mainStage;
          pinch = {
            dist: Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y) || 1,
            scale: (api.getScale && api.getScale()) || 1,
            mx: (arr[0].x + arr[1].x) / 2,
            my: (arr[0].y + arr[1].y) / 2,
            sl: stg ? stg.scrollLeft : 0,
            st: stg ? stg.scrollTop : 0
          };
        }
      }, { passive: true });

      slot.addEventListener('pointermove', function (e) {
        if (!isMobile || !bridge.isOpen() || !activePts.has(e.pointerId)) return;
        activePts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activePts.size === 2 && pinch && !bridge.isCanvasMode()) {
          var arr = Array.from(activePts.values());
          var dist = Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y);
          var next = Math.max(0.25, Math.min(2.2, pinch.scale * (dist / pinch.dist)));
          if (api.setScale) api.setScale(next);
          var stg = bridge.mainStage;
          if (stg) {
            var mx = (arr[0].x + arr[1].x) / 2, my = (arr[0].y + arr[1].y) / 2;
            stg.scrollLeft = pinch.sl - (mx - pinch.mx);
            stg.scrollTop = pinch.st - (my - pinch.my);
          }
          syncZoomBadge();
        }
      }, { passive: true });

      function endPtr(e) {
        if (activePts.has(e.pointerId)) {
          var wasSingle = activePts.size === 1 && !pinch;
          activePts.delete(e.pointerId);
          if (activePts.size < 2) pinch = null;
          if (wasSingle && isMobile && bridge.isOpen() && e.pointerType === 'touch' && !bridge.isInspectActive()) {
            var now = Date.now();
            var dt = now - lastTap.t;
            var dist = Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y);
            if (dt > 40 && dt < 300 && dist < 28) {
              // On canvas mode only double-tap-fit on empty stage area (not on editable text)
              var targetEl = e.target;
              var insideCanvasEl = bridge.isCanvasMode() && targetEl && targetEl.closest && targetEl.closest('.clc-el');
              if (!insideCanvasEl) {
                if (api.setZoomMode) api.setZoomMode('fit');
                if (bridge.mainStage) { bridge.mainStage.scrollLeft = 0; bridge.mainStage.scrollTop = 0; }
                syncZoomBadge();
              }
              lastTap.t = 0;
            } else {
              lastTap = { t: now, x: e.clientX, y: e.clientY };
            }
          }
        }
      }
      slot.addEventListener('pointerup', endPtr, { passive: true });
      slot.addEventListener('pointercancel', endPtr, { passive: true });
    })();

    /* ---------- Dynamic edge fade on horizontal scroll rail ---------- */
    function updateRailFades() {
      var sl = rail.scrollLeft;
      var max = rail.scrollWidth - rail.clientWidth;
      railWrap.classList.toggle('fade-l', sl > 4);
      railWrap.classList.toggle('fade-r', max > 4 && sl < max - 4);
    }
    rail.addEventListener('scroll', function () {
      updateRailFades();
      var key = getCurrentRowKey();
      if (key) rowScrollMem[key] = rail.scrollLeft;
    }, { passive: true });

    function getCurrentRowKey() {
      if (level === 1) return bridge.isCanvasMode() ? 'home-cv' : 'home-tpl';
      if (level === 2 && activeGroup) return 'grp-' + activeGroup.id;
      return null;
    }

    function restoreRowScroll(key) {
      var target = rowScrollMem[key] || 0;
      requestAnimationFrame(function () {
        rail.scrollLeft = target;
        updateRailFades();
      });
    }

    /* ---------- Snapshot / Revert for Cancel (both Template & Canvas modes) ---------- */
    function takeGroupSnap() {
      bridge.flushPendingUndo();
      var cv = bridge.isCanvasMode();
      if (cv) {
        var ed = bridge.getCanvasEd();
        var doc = api.getCV ? api.getCV() : null;
        return {
          mode: 'canvas',
          doc: doc ? JSON.stringify(doc) : '',
          history: ed && ed.getHistory ? ed.getHistory() : { undo: [], redo: [] },
          selection: ed && ed.getSelection ? ed.getSelection() : []
        };
      }
      var s = api.getS ? api.getS() : {};
      var st = s.studio || {};
      return {
        mode: 'template',
        X: JSON.stringify(api.getX()),
        LB: JSON.stringify(api.getLB ? api.getLB() : {}),
        FS: JSON.stringify(api.getFS ? api.getFS() : {}),
        meta: JSON.stringify(api.getMeta ? api.getMeta() : {}),
        exportScale: s.exportScale || 2,
        dateFmt: s.dateFmt || 'long',
        filenameTpl: st.filenameTpl || '{type}_{code}_{name}',
        guides: JSON.stringify(st.guides || { margin: false, center: false, grid: false }),
        undoHist: bridge.getTemplateHistory()
      };
    }

    function hasGroupChanged(before) {
      if (!before) return false;
      var now = takeGroupSnap();
      if (before.mode !== now.mode) return true;
      if (before.mode === 'canvas') {
        return before.doc !== now.doc;
      }
      return (
        before.X !== now.X ||
        before.LB !== now.LB ||
        before.FS !== now.FS ||
        before.meta !== now.meta ||
        before.exportScale !== now.exportScale ||
        before.dateFmt !== now.dateFmt ||
        before.filenameTpl !== now.filenameTpl ||
        before.guides !== now.guides
      );
    }

    function revertToSnap(snap) {
      if (!snap) return;
      bridge.flushPendingUndo();
      if (snap.mode === 'canvas') {
        var ed = bridge.getCanvasEd();
        var doc = snap.doc ? JSON.parse(snap.doc) : null;
        if (api.setCV) api.setCV(doc, { render: true });
        if (ed) {
          if (ed.restoreHistory) ed.restoreHistory(snap.history);
          ed.setSelection(snap.selection || [], true);
          ed.setActive(bridge.isOpen() && !!(doc && doc.enabled));
          ed.syncOverlay();
        }
        bridge.syncAll();
        return;
      }
      // Restore Template mode
      var parsedX = JSON.parse(snap.X);
      var parsedLB = JSON.parse(snap.LB);
      var parsedMeta = JSON.parse(snap.meta);
      var parsedFS = JSON.parse(snap.FS);
      var parsedGuides = JSON.parse(snap.guides);

      if (api.applyStyleMeta) api.applyStyleMeta(parsedMeta, parsedX);
      if (api.restoreUndoState) api.restoreUndoState(parsedX, parsedLB);

      // Restore D.fs via existing API
      if (api.resetAllFieldSizes && api.setFieldSize) {
        api.resetAllFieldSizes();
        Object.keys(parsedFS).forEach(function (k) {
          api.setFieldSize(k, parsedFS[k]);
        });
      }

      // Restore Studio prefs & guides
      if (api.setGuide) {
        ['margin', 'center', 'grid'].forEach(function (gk) {
          api.setGuide(gk, !!parsedGuides[gk]);
        });
      }
      if (api.setStudioPref) api.setStudioPref('filenameTpl', snap.filenameTpl);

      // Restore DOM slot selects so they match reverted state
      var eqSel = document.getElementById('exportQual');
      if (eqSel && String(eqSel.value) !== String(snap.exportScale)) {
        eqSel.value = String(snap.exportScale);
        eqSel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      var dfSel = document.getElementById('dateFmt');
      if (dfSel && String(dfSel.value) !== String(snap.dateFmt)) {
        dfSel.value = String(snap.dateFmt);
        dfSel.dispatchEvent(new Event('change', { bubbles: true }));
      }

      // Restore exact template undo/redo history stacks
      bridge.restoreTemplateHistory(snap.undoHist);
      bridge.syncAll();
    }

    /* ---------- Helper: build & extract ONLY a single sub-tool into Level 3 ---------- */
    function renderLevel3Content(tool) {
      bridge.parkSlots();
      controlBody.textContent = '';

      var CP = root.CLCanvas && root.CLCanvas.panels;
      var tmp = document.createElement('div');
      var x = api.getX();

      if (tool.sec === 'add' && CP) {
        CP.buildAddPanel(tmp, bridge.canvasCtx);
        var addSecs = Array.prototype.slice.call(tmp.querySelectorAll('.clc-prop-sec'));
        var targetAdd = null;
        if (tool.cvSecIndex === 'Fields') {
          var fSec = addSecs.find(function (s) { return /bound/i.test((s.querySelector('h3') || {}).textContent || ''); });
          if (fSec) {
            var wrapF = el('div', 'clc-prop-sec');
            var fg = fSec.querySelector('.clc-add-grid');
            if (fg) wrapF.appendChild(fg);
            targetAdd = wrapF;
          }
        } else if (tool.cvSecIndex === 'Blocks') {
          var bSec = addSecs.find(function (s) { return /bound/i.test((s.querySelector('h3') || {}).textContent || ''); });
          if (bSec) {
            var grids = bSec.querySelectorAll('.clc-add-grid');
            if (grids[1]) {
              var wrapB = el('div', 'clc-prop-sec');
              wrapB.appendChild(grids[1]);
              targetAdd = wrapB;
            }
          }
        } else {
          targetAdd = addSecs.find(function (s) {
            return ((s.querySelector('h3') || {}).textContent || '').toLowerCase().indexOf(String(tool.cvSecIndex).toLowerCase()) !== -1;
          });
        }
        if (targetAdd) controlBody.appendChild(targetAdd);
      } else if (tool.sec === 'tokens' && CP) {
        CP.buildTokensPanel(tmp, bridge.canvasCtx);
        var tSecs = Array.prototype.slice.call(tmp.querySelectorAll('.clc-prop-sec'));
        var hitT = tSecs.find(function (s) {
          return ((s.querySelector('h3') || {}).textContent || '').toLowerCase().indexOf(String(tool.cvSecIndex).toLowerCase()) !== -1;
        });
        if (hitT) controlBody.appendChild(hitT);
      } else if (tool.sec === 'page' && CP) {
        CP.buildPagePanel(tmp, bridge.canvasCtx);
        var pSecs = Array.prototype.slice.call(tmp.querySelectorAll('.clc-prop-sec'));
        var hitP = pSecs.find(function (s) {
          return ((s.querySelector('h3') || {}).textContent || '').toLowerCase().indexOf(String(tool.cvSecIndex).toLowerCase()) !== -1;
        });
        if (hitP) controlBody.appendChild(hitP);
      } else if (tool.sec === 'layers' && CP) {
        CP.buildLayersPanel(tmp, bridge.canvasCtx);
        while (tmp.firstChild) controlBody.appendChild(tmp.firstChild);
      } else if (tool.sec === 'props' && CP) {
        CP.buildPropertiesPanel(tmp, bridge.canvasCtx);
        var prSecs = Array.prototype.slice.call(tmp.querySelectorAll('.clc-prop-sec'));
        var hitPr = prSecs[tool.propIndex] || prSecs[0];
        if (hitPr) controlBody.appendChild(hitPr);
      } else if (tool.sec === 'templates') {
        if (CP) CP.buildStartSection(tmp, bridge.canvasCtx);
        var tplFn = bridge.builderPack.builders.templates;
        if (tplFn) tplFn(tmp);
        if (tool.extract === 'tpl-all') {
          var tp = tmp.querySelector('.st-tpl-panel');
          if (tp) controlBody.appendChild(tp);
        } else if (tool.extract === 'cv-start' || tool.extract === 'tpl-canvas') {
          var mb = tmp.querySelector('.clc-mode-banner');
          var sb = tmp.querySelector('.clc-start-bar');
          if (mb) controlBody.appendChild(mb);
          if (sb) controlBody.appendChild(sb);
          if (tool.extract === 'tpl-canvas') {
            var stSec = Array.prototype.slice.call(tmp.querySelectorAll('.clc-prop-sec')).find(function (s) {
              return /starter/i.test((s.querySelector('h3') || {}).textContent || '');
            });
            if (stSec) controlBody.appendChild(stSec);
          }
        } else if (tool.extract === 'cv-starters') {
          var stOnly = Array.prototype.slice.call(tmp.querySelectorAll('.clc-prop-sec')).find(function (s) {
            return /starter/i.test((s.querySelector('h3') || {}).textContent || '');
          });
          if (stOnly) controlBody.appendChild(stOnly);
        } else if (tool.extract === 'tpl-mytpl') {
          var myOnly = Array.prototype.slice.call(tmp.querySelectorAll('.clc-prop-sec')).find(function (s) {
            return /my templates/i.test((s.querySelector('h3') || {}).textContent || '');
          });
          if (myOnly) controlBody.appendChild(myOnly);
        }
        if (api.renderCards) api.renderCards();
      } else if (tool.bgMode) {
        /* Colors → Gradient / Pattern / Image */
        var modeSeg = el('div', 'stm-seg-row');
        if (tool.bgMode === 'gradient') {
          [['solid', 'Off'], ['linear', 'Linear'], ['radial', 'Radial']].forEach(function (pair) {
            var b = el('button', 'stm-seg-btn', pair[1]);
            b.type = 'button';
            b.setAttribute('aria-pressed', String(x.bg.mode === pair[0]));
            b.onclick = function () {
              bridge.commit(function (d) { d.bg.mode = pair[0]; });
              renderLevel3Content(tool);
              bridge.syncAll();
            };
            modeSeg.appendChild(b);
          });
          controlBody.appendChild(modeSeg);
          if (x.bg.mode === 'linear' || x.bg.mode === 'radial') {
            bridge.builderPack.builders.bg(tmp);
            var gNode = tmp.querySelector('[data-target="bg-grad"]');
            if (gNode) controlBody.appendChild(gNode);
          }
        } else if (tool.bgMode === 'pattern') {
          if (x.bg.mode !== 'pattern') {
            var empP = el('div', 'stm-empty-tool');
            empP.appendChild(el('p', null, 'Add a subtle dots, grid, lines, hatch, or hex pattern over your background.'));
            var enP = el('button', 'btn btn--sm btn--primary', 'Enable pattern overlay');
            enP.type = 'button';
            enP.onclick = function () {
              bridge.commit(function (d) {
                d.bg.mode = 'pattern';
                if (!d.bg.pattern || d.bg.pattern === 'none') d.bg.pattern = 'dots';
              });
              renderLevel3Content(tool);
              bridge.syncAll();
            };
            empP.appendChild(enP);
            controlBody.appendChild(empP);
          } else {
            bridge.builderPack.builders.bg(tmp);
            var pNode = tmp.querySelector('[data-target="bg-pattern"]');
            if (pNode) controlBody.appendChild(pNode);
            var offP = el('button', 'btn btn--sm', 'Turn off pattern');
            offP.type = 'button';
            offP.onclick = function () {
              bridge.commit(function (d) { d.bg.mode = 'solid'; });
              renderLevel3Content(tool);
              bridge.syncAll();
            };
            controlBody.appendChild(offP);
          }
        } else if (tool.bgMode === 'image') {
          if (x.bg.mode !== 'image') {
            var empI = el('div', 'stm-empty-tool');
            empI.appendChild(el('p', null, 'Upload a local image to use behind your cover (stored offline).'));
            var enI = el('button', 'btn btn--sm btn--primary', 'Enable background image');
            enI.type = 'button';
            enI.onclick = function () {
              bridge.commit(function (d) { d.bg.mode = 'image'; });
              renderLevel3Content(tool);
              bridge.syncAll();
            };
            empI.appendChild(enI);
            controlBody.appendChild(empI);
          } else {
            bridge.builderPack.builders.bg(tmp);
            var iNode = tmp.querySelector('[data-target="bg-image"]');
            if (iNode) controlBody.appendChild(iNode);
            var offI = el('button', 'btn btn--sm', 'Turn off image');
            offI.type = 'button';
            offI.onclick = function () {
              bridge.commit(function (d) { d.bg.mode = 'solid'; });
              renderLevel3Content(tool);
              bridge.syncAll();
            };
            controlBody.appendChild(offI);
          }
        }
      } else if (tool.sec && bridge.builderPack.builders[tool.sec]) {
        bridge.builderPack.builders[tool.sec](tmp);
        var targets = tool.targets || [];
        Array.prototype.slice.call(tmp.children).forEach(function (child) {
          var tgt = child.dataset && child.dataset.target;
          if (tgt && targets.indexOf(tgt) !== -1) {
            if (tool.openDetails && child.tagName === 'DETAILS') child.open = true;
            controlBody.appendChild(child);
          }
        });
        if (tool.includeContrastNote) {
          Array.prototype.slice.call(tmp.children).forEach(function (child) {
            if (child.tagName === 'SMALL' && /contrast/i.test(child.textContent || '')) {
              controlBody.appendChild(child);
            }
          });
        }
        /* Re-sync steppers if Text sizes slot was mounted */
        if (tool.id === 'fl-sizes' && api.syncSteppers) api.syncSteppers();
      }

      /* Park any unused slot nodes that stayed in tmp back into #studioSlots */
      var slotVault = document.getElementById('studioSlots');
      if (slotVault) {
        ['slotAdvCover', 'slotDateFmt', 'slotTsz', 'slotExportQual'].forEach(function (sid) {
          var node = tmp.querySelector('#' + sid);
          if (node) slotVault.appendChild(node);
        });
      }

      if (!controlBody.children.length) {
        controlBody.appendChild(el('p', 'clx-empty', 'No options available here right now.'));
      }
    }

    function resetActiveTool() {
      if (!activeTool) return;
      if (activeTool.reset) {
        bridge.commit(activeTool.reset);
        renderLevel3Content(activeTool);
        bridge.syncAll();
        api.toast(activeTool.label + ' reset');
        return;
      }
      if (activeTool.customReset === 'sizes' && api.resetAllFieldSizes) {
        bridge.pushUndo();
        api.resetAllFieldSizes();
        renderLevel3Content(activeTool);
        bridge.syncAll();
        api.toast('Text sizes reset');
        return;
      }
      if (activeTool.customReset === 'labels' && api.resetAllLabelsForMode) {
        bridge.pushUndo();
        api.resetAllLabelsForMode();
        renderLevel3Content(activeTool);
        bridge.syncAll();
        api.toast('Cover labels reset');
        return;
      }
      if (activeTool.customReset === 'filename' && api.setStudioPref) {
        api.setStudioPref('filenameTpl', '{type}_{code}_{name}');
        renderLevel3Content(activeTool);
        bridge.syncAll();
        api.toast('Filename reset');
        return;
      }
      if (activeTool.customReset === 'guides' && api.setGuide) {
        ['margin', 'center', 'grid'].forEach(function (gk) { api.setGuide(gk, false); });
        renderLevel3Content(activeTool);
        bridge.syncAll();
        api.toast('Guides cleared');
      }
    }

    function canResetTool(tool) {
      return !!(tool && (tool.reset || tool.customReset));
    }

    /* ---------- Render current navigation level ---------- */
    function getAvailableTools(grp) {
      if (!grp) return [];
      var cv = bridge.isCanvasMode();
      if (cv || !bridge.isChangedOnly()) return grp.tools;
      var x = api.getX();
      var lb = api.getLB ? api.getLB() : {};
      var filtered = grp.tools.filter(function (t) { return isToolDirty(t, x, lb, api); });
      return filtered.length ? filtered : grp.tools;
    }

    function renderHome() {
      bridge.parkSlots();
      level = 1;
      activeGroup = null;
      activeTool = null;
      skippedLevel2 = false;
      groupStartSnap = null;

      controlPanel.hidden = true;
      railWrap.hidden = false;
      actionBar.hidden = true;
      rail.textContent = '';

      var cv = bridge.isCanvasMode();
      var groups = cv ? CANVAS_GROUPS : TEMPLATE_GROUPS;
      var x = api.getX();
      var lb = api.getLB ? api.getLB() : {};
      var rowKey = cv ? 'home-cv' : 'home-tpl';
      var lastId = rowLastMem[rowKey];

      groups.forEach(function (grp) {
        var dirty = !cv && grp.tools.some(function (t) { return isToolDirty(t, x, lb, api); });
        if (!cv && bridge.isChangedOnly() && !dirty && grp.id !== 'templates' && grp.id !== 'export') return;
        var b = el('button', 'stm-circle-btn');
        b.type = 'button';
        b.dataset.grp = grp.id;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(grp.id === lastId));
        b.setAttribute('aria-label', grp.label);
        var ic = el('span', 'stm-circle-ic');
        ic.appendChild(svgIcon(grp.icon));
        var dot = el('span', 'stm-circle-dot');
        dot.hidden = !dirty;
        ic.appendChild(dot);
        b.append(ic, el('span', 'stm-circle-lbl', grp.label));
        b.onclick = function () {
          rowLastMem[rowKey] = grp.id;
          openGroup(grp);
        };
        rail.appendChild(b);
      });

      restoreRowScroll(rowKey);
      fitPreviewSoon();
    }

    function renderGroup() {
      bridge.parkSlots();
      level = 2;
      activeTool = null;
      controlPanel.hidden = true;
      railWrap.hidden = false;
      actionBar.hidden = false;
      rail.textContent = '';

      var tools = getAvailableTools(activeGroup);
      var cv = bridge.isCanvasMode();
      var x = api.getX();
      var lb = api.getLB ? api.getLB() : {};
      var rowKey = 'grp-' + activeGroup.id;
      var lastTool = rowLastMem[rowKey];

      tools.forEach(function (tool) {
        var dirty = !cv && isToolDirty(tool, x, lb, api);
        var b = el('button', 'stm-circle-btn');
        b.type = 'button';
        b.dataset.tool = tool.id;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(tool.id === lastTool));
        b.setAttribute('aria-label', tool.label);
        var ic = el('span', 'stm-circle-ic');
        ic.appendChild(svgIcon(tool.icon));
        var dot = el('span', 'stm-circle-dot');
        dot.hidden = !dirty;
        ic.appendChild(dot);
        b.append(ic, el('span', 'stm-circle-lbl', tool.label));
        b.onclick = function () {
          rowLastMem[rowKey] = tool.id;
          openControl(tool);
        };
        rail.appendChild(b);
      });

      /* Bottom line: Cancel | Group name | Done */
      barLeft.textContent = 'Cancel';
      barLeft.className = 'stm-bar-btn is-left';
      barLeft.setAttribute('aria-label', 'Cancel ' + activeGroup.label + ' changes');
      barLeft.onclick = function () { handleCancelGroup(); };

      barTitle.textContent = activeGroup.label;

      barRight.textContent = 'Done';
      barRight.className = 'stm-bar-btn is-right is-primary';
      barRight.disabled = false;
      barRight.hidden = false;
      barRight.setAttribute('aria-label', 'Keep ' + activeGroup.label + ' changes');
      barRight.onclick = function () { handleDoneGroup(); };

      restoreRowScroll(rowKey);
      fitPreviewSoon();
    }

    function renderControl() {
      level = 3;
      controlPanel.hidden = false;
      railWrap.hidden = true;
      actionBar.hidden = false;

      renderLevel3Content(activeTool);

      /* Bottom line: ‹ Back | Tool name | Reset */
      barLeft.textContent = '';
      barLeft.className = 'stm-bar-btn is-left';
      barLeft.append(svgIcon('chevLeft'), el('span', null, 'Back'));
      barLeft.setAttribute('aria-label', skippedLevel2 ? 'Back to tools' : ('Back to ' + activeGroup.label));
      barLeft.onclick = function () { handleBackFromControl(); };

      barTitle.textContent = activeTool.label;

      if (canResetTool(activeTool)) {
        barRight.hidden = false;
        barRight.disabled = false;
        barRight.textContent = 'Reset';
        barRight.className = 'stm-bar-btn is-right is-danger';
        barRight.setAttribute('aria-label', 'Reset ' + activeTool.label);
        barRight.onclick = function () { resetActiveTool(); };
      } else {
        barRight.hidden = false;
        barRight.disabled = true;
        barRight.textContent = '';
        barRight.className = 'stm-bar-btn is-right';
        barRight.onclick = null;
      }

      controlPanel.scrollTop = 0;
      fitPreviewSoon();
    }

    function renderCurrent() {
      if (!isMobile || !bridge.isOpen()) return;
      syncUndo();
      syncStatusChip();
      syncZoomBadge();
      if (level === 3 && activeTool) renderControl();
      else if (level === 2 && activeGroup) renderGroup();
      else renderHome();
    }

    /* ---------- Level transitions ---------- */
    function openGroup(grp, directTool, replaceCurrent) {
      if (!grp) return;
      if (!groupStartSnap) {
        groupStartSnap = takeGroupSnap();
      }
      activeGroup = grp;
      var tools = getAvailableTools(grp);
      if (directTool) {
        skippedLevel2 = false;
        activeTool = directTool;
        if (replaceCurrent) replaceHistLayer('group');
        else pushHistLayer('group');
        pushHistLayer('control');
        renderControl();
        return;
      }
      if (tools.length === 1) {
        /* Skip empty Level 2 when a group has only one tool */
        skippedLevel2 = true;
        activeTool = tools[0];
        if (replaceCurrent) replaceHistLayer('control');
        else pushHistLayer('control');
        renderControl();
        return;
      }
      skippedLevel2 = false;
      if (replaceCurrent) replaceHistLayer('group');
      else pushHistLayer('group');
      renderGroup();
    }

    function openControl(tool) {
      if (!tool) return;
      activeTool = tool;
      if (activeGroup) rowLastMem['grp-' + activeGroup.id] = tool.id;
      pushHistLayer('control');
      renderControl();
    }

    function handleBackFromControl(fromPop) {
      if (skippedLevel2) {
        if (!fromPop && isOurState(history.state) && history.state.layer === 'control') {
          popHistLayer(true);
        }
        renderHome();
        return;
      }
      if (!fromPop && isOurState(history.state) && history.state.layer === 'control') {
        popHistLayer(true);
      }
      renderGroup();
    }

    function handleDoneGroup() {
      bridge.flushPendingUndo();
      groupStartSnap = null;
      skippedLevel2 = false;
      if (isOurState(history.state) && history.state.layer === 'group') {
        popHistLayer(true);
      }
      renderHome();
    }

    function handleCancelGroup(fromPop) {
      var snap = groupStartSnap;
      var grpLabel = activeGroup ? activeGroup.label : 'this group';
      var finishDiscard = function () {
        if (snap) revertToSnap(snap);
        groupStartSnap = null;
        skippedLevel2 = false;
        if (!fromPop && isOurState(history.state) && history.state.layer === 'group') {
          popHistLayer(true);
        }
        renderHome();
      };
      if (!hasGroupChanged(snap)) {
        finishDiscard();
        return;
      }
      if (fromPop) {
        // Re-push group entry so user stays inside group if they choose "Keep editing"
        pushHistLayer('group');
      }
      bridge.openConfirmDialog(null, finishDiscard, {
        title: 'Discard ' + grpLabel + ' changes?',
        lines: ['Changes made since opening ' + grpLabel + ' will be reverted.'],
        confirmLabel: 'Discard',
        danger: true
      });
    }

    /* ---------- Button wiring ---------- */
    btnBack.onclick = function () {
      if (menuOpen) { closeMenu(true); return; }
      if (searchOpen) { closeSearch(true); return; }
      if (level === 3) { handleBackFromControl(); return; }
      if (level === 2) { handleCancelGroup(); return; }
      if (api.closeStudio) api.closeStudio();
    };
    btnUndo.onclick = function () { bridge.doUndo(); };
    btnRedo.onclick = function () { bridge.doRedo(); };
    btnMore.onclick = function () {
      if (menuOpen) closeMenu(true);
      else openMenu();
    };
    menuBackdrop.onclick = function () { closeMenu(true); };
    searchClose.onclick = function () { closeSearch(true); };
    btnExport.onclick = function () { if (api.exportPdf) api.exportPdf(); };

    if (searchInp) {
      searchInp.addEventListener('input', function () {
        if (isMobile && searchOpen) renderMobileSearchHits();
      });
    }

    /* ---------- Android back button / swipe back (popstate) ---------- */
    window.addEventListener('popstate', function () {
      if (ignoringPop > 0) {
        ignoringPop--;
        return;
      }
      if (!isMobile || !bridge.isOpen()) return;

      // 1. Close open dialog first
      var openDlg = document.querySelector('dialog[open]');
      if (openDlg) {
        if (openDlg.close) openDlg.close();
        else openDlg.open = false;
        pushHistLayer(level === 3 ? 'control' : (level === 2 ? 'group' : 'studio'));
        return;
      }
      // 2. Close menu or search
      if (menuOpen) { closeMenu(false); return; }
      if (searchOpen) { closeSearch(false); return; }
      // 3. Level 3 -> Level 2 (keeping changes)
      if (level === 3) { handleBackFromControl(true); return; }
      // 4. Level 2 -> Cancel (confirms only if changed)
      if (level === 2) { handleCancelGroup(true); return; }
      // 5. Studio Home -> close Studio
      if (api.closeStudio) api.closeStudio();
    });

    /* ---------- Visual Viewport keyboard handling ---------- */
    function onViewportChange() {
      if (!isMobile || !bridge.isOpen()) {
        ws.style.removeProperty('--st-mob-vh');
        ws.classList.remove('is-kb-open');
        return;
      }
      var vv = window.visualViewport;
      if (!vv) return;
      var vh = Math.round(vv.height);
      ws.style.setProperty('--st-mob-vh', vh + 'px');
      var kbOpen = vh < window.innerHeight * 0.78;
      ws.classList.toggle('is-kb-open', kbOpen);
      fitPreviewSoon();
    }
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onViewportChange);
      window.visualViewport.addEventListener('scroll', onViewportChange);
    }

    /* ---------- Phone <-> Desktop resize / rotate sync ---------- */
    function applyResponsiveMode() {
      var next = mq.matches;
      if (next === isMobile) {
        if (isMobile && bridge.isOpen()) { updateRailFades(); fitPreviewSoon(); }
        return;
      }
      isMobile = next;
      bridge.parkSlots();
      if (isMobile) {
        ws.classList.add('is-mobile');
        if (bridge.isOpen()) {
          if (api.setZoomMode) api.setZoomMode('fit');
          pushHistLayer('studio');
          onViewportChange();
          renderCurrent();
        }
      } else {
        closeMenu(false);
        closeSearch(false);
        restoreSearchToDesktop();
        ws.classList.remove('is-mobile', 'is-kb-open');
        ws.style.removeProperty('--st-mob-vh');
        statusChip.hidden = true;
        zoomBadge.hidden = true;
        groupStartSnap = null;
        if (bridge.isOpen()) {
          unwindAllHist();
          bridge.syncAll();
          bridge.rebuildDesktopPane();
          if (api.layoutPreview) api.layoutPreview();
        }
      }
    }
    if (mq.addEventListener) mq.addEventListener('change', applyResponsiveMode);
    else if (mq.addListener) mq.addListener(applyResponsiveMode);
    window.addEventListener('resize', function () {
      if (isMobile && bridge.isOpen()) {
        updateRailFades();
        fitPreviewSoon();
      }
    });

    /* ---------- Sync helpers called by studio.js ---------- */
    function syncUndo() {
      if (!isMobile) return;
      var cv = bridge.isCanvasMode();
      var ed = bridge.getCanvasEd();
      if (cv && ed) {
        btnUndo.disabled = !ed.canUndo();
        btnRedo.disabled = !ed.canRedo();
      } else {
        var hist = bridge.getTemplateHistory();
        btnUndo.disabled = !hist.undo.length;
        btnRedo.disabled = !hist.redo.length;
      }
    }

    function onOpen() {
      if (isMobile) {
        ws.classList.add('is-mobile');
        level = 1;
        activeGroup = null;
        activeTool = null;
        skippedLevel2 = false;
        groupStartSnap = null;
        if (api.setZoomMode) api.setZoomMode('fit');
        pushHistLayer('studio');
        onViewportChange();
        renderHome();
      } else {
        ws.classList.remove('is-mobile');
        restoreSearchToDesktop();
      }
    }

    function onClose() {
      closeMenu(false);
      closeSearch(false);
      statusChip.hidden = true;
      zoomBadge.hidden = true;
      ws.classList.remove('is-kb-open');
      ws.style.removeProperty('--st-mob-vh');
      groupStartSnap = null;
      level = 1;
      activeGroup = null;
      activeTool = null;
      skippedLevel2 = false;
      if (isMobile) {
        unwindAllHist();
      }
    }

    function onCanvasSelect(ids) {
      if (!isMobile || !bridge.isOpen() || !bridge.isCanvasMode()) return;
      if (ids && ids.length > 0) {
        var pg = buildDynamicPropsGroup(bridge);
        if (!pg.tools.length) return;
        if (activeGroup && activeGroup.isProps) {
          activeGroup = pg;
          if (level === 3 && activeTool && pg.tools[activeTool.propIndex]) {
            activeTool = pg.tools[activeTool.propIndex];
            renderControl();
          } else if (pg.tools.length === 1) {
            skippedLevel2 = true;
            activeTool = pg.tools[0];
            renderControl();
          } else {
            renderGroup();
          }
          return;
        }
        groupStartSnap = takeGroupSnap();
        openGroup(pg);
      } else if (activeGroup && activeGroup.isProps) {
        groupStartSnap = null;
        skippedLevel2 = false;
        renderHome();
      }
    }

    function onInspectJump(catId, jumpTarget) {
      if (!isMobile || !bridge.isOpen()) return false;
      syncStatusChip();
      var aliases = {
        'type-title-scale': 't-scale',
        'layout-gap': 'l-gap',
        'frame-style': 'f-style',
        'logo-height': 'lg-size',
        'wm-mode': 'm-wm',
        'bg-mode': 'bg-grad'
      };
      var mapped = (jumpTarget && aliases[jumpTarget]) || jumpTarget;
      var groups = bridge.isCanvasMode() ? CANVAS_GROUPS : TEMPLATE_GROUPS;
      for (var i = 0; i < groups.length; i++) {
        var grp = groups[i];
        var tool = null;
        if (catId === 'lines' && mapped) {
          tool = grp.tools.find(function (t) { return t.id === 'ln-labels'; });
        } else if (catId === 'fields' && mapped) {
          tool = grp.tools.find(function (t) { return t.id === 'fl-sizes'; });
        }
        if (!tool) {
          tool = grp.tools.find(function (t) {
            if (t.sec !== catId) return false;
            if (mapped && t.id === mapped) return true;
            if (mapped && t.targets && t.targets.indexOf(mapped) !== -1) return true;
            return !mapped;
          }) || grp.tools.find(function (t) { return t.sec === catId; });
        }
        if (tool) {
          openGroup(grp, tool);
          return true;
        }
      }
      return false;
    }

    function onModeChanged() {
      if (!isMobile || !bridge.isOpen()) return;
      groupStartSnap = null;
      level = 1;
      activeGroup = null;
      activeTool = null;
      skippedLevel2 = false;
      renderHome();
    }

    function onExternalRebuild() {
      if (!isMobile || !bridge.isOpen()) return;
      syncUndo();
      syncStatusChip();
      syncZoomBadge();
      if (level === 1) renderHome();
      else if (level === 2 && activeGroup) renderGroup();
      else if (level === 3 && activeTool && (activeTool.sec === 'layers' || activeTool.sec === 'props' || activeTool.sec === 'templates' || activeTool.sec === 'styles')) {
        // Avoid tearing down focused text/number inputs while typing
        var ae = document.activeElement;
        if (ae && controlBody.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
        renderLevel3Content(activeTool);
      }
    }

    if (isMobile) ws.classList.add('is-mobile');

    return {
      isMobile: function () { return isMobile; },
      onOpen: onOpen,
      onClose: onClose,
      syncUndo: syncUndo,
      syncStatusChip: syncStatusChip,
      syncZoom: syncZoomBadge,
      onCanvasSelect: onCanvasSelect,
      onInspectJump: onInspectJump,
      onModeChanged: onModeChanged,
      onExternalRebuild: onExternalRebuild
    };
  }

  root.CLStudioMobile = {
    attach: attach,
    TEMPLATE_GROUPS: TEMPLATE_GROUPS,
    CANVAS_GROUPS: CANVAS_GROUPS
  };
})(typeof window !== 'undefined' ? window : globalThis);
