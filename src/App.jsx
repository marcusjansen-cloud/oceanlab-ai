import React, { useState, useEffect, useMemo } from 'react';
import {
  Waves, Microscope, BarChart3, BookOpen, Compass, FolderKanban,
  Map as MapIcon, GraduationCap, LayoutDashboard, Bot, Upload,
  Download, Plus, Trash2, RefreshCw, Search, ShieldCheck, Info,
  AlertTriangle, CheckCircle2, FileSpreadsheet, FileText, Sparkles, Menu, X, Camera
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ScatterChart, Scatter, ZAxis
} from 'recharts';

// ============================================================
// UTILITÁRIO INDEXEDDB (ARMAZENAMENTO LOCAL DE FOTOS E PDFS)
// ============================================================
const IDB_NAME = 'OceanLabAI_DB';
const IDB_STORE = 'media';

function openOceanIDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  try {
    const db = await openOceanIDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    return false;
  }
}

async function idbGet(key) {
  try {
    const db = await openOceanIDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbDelete(key) {
  try {
    const db = await openOceanIDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    return false;
  }
}

// ============================================================
// DADOS REAIS DO PESQUISADOR (SÃO LUÍS / MA)
// Total: 24 táxons | N = 3.333 indivíduos
// ============================================================
const INITIAL_SPECIES_DB = [
  { id: 'sp-1', name: 'Omobranchus sewalli', n: 1088, pct: 32.64, status: 'Confirmado' },
  { id: 'sp-2', name: 'Bathygobius soporator', n: 1033, pct: 30.99, status: 'Confirmado' },
  { id: 'sp-3', name: 'Mugil curema', n: 326, pct: 9.78, status: 'Confirmado' },
  { id: 'sp-4', name: 'Lutjanus jocu', n: 265, pct: 7.95, status: 'Confirmado' },
  { id: 'sp-5', name: 'Lutjanus alexandrei', n: 183, pct: 5.49, status: 'Confirmado' },
  { id: 'sp-6', name: 'Mugil rubrioculus', n: 120, pct: 3.60, status: 'Confirmado' },
  { id: 'sp-7', name: 'Mugil brevirostris', n: 68, pct: 2.04, status: 'Confirmado' },
  { id: 'sp-8', name: 'Gobiesox barbatulus', n: 61, pct: 1.83, status: 'Confirmado' },
  { id: 'sp-9', name: 'Mugil liza', n: 52, pct: 1.56, status: 'Confirmado' },
  { id: 'sp-10', name: 'Genyatremus luteus', n: 37, pct: 1.11, status: 'Confirmado' },
  { id: 'sp-11', name: 'Mugil sp.', n: 35, pct: 1.05, status: 'Revisar táxon (sp.)' },
  { id: 'sp-12', name: 'Epinephelus itajara', n: 14, pct: 0.42, status: 'Confirmado' },
  { id: 'sp-13', name: 'Abudefduf saxatilis', n: 12, pct: 0.36, status: 'Confirmado' },
  { id: 'sp-14', name: 'Butis koilomatodon', n: 10, pct: 0.30, status: 'Confirmado' },
  { id: 'sp-15', name: 'Gymnothorax funebris', n: 8, pct: 0.24, status: 'Confirmado' },
  { id: 'sp-16', name: 'Entomacrodus vomerinus', n: 4, pct: 0.12, status: 'Confirmado' },
  { id: 'sp-17', name: 'Thalassophryne nattereri', n: 4, pct: 0.12, status: 'Confirmado' },
  { id: 'sp-18', name: 'Sphoeroides testudineus', n: 3, pct: 0.09, status: 'Confirmado' },
  { id: 'sp-19', name: 'Ahlia egmontis', n: 2, pct: 0.06, status: 'Confirmado' },
  { id: 'sp-20', name: 'Lutjanus purpureus', n: 2, pct: 0.06, status: 'Padronizado' },
  { id: 'sp-21', name: 'Colomesus psittacus', n: 2, pct: 0.06, status: 'Confirmado' },
  { id: 'sp-22', name: 'Scartella cristata', n: 2, pct: 0.06, status: 'Confirmado' },
  { id: 'sp-23', name: 'Amphichthys sp.', n: 1, pct: 0.03, status: 'Revisar táxon (sp.)' },
  { id: 'sp-24', name: 'Lutjanus analis', n: 1, pct: 0.03, status: 'Confirmado' }
];

const INITIAL_TIDE_POOLS = [
  { id: 'pool-1', name: 'Ponta da Areia', location: 'São Luís, MA', region: 'Atlântico Sul Ocidental', coords: '', temp: 0, salinity: 0, ph: 0, do: 0, species: [] },
  { id: 'pool-2', name: 'Aracagy', location: 'São Luís, MA', region: 'Atlântico Sul Ocidental', coords: '', temp: 0, salinity: 0, ph: 0, do: 0, species: [] },
  { id: 'pool-3', name: 'Panaquatira', location: 'São José de Ribamar, MA', region: 'Atlântico Sul Ocidental', coords: '', temp: 0, salinity: 0, ph: 0, do: 0, species: [] },
  { id: 'pool-4', name: 'São Marcos', location: 'São Luís, MA', region: 'Atlântico Sul Ocidental', coords: '', temp: 0, salinity: 0, ph: 0, do: 0, species: [] }
];

const INITIAL_PROJECTS = [
  { id: 'proj-1', title: 'Ictiofauna de Poças de Maré — SLZ/MA', type: 'PIBIC / Pesquisa', status: 'Em andamento', desc: 'Estudo taxonômico e ecológico da ictiofauna em poças de maré de Ponta da Areia, Aracagy, Panaquatira e São Marcos.' },
  { id: 'proj-2', title: 'Coleção Didática — Lab. Organismos Aquáticos', type: 'Curadoria & Análise', status: 'Planejamento', desc: 'Organização e análise de dados da coleção didática (projeto isolado).' }
];

const INITIAL_LIBRARY = [
  { id: 'lib-1', title: 'Ecologia de Poças de Maré no Litoral Brasileiro', authors: 'Referência Base (Substitua por seus PDFs)', year: '2024', journal: 'Base Demonstrativa', doi: '', notes: 'Adicione seus artigos reais abaixo para que a IA os leia.' }
];

const INITIAL_FIELD_LOGS = [
  {
    id: 'camp-1',
    name: 'Campanha Macromaré — Equinócio',
    local: 'Aracagy',
    date: '2026-09-22',
    time: '07:45',
    coords: '-2.4638, -44.1842',
    tide: 'Baixa-mar (+0.4m)',
    weather: 'Ensolarado, vento NE fraco',
    notes: 'Amostragem visual padronizada por 15 min na Poça A1.'
  }
];

const INITIAL_COLLECTIONS = [];

// ============================================================
// UTILITÁRIOS CIENTÍFICOS E ESTATÍSTICOS (CÁLCULOS REAIS)
// ============================================================
function calcDiversity(speciesList) {
  const counts = speciesList.map(s => Number(s.n) || 0).filter(v => v > 0);
  const S = counts.length;
  const N = counts.reduce((a, b) => a + b, 0);
  if (S === 0 || N === 0) return { S: 0, N: 0, H: 0, simpson: 0, pielou: 0, margalef: 0 };
  const H = -counts.reduce((sum, n) => {
    const p = n / N;
    return sum + p * Math.log(p);
  }, 0);
  const simpson = 1 - counts.reduce((sum, n) => {
    const p = n / N;
    return sum + p * p;
  }, 0);
  const pielou = S > 1 ? H / Math.log(S) : 0;
  const margalef = N > 1 ? (S - 1) / Math.log(N) : 0;
  return {
    S,
    N,
    H: Number(H.toFixed(4)),
    simpson: Number(simpson.toFixed(4)),
    pielou: Number(pielou.toFixed(4)),
    margalef: Number(margalef.toFixed(4))
  };
}

function calcDescriptive(values) {
  const nums = values.filter(v => typeof v === 'number' && !isNaN(v));
  const n = nums.length;
  if (n === 0) return { n: 0, sum: 0, mean: 0, median: 0, min: 0, max: 0, variance: 0, std: 0 };
  const sorted = [...nums].sort((a, b) => a - b);
  const sum = sorted.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)];
  const variance = n > 1 ? sorted.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (n - 1) : 0;
  const std = Math.sqrt(variance);
  return {
    n,
    sum: Number(sum.toFixed(4)),
    mean: Number(mean.toFixed(4)),
    median: Number(median.toFixed(4)),
    min: sorted[0],
    max: sorted[n - 1],
    variance: Number(variance.toFixed(4)),
    std: Number(std.toFixed(4))
  };
}

function calcPearsonAndRegression(xs, ys) {
  const pairs = xs.map((x, i) => [x, ys[i]]).filter(([x, y]) => !isNaN(x) && !isNaN(y));
  const n = pairs.length;
  if (n < 2) return { r: 0, r2: 0, slope: 0, intercept: 0 };
  const meanX = pairs.reduce((a, [x]) => a + x, 0) / n;
  const meanY = pairs.reduce((a, [, y]) => a + y, 0) / n;
  let num = 0, denX = 0, denY = 0;
  pairs.forEach(([x, y]) => {
    const dx = x - meanX;
    const dy = y - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  });
  const r = denX > 0 && denY > 0 ? num / Math.sqrt(denX * denY) : 0;
  const slope = denX > 0 ? num / denX : 0;
  const intercept = meanY - slope * meanX;
  return {
    r: Number(r.toFixed(4)),
    r2: Number((r * r).toFixed(4)),
    slope: Number(slope.toFixed(4)),
    intercept: Number(intercept.toFixed(4))
  };
}

function parseCSVLine(line, sep) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === sep && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

function parseCoords(str) {
  if (!str) return null;
  const match = str.match(/(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)/);
  if (!match) return null;
  const lat = parseFloat(match[1]);
  const lon = parseFloat(match[2]);
  if (isNaN(lat) || isNaN(lon)) return null;
  return { lat, lon };
}

function loadState(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  // Estados principais persistentes
  const [projects, setProjects] = useState(() => loadState('ol_projects', INITIAL_PROJECTS));
  const [activeProjectId, setActiveProjectId] = useState(() => loadState('ol_active_proj', 'proj-1'));
  const [tidePools, setTidePools] = useState(() => loadState('ol_pools', INITIAL_TIDE_POOLS));
  const [speciesDb, setSpeciesDb] = useState(() => loadState('ol_species', INITIAL_SPECIES_DB));
  const [library, setLibrary] = useState(() => loadState('ol_library', INITIAL_LIBRARY));
  const [fieldLogs, setFieldLogs] = useState(() => loadState('ol_fieldlogs', INITIAL_FIELD_LOGS));
  const [collections, setCollections] = useState(() => loadState('ol_collections', INITIAL_COLLECTIONS));
  const [geoPoints, setGeoPoints] = useState(() => loadState('ol_geopoints', []));
  const [photoRecords, setPhotoRecords] = useState(() => loadState('ol_photos_meta', []));
  const [pdfDocs, setPdfDocs] = useState(() => loadState('ol_pdfs_meta', []));

  // Snapshots sincronizados manualmente por aba
  const [dashboardAlerts, setDashboardAlerts] = useState([]);
  const [aiContextSnapshot, setAiContextSnapshot] = useState('');
  const [aiMessages, setAiMessages] = useState([
    { role: 'ai', text: 'Olá! Sou seu assistente científico do OceanLab AI. Clique em "Puxar do Banco de Dados" para que eu leia suas coletas, espécies, artigos e análises mais recentes antes de responder.' }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Módulo B (Taxonomia)
  const [speciesSearch, setSpeciesSearch] = useState('');
  const [newSpecies, setNewSpecies] = useState({ name: '', n: '', status: 'Revisar táxon (sp.)' });

  // Módulo C (Data Analysis)
  const [datasetHeaders, setDatasetHeaders] = useState(['Especie', 'N', 'Participacao_Pct']);
  const [datasetRows, setDatasetRows] = useState(() =>
    INITIAL_SPECIES_DB.map(s => ({ Especie: s.name, N: s.n, Participacao_Pct: s.pct }))
  );
  const [selectedColX, setSelectedColX] = useState('N');
  const [selectedColY, setSelectedColY] = useState('Participacao_Pct');

  // Módulo D (Biblioteca)
  const [libSearch, setLibSearch] = useState('');
  const [newRef, setNewRef] = useState({ title: '', authors: '', year: '', journal: '', doi: '', notes: '' });
  const [summarizingPdfId, setSummarizingPdfId] = useState(null);

  // Módulo E (Campo & Laboratório)
  const [campForm, setCampForm] = useState({ name: '', local: '', date: '', time: '', coords: '', tide: '', weather: '', notes: '' });
  const [colForm, setColForm] = useState({ poca: '', classe: '', ordem: '', genero: '', especie: '', tl: '', wt: '', iucn: '', icmbio: '' });
  const [attachingToCampId, setAttachingToCampId] = useState(null);
  const [inlineColForm, setInlineColForm] = useState({ poca: '', classe: '', ordem: '', genero: '', especie: '', tl: '', wt: '', iucn: '', icmbio: '' });

  // Módulo F (Projetos)
  const [newProj, setNewProj] = useState({ title: '', type: 'PIBIC', status: 'Em andamento', desc: '' });

  // Aba Fotografias
  const [photoSearch, setPhotoSearch] = useState('');
  const [photoForm, setPhotoForm] = useState({
    species: '', taxonomy: '', size: '', caption: '', description: '', dataUrl: '', fileName: ''
  });
  const [addingPhotoToId, setAddingPhotoToId] = useState(null);
  const [extraPhotoForm, setExtraPhotoForm] = useState({ caption: '', dataUrl: '', fileName: '' });

  // Carrega fotos e PDFs do IndexedDB ao abrir o app
  useEffect(() => {
    const hydrateMedia = async () => {
      if (photoRecords.some(r => r.photos?.some(p => !p.dataUrl))) {
        const hydrated = await Promise.all(
          photoRecords.map(async (rec) => ({
            ...rec,
            photos: await Promise.all(
              (rec.photos || []).map(async (ph) => ({
                ...ph,
                dataUrl: ph.dataUrl || (await idbGet(`photo_${ph.id}`)) || ''
              }))
            )
          }))
        );
        setPhotoRecords(hydrated);
      }
      if (pdfDocs.some(d => !d.dataUrl)) {
        const hydratedPdfs = await Promise.all(
          pdfDocs.map(async (doc) => {
            const dataUrl = doc.dataUrl || (await idbGet(`pdf_${doc.id}`)) || '';
            return { ...doc, dataUrl, base64: dataUrl ? dataUrl.split(',')[1] || '' : '' };
          })
        );
        setPdfDocs(hydratedPdfs);
      }
    };
    hydrateMedia();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persistência leve no localStorage (sem Base64 pesado)
  useEffect(() => { try { localStorage.setItem('ol_projects', JSON.stringify(projects)); } catch {} }, [projects]);
  useEffect(() => { try { localStorage.setItem('ol_active_proj', JSON.stringify(activeProjectId)); } catch {} }, [activeProjectId]);
  useEffect(() => { try { localStorage.setItem('ol_pools', JSON.stringify(tidePools)); } catch {} }, [tidePools]);
  useEffect(() => { try { localStorage.setItem('ol_species', JSON.stringify(speciesDb)); } catch {} }, [speciesDb]);
  useEffect(() => { try { localStorage.setItem('ol_library', JSON.stringify(library)); } catch {} }, [library]);
  useEffect(() => { try { localStorage.setItem('ol_fieldlogs', JSON.stringify(fieldLogs)); } catch {} }, [fieldLogs]);
  useEffect(() => { try { localStorage.setItem('ol_collections', JSON.stringify(collections)); } catch {} }, [collections]);
  useEffect(() => { try { localStorage.setItem('ol_geopoints', JSON.stringify(geoPoints)); } catch {} }, [geoPoints]);
  useEffect(() => {
    try {
      const lightPhotos = photoRecords.map(r => ({
        ...r,
        photos: (r.photos || []).map(({ id, fileName, caption }) => ({ id, fileName, caption }))
      }));
      localStorage.setItem('ol_photos_meta', JSON.stringify(lightPhotos));
    } catch {}
  }, [photoRecords]);
  useEffect(() => {
    try {
      const lightPdfs = pdfDocs.map(({ id, name, sizeKb, uploadedAt, summary }) => ({ id, name, sizeKb, uploadedAt, summary }));
      localStorage.setItem('ol_pdfs_meta', JSON.stringify(lightPdfs));
    } catch {}
  }, [pdfDocs]);

  const notifySync = (msg) => {
    setSyncMessage(msg);
    setTimeout(() => setSyncMessage(''), 3500);
  };

  // ============================================================
  // CÁLCULOS DERIVADOS
  // ============================================================
  const globalDiversity = useMemo(() => calcDiversity(speciesDb), [speciesDb]);

  const analyticsStats = useMemo(() => {
    const xs = datasetRows.map(r => Number(String(r[selectedColX] ?? '').replace(',', '.'))).filter(v => !isNaN(v));
    const descX = calcDescriptive(xs);
    const pairs = datasetRows
      .map(r => ({
        x: Number(String(r[selectedColX] ?? '').replace(',', '.')),
        y: Number(String(r[selectedColY] ?? '').replace(',', '.'))
      }))
      .filter(p => !isNaN(p.x) && !isNaN(p.y));
    const reg = calcPearsonAndRegression(pairs.map(p => p.x), pairs.map(p => p.y));
    const seen = new Set();
    let duplicates = 0;
    datasetRows.forEach(r => {
      const key = JSON.stringify(r);
      if (seen.has(key)) duplicates++;
      else seen.add(key);
    });
    return { descX, reg, scatterData: pairs, duplicates };
  }, [datasetRows, selectedColX, selectedColY]);

  // ============================================================
  // FUNÇÕES DE SINCRONIZAÇÃO MANUAL
  // ============================================================
  const pullDashboardAlerts = () => {
    const alerts = [];
    const pendingTaxa = speciesDb.filter(s => s.status !== 'Confirmado');
    if (pendingTaxa.length > 0) {
      alerts.push({
        type: 'warn',
        text: `${pendingTaxa.length} táxon(s) aguardando confirmação/padronização (ex.: ${pendingTaxa.slice(0, 3).map(t => t.name).join(', ')}).`
      });
    }
    const singletons = speciesDb.filter(s => Number(s.n) === 1);
    if (singletons.length > 0) {
      alerts.push({
        type: 'info',
        text: `${singletons.length} espécie(s) singleton (N = 1) registrada(s) no catálogo — atenção ao esforço amostral.`
      });
    }
    const noCoordsPools = tidePools.filter(p => !p.coords || !p.coords.trim());
    if (noCoordsPools.length > 0) {
      alerts.push({
        type: 'warn',
        text: `${noCoordsPools.length} área(s) no Módulo A ainda sem coordenadas (${noCoordsPools.map(p => p.name).join(', ')}).`
      });
    }
    if (collections.length === 0) {
      alerts.push({ type: 'info', text: 'Nenhuma coleta biométrica registrada no Módulo E ainda.' });
    } else {
      alerts.push({ type: 'ok', text: `${collections.length} coleta(s) em ${fieldLogs.length} campanha(s) prontas para sincronização.` });
    }
    setDashboardAlerts(alerts);
    notifySync('Diagnóstico real atualizado a partir do banco de dados.');
  };

  const pullContextForAI = () => {
    const activeProj = projects.find(p => p.id === activeProjectId)?.title || 'Nenhum';
    const topSpecies = [...speciesDb].sort((a, b) => b.n - a.n).slice(0, 5).map(s => `${s.name} (${s.n})`).join(', ');
    const libTitles = library.map(l => `${l.title} (${l.year || 's/d'})`).join('; ');
    const pdfNames = pdfDocs.map(p => p.name).join(', ');
    const snapshot = [
      `Projeto Ativo: ${activeProj}`,
      `Catálogo: ${speciesDb.length} táxons | N = ${globalDiversity.N} | H' = ${globalDiversity.H} | J' = ${globalDiversity.pielou}`,
      `Top 5 espécies: ${topSpecies || 'Nenhuma'}`,
      `Áreas (Poças): ${tidePools.map(p => p.name).join(', ')}`,
      `Campo/Lab: ${fieldLogs.length} campanha(s) | ${collections.length} coleta(s) biométrica(s)`,
      `Biblioteca: ${library.length} referência(s) [${libTitles || 'vazia'}] | ${pdfDocs.length} PDF(s) [${pdfNames || 'nenhum'}]`,
      `Estatística (${selectedColX} vs ${selectedColY}): r = ${analyticsStats.reg.r} | R² = ${analyticsStats.reg.r2}`
    ].join('\n');
    setAiContextSnapshot(snapshot);
    notifySync('Contexto completo puxado para o Centro de IA.');
  };

  const syncPoolsFromLab = () => {
    setTidePools(prev =>
      prev.map(pool => {
        const matchedCamps = fieldLogs.filter(
          f => (f.local || '').trim().toLowerCase() === pool.name.trim().toLowerCase()
        );
        if (matchedCamps.length === 0) return pool;
        const campIds = new Set(matchedCamps.map(c => c.id));
        const matchedCols = collections.filter(c => campIds.has(c.campaignId));
        const speciesCount = {};
        matchedCols.forEach(c => {
          const name = (c.especie || c.genero || '').trim();
          if (name) speciesCount[name] = (speciesCount[name] || 0) + 1;
        });
        const mergedCoords = matchedCamps.find(c => c.coords)?.coords || pool.coords;
        return {
          ...pool,
          coords: mergedCoords,
          species: Object.entries(speciesCount).map(([name, n]) => ({ name, n }))
        };
      })
    );
    notifySync('Poças de maré sincronizadas com o Laboratório.');
  };

  const syncSpeciesFromLab = () => {
    if (collections.length === 0) {
      notifySync('Nenhuma coleta no Módulo E para sincronizar.');
      return;
    }
    setSpeciesDb(prev => {
      const updated = [...prev];
      collections.forEach(c => {
        const name = (c.especie || '').trim();
        if (!name) return;
        const idx = updated.findIndex(s => s.name.toLowerCase() === name.toLowerCase());
        if (idx >= 0) {
          updated[idx] = { ...updated[idx], n: (Number(updated[idx].n) || 0) + 1 };
        } else {
          updated.push({ id: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name, n: 1, pct: 0, status: 'Revisar táxon (sp.)' });
        }
      });
      return updated;
    });
    notifySync('Catálogo taxonômico atualizado a partir do Laboratório.');
  };

  const syncAnalyticsFromSpecies = () => {
    const total = speciesDb.reduce((sum, s) => sum + (Number(s.n) || 0), 0);
    setDatasetHeaders(['Especie', 'N', 'Participacao_Pct']);
    setDatasetRows(
      speciesDb.map(s => ({
        Especie: s.name,
        N: Number(s.n) || 0,
        Participacao_Pct: total > 0 ? Number((((Number(s.n) || 0) / total) * 100).toFixed(2)) : 0
      }))
    );
    setSelectedColX('N');
    setSelectedColY('Participacao_Pct');
    notifySync('Planilha de análise atualizada a partir do catálogo de espécies.');
  };

  const syncGeoFromLab = () => {
    const points = [];
    fieldLogs.forEach(camp => {
      const parsed = parseCoords(camp.coords);
      if (!parsed) return;
      const linkedCols = collections.filter(c => c.campaignId === camp.id);
      if (linkedCols.length === 0) {
        points.push({ id: `pt-${camp.id}`, local: camp.local || camp.name || 'Sem local', poca: 'Geral', especie: 'Sem coleta vinculada', lat: parsed.lat, lon: parsed.lon });
      } else {
        linkedCols.forEach(c => {
          points.push({ id: `pt-${c.id}`, local: camp.local || camp.name || 'Sem local', poca: c.poca || '-', especie: c.especie || c.genero || '-', lat: parsed.lat, lon: parsed.lon });
        });
      }
    });
    setGeoPoints(points);
    notifySync(`${points.length} ponto(s) geográfico(s) puxado(s) do Laboratório.`);
  };

  // ============================================================
  // CSV / EXCEL
  // ============================================================
  const handleCsvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || '').replace(/^\uFEFF/, '');
      const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
      if (lines.length < 2) return notifySync('Arquivo CSV vazio ou sem dados.');
      const sep = lines[0].includes(';') ? ';' : ',';
      const headers = parseCSVLine(lines[0], sep);
      const rows = lines.slice(1).map(line => {
        const vals = parseCSVLine(line, sep);
        const obj = {};
        headers.forEach((h, i) => {
          const raw = vals[i] ?? '';
          const num = Number(raw.replace(',', '.'));
          obj[h] = raw !== '' && !isNaN(num) ? num : raw;
        });
        return obj;
      });
      setDatasetHeaders(headers);
      setDatasetRows(rows);
      if (headers.length > 0) setSelectedColX(headers[0]);
      if (headers.length > 1) setSelectedColY(headers[1]);
      notifySync(`${rows.length} registro(s) importado(s) de "${file.name}".`);
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const exportFieldDatabaseToExcel = () => {
    const headers = ['Campanha', 'LOCAL', 'Data', 'Hora', 'Coordenadas', 'Mare', 'POCA', 'Classe', 'Ordem', 'Genero', 'Especie', 'TL', 'WT_g', 'IUCN', 'ICMBio'];
    const rows = [];
    if (collections.length === 0) {
      fieldLogs.forEach(camp => {
        rows.push([camp.name, camp.local, camp.date, camp.time, camp.coords, camp.tide, '', '', '', '', '', '', '', '', '']);
      });
    } else {
      collections.forEach(c => {
        const camp = fieldLogs.find(f => f.id === c.campaignId) || {};
        rows.push([camp.name || '', camp.local || '', camp.date || '', camp.time || '', camp.coords || '', camp.tide || '', c.poca, c.classe, c.ordem, c.genero, c.especie, c.tl, c.wt, c.iucn, c.icmbio]);
      });
    }
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.map(escapeCell).join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oceanlab_banco_coletas_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notifySync('Planilha Excel (.csv) exportada com sucesso.');
  };

  const handleGeoCsvUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || '').replace(/^\uFEFF/, '');
      const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
      if (lines.length < 2) return notifySync('Planilha de biogeografia vazia.');
      const sep = lines[0].includes(';') ? ';' : ',';
      const headers = parseCSVLine(lines[0], sep).map(h => h.toLowerCase());
      const idxLocal = headers.findIndex(h => h.includes('local') || h.includes('area'));
      const idxCoords = headers.findIndex(h => h.includes('coord'));
      const idxPoca = headers.findIndex(h => h.includes('poca') || h.includes('poça'));
      const idxEsp = headers.findIndex(h => h.includes('espec') || h.includes('espéc'));
      const pts = [];
      lines.slice(1).forEach((line, i) => {
        const vals = parseCSVLine(line, sep);
        const parsed = parseCoords(idxCoords >= 0 ? vals[idxCoords] : '');
        if (!parsed) return;
        pts.push({
          id: `csv-pt-${i}-${Date.now()}`,
          local: (idxLocal >= 0 && vals[idxLocal]) || 'Sem local',
          poca: (idxPoca >= 0 && vals[idxPoca]) || '-',
          especie: (idxEsp >= 0 && vals[idxEsp]) || '-',
          lat: parsed.lat,
          lon: parsed.lon
        });
      });
      setGeoPoints(pts);
      notifySync(`${pts.length} ponto(s) carregado(s) da planilha "${file.name}".`);
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  // ============================================================
  // PDFs (INDEXEDDB) & RESUMO IA
  // ============================================================
  const handlePdfUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') return notifySync('Selecione apenas arquivos no formato PDF.');
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = String(ev.target?.result || '');
      const base64 = dataUrl.split(',')[1] || '';
      const id = `pdf-${Date.now()}`;
      await idbSet(`pdf_${id}`, dataUrl);
      const newPdf = {
        id,
        name: file.name,
        sizeKb: Math.round(file.size / 1024),
        uploadedAt: new Date().toLocaleDateString('pt-BR'),
        dataUrl,
        base64,
        summary: ''
      };
      setPdfDocs(prev => [newPdf, ...prev]);
      notifySync(`PDF "${file.name}" salvo no IndexedDB.`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDownloadPdf = (doc) => {
    if (!doc.dataUrl) return notifySync('Arquivo ainda carregando...');
    const a = document.createElement('a');
    a.href = doc.dataUrl;
    a.download = doc.name;
    a.click();
  };

  const handleSummarizePdf = async (doc) => {
    if (!doc.base64) return;
    setSummarizingPdfId(doc.id);
    try {
      const apiKey = "";
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
      const payload = {
        contents: [
          {
            role: 'user',
            parts: [
              { text: 'Faça um resumo científico simples e objetivo deste artigo em PDF (em português), destacando: tema principal, objetivo, metodologia/local (se houver) e principais conclusões ou espécies citadas.' },
              { inlineData: { mimeType: 'application/pdf', data: doc.base64 } }
            ]
          }
        ]
      };
      const res = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      const summary = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Não foi possível gerar o resumo deste PDF.';
      setPdfDocs(prev => prev.map(p => p.id === doc.id ? { ...p, summary } : p));
      notifySync(`Resumo gerado para "${doc.name}".`);
    } catch {
      notifySync('Erro ao conectar com a IA para resumir o PDF.');
    } finally {
      setSummarizingPdfId(null);
    }
  };

  // ============================================================
  // AÇÕES DO MÓDULO E
  // ============================================================
  const handleSaveUnifiedCampaign = (e) => {
    e.preventDefault();
    let campId = fieldLogs[0]?.id || null;
    if (campForm.name.trim()) {
      campId = `camp-${Date.now()}`;
      setFieldLogs(prev => [{ id: campId, ...campForm }, ...prev]);
    }
    if (colForm.especie.trim() || colForm.poca.trim()) {
      setCollections(prev => [{ id: `col-${Date.now()}`, campaignId: campId, ...colForm }, ...prev]);
    }
    setCampForm({ name: '', local: '', date: '', time: '', coords: '', tide: '', weather: '', notes: '' });
    setColForm({ poca: '', classe: '', ordem: '', genero: '', especie: '', tl: '', wt: '', iucn: '', icmbio: '' });
    notifySync('Registro salvo no Laboratório.');
  };

  const handleSaveInlineCollection = (campId) => {
    if (!inlineColForm.especie.trim() && !inlineColForm.poca.trim()) return;
    setCollections(prev => [{ id: `col-${Date.now()}`, campaignId: campId, ...inlineColForm }, ...prev]);
    setInlineColForm({ poca: '', classe: '', ordem: '', genero: '', especie: '', tl: '', wt: '', iucn: '', icmbio: '' });
    setAttachingToCampId(null);
    notifySync('Coleta anexada à campanha.');
  };

  // ============================================================
  // CENTRO DE IA
  // ============================================================
  const sendAiMessage = async () => {
    if (!aiInput.trim()) return;
    const question = aiInput.trim();
    setAiMessages(prev => [...prev, { role: 'user', text: question }]);
    setAiInput('');
    setAiLoading(true);
    try {
      const apiKey = "";
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{ parts: [{ text: `Contexto do banco de dados do pesquisador:\n${aiContextSnapshot || 'Nenhum contexto puxado ainda.'}\n\nPergunta: ${question}` }] }],
        systemInstruction: {
          parts: [{ text: 'Você é o assistente científico do OceanLab AI (UFMA). Responda de forma objetiva, rigorosa e em português. Nunca invente artigos, DOIs ou dados. Sinalize hipóteses e sugestões claramente.' }]
        }
      };
      const res = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Não foi possível obter resposta da IA neste momento.';
      setAiMessages(prev => [...prev, { role: 'ai', text: reply }]);
    } catch {
      setAiMessages(prev => [...prev, { role: 'ai', text: 'Erro de conexão com a API do Gemini. Verifique sua rede.' }]);
    } finally {
      setAiLoading(false);
    }
  };

  // ============================================================
  // FOTOGRAFIAS (INDEXEDDB)
  // ============================================================
  const handleMainPhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPhotoForm(prev => ({ ...prev, dataUrl: String(ev.target?.result || ''), fileName: file.name }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExtraPhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setExtraPhotoForm(prev => ({ ...prev, dataUrl: String(ev.target?.result || ''), fileName: file.name }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSavePhotoRecord = async (e) => {
    e.preventDefault();
    if (!photoForm.species.trim() && !photoForm.dataUrl) {
      notifySync('Informe ao menos o nome da espécie ou selecione uma foto.');
      return;
    }
    let photos = [];
    if (photoForm.dataUrl) {
      const photoId = `ph-${Date.now()}`;
      await idbSet(`photo_${photoId}`, photoForm.dataUrl);
      photos = [{ id: photoId, dataUrl: photoForm.dataUrl, fileName: photoForm.fileName, caption: photoForm.caption.trim() }];
    }
    const newRecord = {
      id: `phrec-${Date.now()}`,
      species: photoForm.species.trim() || 'Espécie não informada',
      taxonomy: photoForm.taxonomy.trim(),
      size: photoForm.size.trim(),
      description: photoForm.description.trim(),
      createdAt: new Date().toLocaleDateString('pt-BR'),
      photos
    };
    setPhotoRecords(prev => [newRecord, ...prev]);
    setPhotoForm({ species: '', taxonomy: '', size: '', caption: '', description: '', dataUrl: '', fileName: '' });
    notifySync(`Registro fotográfico de "${newRecord.species}" salvo no IndexedDB.`);
  };

  const handleAddExtraPhoto = async (recordId) => {
    if (!extraPhotoForm.dataUrl) {
      notifySync('Selecione uma imagem antes de adicionar.');
      return;
    }
    const photoId = `ph-${Date.now()}`;
    await idbSet(`photo_${photoId}`, extraPhotoForm.dataUrl);
    setPhotoRecords(prev =>
      prev.map(rec =>
        rec.id === recordId
          ? {
              ...rec,
              photos: [
                ...rec.photos,
                { id: photoId, dataUrl: extraPhotoForm.dataUrl, fileName: extraPhotoForm.fileName, caption: extraPhotoForm.caption.trim() }
              ]
            }
          : rec
      )
    );
    setExtraPhotoForm({ caption: '', dataUrl: '', fileName: '' });
    setAddingPhotoToId(null);
    notifySync('Nova foto salva no IndexedDB e anexada ao registro.');
  };

  // ============================================================
  // NAVEGAÇÃO
  // ============================================================
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'ai', label: 'Centro de IA', icon: Bot },
    { id: 'pools', label: 'A — Poças de Maré', icon: Waves },
    { id: 'taxonomy', label: 'B — Taxonomia', icon: Microscope },
    { id: 'analytics', label: 'C — Data Analysis', icon: BarChart3 },
    { id: 'library', label: 'D — Biblioteca', icon: BookOpen },
    { id: 'fieldlab', label: 'E — Campo & Lab', icon: Compass },
    { id: 'projects', label: 'F — Projetos', icon: FolderKanban },
    { id: 'geo', label: 'G — Biogeografia', icon: MapIcon },
    { id: 'photos', label: 'Fotografias', icon: Camera },
    { id: 'edu', label: 'H — Ensino', icon: GraduationCap }
  ];

  const PullButton = ({ onClick, label = 'Puxar do Banco de Dados' }) => (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium transition shadow-sm"
    >
      <RefreshCw className="w-4 h-4" />
      {label}
    </button>
  );

  // ============================================================
  // RENDERIZAÇÃO DAS ABAS
  // ============================================================
  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Painel Científico — OceanLab AI</h2>
          <p className="text-sm text-slate-500">Projeto ativo: <strong>{projects.find(p => p.id === activeProjectId)?.title || 'Nenhum'}</strong></p>
        </div>
        <PullButton onClick={pullDashboardAlerts} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 uppercase">Táxons (Catálogo)</p>
          <p className="text-2xl font-bold text-cyan-700">{speciesDb.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 uppercase">Abundância Total (N)</p>
          <p className="text-2xl font-bold text-slate-900">{globalDiversity.N}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 uppercase">Shannon (H')</p>
          <p className="text-2xl font-bold text-emerald-700">{globalDiversity.H}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 uppercase">Coletas / Artigos</p>
          <p className="text-2xl font-bold text-indigo-700">{collections.length} / {library.length}</p>
        </div>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-3">Alertas & Oportunidades Reais</h3>
        {dashboardAlerts.length === 0 ? (
          <p className="text-sm text-slate-500">Clique em <strong>"Puxar do Banco de Dados"</strong> acima para gerar o diagnóstico real dos seus dados.</p>
        ) : (
          <div className="space-y-2">
            {dashboardAlerts.map((a, i) => (
              <div key={i} className={`flex items-start gap-2 p-3 rounded-lg text-sm ${a.type === 'warn' ? 'bg-amber-50 text-amber-900 border border-amber-200' : a.type === 'ok' ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' : 'bg-cyan-50 text-cyan-900 border border-cyan-200'}`}>
                {a.type === 'warn' ? <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" /> : a.type === 'ok' ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <Info className="w-4 h-4 mt-0.5 shrink-0" />}
                <span>{a.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-4">Top 10 Táxons por Abundância (N)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...speciesDb].sort((a, b) => b.n - a.n).slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={60} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="n" fill="#0891b2" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderAI = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Centro de Inteligência Científica</h2>
          <p className="text-sm text-slate-500">Todas as respostas da IA são sugestões/hipóteses e devem ser validadas.</p>
        </div>
        <PullButton onClick={pullContextForAI} />
      </div>
      {aiContextSnapshot && (
        <div className="bg-slate-900 text-cyan-100 p-3 rounded-lg text-xs font-mono whitespace-pre-wrap">
          {aiContextSnapshot}
        </div>
      )}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3 max-h-96 overflow-y-auto">
        {aiMessages.map((m, i) => (
          <div key={i} className={`p-3 rounded-lg text-sm ${m.role === 'user' ? 'bg-cyan-600 text-white ml-8' : 'bg-slate-100 text-slate-800 mr-8'}`}>
            {m.text}
          </div>
        ))}
        {aiLoading && <p className="text-xs text-slate-400">Processando com Gemini...</p>}
      </div>
      <div className="flex gap-2">
        <input
          value={aiInput}
          onChange={e => setAiInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendAiMessage()}
          placeholder="Pergunte sobre suas espécies, coletas, artigos ou estatísticas..."
          className="flex-1 px-4 py-2 rounded-lg border border-slate-300 text-sm"
        />
        <button onClick={sendAiMessage} className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium">Enviar</button>
      </div>
    </div>
  );

  const renderPools = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Módulo A — Poças de Maré</h2>
          <p className="text-sm text-slate-500">Áreas de coleta cadastradas em São Luís / MA e região.</p>
        </div>
        <PullButton onClick={syncPoolsFromLab} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {tidePools.map(pool => {
          const div = calcDiversity(pool.species || []);
          return (
            <div key={pool.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-slate-900">{pool.name}</h3>
                  <p className="text-xs text-slate-500">{pool.location} • {pool.region}</p>
                </div>
                <span className="text-xs px-2 py-1 bg-cyan-50 text-cyan-700 rounded-full">S = {div.S} | N = {div.N}</span>
              </div>
              <p className="text-xs text-slate-600">Coords: {pool.coords || 'Sem coordenadas ainda'}</p>
              <p className="text-xs text-slate-600">Shannon H': <strong>{div.H}</strong> • Simpson (1-D): <strong>{div.simpson}</strong> • Pielou J': <strong>{div.pielou}</strong></p>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderTaxonomy = () => {
    const filtered = speciesDb.filter(s => s.name.toLowerCase().includes(speciesSearch.toLowerCase()));
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Módulo B — Identificação & Taxonomia</h2>
            <p className="text-sm text-slate-500">{speciesDb.length} táxons registrados • Abundância total: {globalDiversity.N}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <PullButton onClick={syncSpeciesFromLab} />
            <button
              onClick={() => {
                setSpeciesDb([]);
                setDatasetRows([]);
                notifySync('Base de dados de espécies removida.');
              }}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-sm font-medium transition"
            >
              <Trash2 className="w-4 h-4" />
              Remover Base de Dados
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 bg-white p-4 rounded-xl border border-slate-200">
          <input value={newSpecies.name} onChange={e => setNewSpecies({ ...newSpecies, name: e.target.value })} placeholder="Nova espécie..." className="flex-1 min-w-[160px] px-3 py-2 border rounded-lg text-sm" />
          <input type="number" value={newSpecies.n} onChange={e => setNewSpecies({ ...newSpecies, n: e.target.value })} placeholder="N" className="w-24 px-3 py-2 border rounded-lg text-sm" />
          <button
            onClick={() => {
              if (!newSpecies.name.trim()) return;
              setSpeciesDb(prev => [...prev, { id: `sp-${Date.now()}`, name: newSpecies.name.trim(), n: Number(newSpecies.n) || 0, pct: 0, status: newSpecies.status }]);
              setNewSpecies({ name: '', n: '', status: 'Revisar táxon (sp.)' });
            }}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Adicionar
          </button>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input value={speciesSearch} onChange={e => setSpeciesSearch(e.target.value)} placeholder="Filtrar espécie..." className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm" />
        </div>
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600 text-left">
              <tr><th className="p-3">Espécie / Táxon</th><th className="p-3">N</th><th className="p-3">Status</th><th className="p-3"></th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(s => (
                <tr key={s.id}>
                  <td className="p-3 italic font-medium">{s.name}</td>
                  <td className="p-3">{s.n}</td>
                  <td className="p-3"><span className={`text-xs px-2 py-1 rounded-full ${s.status === 'Confirmado' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{s.status}</span></td>
                  <td className="p-3 text-right">
                    <button onClick={() => setSpeciesDb(prev => prev.filter(x => x.id !== s.id))} className="text-rose-500 hover:text-rose-700"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderAnalytics = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Módulo C — Data Analysis Ecológico</h2>
          <p className="text-sm text-slate-500">Estatística descritiva, Pearson (r) e Regressão Linear (R²).</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <PullButton onClick={syncAnalyticsFromSpecies} />
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium cursor-pointer">
            <Upload className="w-4 h-4" /> Importar CSV
            <input type="file" accept=".csv,.txt" onChange={handleCsvUpload} className="hidden" />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Variável X (Análise Descritiva)</label>
          <select value={selectedColX} onChange={e => setSelectedColX(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
            {datasetHeaders.map(h => <option key={h} value={h}>{h}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Variável Y (Correlação/Regressão)</label>
          <select value={selectedColY} onChange={e => setSelectedColY(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
            {datasetHeaders.map(h => <option key={h} value={h}>{h}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">N (Linhas/Registros)</p><p className="text-xl font-bold">{analyticsStats.descX.n}</p></div>
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">Soma Total</p><p className="text-xl font-bold text-cyan-700">{analyticsStats.descX.sum}</p></div>
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">Média</p><p className="text-xl font-bold">{analyticsStats.descX.mean}</p></div>
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">Mediana</p><p className="text-xl font-bold">{analyticsStats.descX.median}</p></div>
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">Mín / Máx</p><p className="text-xl font-bold">{analyticsStats.descX.min} / {analyticsStats.descX.max}</p></div>
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">Desvio Padrão</p><p className="text-xl font-bold">{analyticsStats.descX.std}</p></div>
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">Variância (s²)</p><p className="text-xl font-bold">{analyticsStats.descX.variance}</p></div>
        <div className="bg-white p-4 rounded-xl border border-slate-200"><p className="text-xs text-slate-500">Duplicidades</p><p className="text-xl font-bold">{analyticsStats.duplicates}</p></div>
      </div>

      <div className="bg-cyan-50 border border-cyan-200 p-4 rounded-xl text-sm text-cyan-900">
        <strong>Correlação de Pearson (r):</strong> {analyticsStats.reg.r} &nbsp;|&nbsp; <strong>R²:</strong> {analyticsStats.reg.r2} &nbsp;|&nbsp; <strong>Regressão Linear:</strong> y = {analyticsStats.reg.slope}x + {analyticsStats.reg.intercept}
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart>
            <CartesianGrid />
            <XAxis type="number" dataKey="x" name={selectedColX} />
            <YAxis type="number" dataKey="y" name={selectedColY} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Scatter name="Registros" data={analyticsStats.scatterData} fill="#0891b2" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const renderLibrary = () => {
    const filtered = library.filter(l =>
      `${l.title} ${l.authors} ${l.notes}`.toLowerCase().includes(libSearch.toLowerCase())
    );
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Módulo D — Biblioteca Científica</h2>
            <p className="text-sm text-slate-500">{library.length} referência(s) e {pdfDocs.length} PDF(s) armazenado(s) no IndexedDB.</p>
          </div>
          <PullButton onClick={() => notifySync('Biblioteca pronta para leitura pelo Centro de IA.')} />
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-600" /> Importar Artigos em PDF
              </h3>
              <p className="text-xs text-slate-500">Armazene seus artigos localmente (IndexedDB), baixe quando precisar ou gere um resumo com IA.</p>
            </div>
            <label className="inline-flex items-center gap-2 px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium cursor-pointer">
              <Upload className="w-4 h-4" /> Importar PDF
              <input type="file" accept="application/pdf,.pdf" onChange={handlePdfUpload} className="hidden" />
            </label>
          </div>

          {pdfDocs.length === 0 ? (
            <div className="p-4 rounded-lg border border-dashed border-slate-300 text-center text-xs text-slate-500">
              Nenhum PDF importado ainda. Clique em <strong>"Importar PDF"</strong> para salvar seu primeiro artigo.
            </div>
          ) : (
            <div className="space-y-2">
              {pdfDocs.map(doc => (
                <div key={doc.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{doc.name}</p>
                      <p className="text-xs text-slate-500">{doc.sizeKb} KB • Adicionado em {doc.uploadedAt}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => handleSummarizePdf(doc)}
                        disabled={summarizingPdfId === doc.id}
                        className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {summarizingPdfId === doc.id ? 'Resumindo...' : 'Gerar Resumo (IA)'}
                      </button>
                      <button
                        onClick={() => handleDownloadPdf(doc)}
                        className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> Baixar
                      </button>
                      <button
                        onClick={async () => {
                          await idbDelete(`pdf_${doc.id}`);
                          setPdfDocs(prev => prev.filter(x => x.id !== doc.id));
                        }}
                        className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-medium inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {doc.summary && (
                    <div className="p-2.5 rounded-lg bg-white border border-indigo-100 text-xs text-slate-700 whitespace-pre-wrap">
                      <span className="font-semibold text-indigo-700 block mb-1">Resumo gerado pela IA (sugestão):</span>
                      {doc.summary}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 grid md:grid-cols-2 gap-2">
          <input value={newRef.title} onChange={e => setNewRef({ ...newRef, title: e.target.value })} placeholder="Título do artigo*" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={newRef.authors} onChange={e => setNewRef({ ...newRef, authors: e.target.value })} placeholder="Autores" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={newRef.year} onChange={e => setNewRef({ ...newRef, year: e.target.value })} placeholder="Ano" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={newRef.doi} onChange={e => setNewRef({ ...newRef, doi: e.target.value })} placeholder="DOI" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={newRef.notes} onChange={e => setNewRef({ ...newRef, notes: e.target.value })} placeholder="Resumo / notas / espécies citadas" className="md:col-span-2 px-3 py-2 border rounded-lg text-sm" />
          <button
            onClick={() => {
              if (!newRef.title.trim()) return;
              setLibrary(prev => [{ id: `lib-${Date.now()}`, ...newRef }, ...prev]);
              setNewRef({ title: '', authors: '', year: '', journal: '', doi: '', notes: '' });
            }}
            className="md:col-span-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium"
          >
            Adicionar Referência
          </button>
        </div>
        <input value={libSearch} onChange={e => setLibSearch(e.target.value)} placeholder="Buscar na biblioteca..." className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm" />
        <div className="space-y-3">
          {filtered.map(l => (
            <div key={l.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">{l.title}</h3>
                <p className="text-xs text-slate-500">{l.authors} ({l.year}) {l.doi && `• DOI: ${l.doi}`}</p>
                {l.notes && <p className="text-sm text-slate-700 mt-1">{l.notes}</p>}
              </div>
              <button onClick={() => setLibrary(prev => prev.filter(x => x.id !== l.id))} className="text-rose-500 hover:text-rose-700 shrink-0"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderFieldLab = () => (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Módulo E — Campo & Laboratório</h2>
          <p className="text-sm text-slate-500">Caderno de campo unificado com biometria e exportação para Excel.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportFieldDatabaseToExcel} className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium">
            <FileSpreadsheet className="w-4 h-4" /> Extrair Banco (Excel)
          </button>
          <button
            onClick={() => { setFieldLogs([]); setCollections([]); notifySync('Página limpa.'); }}
            className="inline-flex items-center gap-2 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-sm font-medium"
          >
            <Trash2 className="w-4 h-4" /> Limpar Página
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveUnifiedCampaign} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-semibold text-slate-900">Nova Campanha e/ou Coleta (Unificado)</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input value={campForm.name} onChange={e => setCampForm({ ...campForm, name: e.target.value })} placeholder="Nome da Campanha*" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={campForm.local} onChange={e => setCampForm({ ...campForm, local: e.target.value })} placeholder="LOCAL (ex: Aracagy)" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={campForm.coords} onChange={e => setCampForm({ ...campForm, coords: e.target.value })} placeholder="Coordenadas (ex: -2.4638, -44.1842)" className="px-3 py-2 border rounded-lg text-sm" />
          <input type="date" value={campForm.date} onChange={e => setCampForm({ ...campForm, date: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input type="time" value={campForm.time} onChange={e => setCampForm({ ...campForm, time: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input value={campForm.tide} onChange={e => setCampForm({ ...campForm, tide: e.target.value })} placeholder="Condição da Maré" className="px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div className="border-t pt-3 grid sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <input value={colForm.poca} onChange={e => setColForm({ ...colForm, poca: e.target.value })} placeholder="POÇA (x)" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={colForm.classe} onChange={e => setColForm({ ...colForm, classe: e.target.value })} placeholder="Classe" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={colForm.ordem} onChange={e => setColForm({ ...colForm, ordem: e.target.value })} placeholder="Ordem" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={colForm.genero} onChange={e => setColForm({ ...colForm, genero: e.target.value })} placeholder="Gênero" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={colForm.especie} onChange={e => setColForm({ ...colForm, especie: e.target.value })} placeholder="Espécie" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={colForm.tl} onChange={e => setColForm({ ...colForm, tl: e.target.value })} placeholder="TL" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={colForm.wt} onChange={e => setColForm({ ...colForm, wt: e.target.value })} placeholder="WT (g)" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={colForm.iucn} onChange={e => setColForm({ ...colForm, iucn: e.target.value })} placeholder="IUCN" className="px-3 py-2 border rounded-lg text-sm" />
          <input value={colForm.icmbio} onChange={e => setColForm({ ...colForm, icmbio: e.target.value })} placeholder="ICMBio" className="px-3 py-2 border rounded-lg text-sm" />
        </div>
        <button type="submit" className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">
          Salvar Campanha e/ou Coleta
        </button>
      </form>

      <div className="space-y-3">
        <h3 className="font-semibold text-slate-900">Campanhas Registradas ({fieldLogs.length})</h3>
        {fieldLogs.map(camp => {
          const linkedCount = collections.filter(c => c.campaignId === camp.id).length;
          return (
            <div key={camp.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <h4 className="font-bold text-slate-900">{camp.name}</h4>
                  <p className="text-xs text-cyan-700">LOCAL: {camp.local || 'N/D'} • Coords: {camp.coords || 'N/D'} • {camp.date} {camp.time}</p>
                  <p className="text-xs text-slate-500 mt-1">{linkedCount} coleta(s) anexada(s)</p>
                </div>
                <div className="flex gap-2 items-start">
                  <button
                    onClick={() => setAttachingToCampId(attachingToCampId === camp.id ? null : camp.id)}
                    className="px-3 py-1.5 bg-cyan-50 text-cyan-700 border border-cyan-200 rounded-lg text-xs font-medium flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar Coleta
                  </button>
                  <button
                    onClick={() => {
                      setFieldLogs(prev => prev.filter(f => f.id !== camp.id));
                      setCollections(prev => prev.filter(c => c.campaignId !== camp.id));
                    }}
                    className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-medium flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remover
                  </button>
                </div>
              </div>

              {attachingToCampId === camp.id && (
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 grid sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  <input value={inlineColForm.poca} onChange={e => setInlineColForm({ ...inlineColForm, poca: e.target.value })} placeholder="POÇA (x)" className="px-2 py-1.5 border rounded text-xs" />
                  <input value={inlineColForm.classe} onChange={e => setInlineColForm({ ...inlineColForm, classe: e.target.value })} placeholder="Classe" className="px-2 py-1.5 border rounded text-xs" />
                  <input value={inlineColForm.ordem} onChange={e => setInlineColForm({ ...inlineColForm, ordem: e.target.value })} placeholder="Ordem" className="px-2 py-1.5 border rounded text-xs" />
                  <input value={inlineColForm.genero} onChange={e => setInlineColForm({ ...inlineColForm, genero: e.target.value })} placeholder="Gênero" className="px-2 py-1.5 border rounded text-xs" />
                  <input value={inlineColForm.especie} onChange={e => setInlineColForm({ ...inlineColForm, especie: e.target.value })} placeholder="Espécie" className="px-2 py-1.5 border rounded text-xs" />
                  <input value={inlineColForm.tl} onChange={e => setInlineColForm({ ...inlineColForm, tl: e.target.value })} placeholder="TL" className="px-2 py-1.5 border rounded text-xs" />
                  <input value={inlineColForm.wt} onChange={e => setInlineColForm({ ...inlineColForm, wt: e.target.value })} placeholder="WT (g)" className="px-2 py-1.5 border rounded text-xs" />
                  <input value={inlineColForm.iucn} onChange={e => setInlineColForm({ ...inlineColForm, iucn: e.target.value })} placeholder="IUCN" className="px-2 py-1.5 border rounded text-xs" />
                  <input value={inlineColForm.icmbio} onChange={e => setInlineColForm({ ...inlineColForm, icmbio: e.target.value })} placeholder="ICMBio" className="px-2 py-1.5 border rounded text-xs" />
                  <button onClick={() => handleSaveInlineCollection(camp.id)} className="px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-medium">Salvar</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {collections.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-600 text-left">
              <tr>
                <th className="p-2">POÇA</th><th className="p-2">Classe</th><th className="p-2">Ordem</th>
                <th className="p-2">Gênero</th><th className="p-2">Espécie</th><th className="p-2">TL</th>
                <th className="p-2">WT (g)</th><th className="p-2">IUCN</th><th className="p-2">ICMBio</th><th className="p-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {collections.map(c => (
                <tr key={c.id}>
                  <td className="p-2">{c.poca}</td><td className="p-2">{c.classe}</td><td className="p-2">{c.ordem}</td>
                  <td className="p-2 italic">{c.genero}</td><td className="p-2 italic">{c.especie}</td>
                  <td className="p-2">{c.tl}</td><td className="p-2">{c.wt}</td><td className="p-2">{c.iucn}</td><td className="p-2">{c.icmbio}</td>
                  <td className="p-2 text-right">
                    <button onClick={() => setCollections(prev => prev.filter(x => x.id !== c.id))} className="text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderProjects = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Módulo F — Gestão de Projetos</h2>
          <p className="text-sm text-slate-500">Mantenha seus projetos científicos isolados.</p>
        </div>
        <PullButton onClick={() => notifySync('Projetos atualizados.')} />
      </div>
      <div className="bg-white p-4 rounded-xl border border-slate-200 grid md:grid-cols-2 gap-2">
        <input value={newProj.title} onChange={e => setNewProj({ ...newProj, title: e.target.value })} placeholder="Título do projeto*" className="px-3 py-2 border rounded-lg text-sm" />
        <input value={newProj.type} onChange={e => setNewProj({ ...newProj, type: e.target.value })} placeholder="Tipo (PIBIC, Artigo, TCC...)" className="px-3 py-2 border rounded-lg text-sm" />
        <input value={newProj.desc} onChange={e => setNewProj({ ...newProj, desc: e.target.value })} placeholder="Descrição / Objetivos" className="md:col-span-2 px-3 py-2 border rounded-lg text-sm" />
        <button
          onClick={() => {
            if (!newProj.title.trim()) return;
            setProjects(prev => [...prev, { id: `proj-${Date.now()}`, ...newProj }]);
            setNewProj({ title: '', type: 'PIBIC', status: 'Em andamento', desc: '' });
          }}
          className="md:col-span-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium"
        >
          Criar Projeto
        </button>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {projects.map(p => (
          <div key={p.id} className={`p-4 rounded-xl border shadow-sm space-y-2 ${activeProjectId === p.id ? 'bg-cyan-50 border-cyan-400' : 'bg-white border-slate-200'}`}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-slate-900">{p.title}</h3>
                <p className="text-xs text-slate-500">{p.type} • {p.status}</p>
              </div>
              <button
                onClick={() => {
                  const remaining = projects.filter(x => x.id !== p.id);
                  setProjects(remaining);
                  if (activeProjectId === p.id) setActiveProjectId(remaining[0]?.id || null);
                  notifySync(`Projeto "${p.title}" excluído.`);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" /> Excluir
              </button>
            </div>
            <p className="text-sm text-slate-700">{p.desc}</p>
            <button onClick={() => setActiveProjectId(p.id)} className="text-xs px-3 py-1 bg-slate-900 text-white rounded-lg">
              {activeProjectId === p.id ? 'Projeto Ativo' : 'Ativar Projeto'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderBiogeography = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Módulo G — Geoprocessamento & Biogeografia</h2>
          <p className="text-sm text-slate-500">Distribuição espacial gerada a partir do LOCAL e Coordenadas.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <PullButton onClick={syncGeoFromLab} label="Puxar do Laboratório" />
          <label className="inline-flex items-center gap-2 px-3 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium cursor-pointer">
            <Upload className="w-4 h-4" /> Anexar Planilha (CSV)
            <input type="file" accept=".csv,.txt" onChange={handleGeoCsvUpload} className="hidden" />
          </label>
        </div>
      </div>

      {geoPoints.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-dashed border-slate-300 text-center text-sm text-slate-500">
          Nenhum ponto carregado ainda. Clique em <strong>"Puxar do Laboratório"</strong> ou <strong>"Anexar Planilha (CSV)"</strong>.
        </div>
      ) : (
        <>
          <div className="bg-white p-4 rounded-xl border border-slate-200 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid />
                <XAxis type="number" dataKey="lon" name="Longitude" domain={['auto', 'auto']} />
                <YAxis type="number" dataKey="lat" name="Latitude" domain={['auto', 'auto']} />
                <ZAxis range={[80, 120]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter name="Pontos de Coleta" data={geoPoints} fill="#0284c7" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-left">
                <tr><th className="p-3">LOCAL</th><th className="p-3">POÇA</th><th className="p-3">Espécie</th><th className="p-3">Coordenadas</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {geoPoints.map(pt => (
                  <tr key={pt.id}>
                    <td className="p-3 font-medium">{pt.local}</td>
                    <td className="p-3">{pt.poca}</td>
                    <td className="p-3 italic">{pt.especie}</td>
                    <td className="p-3 font-mono text-xs">{pt.lat}, {pt.lon}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );

  const renderPhotos = () => {
    const filtered = photoRecords.filter(r =>
      `${r.species} ${r.taxonomy} ${r.description}`.toLowerCase().includes(photoSearch.toLowerCase())
    );
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Fotografias</h2>
            <p className="text-sm text-slate-500">Acervo fotográfico salvo no <strong>IndexedDB</strong> do dispositivo (alta capacidade offline).</p>
          </div>
          <span className="text-xs px-3 py-1.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 font-medium">
            {photoRecords.length} registro(s) • {photoRecords.reduce((acc, r) => acc + (r.photos?.length || 0), 0)} foto(s)
          </span>
        </div>

        <form onSubmit={handleSavePhotoRecord} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <Camera className="w-4 h-4 text-cyan-600" /> Novo Registro Fotográfico
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input value={photoForm.species} onChange={e => setPhotoForm({ ...photoForm, species: e.target.value })} placeholder="Espécie / Nome do indivíduo*" className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            <input value={photoForm.taxonomy} onChange={e => setPhotoForm({ ...photoForm, taxonomy: e.target.value })} placeholder="Taxonomia (ex: Gobiidae • Gênero)" className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            <input value={photoForm.size} onChange={e => setPhotoForm({ ...photoForm, size: e.target.value })} placeholder="Tamanho do indivíduo (ex: 8,5 cm TL)" className="px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            <input value={photoForm.caption} onChange={e => setPhotoForm({ ...photoForm, caption: e.target.value })} placeholder="Legenda da foto" className="px-3 py-2 border border-slate-300 rounded-lg text-sm sm:col-span-2 lg:col-span-3" />
            <textarea value={photoForm.description} onChange={e => setPhotoForm({ ...photoForm, description: e.target.value })} placeholder="Descrição (coloração, morfologia, local, estágio de desenvolvimento...)" rows={2} className="px-3 py-2 border border-slate-300 rounded-lg text-sm sm:col-span-2 lg:col-span-3" />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium cursor-pointer">
              <Upload className="w-4 h-4" /> Selecionar Foto
              <input type="file" accept="image/*" onChange={handleMainPhotoFile} className="hidden" />
            </label>
            {photoForm.fileName && <span className="text-xs text-slate-600">{photoForm.fileName}</span>}
            <button type="submit" className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-sm font-medium">
              Salvar Registro
            </button>
          </div>
          {photoForm.dataUrl && (
            <img src={photoForm.dataUrl} alt="Pré-visualização" className="max-h-40 rounded-lg border border-slate-200 object-cover" />
          )}
        </form>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input value={photoSearch} onChange={e => setPhotoSearch(e.target.value)} placeholder="Buscar por espécie, taxonomia ou descrição..." className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm" />
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white p-8 rounded-xl border border-dashed border-slate-300 text-center text-sm text-slate-500">
            Nenhum registro fotográfico encontrado.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(rec => (
              <div key={rec.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-slate-900 italic">{rec.species}</h4>
                    <p className="text-xs text-cyan-700">
                      {rec.taxonomy || 'Taxonomia não informada'}
                      {rec.size ? ` • Tamanho: ${rec.size}` : ''}
                      {` • ${rec.createdAt}`}
                    </p>
                    {rec.description && <p className="text-sm text-slate-700 mt-1">{rec.description}</p>}
                  </div>
                  <div className="flex gap-2 items-start">
                    <button
                      onClick={() => setAddingPhotoToId(addingPhotoToId === rec.id ? null : rec.id)}
                      className="px-3 py-1.5 bg-cyan-50 text-cyan-700 border border-cyan-200 rounded-lg text-xs font-medium flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Adicionar Foto
                    </button>
                    <button
                      onClick={async () => {
                        for (const ph of rec.photos || []) await idbDelete(`photo_${ph.id}`);
                        setPhotoRecords(prev => prev.filter(x => x.id !== rec.id));
                      }}
                      className="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-medium flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Excluir
                    </button>
                  </div>
                </div>

                {addingPhotoToId === rec.id && (
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-medium cursor-pointer">
                        <Upload className="w-3.5 h-3.5" /> Escolher Imagem
                        <input type="file" accept="image/*" onChange={handleExtraPhotoFile} className="hidden" />
                      </label>
                      <input
                        value={extraPhotoForm.caption}
                        onChange={e => setExtraPhotoForm({ ...extraPhotoForm, caption: e.target.value })}
                        placeholder="Legenda desta nova foto"
                        className="flex-1 min-w-[160px] px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs"
                      />
                      <button onClick={() => handleAddExtraPhoto(rec.id)} className="px-3 py-1.5 bg-cyan-600 text-white rounded-lg text-xs font-medium">
                        Anexar
                      </button>
                    </div>
                    {extraPhotoForm.dataUrl && (
                      <img src={extraPhotoForm.dataUrl} alt="Nova foto" className="max-h-32 rounded border border-slate-200 object-cover" />
                    )}
                  </div>
                )}

                {rec.photos && rec.photos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {rec.photos.map(ph => (
                      <div key={ph.id} className="relative bg-slate-50 rounded-lg border border-slate-200 overflow-hidden">
                        {ph.dataUrl ? (
                          <img src={ph.dataUrl} alt={ph.caption || rec.species} className="w-full h-36 object-cover" />
                        ) : (
                          <div className="w-full h-36 flex items-center justify-center text-xs text-slate-400">Carregando...</div>
                        )}
                        <div className="p-2 flex items-start justify-between gap-1">
                          <p className="text-xs text-slate-700 leading-snug">{ph.caption || 'Sem legenda'}</p>
                          <button
                            onClick={async () => {
                              await idbDelete(`photo_${ph.id}`);
                              setPhotoRecords(prev =>
                                prev.map(item =>
                                  item.id === rec.id
                                    ? { ...item, photos: item.photos.filter(x => x.id !== ph.id) }
                                    : item
                                )
                              );
                            }}
                            className="text-rose-500 hover:text-rose-700 shrink-0"
                            title="Remover foto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderEdu = () => (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-slate-900">Módulo H — Ensino & Aprendizagem</h2>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <h3 className="font-bold text-cyan-800 mb-1">Índice de Shannon (H')</h3>
          <p className="text-sm text-slate-600 font-mono">H' = -Σ (pᵢ · ln pᵢ)</p>
          <p className="text-xs text-slate-500 mt-2">Mede a incerteza em prever a espécie de um indivíduo sorteado ao acaso. Quanto maior, maior a diversidade e equitabilidade.</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <h3 className="font-bold text-cyan-800 mb-1">Macromarés no Maranhão</h3>
          <p className="text-xs text-slate-600 mt-1">No litoral maranhense, a amplitude de maré pode ultrapassar 6 m, gerando fortes gradientes de temperatura, salinidade e oxigênio dissolvido nas poças de maré.</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <aside className={`${mobileMenuOpen ? 'block' : 'hidden'} md:block w-full md:w-64 bg-slate-900 text-slate-100 p-4 shrink-0`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Waves className="w-6 h-6 text-cyan-400" />
            <span className="font-bold text-lg">OceanLab AI</span>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="md:hidden text-slate-400"><X className="w-5 h-5" /></button>
        </div>
        <nav className="space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition ${activeTab === item.id ? 'bg-cyan-600 text-white font-medium' : 'text-slate-300 hover:bg-slate-800'}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>IndexedDB & Offline-first</span>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <div className="md:hidden flex items-center justify-between mb-4 bg-white p-3 rounded-xl border border-slate-200">
          <span className="font-bold text-slate-900 flex items-center gap-2"><Waves className="w-5 h-5 text-cyan-600" /> OceanLab AI</span>
          <button onClick={() => setMobileMenuOpen(true)} className="p-1 text-slate-700"><Menu className="w-6 h-6" /></button>
        </div>

        {syncMessage && (
          <div className="mb-4 px-4 py-2 bg-emerald-600 text-white text-sm rounded-lg shadow-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {syncMessage}
          </div>
        )}

        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'ai' && renderAI()}
        {activeTab === 'pools' && renderPools()}
        {activeTab === 'taxonomy' && renderTaxonomy()}
        {activeTab === 'analytics' && renderAnalytics()}
        {activeTab === 'library' && renderLibrary()}
        {activeTab === 'fieldlab' && renderFieldLab()}
        {activeTab === 'projects' && renderProjects()}
        {activeTab === 'geo' && renderBiogeography()}
        {activeTab === 'photos' && renderPhotos()}
        {activeTab === 'edu' && renderEdu()}
      </main>
    </div>
  );
}
