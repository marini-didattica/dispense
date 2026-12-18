#!/usr/bin/env node
/**
 * Showcase orchestrator.
 *
 * Starts the eighteen design variants on ports 4101–4118 plus the main-site dashboard on 4119, serves a small
 * gallery page on port 4000 with live status and links, and shuts every
 * child process down cleanly on Ctrl+C.
 *
 * Usage:
 *   node orchestrator/start.mjs            (from dispense/options)
 *   bun run showcase                       (from dispense/)
 *   node orchestrator/start.mjs --open     (also opens the gallery)
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const optionsDir = path.resolve(__dirname, '..');
const dispenseDir = path.resolve(optionsDir, '..');
const publicDir = path.join(__dirname, 'public');
const ORCHESTRATOR_PORT = Number(process.env.SHOWCASE_PORT || 4000);
const openBrowser = process.argv.includes('--open');

const OPTIONS = [
  {
    id: '01-atlante',
    name: 'Atlante',
    short: 'Editoriale',
    port: 4101,
    stack: ['Astro', 'TypeScript', 'CSS'],
    summary:
      'Carta calda, capitoli numerati e approfondimenti ben separati. Un’edizione da leggere con calma, pagina dopo pagina.',
    features: ['Tema chiaro / scuro', 'Indice sempre visibile', 'Capitoli con colore proprio'],
  },
  {
    id: '02-bento',
    name: 'Bento',
    short: 'Modulare',
    port: 4102,
    stack: ['React', 'Vite', 'TypeScript'],
    summary:
      'Tutto a colpo d’occhio: capitoli colorati, tab in alto e riquadri modulari che separano ogni concetto.',
    features: ['Un capitolo alla volta', 'Un colore per capitolo', 'Indice della sezione'],
  },
  {
    id: '03-focus',
    name: 'Focus',
    short: 'Accessibile',
    port: 4103,
    stack: ['Svelte 5', 'Vite', 'TypeScript'],
    summary:
      'Pensata per dislessia e disgrafia: Atkinson Hyperlegible, righe ampie, testo regolabile e font OpenDyslexic.',
    features: ['Aa: font, dimensione, spaziatura', 'Chiaro / seppia / scuro', 'Percorso a passi'],
  },
  {
    id: '04-quaderno',
    name: 'Quaderno',
    short: 'Cartaceo',
    port: 4104,
    stack: ['Vue 3', 'Vite', 'TypeScript'],
    summary:
      'Un quaderno di carta: pagine con margine colorato, note gialle «In sintesi», linguette per i capitoli e codice su lavagna.',
    features: ['Linguette colorate', 'Schede con ombra', 'Modalità notte'],
  },
  {
    id: '05-officina',
    name: 'Officina',
    short: 'Tecnico',
    port: 4105,
    stack: ['TypeScript', 'Vite', 'Vanilla'],
    summary:
      'Blueprint tecnico: griglie, console di indice, schede con [+] e codice da terminale. Per chi ama il rigore.',
    features: ['Tema notte / giorno', 'Indice a console', 'Zero framework'],
  },
  {
    id: '06-atlante-2',
    name: 'Atlante 2.0',
    short: 'Editoriale rigoroso',
    port: 4106,
    stack: ['Astro', 'TypeScript', 'CSS'],
    summary:
      'La pulizia di Atlante con un tono più serio: palette blu-inchiostro, carte più piatte, testo giustificato con sillabazione e interruttore a bandiera.',
    features: ['Giustificato on/off', 'Capitoli con filetto colorato', 'Tema chiaro / scuro'],
  },
  {
    id: '07-focus-2',
    name: 'Focus 2.0',
    short: 'Accessibile e sobrio',
    port: 4107,
    stack: ['Svelte 5', 'Vite', 'TypeScript'],
    summary:
      'La leggibilità di Focus senza il tono giocoso: accento blu ardesia, forme più nette e una nuova opzione di allineamento giustificato con sillabazione.',
    features: ['Aa: font, testo, spaziatura, allineamento', 'Chiaro / seppia / scuro', 'Percorso a passi'],
  },
  {
    id: '08-officina-2',
    name: 'Officina 2.0',
    short: 'Tecnico rifinito',
    port: 4108,
    stack: ['TypeScript', 'Vite', 'Vanilla'],
    summary:
      'Lo stile tecnico ripulito: griglie più tenui, testo più grande, meno riquadri annidati e più respiro, restando fedele al blueprint notte/giorno.',
    features: ['Meno rumore visivo', 'Testo più leggibile', 'Tema notte / giorno'],
  },
  {
    id: '09-istituto',
    name: 'Istituto',
    short: 'Tecnico-editoriale',
    port: 4109,
    stack: ['React', 'Vite', 'TypeScript'],
    summary:
      'Il blend richiesto: leggibilità serif di Atlante/Focus, rigore di Officina, sezioni in alto e sottosezioni di lato. Tre colonne che usano tutta la larghezza.',
    features: ['Layout largo a 3 colonne', 'Giustificato on/off', 'Schede e indice laterale'],
  },
  {
    id: '10-trattato',
    name: 'Trattato',
    short: 'Tipografico',
    port: 4110,
    stack: ['TypeScript', 'Vite', 'Vanilla'],
    summary:
      'Un libro accademico: serif Source Serif, testo giustificato con sillabazione di default, note, tabelle booktabs e schede in stile LaTeX.',
    features: ['Giustificato di default', 'Tabelle booktabs', 'Testo regolabile A− / A+'],
  },
  {
    id: '11-anfiteatro',
    name: 'Anfiteatro',
    short: 'Ampio orizzonte',
    port: 4111,
    stack: ['TypeScript', 'Vite', 'Vanilla'],
    summary:
      'Nessuna colonna centrale stretta: ogni sezione è una doppia pagina a tutta larghezza, con sintesi e titolo fermi a sinistra e il dettaglio che scorre a destra.',
    features: ['Sezioni a doppia pagina', 'Sintesi sticky a sinistra', 'Giustificato on/off'],
  },
  {
    id: '12-atlante-tecnico',
    name: 'Atlante Tecnico',
    short: 'Tecnico e leggibile',
    port: 4112,
    stack: ['Astro', 'TypeScript', 'CSS'],
    summary:
      'Figlio di Atlante e Officina: stessa architettura editoriale di Atlante, ma con accenti petrolio, etichette monospaziate, superfici piatte e meno decorazione.',
    features: ['Palette petrolio + carta fredda', 'Meno decorazione, più struttura', 'Giustificato on/off'],
  },
  {
    id: '13-officina-editoriale',
    name: 'Officina Editoriale',
    short: 'Tecnica, su carta',
    port: 4113,
    stack: ['TypeScript', 'Vite', 'Vanilla'],
    summary:
      'Figlio di Officina e Atlante: la struttura tecnica di Officina (indice laterale, schede, [+] approfondimenti) su carta editoriale chiara, con Newsreader e Manrope.',
    features: ['Default carta chiara', 'Niente griglia di sfondo', 'Leggibilità serif'],
  },
  {
    id: '14-notturno',
    name: 'Notturno',
    short: 'Atlante in notturna',
    port: 4114,
    stack: ['Astro', 'TypeScript', 'CSS'],
    summary:
      'Figlio di Atlante e Officina in versione notturna: inchiostro blu-verde, accenti petrolio e rame, lettura serif calda e la pulizia editoriale di Atlante.',
    features: ['Notturno di default', 'Accenti petrolio e rame', 'Giustificato on/off'],
  },
  {
    id: '15-atlante-fullscreen',
    name: 'Atlante Fullscreen',
    short: 'Schermo intero',
    port: 4115,
    stack: ['Astro', 'TypeScript', 'CSS'],
    summary:
      'Atlante a tutto schermo: indice a sinistra, capitolo largo, «In sintesi» su due colonne e sottosezioni in card affiancate a 2–3 colonne. Nessuna colonna centrale stretta.',
    features: ['Schede in 2–3 colonne', 'Sintesi para + punti affiancati', 'Giustificato on/off'],
  },
  {
    id: '16-officina-fullscreen',
    name: 'Officina Fullscreen',
    short: 'Schermo intero',
    port: 4116,
    stack: ['TypeScript', 'Vite', 'Vanilla'],
    summary:
      'Officina 2.0 a tutto schermo: indice laterale, sezioni senza scatola esterna e gruppi in card affiancate a 2–3 colonne. Concetti separati, zero spreco di spazio.',
    features: ['Gruppi in 2–3 colonne', 'Solo una scatola per concetto', 'Tema notte / giorno'],
  },
  {
    id: '17-officina-3',
    name: 'Officina 3.0',
    short: 'Tecnico essenziale',
    port: 4117,
    stack: ['TypeScript', 'Vite', 'Vanilla'],
    summary:
      'Officina Fullscreen portata al minimo rumore: indice più grande e arioso, sottosezioni richiudibili, approfondimenti senza etichetta ridondante, niente «Torna su» e controlli di lettura facilitata in stile Focus.',
    features: ['Indice ampio e spaziato', 'Sottosezioni richiudibili', 'Lettura facilitata (tema, font, testo, spaziatura, allineamento)'],
  },
  {
    id: '18-officina-mappa',
    name: 'Officina Mappa',
    short: 'Mappa concettuale',
    port: 4118,
    stack: ['TypeScript', 'Vite', 'Vanilla'],
    summary:
      'Stessa impostazione fullscreen di Officina 3.0, ma sotto ogni sezione compare una mappa concettuale a fiore: nodi tematici, rami e sottotemi espandibili con il riassunto. Per ora pronta la mappa di Python idiomatico.',
    features: ['Mappa a fiore per sezione', 'Nodi espandibili con riassunto', 'Lettura facilitata inclusa'],
  },
  {
    id: '19-officina-dashboard',
    name: 'Officina Dashboard',
    short: 'Dashboard main site',
    port: 4119,
    stack: ['TypeScript', 'Vite', 'Vanilla'],
    summary:
      'La dashboard del sito principale (didattica.mattia-marini.com) ridisegnata con il look di Officina 3.0: hero con schema, card per Prime/Seconde/Olimpiadi, archivio Materiale, area riservata e pagine slide con schede, TOC, difficoltà e tag.',
    features: ['Look Officina 3.0 + lettura facilitata', 'Dashboard, sezioni e slide', 'Area riservata con validazione codice'],
  },
];

const OPTION_META = OPTIONS.map(({ id, name, short, port, stack, summary, features }) => ({
  id,
  name,
  short,
  port,
  stack,
  summary,
  features,
}));

function commandExists(command) {
  const result = spawnSync(command, ['--version'], { stdio: 'ignore' });
  return result.status === 0;
}

const packageManager = commandExists('bun') ? 'bun' : 'npm';

function runSync(command, args, cwd) {
  console.log(`\n$ ${command} ${args.join(' ')}  (${path.relative(optionsDir, cwd) || '.'})`);
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', env: process.env });
  if (result.status !== 0) {
    throw new Error(`Command failed: ${command} ${args.join(' ')}`);
  }
}

function prepare() {
  const builder = path.join(optionsDir, 'scripts/build-content.mjs');

  if (!fs.existsSync(path.join(dispenseDir, 'node_modules', 'unified'))) {
    runSync(packageManager, ['install'], dispenseDir);
  }

  // Rebuild the shared JSON and copy it (plus images) into each variant.
  runSync(process.execPath, [builder], dispenseDir);

  for (const option of OPTIONS) {
    const dir = path.join(optionsDir, option.id);
    if (!fs.existsSync(path.join(dir, 'node_modules'))) {
      runSync(packageManager, ['install'], dir);
    }
  }
}

const children = new Map();
const logs = new Map();
const childrenExited = new Set();

function startOption(option) {
  const dir = path.join(optionsDir, option.id);
  logs.set(option.id, []);
  const child = spawn(packageManager, ['run', 'dev'], {
    cwd: dir,
    // Astro 7 auto-backgrounds itself when it detects an AI agent/CI context;
    // ASTRO_DEV_BACKGROUND=1 keeps it in the foreground so we can stop it.
    env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1', ASTRO_DEV_BACKGROUND: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  children.set(option.id, child);
  const prefix = option.name.padEnd(20);

  const handleLine = (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const history = logs.get(option.id);
    history.push(trimmed);
    if (history.length > 80) history.shift();
    if (process.env.SHOWCASE_VERBOSE === '1') {
      console.log(`[${prefix}] ${trimmed}`);
    }
  };

  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  let stdoutBuffer = '';
  let stderrBuffer = '';
  child.stdout.on('data', (chunk) => {
    stdoutBuffer += chunk;
    const lines = stdoutBuffer.split(/\r?\n/);
    stdoutBuffer = lines.pop() ?? '';
    lines.forEach(handleLine);
  });
  child.stderr.on('data', (chunk) => {
    stderrBuffer += chunk;
    const lines = stderrBuffer.split(/\r?\n/);
    stderrBuffer = lines.pop() ?? '';
    lines.forEach(handleLine);
  });

  child.on('exit', (code, signal) => {
    childrenExited.add(option.id);
    if (!shuttingDown) {
      console.warn(`\n[${prefix}] processo terminato (${signal ?? `exit ${code}`})`);
      const history = logs.get(option.id) ?? [];
      if (history.length > 0) {
        console.warn(history.slice(-8).map((l) => `  [${prefix}] ${l}`).join('\n'));
      }
    }
  });

  child.on('error', (error) => {
    console.error(`[${prefix}] impossibile avviare il server:`, error.message);
  });
}

let shuttingDown = false;

function shutdown(signal = 'SIGINT') {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n\nChiusura di tutte le edizioni (${signal})...`);
  for (const [id, child] of children) {
    if (!childrenExited.has(id)) {
      try {
        child.kill('SIGTERM');
      } catch {
        // ignore
      }
    }
  }
  const forceKill = setTimeout(() => {
    for (const [id, child] of children) {
      if (!childrenExited.has(id)) {
        try {
          child.kill('SIGKILL');
        } catch {
          // ignore
        }
      }
    }
    process.exit(0);
  }, 2500);
  forceKill.unref();
  server.closeAllConnections?.();
  server.close(() => {
    // Wait briefly for dev servers to release their ports.
    setTimeout(() => process.exit(0), 300);
  });
}

async function isUp(port) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/`, {
      signal: AbortSignal.timeout(900),
      redirect: 'manual',
    });
    return response.status < 500;
  } catch {
    return false;
  }
}

let statusCache = { at: 0, value: null };

async function getStatus() {
  const now = Date.now();
  if (statusCache.value && now - statusCache.at < 600) return statusCache.value;
  const results = await Promise.all(
    OPTIONS.map(async (option) => ({
      id: option.id,
      port: option.port,
      online: await isUp(option.port),
    })),
  );
  const value = { options: results };
  statusCache = { at: now, value };
  return value;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
};

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', `http://localhost:${ORCHESTRATOR_PORT}`);

  if (url.pathname === '/api/status') {
    try {
      const payload = await getStatus();
      response.writeHead(200, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      });
      response.end(JSON.stringify({ orchestrator: true, options: payload.options, meta: OPTION_META }));
    } catch (error) {
      response.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify({ error: String(error) }));
    }
    return;
  }

  const relative = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
  const filePath = path.resolve(publicDir, relative);
  if (!filePath.startsWith(publicDir + path.sep) && filePath !== path.join(publicDir, 'index.html')) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }
    const type = MIME[path.extname(filePath)] ?? 'application/octet-stream';
    response.writeHead(200, {
      'content-type': type,
      'cache-control': 'no-store',
    });
    response.end(data);
  });
});

async function waitUntilReady(timeoutMs = 45000) {
  const started = Date.now();
  const ready = new Set();
  while (Date.now() - started < timeoutMs) {
    const checks = await Promise.all(
      OPTIONS.map(async (option) => ({ option, online: await isUp(option.port) })),
    );
    let allReady = true;
    for (const { option, online } of checks) {
      if (online && !ready.has(option.id)) {
        ready.add(option.id);
        console.log(`  ✓ ${option.name.padEnd(20)} pronta su http://localhost:${option.port}/`);
      }
      if (!online) allReady = false;
    }
    if (allReady) return true;
    await new Promise((resolve) => setTimeout(resolve, 350));
  }
  return false;
}

function tryOpen(url) {
  const command = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  try {
    spawn(command, args, { stdio: 'ignore', detached: true }).unref();
  } catch {
    // Opening a browser is best-effort only.
  }
}

async function main() {
  console.log('╭───────────────────────────────────────────────────────────╮');
  console.log('│ Marini didattica · Showcase delle 18 edizioni + dashboard │');
  console.log('╰───────────────────────────────────────────────────────────╯');

  prepare();

  console.log('\nAvvio delle diciotto edizioni e della dashboard...');
  for (const option of OPTIONS) startOption(option);

  await new Promise((resolve) => server.listen(ORCHESTRATOR_PORT, '0.0.0.0', resolve));
  console.log(`\nGalleria: http://localhost:${ORCHESTRATOR_PORT}/\n`);

  const allReady = await waitUntilReady();
  if (allReady) {
    console.log('\nTutte le edizioni sono online. Apri la galleria per confrontarle.');
    console.log('Premi Ctrl+C per chiudere tutto.\n');
    if (openBrowser) tryOpen(`http://localhost:${ORCHESTRATOR_PORT}/`);
  } else {
    console.log('\nAlcune edizioni non hanno risposto in tempo; la galleria mostra lo stato in tempo reale.');
    console.log('Premi Ctrl+C per chiudere tutto.\n');
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

main().catch((error) => {
  console.error(error);
  shutdown('error');
});
