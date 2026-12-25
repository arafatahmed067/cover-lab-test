/* CoverLab Open Canvas Editor — Data Model, Schema, Geometry, Snapping, and Storage
 * Pure vanilla JS, zero dependencies, attaches to window.CLCanvas.model.
 * Also supports CommonJS export for automated unit testing via node:test.
 *
 * Document Schema (version 1):
 * {
 *   v: 1,
 *   enabled: true,            // false/absent = classic template rendering
 *   sourceTpl: 'classic' | 'blank' | null,
 *   mode: 'assignment' | 'lab',
 *   dirty: boolean,           // true once user edited the canvas
 *   page: {
 *     w: 794, h: 1123,        // A4 at 96 dpi
 *     unit: 'px' | 'mm',
 *     bg: {
 *       mode: 'solid' | 'linear' | 'radial' | 'pattern' | 'image',
 *       color: '#ffffff',
 *       color2: '#e2e8f0',
 *       angle: 135,
 *       pattern: 'none' | 'dots' | 'grid' | 'lines' | 'diag' | 'cross',
 *       patternColor: '#000000',
 *       patternOpacity: 0.08,
 *       patternSize: 24,
 *       image: '',            // data:image/... URI or asset key
 *       imageFit: 'cover' | 'contain' | 'tile',
 *       imageOpacity: 0.25,
 *       imageBlur: 0
 *     },
 *     margins: { top: 48, right: 48, bottom: 48, left: 48 },
 *     frame: {
 *       style: 'none' | 'single' | 'double' | 'dashed' | 'corners' | 'bold',
 *       width: 2, inset: 24, color: '#1e293b', radius: 0
 *     },
 *     watermark: {
 *       enabled: false, text: 'DRAFT', color: '#000000',
 *       opacity: 0.06, angle: -30, size: 96, repeat: false
 *     },
 *     showGrid: false,
 *     snap: true,
 *     showBleed: true
 *   },
 *   elements: [ Element, ... ]
 * }
 *
 * Element Schema:
 * {
 *   id: string,
 *   name: string,
 *   type: 'text' | 'field' | 'shape' | 'image' | 'group',
 *   x: number, y: number, w: number, h: number,
 *   rotation: number,         // degrees
 *   opacity: number,          // 0..1 (applies to THIS element only)
 *   z: number,                // stacking order (higher = in front)
 *   locked: boolean,
 *   hidden: boolean,
 *   binding?: string,         // field key (e.g. 'workTitle', 'studentName', 'logo', 'submissionDate')
 *   showLabel?: boolean,
 *   labelText?: string,
 *   labelKey?: string,
 *   labelStyle?: { color?, fontSize?, fontWeight?, fontFamily?, sep?, inline? },
 *   text?: string,            // content for type='text'
 *   autoFit?: boolean,        // auto-fit text size inside box (used for workTitle)
 *   fitMax?: number,
 *   fitMin?: number,
 *   userSized?: boolean,
 *   shape?: 'rect' | 'round' | 'circle' | 'line' | 'arrow' | 'triangle' | 'star' | 'diamond' | 'corner' | 'divider',
 *   src?: string,             // data:image/... URI or SVG data URI for type='image'
 *   isLogo?: boolean,         // binds image src to live university logo
 *   isDecor?: boolean,
 *   children?: Element[],     // only for type='group' (coords relative to group x,y)
 *   style: {
 *     fontFamily?, fontSize?, fontWeight?, fontStyle?, textDecoration?,
 *     letterSpacing?, lineHeight?, textAlign?, textTransform?, color?,
 *     bg?, bgMode?, bg2?, bgAngle?,
 *     borderWidth?, borderColor?, borderStyle?, radius?,
 *     paddingTop?, paddingRight?, paddingBottom?, paddingLeft?,
 *     shadow?, shadowX?, shadowY?, shadowBlur?, shadowColor?,
 *     strokeWidth?, strokeColor?,
 *     objectFit?, cropScale?, cropX?, cropY?,
 *     grayscale?, brightness?, contrast?, blur?,
 *     verticalAlign?, displayMode?
 *   }
 * }
 */
(function (root) {
  'use strict';

  var PAGE_W = 794;
  var PAGE_H = 1123;
  var PX_PER_MM = PAGE_W / 210; // ~3.78095
  var MY_TPL_KEY = 'coverlab_canvas_templates_v1';
  var MY_TPL_MAX = 25;
  var MY_TPL_MAX_BYTES = 2.5 * 1024 * 1024;
  var MAX_UNDO = 60;

  var VALID_TYPES = ['text', 'field', 'shape', 'image', 'group'];
  var VALID_SHAPES = ['rect', 'round', 'circle', 'line', 'arrow', 'triangle', 'star', 'diamond', 'corner', 'divider'];
  var VALID_BINDINGS = [
    'logo', 'universityLine', 'locationLine', 'studentDept', 'workNo', 'workTitle',
    'courseName', 'courseCode', 'performDate', 'teacherName', 'teacherDesignation',
    'teacherDept', 'studentName', 'studentId', 'studentBatch', 'studentSection',
    'semester', 'labGroup', 'submissionDate', 'docTypeLabel', 'onLabel'
  ];

  var FIELD_META = {
    logo: { label: 'University logo', ph: 'Logo', kind: 'image', w: 180, h: 80 },
    universityLine: { label: 'University name', ph: 'University name', w: 420, h: 32, size: 15, weight: 600 },
    locationLine: { label: 'Location', ph: 'City; Bangladesh', w: 300, h: 24, size: 12, weight: 500 },
    studentDept: { label: 'Department', ph: 'Department of Computer Science & Engineering', w: 560, h: 32, size: 14, weight: 700, transform: 'uppercase' },
    workNo: { label: 'Assignment / Lab No.', ph: '01', w: 220, h: 36, size: 16, weight: 700, fieldLabel: 'ASSIGNMENT NO.' },
    workTitle: { label: 'Work title', ph: 'Title of your work', w: 620, h: 120, size: 40, weight: 700, autoFit: true, align: 'center' },
    courseName: { label: 'Course name', ph: 'Course name', w: 420, h: 32, size: 15, fieldLabel: 'Course name:' },
    courseCode: { label: 'Course code', ph: 'Course code', w: 300, h: 30, size: 15, fieldLabel: 'Course code:' },
    performDate: { label: 'Performed date', ph: 'Pick a date', kind: 'date', w: 300, h: 30, size: 15, fieldLabel: 'Performed on:' },
    teacherName: { label: "Teacher's name", ph: "Teacher's name", w: 280, h: 30, size: 16, weight: 700 },
    teacherDesignation: { label: 'Designation', ph: 'Designation', w: 280, h: 24, size: 13 },
    teacherDept: { label: "Teacher's department", ph: 'Department', w: 280, h: 24, size: 13 },
    studentName: { label: 'Student name', ph: 'Student name', w: 280, h: 30, size: 16, weight: 700 },
    studentId: { label: 'Student ID', ph: 'Student ID', w: 260, h: 26, size: 14, fieldLabel: 'ID:' },
    studentBatch: { label: 'Batch', ph: 'Batch', w: 160, h: 24, size: 13, fieldLabel: 'Batch:' },
    studentSection: { label: 'Section', ph: 'Section', w: 160, h: 24, size: 13, fieldLabel: 'Section:' },
    semester: { label: 'Semester', ph: 'Semester', w: 200, h: 24, size: 13, fieldLabel: 'Semester:' },
    labGroup: { label: 'Lab group', ph: 'Group', w: 180, h: 24, size: 13, fieldLabel: 'Group:' },
    submissionDate: { label: 'Submission date', ph: 'Pick a date', kind: 'date', w: 300, h: 30, size: 15, weight: 600, fieldLabel: 'Submission date:' }
  };

  var FONT_OPTIONS = [
    { key: 'inter', label: 'Inter', stack: '"CL Inter","Segoe UI",system-ui,sans-serif', bn: false },
    { key: 'sourceserif', label: 'Source Serif 4', stack: '"CL Source Serif 4",Georgia,serif', bn: false },
    { key: 'merriweather', label: 'Merriweather', stack: '"CL Merriweather",Georgia,serif', bn: false },
    { key: 'playfair', label: 'Playfair Display', stack: '"CL Playfair Display",Georgia,serif', bn: false },
    { key: 'spacegrotesk', label: 'Space Grotesk', stack: '"CL Space Grotesk","CL Inter",sans-serif', bn: false },
    { key: 'jetbrains', label: 'JetBrains Mono', stack: '"CL JetBrains Mono","Cascadia Code",monospace', bn: false },
    { key: 'hindsiliguri', label: 'Hind Siliguri (বাংলা)', stack: '"CL Hind Siliguri","Noto Sans Bengali","CL Inter",sans-serif', bn: true },
    { key: 'notoserifbn', label: 'Noto Serif Bengali (বাংলা)', stack: '"CL Noto Serif Bengali","Noto Serif Bengali","CL Source Serif 4",serif', bn: true },
    { key: 'classic-serif', label: 'Georgia Serif', stack: 'Georgia,"Times New Roman","Noto Serif Bengali",serif', bn: false },
    { key: 'modern-sans', label: 'System Sans', stack: '"Segoe UI",system-ui,-apple-system,Arial,"Noto Sans Bengali",sans-serif', bn: false },
    { key: 'times', label: 'Times New Roman', stack: '"Times New Roman",Times,Georgia,"Noto Serif Bengali",serif', bn: false },
    { key: 'mono', label: 'Courier / Mono', stack: '"Cascadia Code","SF Mono",ui-monospace,Menlo,Consolas,monospace', bn: false }
  ];

  var _seq = 0;
  function uid(prefix) {
    _seq = (_seq + 1) % 100000;
    return (prefix || 'el') + '_' + Date.now().toString(36) + '_' + _seq.toString(36) + Math.floor(Math.random() * 1296).toString(36);
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function clamp(n, min, max) {
    n = Number(n);
    if (!isFinite(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function round1(n) {
    return Math.round(Number(n) * 10) / 10;
  }

  function pxToMm(px) {
    return round1(Number(px) / PX_PER_MM);
  }

  function mmToPx(mm) {
    return round1(Number(mm) * PX_PER_MM);
  }

  function defaultPageBg() {
    return {
      mode: 'solid',
      color: '#ffffff',
      color2: '#e2e8f0',
      angle: 135,
      pattern: 'none',
      patternColor: '#1e293b',
      patternOpacity: 0.08,
      patternSize: 24,
      image: '',
      imageFit: 'cover',
      imageOpacity: 0.25,
      imageBlur: 0
    };
  }

  function defaultPage(mode) {
    return {
      w: PAGE_W,
      h: PAGE_H,
      unit: 'px',
      bg: defaultPageBg(),
      margins: { top: 48, right: 48, bottom: 48, left: 48 },
      frame: { style: 'none', width: 2, inset: 24, color: '#1e293b', radius: 0 },
      watermark: { enabled: false, text: 'DRAFT', color: '#000000', opacity: 0.06, angle: -30, size: 96, repeat: false },
      showGrid: false,
      snap: true,
      showBleed: true
    };
  }

  function createBlankDoc(mode) {
    return {
      v: 1,
      enabled: true,
      sourceTpl: 'blank',
      mode: mode === 'lab' ? 'lab' : 'assignment',
      dirty: false,
      page: defaultPage(mode),
      elements: []
    };
  }

  function sanitizeStyle(st) {
    var out = {};
    if (!st || typeof st !== 'object') return out;
    var strKeys = [
      'fontFamily', 'fontStyle', 'textDecoration', 'textAlign', 'textTransform',
      'color', 'bg', 'bgMode', 'bg2', 'borderColor', 'borderStyle',
      'shadowColor', 'strokeColor', 'objectFit', 'verticalAlign', 'displayMode'
    ];
    strKeys.forEach(function (k) {
      if (typeof st[k] === 'string' && st[k].length <= 320) out[k] = st[k];
    });
    var numKeys = [
      'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight', 'bgAngle',
      'borderWidth', 'radius', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
      'shadowX', 'shadowY', 'shadowBlur', 'strokeWidth', 'cropScale', 'cropX', 'cropY',
      'grayscale', 'brightness', 'contrast', 'blur'
    ];
    numKeys.forEach(function (k) {
      if (st[k] !== undefined && st[k] !== null && st[k] !== '' && isFinite(Number(st[k]))) {
        out[k] = Number(st[k]);
      }
    });
    if (typeof st.shadow === 'boolean') out.shadow = st.shadow;
    return out;
  }

  function sanitizeElement(raw, fallbackZ) {
    if (!raw || typeof raw !== 'object') return null;
    var type = VALID_TYPES.indexOf(raw.type) >= 0 ? raw.type : 'text';
    var el = {
      id: typeof raw.id === 'string' && raw.id.length >= 2 && raw.id.length <= 64 ? raw.id : uid(type),
      name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 60) : (type.charAt(0).toUpperCase() + type.slice(1)),
      type: type,
      x: round1(clamp(raw.x, -PAGE_W * 2, PAGE_W * 3)),
      y: round1(clamp(raw.y, -PAGE_H * 2, PAGE_H * 3)),
      w: round1(clamp(raw.w != null ? raw.w : 120, 4, PAGE_W * 3)),
      h: round1(clamp(raw.h != null ? raw.h : 40, 2, PAGE_H * 3)),
      rotation: round1(clamp(raw.rotation || 0, -360, 360)),
      opacity: clamp(raw.opacity != null ? raw.opacity : 1, 0, 1),
      z: isFinite(Number(raw.z)) ? Math.round(Number(raw.z)) : (fallbackZ || 1),
      locked: !!raw.locked,
      hidden: !!raw.hidden,
      style: sanitizeStyle(raw.style)
    };
    if (type === 'text') {
      el.text = typeof raw.text === 'string' ? raw.text.slice(0, 2000) : '';
      if (raw.autoFit) el.autoFit = true;
      if (isFinite(Number(raw.fitMax))) el.fitMax = Number(raw.fitMax);
      if (isFinite(Number(raw.fitMin))) el.fitMin = Number(raw.fitMin);
    } else if (type === 'field') {
      el.binding = VALID_BINDINGS.indexOf(raw.binding) >= 0 ? raw.binding : 'workTitle';
      el.showLabel = !!raw.showLabel;
      el.labelText = typeof raw.labelText === 'string' ? raw.labelText.slice(0, 80) : '';
      if (typeof raw.labelKey === 'string' && raw.labelKey.length <= 60) el.labelKey = raw.labelKey;
      if (raw.labelStyle && typeof raw.labelStyle === 'object') {
        el.labelStyle = sanitizeStyle(raw.labelStyle);
        if (typeof raw.labelStyle.inline === 'boolean') el.labelStyle.inline = raw.labelStyle.inline;
        if (typeof raw.labelStyle.sep === 'string') el.labelStyle.sep = raw.labelStyle.sep.slice(0, 8);
      }
      if (raw.autoFit) el.autoFit = true;
      if (isFinite(Number(raw.fitMax))) el.fitMax = Number(raw.fitMax);
      if (isFinite(Number(raw.fitMin))) el.fitMin = Number(raw.fitMin);
      if (raw.userSized) el.userSized = true;
    } else if (type === 'shape') {
      el.shape = VALID_SHAPES.indexOf(raw.shape) >= 0 ? raw.shape : 'rect';
    } else if (type === 'image') {
      el.src = typeof raw.src === 'string' && (raw.src.indexOf('data:image/') === 0 || raw.src.indexOf('assets/') === 0 || raw.src.indexOf('/assets/') === 0)
        ? raw.src
        : '';
      if (raw.isLogo) el.isLogo = true;
      if (raw.isDecor) el.isDecor = true;
    } else if (type === 'group') {
      el.children = Array.isArray(raw.children)
        ? raw.children.map(function (c, i) { return sanitizeElement(c, i + 1); }).filter(Boolean)
        : [];
    }
    return el;
  }

  function sanitizeDoc(raw) {
    if (!raw || typeof raw !== 'object' || !raw.enabled) return null;
    var p = raw.page && typeof raw.page === 'object' ? raw.page : {};
    var def = defaultPage(raw.mode);
    var bgRaw = p.bg && typeof p.bg === 'object' ? p.bg : {};
    var bgDef = defaultPageBg();
    var mRaw = p.margins && typeof p.margins === 'object' ? p.margins : {};
    var fRaw = p.frame && typeof p.frame === 'object' ? p.frame : {};
    var wmRaw = p.watermark && typeof p.watermark === 'object' ? p.watermark : {};

    var elements = Array.isArray(raw.elements)
      ? raw.elements.map(function (e, i) { return sanitizeElement(e, i + 1); }).filter(Boolean)
      : [];
    normalizeZ(elements);

    return {
      v: 1,
      enabled: true,
      sourceTpl: typeof raw.sourceTpl === 'string' ? raw.sourceTpl.slice(0, 32) : null,
      mode: raw.mode === 'lab' ? 'lab' : 'assignment',
      dirty: !!raw.dirty,
      page: {
        w: PAGE_W,
        h: PAGE_H,
        unit: p.unit === 'mm' ? 'mm' : 'px',
        bg: {
          mode: ['solid', 'linear', 'radial', 'pattern', 'image'].indexOf(bgRaw.mode) >= 0 ? bgRaw.mode : bgDef.mode,
          color: typeof bgRaw.color === 'string' ? bgRaw.color : bgDef.color,
          color2: typeof bgRaw.color2 === 'string' ? bgRaw.color2 : bgDef.color2,
          angle: clamp(bgRaw.angle != null ? bgRaw.angle : bgDef.angle, 0, 360),
          pattern: ['none', 'dots', 'grid', 'lines', 'diag', 'cross'].indexOf(bgRaw.pattern) >= 0 ? bgRaw.pattern : bgDef.pattern,
          patternColor: typeof bgRaw.patternColor === 'string' ? bgRaw.patternColor : bgDef.patternColor,
          patternOpacity: clamp(bgRaw.patternOpacity != null ? bgRaw.patternOpacity : bgDef.patternOpacity, 0, 1),
          patternSize: clamp(bgRaw.patternSize != null ? bgRaw.patternSize : bgDef.patternSize, 8, 96),
          image: typeof bgRaw.image === 'string' && (bgRaw.image === '' || bgRaw.image.indexOf('data:image/') === 0) ? bgRaw.image : '',
          imageFit: ['cover', 'contain', 'tile'].indexOf(bgRaw.imageFit) >= 0 ? bgRaw.imageFit : 'cover',
          imageOpacity: clamp(bgRaw.imageOpacity != null ? bgRaw.imageOpacity : bgDef.imageOpacity, 0, 1),
          imageBlur: clamp(bgRaw.imageBlur != null ? bgRaw.imageBlur : 0, 0, 30)
        },
        margins: {
          top: clamp(mRaw.top != null ? mRaw.top : def.margins.top, 0, 200),
          right: clamp(mRaw.right != null ? mRaw.right : def.margins.right, 0, 200),
          bottom: clamp(mRaw.bottom != null ? mRaw.bottom : def.margins.bottom, 0, 200),
          left: clamp(mRaw.left != null ? mRaw.left : def.margins.left, 0, 200)
        },
        frame: {
          style: ['none', 'single', 'double', 'dashed', 'corners', 'bold'].indexOf(fRaw.style) >= 0 ? fRaw.style : 'none',
          width: clamp(fRaw.width != null ? fRaw.width : 2, 1, 20),
          inset: clamp(fRaw.inset != null ? fRaw.inset : 24, 0, 120),
          color: typeof fRaw.color === 'string' ? fRaw.color : '#1e293b',
          radius: clamp(fRaw.radius != null ? fRaw.radius : 0, 0, 60)
        },
        watermark: {
          enabled: !!wmRaw.enabled,
          text: typeof wmRaw.text === 'string' ? wmRaw.text.slice(0, 60) : 'DRAFT',
          color: typeof wmRaw.color === 'string' ? wmRaw.color : '#000000',
          opacity: clamp(wmRaw.opacity != null ? wmRaw.opacity : 0.06, 0.01, 0.6),
          angle: clamp(wmRaw.angle != null ? wmRaw.angle : -30, -90, 90),
          size: clamp(wmRaw.size != null ? wmRaw.size : 96, 18, 220),
          repeat: !!wmRaw.repeat
        },
        showGrid: !!p.showGrid,
        snap: p.snap !== false,
        showBleed: p.showBleed !== false
      },
      elements: elements
    };
  }

  function normalizeZ(elements) {
    elements.sort(function (a, b) { return (a.z || 0) - (b.z || 0); });
    elements.forEach(function (e, i) { e.z = i + 1; });
    return elements;
  }

  function nextZ(doc) {
    var max = 0;
    (doc.elements || []).forEach(function (e) { if ((e.z || 0) > max) max = e.z; });
    return max + 1;
  }

  /* Element factories */
  function createText(preset, doc) {
    var presets = {
      heading: { name: 'Heading', text: 'Your Heading', w: 500, h: 64, size: 36, weight: 700, align: 'center' },
      subheading: { name: 'Subheading', text: 'Subheading text', w: 420, h: 42, size: 22, weight: 600, align: 'center' },
      body: { name: 'Body text', text: 'Click twice to edit this text', w: 360, h: 36, size: 15, weight: 400, align: 'left' }
    };
    var p = presets[preset] || presets.body;
    return {
      id: uid('txt'),
      name: p.name,
      type: 'text',
      x: round1((PAGE_W - p.w) / 2),
      y: round1((PAGE_H - p.h) / 2),
      w: p.w,
      h: p.h,
      rotation: 0,
      opacity: 1,
      z: doc ? nextZ(doc) : 1,
      locked: false,
      hidden: false,
      text: p.text,
      style: {
        fontFamily: '"CL Inter","Segoe UI",system-ui,sans-serif',
        fontSize: p.size,
        fontWeight: p.weight,
        fontStyle: 'normal',
        textDecoration: 'none',
        letterSpacing: 0,
        lineHeight: 1.25,
        textAlign: p.align,
        textTransform: 'none',
        color: '#0f172a',
        paddingTop: 4,
        paddingRight: 6,
        paddingBottom: 4,
        paddingLeft: 6
      }
    };
  }

  function createField(binding, doc) {
    if (binding === 'logo') {
      return {
        id: uid('img'),
        name: 'University logo',
        type: 'image',
        isLogo: true,
        x: round1((PAGE_W - 180) / 2),
        y: 80,
        w: 180,
        h: 82,
        rotation: 0,
        opacity: 1,
        z: doc ? nextZ(doc) : 1,
        locked: false,
        hidden: false,
        src: '',
        style: { objectFit: 'contain', cropScale: 1, cropX: 0, cropY: 0, grayscale: 0, brightness: 100, contrast: 100, blur: 0 }
      };
    }
    var m = FIELD_META[binding] || { label: binding, ph: binding, w: 320, h: 32, size: 15 };
    var w = m.w || 320, h = m.h || 32;
    return {
      id: uid('fld'),
      name: m.label,
      type: 'field',
      binding: binding,
      showLabel: !!m.fieldLabel,
      labelText: m.fieldLabel || '',
      labelStyle: { color: '#475569', fontSize: Math.max(11, (m.size || 15) - 1), fontWeight: 600, inline: binding !== 'workNo', sep: '' },
      autoFit: !!m.autoFit,
      fitMax: m.autoFit ? (m.size || 40) : undefined,
      fitMin: m.autoFit ? 20 : undefined,
      x: round1((PAGE_W - w) / 2),
      y: round1((PAGE_H - h) / 2),
      w: w,
      h: h,
      rotation: 0,
      opacity: 1,
      z: doc ? nextZ(doc) : 1,
      locked: false,
      hidden: false,
      style: {
        fontFamily: m.autoFit ? '"CL Source Serif 4",Georgia,serif' : '"CL Inter","Segoe UI",system-ui,sans-serif',
        fontSize: m.size || 15,
        fontWeight: m.weight || 400,
        fontStyle: 'normal',
        textDecoration: 'none',
        letterSpacing: m.transform === 'uppercase' ? 0.08 : 0,
        lineHeight: m.autoFit ? 1.15 : 1.3,
        textAlign: m.align || (m.fieldLabel ? 'left' : 'center'),
        textTransform: m.transform || 'none',
        color: '#0f172a',
        paddingTop: 4,
        paddingRight: 6,
        paddingBottom: 4,
        paddingLeft: 6
      }
    };
  }

  function createShape(shapeType, doc) {
    var s = VALID_SHAPES.indexOf(shapeType) >= 0 ? shapeType : 'rect';
    var dims = {
      rect: [220, 120], round: [240, 110], circle: [120, 120],
      line: [320, 12], arrow: [200, 36], triangle: [140, 120],
      star: [110, 110], diamond: [120, 120], corner: [84, 84], divider: [420, 24]
    };
    var d = dims[s] || [160, 100];
    var isStrokeOnly = s === 'line' || s === 'arrow' || s === 'corner' || s === 'divider';
    return {
      id: uid('shp'),
      name: s.charAt(0).toUpperCase() + s.slice(1),
      type: 'shape',
      shape: s,
      x: round1((PAGE_W - d[0]) / 2),
      y: round1((PAGE_H - d[1]) / 2),
      w: d[0],
      h: d[1],
      rotation: 0,
      opacity: 1,
      z: doc ? nextZ(doc) : 1,
      locked: false,
      hidden: false,
      style: {
        bgMode: isStrokeOnly ? 'none' : 'solid',
        bg: isStrokeOnly ? 'transparent' : '#e2e8f0',
        bg2: '#cbd5e1',
        bgAngle: 135,
        borderWidth: isStrokeOnly ? 2 : 1,
        borderColor: '#1e3a8a',
        borderStyle: 'solid',
        radius: s === 'round' ? 14 : (s === 'circle' ? 999 : 0),
        strokeWidth: 2,
        strokeColor: '#1e3a8a',
        shadow: false,
        shadowX: 0,
        shadowY: 6,
        shadowBlur: 18,
        shadowColor: 'rgba(15,23,42,0.18)'
      }
    };
  }

  function createImage(src, name, w, h, doc) {
    var mw = clamp(w || 220, 24, PAGE_W - 80);
    var mh = clamp(h || 160, 24, PAGE_H - 80);
    return {
      id: uid('img'),
      name: name || 'Image',
      type: 'image',
      src: src || '',
      x: round1((PAGE_W - mw) / 2),
      y: round1((PAGE_H - mh) / 2),
      w: round1(mw),
      h: round1(mh),
      rotation: 0,
      opacity: 1,
      z: doc ? nextZ(doc) : 1,
      locked: false,
      hidden: false,
      style: {
        objectFit: 'contain',
        radius: 0,
        borderWidth: 0,
        borderColor: '#1e293b',
        borderStyle: 'solid',
        cropScale: 1,
        cropX: 0,
        cropY: 0,
        grayscale: 0,
        brightness: 100,
        contrast: 100,
        blur: 0,
        shadow: false,
        shadowX: 0,
        shadowY: 6,
        shadowBlur: 18,
        shadowColor: 'rgba(15,23,42,0.2)'
      }
    };
  }

  function createPresetGroup(kind, mode, doc) {
    var isLab = mode === 'lab';
    var children = [];
    if (kind === 'course-box') {
      var bg = createShape('round', null);
      bg.name = 'Box background';
      bg.x = 0; bg.y = 0; bg.w = 560; bg.h = isLab ? 128 : 96;
      bg.z = 1; bg.style.bg = '#f1f5f9'; bg.style.borderColor = '#cbd5e1'; bg.style.borderWidth = 1; bg.style.radius = 10;
      var cn = createField('courseName', null);
      cn.x = 24; cn.y = 18; cn.w = 512; cn.h = 30; cn.z = 2; cn.showLabel = true; cn.labelText = 'Course name:';
      var cc = createField('courseCode', null);
      cc.x = 24; cc.y = 52; cc.w = 512; cc.h = 30; cc.z = 3; cc.showLabel = true; cc.labelText = 'Course code:';
      children = [bg, cn, cc];
      if (isLab) {
        var pd = createField('performDate', null);
        pd.x = 24; pd.y = 86; pd.w = 512; pd.h = 30; pd.z = 4; pd.showLabel = true; pd.labelText = 'Date of performance:';
        children.push(pd);
      }
      return {
        id: uid('grp'), name: 'Course details box', type: 'group',
        x: round1((PAGE_W - 560) / 2), y: 460, w: 560, h: bg.h,
        rotation: 0, opacity: 1, z: doc ? nextZ(doc) : 1, locked: false, hidden: false,
        style: {}, children: children
      };
    }
    if (kind === 'teacher-block') {
      var hd = createText('body', null);
      hd.name = 'Heading'; hd.text = 'SUBMITTED TO'; hd.x = 0; hd.y = 0; hd.w = 270; hd.h = 26; hd.z = 1;
      hd.style.fontSize = 12; hd.style.fontWeight = 700; hd.style.letterSpacing = 0.08; hd.style.color = '#1e3a8a';
      hd.style.borderStyle = 'solid'; hd.style.borderColor = '#1e3a8a'; hd.style.paddingBottom = 4;
      var tn = createField('teacherName', null); tn.x = 0; tn.y = 32; tn.w = 270; tn.h = 28; tn.z = 2; tn.style.textAlign = 'left'; tn.showLabel = false;
      var td = createField('teacherDesignation', null); td.x = 0; td.y = 60; td.w = 270; td.h = 24; td.z = 3; td.style.textAlign = 'left'; td.showLabel = false;
      var tdp = createField('teacherDept', null); tdp.x = 0; tdp.y = 84; tdp.w = 270; tdp.h = 24; tdp.z = 4; tdp.style.textAlign = 'left'; tdp.showLabel = false;
      var uni = createField('universityLine', null); uni.x = 0; uni.y = 108; uni.w = 270; uni.h = 26; uni.z = 5; uni.style.textAlign = 'left'; uni.showLabel = false; uni.style.fontSize = 13; uni.style.fontWeight = 400;
      return {
        id: uid('grp'), name: 'Teacher block', type: 'group',
        x: 84, y: 740, w: 270, h: 140,
        rotation: 0, opacity: 1, z: doc ? nextZ(doc) : 1, locked: false, hidden: false,
        style: {}, children: [hd, tn, td, tdp, uni]
      };
    }
    if (kind === 'student-block') {
      var shd = createText('body', null);
      shd.name = 'Heading'; shd.text = 'SUBMITTED BY'; shd.x = 0; shd.y = 0; shd.w = 270; shd.h = 26; shd.z = 1;
      shd.style.fontSize = 12; shd.style.fontWeight = 700; shd.style.letterSpacing = 0.08; shd.style.color = '#1e3a8a';
      var sn = createField('studentName', null); sn.x = 0; sn.y = 32; sn.w = 270; sn.h = 28; sn.z = 2; sn.style.textAlign = 'left'; sn.showLabel = false;
      var sid = createField('studentId', null); sid.x = 0; sid.y = 60; sid.w = 270; sid.h = 24; sid.z = 3; sid.style.textAlign = 'left';
      var sb = createField('studentBatch', null); sb.x = 0; sb.y = 84; sb.w = 135; sb.h = 24; sb.z = 4; sb.style.textAlign = 'left';
      var ss = createField('studentSection', null); ss.x = 135; ss.y = 84; ss.w = 135; ss.h = 24; ss.z = 5; ss.style.textAlign = 'left';
      var sm = createField('semester', null); sm.x = 0; sm.y = 108; sm.w = 270; sm.h = 24; sm.z = 6; sm.style.textAlign = 'left';
      children = [shd, sn, sid, sb, ss, sm];
      var yNext = 132;
      if (isLab) {
        var lg = createField('labGroup', null); lg.x = 0; lg.y = yNext; lg.w = 270; lg.h = 24; lg.z = 7; lg.style.textAlign = 'left';
        children.push(lg); yNext += 24;
      }
      var sdp = createField('studentDept', null); sdp.x = 0; sdp.y = yNext; sdp.w = 270; sdp.h = 26; sdp.z = 8; sdp.style.textAlign = 'left'; sdp.showLabel = false; sdp.style.fontSize = 13; sdp.style.fontWeight = 400; sdp.style.textTransform = 'none'; sdp.style.letterSpacing = 0;
      children.push(sdp); yNext += 28;
      return {
        id: uid('grp'), name: 'Student block', type: 'group',
        x: 440, y: 740, w: 270, h: yNext,
        rotation: 0, opacity: 1, z: doc ? nextZ(doc) : 1, locked: false, hidden: false,
        style: {}, children: children
      };
    }
    return createText('body', doc);
  }

  /* Element lookup & tree operations */
  function findElement(doc, id) {
    if (!doc || !doc.elements) return null;
    for (var i = 0; i < doc.elements.length; i++) {
      var e = doc.elements[i];
      if (e.id === id) return e;
      if (e.type === 'group' && e.children) {
        for (var j = 0; j < e.children.length; j++) {
          if (e.children[j].id === id) return e.children[j];
        }
      }
    }
    return null;
  }

  function findParentGroup(doc, id) {
    if (!doc || !doc.elements) return null;
    for (var i = 0; i < doc.elements.length; i++) {
      var e = doc.elements[i];
      if (e.type === 'group' && e.children) {
        for (var j = 0; j < e.children.length; j++) {
          if (e.children[j].id === id) return e;
        }
      }
    }
    return null;
  }

  function duplicateElement(el, offset, doc) {
    var copy = clone(el);
    var assignIds = function (node) {
      node.id = uid(node.type);
      if (node.children) node.children.forEach(assignIds);
    };
    assignIds(copy);
    var off = offset == null ? 16 : offset;
    copy.x = round1(copy.x + off);
    copy.y = round1(copy.y + off);
    copy.z = doc ? nextZ(doc) : (copy.z + 1);
    copy.locked = false;
    return copy;
  }

  function getRotatedBounds(el) {
    var cx = el.x + el.w / 2;
    var cy = el.y + el.h / 2;
    var rad = (el.rotation || 0) * Math.PI / 180;
    if (!rad) {
      return { left: el.x, top: el.y, right: el.x + el.w, bottom: el.y + el.h, w: el.w, h: el.h, cx: cx, cy: cy };
    }
    var cos = Math.abs(Math.cos(rad)), sin = Math.abs(Math.sin(rad));
    var rw = el.w * cos + el.h * sin;
    var rh = el.w * sin + el.h * cos;
    return {
      left: cx - rw / 2, top: cy - rh / 2,
      right: cx + rw / 2, bottom: cy + rh / 2,
      w: rw, h: rh, cx: cx, cy: cy
    };
  }

  function getSelectionBounds(elements) {
    if (!elements || !elements.length) return null;
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    elements.forEach(function (el) {
      var b = getRotatedBounds(el);
      if (b.left < minX) minX = b.left;
      if (b.top < minY) minY = b.top;
      if (b.right > maxX) maxX = b.right;
      if (b.bottom > maxY) maxY = b.bottom;
    });
    return {
      left: round1(minX), top: round1(minY),
      right: round1(maxX), bottom: round1(maxY),
      w: round1(maxX - minX), h: round1(maxY - minY),
      cx: round1((minX + maxX) / 2), cy: round1((minY + maxY) / 2)
    };
  }

  function isOutOfPage(el) {
    var b = getRotatedBounds(el);
    return b.left < -1 || b.top < -1 || b.right > PAGE_W + 1 || b.bottom > PAGE_H + 1;
  }

  /* Group / Ungroup */
  function groupElements(doc, ids) {
    if (!doc || !ids || ids.length < 2) return null;
    var picked = doc.elements.filter(function (e) { return ids.indexOf(e.id) >= 0; });
    if (picked.length < 2) return null;
    var box = getSelectionBounds(picked);
    var minZ = Math.min.apply(null, picked.map(function (e) { return e.z || 1; }));
    var children = picked.map(function (e, i) {
      var c = clone(e);
      c.x = round1(c.x - box.left);
      c.y = round1(c.y - box.top);
      c.z = i + 1;
      return c;
    });
    var grp = {
      id: uid('grp'),
      name: 'Group (' + children.length + ')',
      type: 'group',
      x: box.left, y: box.top, w: Math.max(8, box.w), h: Math.max(8, box.h),
      rotation: 0, opacity: 1, z: minZ,
      locked: false, hidden: false, style: {},
      children: children
    };
    doc.elements = doc.elements.filter(function (e) { return ids.indexOf(e.id) < 0; });
    doc.elements.push(grp);
    normalizeZ(doc.elements);
    return grp;
  }

  function ungroupElement(doc, groupId) {
    if (!doc) return [];
    var idx = -1;
    for (var i = 0; i < doc.elements.length; i++) {
      if (doc.elements[i].id === groupId && doc.elements[i].type === 'group') { idx = i; break; }
    }
    if (idx < 0) return [];
    var grp = doc.elements[idx];
    var out = (grp.children || []).map(function (c, i) {
      var item = clone(c);
      item.x = round1(grp.x + item.x);
      item.y = round1(grp.y + item.y);
      item.rotation = round1((item.rotation || 0) + (grp.rotation || 0));
      item.opacity = clamp((item.opacity != null ? item.opacity : 1) * (grp.opacity != null ? grp.opacity : 1), 0, 1);
      item.z = (grp.z || 1) + i * 0.01;
      return item;
    });
    doc.elements.splice(idx, 1);
    Array.prototype.push.apply(doc.elements, out);
    normalizeZ(doc.elements);
    return out.map(function (e) { return e.id; });
  }

  /* Align & distribute */
  function alignElements(doc, ids, mode) {
    var picked = doc.elements.filter(function (e) { return ids.indexOf(e.id) >= 0 && !e.locked; });
    if (!picked.length) return false;
    var ref = picked.length === 1
      ? { left: doc.page.margins.left, top: doc.page.margins.top, right: PAGE_W - doc.page.margins.right, bottom: PAGE_H - doc.page.margins.bottom, cx: PAGE_W / 2, cy: PAGE_H / 2 }
      : getSelectionBounds(picked);
    if (picked.length === 1 && (mode === 'center' || mode === 'middle')) {
      ref.cx = PAGE_W / 2;
      ref.cy = PAGE_H / 2;
    }
    picked.forEach(function (el) {
      var b = getRotatedBounds(el);
      if (mode === 'left') el.x = round1(el.x + (ref.left - b.left));
      else if (mode === 'center') el.x = round1(el.x + (ref.cx - b.cx));
      else if (mode === 'right') el.x = round1(el.x + (ref.right - b.right));
      else if (mode === 'top') el.y = round1(el.y + (ref.top - b.top));
      else if (mode === 'middle') el.y = round1(el.y + (ref.cy - b.cy));
      else if (mode === 'bottom') el.y = round1(el.y + (ref.bottom - b.bottom));
    });
    return true;
  }

  function distributeElements(doc, ids, axis) {
    var picked = doc.elements.filter(function (e) { return ids.indexOf(e.id) >= 0 && !e.locked; });
    if (picked.length < 3) return false;
    if (axis === 'h') {
      picked.sort(function (a, b) { return getRotatedBounds(a).cx - getRotatedBounds(b).cx; });
      var first = getRotatedBounds(picked[0]).cx;
      var last = getRotatedBounds(picked[picked.length - 1]).cx;
      var step = (last - first) / (picked.length - 1);
      picked.forEach(function (el, i) {
        if (i === 0 || i === picked.length - 1) return;
        var b = getRotatedBounds(el);
        el.x = round1(el.x + ((first + step * i) - b.cx));
      });
    } else {
      picked.sort(function (a, b) { return getRotatedBounds(a).cy - getRotatedBounds(b).cy; });
      var firstY = getRotatedBounds(picked[0]).cy;
      var lastY = getRotatedBounds(picked[picked.length - 1]).cy;
      var stepY = (lastY - firstY) / (picked.length - 1);
      picked.forEach(function (el, i) {
        if (i === 0 || i === picked.length - 1) return;
        var b = getRotatedBounds(el);
        el.y = round1(el.y + ((firstY + stepY * i) - b.cy));
      });
    }
    return true;
  }

  /* Layer z-order operations */
  function moveLayer(doc, id, dir) {
    normalizeZ(doc.elements);
    var idx = -1;
    for (var i = 0; i < doc.elements.length; i++) {
      if (doc.elements[i].id === id) { idx = i; break; }
    }
    if (idx < 0) return false;
    var item = doc.elements[idx];
    if (dir === 'up' && idx < doc.elements.length - 1) {
      doc.elements.splice(idx, 1);
      doc.elements.splice(idx + 1, 0, item);
    } else if (dir === 'down' && idx > 0) {
      doc.elements.splice(idx, 1);
      doc.elements.splice(idx - 1, 0, item);
    } else if (dir === 'front') {
      doc.elements.splice(idx, 1);
      doc.elements.push(item);
    } else if (dir === 'back') {
      doc.elements.splice(idx, 1);
      doc.elements.unshift(item);
    } else {
      return false;
    }
    doc.elements.forEach(function (e, i) { e.z = i + 1; });
    return true;
  }

  /* Smart snap guides calculation */
  function computeSnap(box, others, page, threshold) {
    threshold = threshold == null ? 6 : threshold;
    var m = (page && page.margins) || { top: 48, right: 48, bottom: 48, left: 48 };
    var xs = [0, m.left, PAGE_W / 2, PAGE_W - m.right, PAGE_W];
    var ys = [0, m.top, PAGE_H / 2, PAGE_H - m.bottom, PAGE_H];
    (others || []).forEach(function (o) {
      if (o.hidden) return;
      var b = getRotatedBounds(o);
      xs.push(b.left, b.cx, b.right);
      ys.push(b.top, b.cy, b.bottom);
    });
    var bestX = { d: threshold + 0.01, dx: 0, pos: null };
    var bestY = { d: threshold + 0.01, dy: 0, pos: null };
    [box.left, box.left + box.w / 2, box.left + box.w].forEach(function (v) {
      xs.forEach(function (t) {
        var d = Math.abs(t - v);
        if (d < bestX.d) bestX = { d: d, dx: t - v, pos: t };
      });
    });
    [box.top, box.top + box.h / 2, box.top + box.h].forEach(function (v) {
      ys.forEach(function (t) {
        var d = Math.abs(t - v);
        if (d < bestY.d) bestY = { d: d, dy: t - v, pos: t };
      });
    });
    var guides = [];
    if (bestX.pos !== null) guides.push({ axis: 'x', pos: bestX.pos });
    if (bestY.pos !== null) guides.push({ axis: 'y', pos: bestY.pos });
    return { dx: bestX.dx, dy: bestY.dy, guides: guides };
  }

  /* Collect all font-family strings referenced by a document (for export embedding) */
  function collectFonts(doc) {
    var out = [];
    var seen = {};
    var visit = function (el) {
      if (!el || el.hidden) return;
      if (el.style && el.style.fontFamily && !seen[el.style.fontFamily]) {
        seen[el.style.fontFamily] = 1;
        out.push(el.style.fontFamily);
      }
      if (el.labelStyle && el.labelStyle.fontFamily && !seen[el.labelStyle.fontFamily]) {
        seen[el.labelStyle.fontFamily] = 1;
        out.push(el.labelStyle.fontFamily);
      }
      if (el.children) el.children.forEach(visit);
    };
    if (doc && doc.elements) doc.elements.forEach(visit);
    return out;
  }

  /* My Templates localStorage CRUD (safe try/catch & size limit) */
  function loadMyTemplates() {
    try {
      var raw = localStorage.getItem(MY_TPL_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (it) { return it && typeof it.id === 'string' && typeof it.name === 'string' && it.doc; });
    } catch (e) {
      return [];
    }
  }

  function saveMyTemplates(list) {
    try {
      var payload = JSON.stringify(list.slice(0, MY_TPL_MAX));
      if (payload.length > MY_TPL_MAX_BYTES) {
        return { ok: false, error: 'Saved templates limit reached (~2.5 MB). Delete an older template or use smaller images.' };
      }
      localStorage.setItem(MY_TPL_KEY, payload);
      return { ok: true };
    } catch (e) {
      return { ok: false, error: 'Browser storage is full. Export a template as JSON or delete older templates.' };
    }
  }

  /* Exported API */
  var model = {
    PAGE_W: PAGE_W,
    PAGE_H: PAGE_H,
    PX_PER_MM: PX_PER_MM,
    MAX_UNDO: MAX_UNDO,
    MY_TPL_KEY: MY_TPL_KEY,
    VALID_TYPES: VALID_TYPES,
    VALID_SHAPES: VALID_SHAPES,
    VALID_BINDINGS: VALID_BINDINGS,
    FIELD_META: FIELD_META,
    FONT_OPTIONS: FONT_OPTIONS,
    uid: uid,
    clone: clone,
    clamp: clamp,
    round1: round1,
    pxToMm: pxToMm,
    mmToPx: mmToPx,
    defaultPageBg: defaultPageBg,
    defaultPage: defaultPage,
    createBlankDoc: createBlankDoc,
    sanitizeStyle: sanitizeStyle,
    sanitizeElement: sanitizeElement,
    sanitizeDoc: sanitizeDoc,
    normalizeZ: normalizeZ,
    nextZ: nextZ,
    createText: createText,
    createField: createField,
    createShape: createShape,
    createImage: createImage,
    createPresetGroup: createPresetGroup,
    findElement: findElement,
    findParentGroup: findParentGroup,
    duplicateElement: duplicateElement,
    getRotatedBounds: getRotatedBounds,
    getSelectionBounds: getSelectionBounds,
    isOutOfPage: isOutOfPage,
    groupElements: groupElements,
    ungroupElement: ungroupElement,
    alignElements: alignElements,
    distributeElements: distributeElements,
    moveLayer: moveLayer,
    computeSnap: computeSnap,
    collectFonts: collectFonts,
    loadMyTemplates: loadMyTemplates,
    saveMyTemplates: saveMyTemplates
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = model;
  }
  root.CLCanvas = root.CLCanvas || {};
  root.CLCanvas.model = model;
})(typeof window !== 'undefined' ? window : globalThis);
