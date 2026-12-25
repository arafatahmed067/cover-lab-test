/* CoverLab Full Customization — Design Config Schema, Sanitizer, and Asset Store (IndexedDB)
 * Zero external dependencies. Safe for offline PWA use and v3/v4 -> v5 localStorage migration.
 * All defaults are null or safe off-states so untouched covers remain pixel-identical.
 */
(function () {
  'use strict';

  var ASSET_DB = 'coverlab_assets';
  var ASSET_STORE = 'blobs';
  var ASSET_MAX_IMG_BYTES = 3 * 1024 * 1024;   // 3 MB upload guard before resize
  var ASSET_MAX_FONT_BYTES = 1.5 * 1024 * 1024; // 1.5 MB upload guard for fonts

  var BG_MODES = ['solid', 'linear', 'radial', 'pattern', 'image'];
  var PATTERNS = ['none', 'dots', 'grid', 'lines', 'diag', 'cross', 'hex'];
  var IMAGE_FITS = ['cover', 'contain', 'tile'];
  var TITLE_TRANSFORMS = ['none', 'uppercase', 'capitalize'];
  var ALIGNS = ['left', 'center', 'right'];
  var PEOPLE_COLS = ['row', 'stack', 'reverse'];
  var FRAME_STYLES = ['template', 'none', 'single', 'double', 'dashed', 'ornate', 'corners', 'bold'];
  var LOGO_SHAPES = ['none', 'rounded', 'circle', 'badge'];
  var WM_MODES = ['none', 'text', 'logo', 'image'];
  var LEVELS = ['simple', 'pro'];
  var HIDE_ROLES = ['logo', 'dept', 'on', 'course', 'people', 'date', 'art', 'loc'];
  var SECTION_ROLES = ['header', 'title', 'course', 'people', 'date'];
  var FIELD_IDS = [
    'workTitle', 'workNo', 'courseName', 'courseCode', 'performDate',
    'teacherName', 'teacherDesignation', 'teacherDept',
    'studentName', 'studentId', 'studentBatch', 'studentSection', 'semester', 'labGroup', 'studentDept',
    'submissionDate', 'universityLine', 'locationLine'
  ];
  var APPLY_SCOPES = ['colors', 'bg', 'type', 'layout', 'frame', 'logo', 'marks', 'fields'];

  var HEX_RE = /^#[0-9a-f]{6}$/i;
  var ID_RE = /^[a-z0-9_-]{3,40}$/i;

  var DEFAULT_X = {
    colors: {
      bg: null,
      ink: null,
      muted: null,
      accent: null,
      accent2: null,
      surface: null,
      line: null,
      contrastLock: true
    },
    bg: {
      mode: 'solid',
      gradColor2: null,
      gradAngle: 135,
      pattern: 'none',
      patternOpacity: 0.12,
      patternSize: 24,
      imageId: null,
      imageFit: 'cover',
      imageOpacity: 0.2
    },
    type: {
      headFont: null,
      bodyFont: null,
      monoFont: null,
      customFonts: [], // [{id, name, fmt}]
      titleScale: 1,
      bodyScale: 1,
      lineHeight: null,
      letterSpacing: null,
      titleTransform: null,
      titleWeight: null,
      titleItalic: null,
      titleAlign: null
    },
    layout: {
      padTop: null,
      padRight: null,
      padBottom: null,
      padLeft: null,
      gapScale: 1,
      align: null,
      cardRadius: null,
      peopleCols: null,
      blockOrder: null, // null or permutation of SECTION_ROLES
      hidden: []        // subset of HIDE_ROLES
    },
    frame: {
      style: 'template',
      width: 2,
      inset: 28,
      color: null,
      radius: 0,
      artOpacity: 1
    },
    logo: {
      height: null,
      align: null,
      shape: 'none',
      bg: null,
      pad: null,
      grayscale: false
    },
    wm: {
      mode: 'none',
      text: '',
      imageId: null,
      opacity: 0.08,
      angle: -30,
      size: 96,
      repeat: false
    },
    sig: {
      enabled: false,
      label: 'Signature',
      imageId: null
    },
    fields: {}, // { <fieldId>: { color, weight, italic, hidden } }
    css: {
      custom: ''
    },
    meta: {
      maxCd: 8,
      activeStyleId: null,
      level: 'simple'
    }
  };

  /* Studio rail groups & mode-aware categories (Start / Design / Content / Output) */
  var GROUPS = [
    { id: 'start', label: 'Start' },
    { id: 'design', label: 'Design' },
    { id: 'content', label: 'Content' },
    { id: 'output', label: 'Output' }
  ];

  var SECTIONS = [
    { id: 'templates', group: 'start', modes: ['template', 'canvas'], label: 'Templates', shortLabel: 'Templates', desc: 'Switch cover templates, start from a blank or starter layout, or open saved layouts.', keywords: 'template layout design classic terminal blueprint minimal editorial scholar favourite star blank canvas starter my templates' },
    { id: 'styles', group: 'start', modes: ['template'], label: 'Styles', shortLabel: 'Styles', desc: 'Start from curated styles, save your own, share codes, or compare Snapshots A/B.', keywords: 'preset theme style save load import export share code json snapshot compare scope' },
    { id: 'add', group: 'start', modes: ['canvas'], label: 'Add', shortLabel: 'Add', desc: 'Click or drag text, form-bound fields, shapes, blocks, or images onto the page.', keywords: 'add insert text heading subheading body shape rect circle line arrow triangle star diamond corner divider image upload logo field' },
    { id: 'tokens', group: 'design', modes: ['canvas'], label: 'Colours & fonts', shortLabel: 'Style', desc: 'Recolour or change heading and body fonts across the whole canvas in one click.', keywords: 'color colour token accent ink background font heading body apply all canvas recolour' },
    { id: 'props', group: 'design', modes: ['canvas'], label: 'Properties', shortLabel: 'Props', desc: 'Edit the selected element (position, size, rotation, opacity, text, shape, image filters).', keywords: 'properties inspector position size x y w h width height rotate opacity transparent font color fill border radius shadow crop filter' },
    { id: 'layers', group: 'design', modes: ['canvas'], label: 'Layers', shortLabel: 'Layers', desc: 'Drag to reorder stacking, rename, lock, hide, or bring elements forward/backward.', keywords: 'layers z order stack reorder drag rename lock unlock hide show front back forward backward' },
    { id: 'page', group: 'design', modes: ['canvas'], label: 'Page', shortLabel: 'Page', desc: 'Page background, frame, watermark, margins, grid, snapping, and bleed guides.', keywords: 'page background gradient pattern image frame border watermark margin grid snap bleed guides' },
    { id: 'colors', group: 'design', modes: ['template'], label: 'Colours', shortLabel: 'Colours', desc: 'Override background, text, accents, card fills, divider lines, and WCAG contrast.', keywords: 'color colour background ink text accent surface border divider contrast wcag' },
    { id: 'bg', group: 'design', modes: ['template'], label: 'Background', shortLabel: 'Background', desc: 'Use a solid fill, smooth gradient, subtle SVG pattern, or uploaded image.', keywords: 'background gradient linear radial pattern dots grid lines diag cross hex image wallpaper upload' },
    { id: 'typography', group: 'design', modes: ['template'], label: 'Typography', shortLabel: 'Fonts', desc: 'Choose heading, body, and mono fonts, upload local fonts, and fine-tune title style.', keywords: 'font typography heading body mono upload woff2 ttf scale size line height spacing italic bold uppercase align' },
    { id: 'layout', group: 'design', modes: ['template'], label: 'Layout', shortLabel: 'Layout', desc: 'Adjust page margins, section spacing, card radius, people layout, order, and visibility.', keywords: 'layout margin padding gap spacing align radius round sharp order move hide show minimal people stack reverse' },
    { id: 'frame', group: 'design', modes: ['template'], label: 'Frame', shortLabel: 'Frame', desc: 'Switch border frame styles, thickness, colour, corners, and template illustration opacity.', keywords: 'frame border double dashed ornate corners thickness inset radius art opacity flowers illustration' },
    { id: 'logo', group: 'design', modes: ['template'], label: 'Logo', shortLabel: 'Logo', desc: 'Resize, align, plate, pad, or grayscale the university logo on the cover.', keywords: 'logo size height align shape circle badge plate fill padding grayscale monochrome print university' },
    { id: 'marks', group: 'design', modes: ['template'], label: 'Marks', shortLabel: 'Marks', desc: 'Add a text, logo, or image watermark and an optional signature or grade line.', keywords: 'watermark stamp draft text logo image opacity angle tile repeat signature grade remarks footer' },
    { id: 'lines', group: 'content', modes: ['template'], label: 'Lines & labels', shortLabel: 'Lines', desc: 'Manage extra lines, max limit, cover label text, and date format.', keywords: 'extra lines custom details advanced cover max 8 12 label text submitted to by date format' },
    { id: 'fields', group: 'content', modes: ['template'], label: 'Fields', shortLabel: 'Fields', desc: 'Customize pixel size, colour, weight, italic, and visibility for individual fields.', keywords: 'field size font text colour color weight bold italic hide show stepper title student teacher course' },
    { id: 'output', group: 'output', modes: ['template', 'canvas'], label: 'Export & backup', shortLabel: 'Output', desc: 'Export quality, filename template, preflight check, department link, CSV batch, backup, and CSS.', keywords: 'export quality scale 2x 3x 4x filename template guides margin center grid backup restore project json css custom override diagnostics reset preflight batch csv zip share link department' }
  ];

  var SEARCH_INDEX = [
    { sec: 'templates', target: 'tpl-favs', text: 'favourite favorite star templates pinned saved layouts' },
    { sec: 'templates', target: 'tpl-all', text: 'template layout design switch cover page blank canvas edit my templates starter' },
    { sec: 'add', target: '', text: 'add text heading subheading body shape rect circle line arrow triangle star diamond corner divider image upload logo field teacher student course' },
    { sec: 'tokens', target: '', text: 'colours colors fonts tokens accent ink background apply all canvas recolour' },
    { sec: 'props', target: '', text: 'properties opacity transparency rotate rotation size position mm px shadow border radius font crop filter grayscale blur' },
    { sec: 'layers', target: '', text: 'layers reorder lock hide show front back forward backward rename group ungroup' },
    { sec: 'page', target: '', text: 'page background gradient pattern image frame border watermark margin grid snap bleed' },
    { sec: 'styles', target: 'quick-styles', text: 'quick built-in styles presets default bw print gold grid minimal gradient editorial stamp' },
    { sec: 'styles', target: 'apply-scope', text: 'apply scope filter sections colors type layout frame logo marks background' },
    { sec: 'styles', target: 'saved-styles', text: 'saved styles user presets save load delete' },
    { sec: 'styles', target: 'share-code', text: 'share code clz1 clx1 import export style json' },
    { sec: 'styles', target: 'snapshots', text: 'snapshot compare slot a b swap' },
    { sec: 'colors', target: 'effective-accent', text: 'effective accent precedence quick accent override' },
    { sec: 'colors', target: 'c-bg', text: 'page background fill colour bg canvas' },
    { sec: 'colors', target: 'c-ink', text: 'body text ink colour' },
    { sec: 'colors', target: 'c-muted', text: 'muted secondary caption text colour' },
    { sec: 'colors', target: 'c-accent', text: 'primary accent colour brand' },
    { sec: 'colors', target: 'c-accent2', text: 'secondary accent colour illustration' },
    { sec: 'colors', target: 'c-surface', text: 'box card fill surface colour' },
    { sec: 'colors', target: 'c-line', text: 'divider border line rule colour' },
    { sec: 'colors', target: 'c-contrast', text: 'auto readable contrast lock wcag 4.5' },
    { sec: 'bg', target: 'bg-mode', text: 'background style solid linear radial gradient pattern image' },
    { sec: 'bg', target: 'bg-grad', text: 'gradient end colour stop fade angle direction degrees' },
    { sec: 'bg', target: 'bg-pattern', text: 'pattern overlay dots grid lines diagonal cross hex strength opacity spacing tile size' },
    { sec: 'bg', target: 'bg-image', text: 'background image upload wallpaper fit cover contain tile opacity' },
    { sec: 'typography', target: 't-head', text: 'heading font family serif sans mono' },
    { sec: 'typography', target: 't-body', text: 'body font family' },
    { sec: 'typography', target: 't-mono', text: 'mono code font' },
    { sec: 'typography', target: 't-scale', text: 'title size scale big body text scale' },
    { sec: 'typography', target: 't-spacing', text: 'line spacing height leading letter tracking' },
    { sec: 'typography', target: 't-style', text: 'title casing uppercase capitalize weight bold italic alignment left center right' },
    { sec: 'typography', target: 't-upload', text: 'upload custom font file woff2 ttf otf' },
    { sec: 'layout', target: 'l-pad', text: 'page margins padding top right bottom left' },
    { sec: 'layout', target: 'l-gap', text: 'section spacing gap tight airy' },
    { sec: 'layout', target: 'l-align', text: 'content alignment left center right' },
    { sec: 'layout', target: 'l-radius', text: 'corner radius cards boxes tags rounded sharp' },
    { sec: 'layout', target: 'l-people', text: 'people layout faculty student row stack swap reverse' },
    { sec: 'layout', target: 'l-order', text: 'section order reorder move header title course people date' },
    { sec: 'layout', target: 'l-hidden', text: 'hide show sections logo department title course people date art location minimal' },
    { sec: 'frame', target: 'f-style', text: 'page frame border template none single double dashed ornate corners bold' },
    { sec: 'frame', target: 'f-geom', text: 'frame thickness width colour inset margin corners radius' },
    { sec: 'frame', target: 'f-art', text: 'template artwork illustration opacity flowers' },
    { sec: 'logo', target: 'lg-size', text: 'logo size height' },
    { sec: 'logo', target: 'lg-align', text: 'logo alignment left center right' },
    { sec: 'logo', target: 'lg-plate', text: 'logo plate shape rounded circle badge padding fill background white transparent' },
    { sec: 'logo', target: 'lg-gray', text: 'grayscale monochrome logo black white print' },
    { sec: 'marks', target: 'm-wm', text: 'watermark mode none text logo image draft stamp opacity angle tilt rotation size tile repeat' },
    { sec: 'marks', target: 'm-sig', text: 'signature footer grade line label upload transparent png' },
    { sec: 'lines', target: 'ln-adv', text: 'advanced cover toggle extra lines custom details add line' },
    { sec: 'lines', target: 'ln-max', text: 'max extra lines limit 8 12' },
    { sec: 'lines', target: 'ln-labels', text: 'label editor submitted to submitted by assignment no lab report rename heading' },
    { sec: 'lines', target: 'ln-date', text: 'date format cover long dmy mdy' },
    { sec: 'fields', target: 'fl-sizes', text: 'text sizes pixel stepper font size individual field' },
    { sec: 'fields', target: 'fl-styles', text: 'field style colour color weight bold italic hide show override workTitle studentName teacherName' },
    { sec: 'output', target: 'out-qual', text: 'export quality scale resolution 2x 3x 4x' },
    { sec: 'output', target: 'out-name', text: 'filename template pattern tokens type code name id no' },
    { sec: 'output', target: 'out-guides', text: 'guides overlay safe margin center line 8px grid preview' },
    { sec: 'output', target: 'out-backup', text: 'project backup restore full json export import assets' },
    { sec: 'output', target: 'out-diag', text: 'diagnostics info storage usage assets idb reset studio' },
    { sec: 'output', target: 'out-css', text: 'custom css scoped advanced override code' }
  ];

  /* Safe helpers */
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function cleanHex(v) { return typeof v === 'string' && HEX_RE.test(v.trim()) ? v.trim().toLowerCase() : null; }
  function cleanHexOrTrans(v) {
    if (v === 'transparent') return 'transparent';
    return cleanHex(v);
  }
  function cleanNum(v, min, max, step) {
    if (v === null || v === '' || v === undefined) return null;
    var n = Number(v);
    if (!isFinite(n)) return null;
    n = Math.max(min, Math.min(max, n));
    if (step) n = Math.round(n / step) * step;
    return Math.round(n * 1000) / 1000;
  }
  function cleanEnum(v, list, fallback) {
    return list.indexOf(v) !== -1 ? v : fallback;
  }
  function cleanStr(v, max) {
    return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+/g, ' ').slice(0, max);
  }
  function cleanAssetId(v) {
    return typeof v === 'string' && ID_RE.test(v) ? v : null;
  }

  function defaults() { return clone(DEFAULT_X); }

  function sanitizeOrder(arr) {
    if (!Array.isArray(arr) || !arr.length) return null;
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var k = arr[i];
      if (SECTION_ROLES.indexOf(k) !== -1 && out.indexOf(k) === -1) out.push(k);
    }
    for (var j = 0; j < SECTION_ROLES.length; j++) {
      if (out.indexOf(SECTION_ROLES[j]) === -1) out.push(SECTION_ROLES[j]);
    }
    var same = true;
    for (var m = 0; m < SECTION_ROLES.length; m++) {
      if (out[m] !== SECTION_ROLES[m]) { same = false; break; }
    }
    return same ? null : out;
  }

  function sanitizeCustomFonts(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    for (var i = 0; i < arr.length && out.length < 2; i++) {
      var f = arr[i];
      if (!isObj(f)) continue;
      var id = cleanAssetId(f.id);
      var name = cleanStr(f.name, 48).replace(/[^a-zA-Z0-9 _.-]/g, '').trim();
      var fmt = cleanEnum(f.fmt, ['woff2', 'woff', 'truetype', 'opentype'], 'truetype');
      if (id && name) out.push({ id: id, name: name, fmt: fmt });
    }
    return out;
  }

  function sanitizeFields(raw) {
    var out = {};
    if (!isObj(raw)) return out;
    for (var i = 0; i < FIELD_IDS.length; i++) {
      var id = FIELD_IDS[i];
      var f = raw[id];
      if (!isObj(f)) continue;
      var color = cleanHex(f.color);
      var weight = cleanNum(f.weight, 400, 900, 100);
      var italic = typeof f.italic === 'boolean' ? f.italic : null;
      var hidden = f.hidden === true;
      if (color || weight !== null || italic !== null || hidden) {
        var entry = {};
        if (color) entry.color = color;
        if (weight !== null) entry.weight = weight;
        if (italic !== null) entry.italic = italic;
        if (hidden) entry.hidden = true;
        out[id] = entry;
      }
    }
    return out;
  }

  function sanitize(raw) {
    var d = defaults();
    if (!isObj(raw)) return d;

    if (isObj(raw.colors)) {
      var c = raw.colors;
      d.colors.bg = cleanHex(c.bg);
      d.colors.ink = cleanHex(c.ink);
      d.colors.muted = cleanHex(c.muted);
      d.colors.accent = cleanHex(c.accent);
      d.colors.accent2 = cleanHex(c.accent2);
      d.colors.surface = cleanHex(c.surface);
      d.colors.line = cleanHex(c.line);
      d.colors.contrastLock = c.contrastLock !== false;
    }

    if (isObj(raw.bg)) {
      var b = raw.bg;
      d.bg.mode = cleanEnum(b.mode, BG_MODES, 'solid');
      d.bg.gradColor2 = cleanHex(b.gradColor2);
      var ga = cleanNum(b.gradAngle, 0, 360, 5);
      d.bg.gradAngle = ga === null ? 135 : ga;
      d.bg.pattern = cleanEnum(b.pattern, PATTERNS, 'none');
      var po = cleanNum(b.patternOpacity, 0.02, 0.6, 0.02);
      d.bg.patternOpacity = po === null ? 0.12 : po;
      var ps = cleanNum(b.patternSize, 10, 80, 2);
      d.bg.patternSize = ps === null ? 24 : ps;
      d.bg.imageId = cleanAssetId(b.imageId);
      d.bg.imageFit = cleanEnum(b.imageFit, IMAGE_FITS, 'cover');
      var io = cleanNum(b.imageOpacity, 0.05, 1, 0.05);
      d.bg.imageOpacity = io === null ? 0.2 : io;
    }

    if (isObj(raw.type)) {
      var t = raw.type;
      d.type.customFonts = sanitizeCustomFonts(t.customFonts);
      var validFonts = {
        clean: 1, formal: 1, code: 1, elegant: 1, soft: 1, bangla: 1,
        inter: 1, sourceserif: 1, merriweather: 1, playfair: 1,
        spacegrotesk: 1, jetbrains: 1, hindsiliguri: 1, notoserifbn: 1,
        georgia: 1, times: 1, trebuchet: 1
      };
      d.type.customFonts.forEach(function (cf) { validFonts['custom:' + cf.id] = 1; });
      d.type.headFont = typeof t.headFont === 'string' && validFonts[t.headFont] ? t.headFont : null;
      d.type.bodyFont = typeof t.bodyFont === 'string' && validFonts[t.bodyFont] ? t.bodyFont : null;
      d.type.monoFont = typeof t.monoFont === 'string' && validFonts[t.monoFont] ? t.monoFont : null;
      var ts = cleanNum(t.titleScale, 0.6, 1.6, 0.05);
      d.type.titleScale = ts === null ? 1 : ts;
      var bs = cleanNum(t.bodyScale, 0.75, 1.35, 0.05);
      d.type.bodyScale = bs === null ? 1 : bs;
      d.type.lineHeight = cleanNum(t.lineHeight, 1.0, 2.0, 0.05);
      d.type.letterSpacing = cleanNum(t.letterSpacing, -0.05, 0.3, 0.01);
      d.type.titleTransform = t.titleTransform && TITLE_TRANSFORMS.indexOf(t.titleTransform) !== -1 ? t.titleTransform : null;
      d.type.titleWeight = cleanNum(t.titleWeight, 400, 900, 100);
      d.type.titleItalic = typeof t.titleItalic === 'boolean' ? t.titleItalic : null;
      d.type.titleAlign = t.titleAlign && ALIGNS.indexOf(t.titleAlign) !== -1 ? t.titleAlign : null;
    }

    if (isObj(raw.layout)) {
      var l = raw.layout;
      d.layout.padTop = cleanNum(l.padTop, 16, 120, 2);
      d.layout.padRight = cleanNum(l.padRight, 16, 120, 2);
      d.layout.padBottom = cleanNum(l.padBottom, 16, 120, 2);
      d.layout.padLeft = cleanNum(l.padLeft, 16, 120, 2);
      var gs = cleanNum(l.gapScale, 0.5, 1.6, 0.05);
      d.layout.gapScale = gs === null ? 1 : gs;
      d.layout.align = l.align && ALIGNS.indexOf(l.align) !== -1 ? l.align : null;
      d.layout.cardRadius = cleanNum(l.cardRadius, 0, 40, 1);
      d.layout.peopleCols = l.peopleCols && PEOPLE_COLS.indexOf(l.peopleCols) !== -1 ? l.peopleCols : null;
      d.layout.blockOrder = sanitizeOrder(l.blockOrder);
      d.layout.hidden = Array.isArray(l.hidden)
        ? l.hidden.filter(function (k, i, a) { return HIDE_ROLES.indexOf(k) !== -1 && a.indexOf(k) === i; })
        : [];
    }

    if (isObj(raw.frame)) {
      var f = raw.frame;
      d.frame.style = cleanEnum(f.style, FRAME_STYLES, 'template');
      var fw = cleanNum(f.width, 1, 14, 1);
      d.frame.width = fw === null ? 2 : fw;
      var fi = cleanNum(f.inset, 8, 64, 2);
      d.frame.inset = fi === null ? 28 : fi;
      d.frame.color = cleanHex(f.color);
      var fr = cleanNum(f.radius, 0, 40, 2);
      d.frame.radius = fr === null ? 0 : fr;
      var ao = cleanNum(f.artOpacity, 0, 1, 0.05);
      d.frame.artOpacity = ao === null ? 1 : ao;
    }

    if (isObj(raw.logo)) {
      var lg = raw.logo;
      d.logo.height = cleanNum(lg.height, 36, 180, 2);
      d.logo.align = lg.align && ALIGNS.indexOf(lg.align) !== -1 ? lg.align : null;
      d.logo.shape = cleanEnum(lg.shape, LOGO_SHAPES, 'none');
      d.logo.bg = cleanHexOrTrans(lg.bg);
      d.logo.pad = cleanNum(lg.pad, 0, 24, 1);
      d.logo.grayscale = lg.grayscale === true;
    }

    if (isObj(raw.wm)) {
      var w = raw.wm;
      d.wm.mode = cleanEnum(w.mode, WM_MODES, 'none');
      d.wm.text = cleanStr(w.text, 40);
      d.wm.imageId = cleanAssetId(w.imageId);
      var wo = cleanNum(w.opacity, 0.02, 0.35, 0.01);
      d.wm.opacity = wo === null ? 0.08 : wo;
      var wa = cleanNum(w.angle, -90, 90, 5);
      d.wm.angle = wa === null ? -30 : wa;
      var ws = cleanNum(w.size, 32, 220, 4);
      d.wm.size = ws === null ? 96 : ws;
      d.wm.repeat = w.repeat === true;
    }

    if (isObj(raw.sig)) {
      var sg = raw.sig;
      d.sig.enabled = sg.enabled === true;
      d.sig.label = cleanStr(sg.label || 'Signature', 40) || 'Signature';
      d.sig.imageId = cleanAssetId(sg.imageId);
    }

    d.fields = sanitizeFields(raw.fields);

    if (isObj(raw.css)) {
      d.css.custom = typeof raw.css.custom === 'string' ? raw.css.custom.slice(0, 4000) : '';
    }

    if (isObj(raw.meta)) {
      d.meta.maxCd = raw.meta.maxCd === 12 ? 12 : 8;
      d.meta.activeStyleId = typeof raw.meta.activeStyleId === 'string' && ID_RE.test(raw.meta.activeStyleId) ? raw.meta.activeStyleId : null;
      d.meta.level = cleanEnum(raw.meta.level, LEVELS, 'simple');
    }

    return d;
  }

  /* Strip non-default asset IDs when sharing or exporting lightweight JSON */
  function stripAssets(raw) {
    var x = sanitize(raw);
    x.bg.imageId = null;
    if (x.bg.mode === 'image') x.bg.mode = 'solid';
    x.wm.imageId = null;
    if (x.wm.mode === 'image') x.wm.mode = 'none';
    x.sig.imageId = null;
    var customIds = {};
    x.type.customFonts.forEach(function (f) { customIds['custom:' + f.id] = 1; });
    x.type.customFonts = [];
    if (x.type.headFont && customIds[x.type.headFont]) x.type.headFont = null;
    if (x.type.bodyFont && customIds[x.type.bodyFont]) x.type.bodyFont = null;
    if (x.type.monoFont && customIds[x.type.monoFont]) x.type.monoFont = null;
    return x;
  }

  /* Return compact difference signature for thumbnail caching (ignores UI-only meta.level) */
  function signature(raw) {
    var x = sanitize(raw);
    var copy = clone(x);
    delete copy.meta.level;
    delete copy.meta.activeStyleId;
    var s = JSON.stringify(copy);
    // Fast deterministic FNV-1a 32-bit hash
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h.toString(36) + ':' + s.length;
  }

  /* ---------- IndexedDB Asset Store with in-memory cache + graceful fallback ---------- */
  var memAssets = {}; // id -> dataUri string
  var dbPromise = null;
  var idbUnavailable = false;
  var onAssetReadyCbs = [];

  function openDB() {
    if (idbUnavailable || typeof indexedDB === 'undefined') return Promise.resolve(null);
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve) {
      try {
        var req = indexedDB.open(ASSET_DB, 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains(ASSET_STORE)) {
            db.createObjectStore(ASSET_STORE);
          }
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { idbUnavailable = true; resolve(null); };
        req.onblocked = function () { resolve(null); };
      } catch (e) {
        idbUnavailable = true;
        resolve(null);
      }
    });
    return dbPromise;
  }

  function assetKey(prefix) {
    return (prefix || 'a') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function putAsset(id, dataUri) {
    memAssets[id] = dataUri;
    return openDB().then(function (db) {
      if (!db) return { ok: false, fallback: true };
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(ASSET_STORE, 'readwrite');
          tx.objectStore(ASSET_STORE).put(dataUri, id);
          tx.oncomplete = function () { resolve({ ok: true }); };
          tx.onerror = function () { resolve({ ok: false, quota: true }); };
        } catch (e) {
          resolve({ ok: false, quota: true });
        }
      });
    });
  }

  function getAssetSync(id) {
    return id && memAssets[id] ? memAssets[id] : null;
  }

  function loadAsset(id) {
    if (!id) return Promise.resolve(null);
    if (memAssets[id]) return Promise.resolve(memAssets[id]);
    return openDB().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(ASSET_STORE, 'readonly');
          var req = tx.objectStore(ASSET_STORE).get(id);
          req.onsuccess = function () {
            var val = typeof req.result === 'string' ? req.result : null;
            if (val) memAssets[id] = val;
            resolve(val);
          };
          req.onerror = function () { resolve(null); };
        } catch (e) {
          resolve(null);
        }
      });
    });
  }

  function deleteAsset(id) {
    if (!id) return Promise.resolve();
    delete memAssets[id];
    return openDB().then(function (db) {
      if (!db) return;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(ASSET_STORE, 'readwrite');
          tx.objectStore(ASSET_STORE).delete(id);
          tx.oncomplete = resolve;
          tx.onerror = resolve;
        } catch (e) { resolve(); }
      });
    });
  }

  function clearAllAssets() {
    memAssets = {};
    return openDB().then(function (db) {
      if (!db) return;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(ASSET_STORE, 'readwrite');
          tx.objectStore(ASSET_STORE).clear();
          tx.oncomplete = resolve;
          tx.onerror = resolve;
        } catch (e) { resolve(); }
      });
    });
  }

  function listAssetIds(rawX) {
    var x = sanitize(rawX);
    var ids = [];
    if (x.bg.imageId) ids.push(x.bg.imageId);
    if (x.wm.imageId) ids.push(x.wm.imageId);
    if (x.sig.imageId) ids.push(x.sig.imageId);
    x.type.customFonts.forEach(function (f) { ids.push(f.id); });
    return ids;
  }

  function exportAssetsMap(rawX) {
    var ids = listAssetIds(rawX);
    if (!ids.length) return Promise.resolve({});
    var out = {};
    return Promise.all(ids.map(function (id) {
      return loadAsset(id).then(function (uri) {
        if (uri) out[id] = uri;
      });
    })).then(function () { return out; });
  }

  function hydrateAssets(rawX) {
    var ids = listAssetIds(rawX);
    if (!ids.length) return Promise.resolve(false);
    return Promise.all(ids.map(loadAsset)).then(function (vals) {
      var anyLoaded = vals.some(Boolean);
      if (anyLoaded) {
        onAssetReadyCbs.forEach(function (fn) { try { fn(); } catch (e) {} });
      }
      return anyLoaded;
    });
  }

  function onAssetReady(fn) {
    if (typeof fn === 'function') onAssetReadyCbs.push(fn);
  }

  /* Resize image upload into a crisp data URI so exports & IDB stay fast */
  function readImageFile(file, maxW, maxH, keepAlpha) {
    return new Promise(function (resolve, reject) {
      if (!file) return reject(new Error('No file selected.'));
      if (file.size > ASSET_MAX_IMG_BYTES) return reject(new Error('Choose an image under 3 MB.'));
      var r = new FileReader();
      r.onerror = function () { reject(new Error('Could not read that image.')); };
      r.onload = function () {
        var url = String(r.result || '');
        if (file.type === 'image/svg+xml') return resolve(url);
        var im = new Image();
        im.onload = function () {
          var k = Math.min(1, maxW / (im.width || maxW), maxH / (im.height || maxH));
          var w = Math.max(1, Math.round(im.width * k));
          var h = Math.max(1, Math.round(im.height * k));
          var c = document.createElement('canvas');
          c.width = w; c.height = h;
          var ctx = c.getContext('2d');
          ctx.drawImage(im, 0, 0, w, h);
          var out = keepAlpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.86);
          resolve(out);
        };
        im.onerror = function () { reject(new Error('That file is not a usable image.')); };
        im.src = url;
      };
      r.readAsDataURL(file);
    });
  }

  function readFontFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return reject(new Error('No file selected.'));
      if (file.size > ASSET_MAX_FONT_BYTES) return reject(new Error('Choose a font under 1.5 MB (.woff2 or .ttf).'));
      var ext = (file.name.split('.').pop() || '').toLowerCase();
      var fmtMap = { woff2: 'woff2', woff: 'woff', ttf: 'truetype', otf: 'opentype' };
      if (!fmtMap[ext]) return reject(new Error('Supported font formats: .woff2, .woff, .ttf, .otf.'));
      var r = new FileReader();
      r.onerror = function () { reject(new Error('Could not read that font file.')); };
      r.onload = function () {
        var baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9 _-]/g, '').trim().slice(0, 40) || 'CustomFont';
        resolve({ name: baseName, fmt: fmtMap[ext], dataUri: String(r.result || '') });
      };
      r.readAsDataURL(file);
    });
  }

  function hasAnyOverride(rawX) {
    return signature(rawX) !== signature(DEFAULT_X);
  }

  window.CLDesignConfig = {
    BG_MODES: BG_MODES,
    PATTERNS: PATTERNS,
    IMAGE_FITS: IMAGE_FITS,
    TITLE_TRANSFORMS: TITLE_TRANSFORMS,
    ALIGNS: ALIGNS,
    PEOPLE_COLS: PEOPLE_COLS,
    FRAME_STYLES: FRAME_STYLES,
    LOGO_SHAPES: LOGO_SHAPES,
    WM_MODES: WM_MODES,
    LEVELS: LEVELS,
    HIDE_ROLES: HIDE_ROLES,
    SECTION_ROLES: SECTION_ROLES,
    FIELD_IDS: FIELD_IDS,
    APPLY_SCOPES: APPLY_SCOPES,
    GROUPS: GROUPS,
    SECTIONS: SECTIONS,
    SEARCH_INDEX: SEARCH_INDEX,
    defaults: defaults,
    sanitize: sanitize,
    stripAssets: stripAssets,
    signature: signature,
    hasAnyOverride: hasAnyOverride,
    assetKey: assetKey,
    putAsset: putAsset,
    getAssetSync: getAssetSync,
    loadAsset: loadAsset,
    deleteAsset: deleteAsset,
    clearAllAssets: clearAllAssets,
    listAssetIds: listAssetIds,
    exportAssetsMap: exportAssetsMap,
    hydrateAssets: hydrateAssets,
    onAssetReady: onAssetReady,
    readImageFile: readImageFile,
    readFontFile: readFontFile
  };
})();
