// ============================================================
// 楼宇税源智能分析系统 — Application Logic
// Modern Dashboard — Vercel / Stripe / Linear inspired
// ============================================================

// === Global State ===
let ALL_DATA = [];
let FILTERED = [];
let FEAT_IMP = [];
let SUMMARY = {};
let currentMetric = 'actual';
let mapChart, featChart, scatterChart, pieChart;
let mapSelectedItem = null;

// === Lucide Icons (inline SVG helpers) ===
const Icons = {
  barChart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>`,
  map: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/></svg>`,
  building: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>`,
  filter: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>`,
  activity: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/></svg>`,
  sparkles: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/></svg>`,
  x: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
  refreshCw: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`,
  scatter: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="7.5" r="1"/><circle cx="18.5" cy="5.5" r="1"/><circle cx="11.5" cy="11.5" r="1"/><circle cx="7.5" cy="16.5" r="1"/><circle cx="17.5" cy="14.5" r="1"/><line x1="2" y1="2" x2="2" y2="22"/><line x1="2" y1="22" x2="22" y2="22"/></svg>`,
  pieChart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>`,
  layers: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>`,
};

// ============================================================
// CLOCK
// ============================================================
function updateClock() {
  const now = new Date();
  const el = document.getElementById('clock');
  if (el) {
    el.textContent = now.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
      + '  ' + now.toLocaleTimeString('zh-CN', { hour12: false });
  }
}
setInterval(updateClock, 1000);
updateClock();

// ============================================================
// LOAD DATA
// ============================================================
fetch('data.json')
  .then(r => r.json())
  .then(d => {
    ALL_DATA = d.buildings || [];
    FEAT_IMP = d.feature_importance || [];
    SUMMARY = d.summary || {};
    FILTERED = [...ALL_DATA];
    initSelects();
    updateKPI(SUMMARY);
    initMapChart();
    initFeatChart();
    initScatterChart();
    initPieChart();
  })
  .catch(() => {
    document.getElementById('map-chart').innerHTML =
      `<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--accent-red);font-size:14px;gap:8px;">
        ${Icons.x} 请将 data.json 放在与 index.html 同一目录下
      </div>`;
  });

// ============================================================
// INIT SELECTS
// ============================================================
function initSelects() {
  const districts = [...new Set(ALL_DATA.map(b => b.district).filter(Boolean))].sort();
  const categories = [...new Set(ALL_DATA.map(b => b.category).filter(Boolean))].sort();
  const dSel = document.getElementById('sel-district');
  const cSel = document.getElementById('sel-category');
  districts.forEach(d => {
    const o = document.createElement('option');
    o.value = d;
    o.textContent = d;
    dSel.appendChild(o);
  });
  categories.forEach(c => {
    const o = document.createElement('option');
    o.value = c;
    o.textContent = c;
    cSel.appendChild(o);
  });
}

// ============================================================
// KPI COUNTER ANIMATION
// ============================================================
function countUp(el, target, suffix = '', decimals = 0) {
  const duration = 1400;
  const startTime = performance.now();
  function step(now) {
    const p = Math.min((now - startTime) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 4);
    const val = target * ease;
    el.textContent = val.toFixed(decimals) + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function updateKPI(s) {
  countUp(document.getElementById('kpi-total'), s.total_buildings || 0);
  countUp(document.getElementById('kpi-tax'), s.total_tax_billion || 0, ' 亿', 1);
  countUp(document.getElementById('kpi-hh'), s.hh_count || 0);
  countUp(document.getElementById('kpi-hp'), s.high_potential_count || 0);
}

// ============================================================
// FORMAT TAX
// ============================================================
function fmtTax(v) {
  if (!v && v !== 0) return '--';
  if (v >= 1e8) return (v / 1e8).toFixed(2) + '亿';
  if (v >= 1e4) return (v / 1e4).toFixed(1) + '万';
  return v.toFixed(0) + '元';
}

// ============================================================
// FILTERS
// ============================================================
function applyFilters() {
  const dist = document.getElementById('sel-district').value;
  const cat = document.getElementById('sel-category').value;
  const lisa = document.getElementById('sel-lisa').value;
  const pot = document.getElementById('sel-potential').value;

  FILTERED = ALL_DATA.filter(b => {
    if (dist && b.district !== dist) return false;
    if (cat && b.category !== cat) return false;
    if (lisa && b.lisa_type !== lisa) return false;
    if (pot && b.potential_level !== pot) return false;
    return true;
  });

  updateMapData();
  updatePieChart();
  document.getElementById('map-count').textContent = FILTERED.length;
}

// ============================================================
// METRIC SWITCH
// ============================================================
function switchMetric(metric, btn) {
  currentMetric = metric;
  document.querySelectorAll('.metric-toggle').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  updateMapData();
}

// ============================================================
// MAP (Leaflet.js) & NARRATIVE
// ============================================================
let leafletMap = null;
let tileLayer = null;
let markersLayer = null;
let selectedMarker = null;
let markerClusterGroup = null;
let currentTileProvider = 'dark';
let useClustering = true;

// Tile providers for different map styles
const TILE_PROVIDERS = {
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://osm.org/copyright">OSM</a>',
    maxZoom: 18
  },
  wuhan: {
    url: 'https://map.geoq.cn/ArcGIS/rest/services/ChinaOnlineCommunity/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; <a href="https://geoq.cn">GeoQ</a>',
    maxZoom: 18
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; <a href="https://esri.com/">Esri</a>',
    maxZoom: 19
  }
};

// Color schemes per mode
const MAP_COLORS = {
  actual: {
    stops: [ // value percentile → color
      [0, '#1e3a5f'],
      [0.3, '#3b82f6'],
      [0.6, '#f59e0b'],
      [0.9, '#ef4444'],
      [1, '#dc2626']
    ],
    legend: [
      { color: '#dc2626', label: '高税收' },
      { color: '#f59e0b', label: '中等税收' },
      { color: '#3b82f6', label: '低税收' },
      { color: '#1e3a5f', label: '极低/无税收' },
    ]
  },
  predicted: {
    stops: [
      [0, '#164e63'],
      [0.3, '#06b6d4'],
      [0.6, '#a855f7'],
      [0.9, '#ec4899'],
      [1, '#e11d48']
    ],
    legend: [
      { color: '#e11d48', label: '高预测值' },
      { color: '#a855f7', label: '中预测值' },
      { color: '#06b6d4', label: '低预测值' },
      { color: '#164e63', label: '极低预测值' },
    ]
  },
  potential: {
    legend: [
      { color: '#f59e0b', label: '高潜力' },
      { color: '#6b7280', label: '中等潜力' },
      { color: '#374151', label: '低潜力' },
    ]
  },
  lisa: {
    HH: '#dc2626',
    LL: '#1e40af',
    HL: '#d97706',
    LH: '#0891b2',
    NS: '#4b5563',
    legend: [
      { color: '#dc2626', label: 'HH 高税收热点' },
      { color: '#1e40af', label: 'LL 低税收冷点' },
      { color: '#d97706', label: 'HL 高-低异常' },
      { color: '#0891b2', label: 'LH 低-高异常' },
      { color: '#4b5563', label: 'NS 不显著' },
    ]
  }
};

function interpolateColor(stops, t) {
  t = Math.max(0, Math.min(1, t));
  for (let i = 0; i < stops.length - 1; i++) {
    if (t >= stops[i][0] && t <= stops[i + 1][0]) {
      const range = stops[i + 1][0] - stops[i][0];
      const local = range > 0 ? (t - stops[i][0]) / range : 0;
      const c1 = hexToRgb(stops[i][1]);
      const c2 = hexToRgb(stops[i + 1][1]);
      if (!c1 || !c2) return stops[i][1];
      const r = Math.round(c1.r + (c2.r - c1.r) * local);
      const g = Math.round(c1.g + (c2.g - c1.g) * local);
      const b = Math.round(c1.b + (c2.b - c1.b) * local);
      return `rgb(${r},${g},${b})`;
    }
  }
  return stops[stops.length - 1][1];
}

function hexToRgb(hex) {
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  const n = parseInt(hex, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function initMapChart() {
  // Create Leaflet map
  leafletMap = L.map('leaflet-map', {
    preferCanvas: true,
    zoomControl: true,
    attributionControl: true,
  });

  // Initialize with dark tile layer
  const provider = TILE_PROVIDERS[currentTileProvider];
  tileLayer = L.tileLayer(provider.url, {
    attribution: provider.attribution,
    subdomains: 'abcd',
    maxZoom: provider.maxZoom,
  });
  tileLayer.addTo(leafletMap);

  // Fit to Wuhan bounds with better centering
  const lons = ALL_DATA.map(b => b.lon).filter(Boolean);
  const lats = ALL_DATA.map(b => b.lat).filter(Boolean);
  if (lons.length && lats.length) {
    // Center on Wuhan with data bounds
    const centerLat = 30.5928; // Wuhan center latitude
    const centerLon = 114.3055; // Wuhan center longitude
    const sw = L.latLng(Math.min(...lats) - 0.02, Math.min(...lons) - 0.02);
    const ne = L.latLng(Math.max(...lats) + 0.02, Math.max(...lons) + 0.02);
    leafletMap.fitBounds(L.latLngBounds(sw, ne), { padding: [20, 20] });
  } else {
    // Default to Wuhan center if no data
    leafletMap.setView([30.5928, 114.3055], 11);
  }

  // Initialize marker cluster group for better performance
  markerClusterGroup = L.markerClusterGroup({
    chunkedLoading: true,
    spiderfyOnMaxZoom: true,
    showCoverageOnHover: true,
    zoomToBoundsOnClick: true,
    maxClusterRadius: 50,
    iconCreateFunction: function(cluster) {
      const count = cluster.getChildCount();
      let size = 'small';
      let color = '#3b82f6';
      
      if (count > 50) {
        size = 'large';
        color = '#ef4444';
      } else if (count > 20) {
        size = 'medium';
        color = '#f59e0b';
      }
      
      return L.divIcon({
        html: `<div style="background:${color};color:white;border-radius:50%;width:${size === 'large' ? '40px' : size === 'medium' ? '32px' : '26px'};height:${size === 'large' ? '40px' : size === 'medium' ? '32px' : '26px'};display:flex;align-items:center;justify-content:center;font-weight:600;font-size:${size === 'large' ? '14px' : '12px'};border:2px solid rgba(255,255,255,0.3);box-shadow:0 2px 8px rgba(0,0,0,0.3);">${count}</div>`,
        className: 'custom-cluster-icon',
        iconSize: [size === 'large' ? 40 : size === 'medium' ? 32 : 26, size === 'large' ? 40 : size === 'medium' ? 32 : 26]
      });
    }
  });
  
  markersLayer = useClustering ? markerClusterGroup : L.layerGroup();
  markersLayer.addTo(leafletMap);

  updateMapMarkers();
  document.getElementById('map-count').textContent = FILTERED.length;
}

function toggleBaseMap(show) {
  if (!leafletMap || !tileLayer) return;
  if (show) {
    tileLayer.addTo(leafletMap);
  } else {
    leafletMap.removeLayer(tileLayer);
  }
}

function switchTileProvider(providerName) {
  if (!leafletMap || !tileLayer) return;
  
  // Remove current tile layer
  leafletMap.removeLayer(tileLayer);
  
  // Add new tile layer
  currentTileProvider = providerName;
  const provider = TILE_PROVIDERS[providerName];
  tileLayer = L.tileLayer(provider.url, {
    attribution: provider.attribution,
    subdomains: 'abcd',
    maxZoom: provider.maxZoom,
  });
  
  if (document.getElementById('toggle-basemap').checked) {
    tileLayer.addTo(leafletMap);
  }
}

function toggleClustering(enabled) {
  if (!leafletMap || !markersLayer) return;
  
  useClustering = enabled;
  const currentMarkers = [];
  
  // Collect current markers
  markersLayer.eachLayer(layer => {
    if (layer instanceof L.Marker || layer instanceof L.CircleMarker) {
      currentMarkers.push(layer);
    }
  });
  
  // Remove current layer
  leafletMap.removeLayer(markersLayer);
  
  // Create new layer
  if (enabled) {
    markersLayer = markerClusterGroup;
  } else {
    markersLayer = L.layerGroup();
  }
  
  markersLayer.addTo(leafletMap);
  
  // Re-add markers
  currentMarkers.forEach(marker => {
    markersLayer.addLayer(marker);
  });
}

function updateLegend() {
  const el = document.getElementById('map-legend');
  if (!el) return;

  let items = [];
  if (currentMetric === 'lisa') {
    items = MAP_COLORS.lisa.legend;
  } else if (currentMetric === 'potential') {
    items = MAP_COLORS.potential.legend;
  } else if (currentMetric === 'actual') {
    items = MAP_COLORS.actual.legend;
  } else if (currentMetric === 'predicted') {
    items = MAP_COLORS.predicted.legend;
  }

  el.innerHTML = items.map(it =>
    `<div class="legend-item"><div class="legend-dot" style="background:${it.color}"></div>${it.label}</div>`
  ).join('');
}

function updateNarrative() {
  const el = document.getElementById('narrative-text');
  if (!el) return;

  if (FILTERED.length === 0) {
    el.innerHTML = '当前筛选条件下没有数据。';
    return;
  }

  let text = '';
  if (currentMetric === 'actual') {
    const total = FILTERED.reduce((s, b) => s + (b.actual_tax || 0), 0);
    text = `当前显示 <span class="narrative-highlight">实际税收分布</span>。${FILTERED.length} 栋楼宇，总税收 <span class="narrative-highlight">${fmtTax(total)}</span>，颜色从蓝→橙→红表示税收递增。`;
  } else if (currentMetric === 'predicted') {
    text = `当前显示 <span class="narrative-highlight">AI预测税收</span>。颜色从青→紫→粉红表示预测值递增，与实际值对比可发现潜力差异。`;
  } else if (currentMetric === 'potential') {
    const hpCount = FILTERED.filter(b => b.potential_level === '高潜力').length;
    text = `发现 <span class="narrative-alert">${hpCount} 栋高潜力楼宇</span>（金色高亮），其税收实际产出显著低于模型预测，存在挖潜空间。`;
  } else if (currentMetric === 'lisa') {
    const hhCount = FILTERED.filter(b => b.lisa_type === 'HH').length;
    const llCount = FILTERED.filter(b => b.lisa_type === 'LL').length;
    text = `空间聚类：<span class="narrative-highlight" style="color:#ef4444">${hhCount} 个HH热点</span>（红）+ <span class="narrative-highlight">${llCount} 个LL冷点</span>（蓝），呈现显著空间分异特征。`;
  }

  el.style.opacity = 0;
  setTimeout(() => {
    el.innerHTML = text;
    el.style.opacity = 1;
  }, 300);
}

function getMarkerStyle(b) {
  const metric = currentMetric;

  if (metric === 'actual' || metric === 'predicted') {
    const val = metric === 'actual' ? (b.actual_tax || 0) : (b.predicted_tax || 0);
    // Compute percentile-ish rank using log scale
    const logVal = val > 0 ? Math.log10(val) : 0;
    const t = Math.max(0, Math.min(1, (logVal - 2) / 6)); // log10(100)=2, log10(1e8)=8 → range 6
    const stops = metric === 'actual' ? MAP_COLORS.actual.stops : MAP_COLORS.predicted.stops;
    const color = interpolateColor(stops, t);
    // Improved radius calculation with better scaling
    const radius = val > 0 ? Math.max(4, Math.min(12, (logVal - 2) * 1.5 + 2)) : 3;
    // Enhanced opacity for better visibility
    const opacity = val > 0 ? 0.9 : 0.4;
    return { color, radius, opacity, weight: 1, fillOpacity: opacity * 0.8 };
  }

  if (metric === 'potential') {
    if (b.potential_level === '高潜力') {
      return { color: '#f59e0b', radius: 8, opacity: 1, weight: 2, fillOpacity: 0.9 };
    } else if (b.potential_level === '中等') {
      return { color: '#6b7280', radius: 5, opacity: 0.7, weight: 1, fillOpacity: 0.6 };
    } else {
      return { color: '#374151', radius: 4, opacity: 0.5, weight: 0.5, fillOpacity: 0.4 };
    }
  }

  if (metric === 'lisa') {
    const type = b.lisa_type || 'NS';
    const c = MAP_COLORS.lisa[type] || MAP_COLORS.lisa.NS;
    // Enhanced size and color differentiation for LISA types
    if (type === 'HH') return { color: '#dc2626', radius: 9, opacity: 1, weight: 2, fillOpacity: 0.9 };
    if (type === 'LL') return { color: '#1e40af', radius: 8, opacity: 0.95, weight: 2, fillOpacity: 0.85 };
    if (type === 'HL') return { color: '#d97706', radius: 7, opacity: 0.9, weight: 1.5, fillOpacity: 0.8 };
    if (type === 'LH') return { color: '#0891b2', radius: 7, opacity: 0.9, weight: 1.5, fillOpacity: 0.8 };
    return { color: '#4b5563', radius: 4, opacity: 0.4, weight: 0.5, fillOpacity: 0.3 };
  }

  return { color: '#6b7280', radius: 5, opacity: 0.6, weight: 0.5, fillOpacity: 0.5 };
}

function buildPopupContent(b) {
  return `<div style="min-width:200px">
    <div style="font-weight:700;font-size:14px;margin-bottom:8px;color:#e2e8f0">${b.building_name}</div>
    <div style="display:grid;grid-template-columns:auto 1fr;gap:4px 14px;font-size:12px">
      <span style="color:#94a3b8">实际税收</span><span style="color:#f87171;font-weight:600;text-align:right">${fmtTax(b.actual_tax)}</span>
      <span style="color:#94a3b8">预测税收</span><span style="color:#3b82f6;font-weight:600;text-align:right">${fmtTax(b.predicted_tax)}</span>
      <span style="color:#94a3b8">潜力评分</span><span style="color:#fbbf24;font-weight:600;text-align:right">${(b.potential_score || 0).toFixed(1)}</span>
      <span style="color:#94a3b8">LISA类型</span><span style="color:#34d399;font-weight:600;text-align:right">${b.lisa_type || '--'}</span>
      <span style="color:#94a3b8">行政区</span><span style="color:#a78bfa;text-align:right">${b.district || '--'}</span>
    </div>
  </div>`;
}

function updateMapMarkers() {
  if (!markersLayer) return;
  markersLayer.clearLayers();
  selectedMarker = null;

  // Sort: draw background (NS/low) first, important on top
  const sorted = [...FILTERED].sort((a, b) => {
    const order = { NS: 0, LL: 1, LH: 1, HL: 1, HH: 2 };
    const scoreA = (order[a.lisa_type] || 0) + (a.potential_level === '高潜力' ? 2 : 0);
    const scoreB = (order[b.lisa_type] || 0) + (b.potential_level === '高潜力' ? 2 : 0);
    return scoreA - scoreB;
  });

  sorted.forEach(b => {
    if (!b.lon || !b.lat) return;
    const style = getMarkerStyle(b);

    const marker = L.circleMarker([b.lat, b.lon], {
      radius: style.radius,
      color: style.color,
      weight: style.weight,
      fillColor: style.color,
      fillOpacity: style.fillOpacity,
      opacity: style.opacity,
    });

    marker.bindTooltip(buildPopupContent(b), {
      direction: 'top',
      offset: [0, -8],
      className: 'leaflet-popup-content-wrapper',
    });

    marker.on('click', () => {
      // Clear previous selection
      if (selectedMarker) {
        const prevStyle = getMarkerStyle(selectedMarker._buildingData);
        selectedMarker.setStyle({
          radius: prevStyle.radius,
          color: prevStyle.color,
          weight: prevStyle.weight,
          fillColor: prevStyle.color,
          fillOpacity: prevStyle.fillOpacity,
        });
      }

      // Highlight clicked
      marker.setStyle({
        radius: 12,
        color: '#ffffff',
        weight: 3,
        fillColor: '#ffffff',
        fillOpacity: 0.9,
      });
      marker.bringToFront();
      selectedMarker = marker;
      mapSelectedItem = b;

      showDetail(b);
    });

    marker._buildingData = b;
    markersLayer.addLayer(marker);
  });

  document.getElementById('map-count').textContent = FILTERED.length;
  updateLegend();
  updateNarrative();
}

function updateMapData() {
  updateMapMarkers();
}

// ============================================================
// FEATURE IMPORTANCE CHART
// ============================================================
function initFeatChart() {
  const dom = document.getElementById('chart-feat');
  featChart = echarts.init(dom);

  const sorted = [...FEAT_IMP].sort((a, b) => a.rf_importance - b.rf_importance);
  const names = sorted.map(f => f.name);
  const rfVals = sorted.map(f => +(f.rf_importance * 100).toFixed(2));
  const xgbVals = sorted.map(f => +(f.xgb_importance * 100).toFixed(2));

  featChart.setOption({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(15,23,42,0.95)',
      borderColor: 'rgba(255,255,255,0.08)',
      textStyle: { color: '#e2e8f0', fontSize: 11, fontFamily: 'Inter' },
      extraCssText: 'border-radius:10px;box-shadow:0 4px 20px rgba(0,0,0,0.3);',
    },
    legend: {
      data: ['Random Forest', 'XGBoost'],
      textStyle: { color: '#94a3b8', fontSize: 10, fontFamily: 'Inter' },
      top: 4,
      right: 8,
      itemWidth: 12,
      itemHeight: 8,
    },
    grid: { left: '2%', right: '6%', bottom: '4%', top: '30px', containLabel: true },
    xAxis: {
      type: 'value',
      axisLabel: { color: '#64748b', fontSize: 9, formatter: v => v + '%' },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } },
      axisLine: { show: false },
    },
    yAxis: {
      type: 'category',
      data: names,
      axisLabel: { color: '#94a3b8', fontSize: 10, fontFamily: 'Inter' },
      axisTick: { show: false },
      axisLine: { show: false },
    },
    series: [
      {
        name: 'Random Forest',
        type: 'bar',
        data: rfVals,
        barMaxWidth: 6,
        barGap: '30%',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: 'rgba(59,130,246,0.3)' },
            { offset: 1, color: '#3b82f6' },
          ]),
          borderRadius: [0, 3, 3, 0],
        },
      },
      {
        name: 'XGBoost',
        type: 'bar',
        data: xgbVals,
        barMaxWidth: 6,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: 'rgba(34,211,238,0.3)' },
            { offset: 1, color: '#22d3ee' },
          ]),
          borderRadius: [0, 3, 3, 0],
        },
      },
    ],
    animation: true,
    animationDuration: 1000,
    animationEasing: 'cubicOut',
  });
  window.addEventListener('resize', () => featChart.resize());
}

// ============================================================
// PREDICTION VS ACTUAL SCATTER
// ============================================================
function initScatterChart() {
  const dom = document.getElementById('chart-scatter');
  scatterChart = echarts.init(dom);

  const sample = ALL_DATA.filter(b => b.actual_tax > 0 && b.predicted_tax > 0)
    .sort(() => Math.random() - 0.5).slice(0, 300);
  const pts = sample.map(b => [Math.log10(b.predicted_tax + 1), Math.log10(b.actual_tax + 1), b.building_name]);
  const maxV = Math.max(...pts.map(p => Math.max(p[0], p[1])));

  scatterChart.setOption({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15,23,42,0.95)',
      borderColor: 'rgba(255,255,255,0.08)',
      textStyle: { color: '#e2e8f0', fontSize: 11, fontFamily: 'Inter' },
      extraCssText: 'border-radius:10px;box-shadow:0 4px 20px rgba(0,0,0,0.3);',
      formatter: p => {
        if (!p.data || p.seriesType !== 'scatter') return '';
        return `<div style="font-weight:600;margin-bottom:4px">${p.data[2]}</div>
          <div style="font-size:11px;color:#94a3b8">log(预测): ${p.data[0].toFixed(2)} &nbsp; log(实际): ${p.data[1].toFixed(2)}</div>`;
      },
    },
    grid: { left: '14%', right: '6%', bottom: '16%', top: '8%' },
    xAxis: {
      type: 'value',
      name: 'log(预测税收)',
      nameTextStyle: { color: '#64748b', fontSize: 10, fontFamily: 'Inter' },
      axisLabel: { color: '#64748b', fontSize: 9 },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } },
      axisLine: { show: false },
      min: 0, max: Math.ceil(maxV) + 0.5,
    },
    yAxis: {
      type: 'value',
      name: 'log(实际税收)',
      nameTextStyle: { color: '#64748b', fontSize: 10, fontFamily: 'Inter' },
      axisLabel: { color: '#64748b', fontSize: 9 },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.04)' } },
      axisLine: { show: false },
      min: 0, max: Math.ceil(maxV) + 0.5,
    },
    series: [
      {
        type: 'scatter',
        data: pts,
        symbolSize: 4,
        itemStyle: {
          color: 'rgba(59,130,246,0.55)',
          borderColor: 'rgba(59,130,246,0.2)',
          borderWidth: 0.5,
        },
        emphasis: {
          itemStyle: {
            color: '#fbbf24',
            borderColor: 'rgba(255,255,255,0.5)',
            borderWidth: 1,
            shadowBlur: 8,
            shadowColor: 'rgba(251,191,36,0.3)',
          },
        },
      },
      {
        type: 'line',
        data: [[0, 0], [Math.ceil(maxV) + 0.5, Math.ceil(maxV) + 0.5]],
        lineStyle: { color: 'rgba(248,113,113,0.35)', type: 'dashed', width: 1.5 },
        symbol: 'none',
        tooltip: { show: false },
        name: 'y=x',
      },
    ],
    animation: true,
    animationDuration: 1000,
  });
  window.addEventListener('resize', () => scatterChart.resize());
}

// ============================================================
// PIE CHART
// ============================================================
function initPieChart() {
  const dom = document.getElementById('chart-pie');
  pieChart = echarts.init(dom);
  updatePieChart();
  window.addEventListener('resize', () => pieChart.resize());
}

function updatePieChart() {
  if (!pieChart) return;
  const counts = { '高潜力': 0, '中等': 0, '低潜力': 0 };
  FILTERED.forEach(b => {
    if (counts[b.potential_level] !== undefined) counts[b.potential_level]++;
  });

  pieChart.setOption({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15,23,42,0.95)',
      borderColor: 'rgba(255,255,255,0.08)',
      textStyle: { color: '#e2e8f0', fontSize: 11, fontFamily: 'Inter' },
      extraCssText: 'border-radius:10px;box-shadow:0 4px 20px rgba(0,0,0,0.3);',
      formatter: '{b}: {c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: 8,
      top: 'center',
      textStyle: { color: '#94a3b8', fontSize: 11, fontFamily: 'Inter' },
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 12,
    },
    series: [{
      type: 'pie',
      radius: ['42%', '70%'],
      center: ['38%', '50%'],
      avoidLabelOverlap: false,
      data: [
        { value: counts['高潜力'], name: '高潜力', itemStyle: { color: '#fbbf24' } },
        { value: counts['中等'], name: '中等', itemStyle: { color: '#3b82f6' } },
        { value: counts['低潜力'], name: '低潜力', itemStyle: { color: 'rgba(148,163,184,0.35)' } },
      ],
      label: { show: false },
      emphasis: {
        itemStyle: {
          shadowBlur: 12,
          shadowColor: 'rgba(0,0,0,0.3)',
        },
        scale: true,
        scaleSize: 6,
      },
      animationType: 'scale',
      animationEasing: 'cubicOut',
      animationDuration: 1000,
    }],
  });
}

// ============================================================
// AI DECISION ADVICE
// ============================================================
function generateAdvice(b) {
  const lines = [];
  const name = b.building_name;
  const tax = fmtTax(b.actual_tax);
  const pred = fmtTax(b.predicted_tax);
  const score = (b.potential_score || 0).toFixed(1);

  lines.push(`${name} 当前实际税收为 ${tax}，模型预测税收为 ${pred}，综合潜力评分 ${score} 分。`);

  if (b.lisa_type === 'HH') {
    lines.push(`空间分析显示该楼宇属于 HH 高税收热点区域，周边楼宇税收水平同样较高，具有显著的空间集聚效应。建议：强化集聚效应，引导产业链上下游企业向周边延伸；打造标杆示范效应，以该楼宇为核心构建税收增长极；优化营商环境，巩固现有高税收企业的留存率。`);
  } else if (b.lisa_type === 'LL') {
    lines.push(`空间分析显示该楼宇属于 LL 低税收冷点区域，周边楼宇税收水平普遍偏低。建议：优化产业结构，引入高附加值企业替代低效企业；加强招商引资力度，重点引进科技型、盈利型企业；提升楼宇配套设施，改善营商环境吸引力。`);
  } else if (b.lisa_type === 'HL') {
    lines.push(`该楼宇属于 HL 空间异常点，自身税收较高但周边楼宇税收偏低，存在孤岛效应。建议：发挥龙头带动作用，推动周边楼宇产业升级；建立楼宇联动机制，促进税收溢出效应向周边扩散。`);
  } else {
    lines.push(`该楼宇空间自相关不显著，税收水平与周边楼宇相对独立。`);
  }

  if (b.potential_level === '高潜力') {
    const gap = b.predicted_tax - b.actual_tax;
    lines.push(`重点关注：该楼宇为高潜力楼宇，预测税收比实际税收高出约 ${fmtTax(gap)}，存在显著的税收挖掘空间。建议开展精准招商，排查空壳企业，加强税收征管（当前税务覆盖率 ${((b.tax_coverage_rate || 0) * 100).toFixed(0)}%）。`);
  } else if (b.potential_level === '低潜力') {
    lines.push(`该楼宇实际税收已接近或超过模型预测值，税收挖掘空间相对有限。建议维持现有发展态势，重点关注企业留存与稳定性。`);
  }

  if ((b.large_firm_ratio || 0) < 0.05 && (b.firm_count || 0) > 10) {
    lines.push(`结构优化：楼宇内大中型企业占比仅 ${((b.large_firm_ratio || 0) * 100).toFixed(1)}%，建议重点引进大中型企业以提升税收强度。`);
  }
  if ((b.tax_coverage_rate || 0) < 0.6) {
    lines.push(`活跃度预警：税务覆盖率仅 ${((b.tax_coverage_rate || 0) * 100).toFixed(0)}%，存在较多空壳或休眠企业，建议开展企业活跃度排查。`);
  }

  return lines.join('<br><br>');
}

// ============================================================
// SHOW DETAIL (Drawer)
// ============================================================
function showDetail(b) {
  if (typeof b === 'string') b = JSON.parse(b);

  const drawer = document.getElementById('detail-drawer');
  const overlay = document.getElementById('drawer-overlay');
  const body = document.querySelector('.drawer-body');

  // Build lisa tag
  const lisaTagMap = {
    HH: '<span class="tag tag-hh">HH 热点</span>',
    LL: '<span class="tag tag-ll">LL 冷点</span>',
    HL: '<span class="tag tag-ns">HL 异常</span>',
    LH: '<span class="tag tag-ns">LH 异常</span>',
    NS: '<span class="tag tag-ns">NS 不显著</span>',
  };
  const potTagMap = {
    '高潜力': '<span class="tag tag-hp">高潜力</span>',
    '中等': '<span class="tag tag-mid">中等</span>',
    '低潜力': '<span class="tag tag-ns">低潜力</span>',
  };

  const lisaTag = lisaTagMap[b.lisa_type || 'NS'] || '';
  const potTag = potTagMap[b.potential_level || ''] || '';
  const advice = generateAdvice(b);

  body.innerHTML = `
    <div class="fade-in">
      <div class="building-name">${b.building_name}</div>
      <div class="tag-group">
        ${lisaTag}
        ${potTag}
        <span class="tag tag-district">${b.district || ''}</span>
        <span class="tag tag-category">${b.category || ''}</span>
      </div>

      <div class="detail-metrics">
        <div class="detail-metric-card">
          <div class="detail-metric-label">实际税收</div>
          <div class="detail-metric-value red">${fmtTax(b.actual_tax)}</div>
        </div>
        <div class="detail-metric-card">
          <div class="detail-metric-label">预测税收</div>
          <div class="detail-metric-value blue">${fmtTax(b.predicted_tax)}</div>
        </div>
        <div class="detail-metric-card">
          <div class="detail-metric-label">潜力评分</div>
          <div class="detail-metric-value ${b.potential_level === '高潜力' ? 'green' : 'cyan'}">${(b.potential_score || 0).toFixed(1)}</div>
        </div>
        <div class="detail-metric-card">
          <div class="detail-metric-label">企业数量</div>
          <div class="detail-metric-value cyan">${b.firm_count || '--'}</div>
        </div>
        <div class="detail-metric-card">
          <div class="detail-metric-label">税务覆盖率</div>
          <div class="detail-metric-value amber">${((b.tax_coverage_rate || 0) * 100).toFixed(0)}%</div>
        </div>
        <div class="detail-metric-card">
          <div class="detail-metric-label">大企业占比</div>
          <div class="detail-metric-value">${((b.large_firm_ratio || 0) * 100).toFixed(1)}%</div>
        </div>
      </div>

      <div class="ai-section">
        <div class="ai-section-header">
          <div class="ai-section-title">
            ${Icons.sparkles}
            AI 决策建议
          </div>
        </div>
        <div class="ai-text" id="ai-advice-text">${advice}</div>
        <button class="refresh-btn" onclick="refreshAdvice(${JSON.stringify(b).replace(/"/g, '&quot;')})">
          ${Icons.refreshCw}
          刷新建议
        </button>
      </div>
    </div>
  `;

  // Open drawer
  drawer.classList.add('open');
  overlay.classList.add('visible');
}

function closeDrawer() {
  document.getElementById('detail-drawer').classList.remove('open');
  document.getElementById('drawer-overlay').classList.remove('visible');
  // Reset selected marker highlight
  if (selectedMarker) {
    const prevStyle = getMarkerStyle(selectedMarker._buildingData);
    selectedMarker.setStyle({
      radius: prevStyle.radius,
      color: prevStyle.color,
      weight: prevStyle.weight,
      fillColor: prevStyle.color,
      fillOpacity: prevStyle.fillOpacity,
    });
    selectedMarker = null;
  }
  mapSelectedItem = null;
}

function refreshAdvice(b) {
  if (typeof b === 'string') b = JSON.parse(b);
  const el = document.getElementById('ai-advice-text');
  if (!el) return;
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = 'fadeSlideIn .4s ease-out';
  el.innerHTML = generateAdvice(b);
}
