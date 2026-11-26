
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

// Pruebas locales de rendimiento y disponibilidad de FixTrack.
// No modifica ni elimina reportes.

const BASE = (process.env.FIXTRACK_BASE || 'http://127.0.0.1:3000').replace(/\/$/, '');
const EMAIL = process.env.FIXTRACK_EMAIL;
const PASSWORD = process.env.FIXTRACK_PASSWORD;

const args = process.argv.slice(2);
const minsArg = args.find(x => x.startsWith('--minutes='));
const minutes = minsArg ? Number(minsArg.split('=')[1]) : 3;

if (!EMAIL || !PASSWORD) {
  console.error('Faltan FIXTRACK_EMAIL y FIXTRACK_PASSWORD.');
  process.exit(1);
}

if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 60) {
  console.error('Usa --minutes=3 (de 0.1 a 60).');
  process.exit(1);
}

const stamp = new Date().toISOString();
const records = [];

const say = s => {
  console.log(s);
  records.push(s);
};

const cookiePart = res => {
  const header = res.headers.get('set-cookie');
  return header ? header.split(';')[0] : null;
};

const sample = async (url, cookie) => {
  const start = performance.now();

  try {
    const res = await fetch(`${BASE}${url}`, {
      headers: {
        cookie,
        accept: 'application/json'
      },
      signal: AbortSignal.timeout(7000)
    });

    await res.arrayBuffer();

    return {
      ok: res.ok,
      ms: performance.now() - start,
      status: res.status
    };
  } catch (err) {
    return {
      ok: false,
      ms: performance.now() - start,
      status: 'error: ' + err.message
    };
  }
};

const percentile95 = arr => {
  if (!arr.length) return null;

  const sorted = arr.toSorted((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.95) - 1];
};

const fmt = n =>
  n == null ? 'no disponible' : `${n.toFixed(1)} ms`;

try {
  say('FIXTRACK - VERIFICACION RNF EN ENTORNO LOCAL');
  say(`Fecha de inicio: ${new Date().toLocaleString('es-MX')}`);
  say(`URL: ${BASE}`);
  say('100 consultas por operacion, concurrencia 5.');
  say('Monitoreo local cada 5 segundos.\n');

  // Iniciar sesion
  const initial = await fetch(`${BASE}/api/auth/me`, {
    signal: AbortSignal.timeout(7000)
  });

  if (!initial.ok) {
    throw new Error(`No se pudo obtener CSRF: HTTP ${initial.status}`);
  }

  const { csrfToken } = await initial.json();
  const anonymousCookie = cookiePart(initial);

  if (!csrfToken || !anonymousCookie) {
    throw new Error('No se obtuvo CSRF o cookie de sesion.');
  }

  const login = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-CSRF-Token': csrfToken,
      cookie: anonymousCookie
    },
    body: JSON.stringify({
      email: EMAIL,
      password: PASSWORD
    }),
    signal: AbortSignal.timeout(12000)
  });

  if (!login.ok) {
    throw new Error(`Inicio de sesion fallido: HTTP ${login.status}`);
  }

  const cookie = cookiePart(login);

  if (!cookie) {
    throw new Error('No se recibio cookie de sesion.');
  }

  say('Inicio de sesion: OK\n');

  // Pruebas de rendimiento
  for (const url of ['/api/reports', '/api/reports/stats']) {
    const warmup = await sample(url, cookie);

    if (!warmup.ok) {
      throw new Error(`Consulta inicial fallida: ${url}`);
    }

    const observations = new Array(100);
    let next = 0;

    const workers = Array.from({ length: 5 }, async () => {
      for (;;) {
        const i = next++;

        if (i >= observations.length) return;

        observations[i] = await sample(url, cookie);
      }
    });

    await Promise.all(workers);

    const good = observations.filter(v => v.ok);
    const p95 = percentile95(good.map(v => v.ms));

    say(`Operacion: ${url}`);
    say(`Respuestas correctas: ${good.length}/100`);
    say(`Tiempo P95: ${fmt(p95)}`);

    const cumple = good.length === 100 && p95 < 2000;

    say(`Meta P95 menor a 2 segundos: ${
      cumple ? 'CUMPLE EN PRUEBA LOCAL' : 'NO CUMPLE / NO CONCLUYENTE'
    }\n`);
  }

  // Prueba de disponibilidad
  const end = performance.now() + minutes * 60_000;
  const results = [];

  say(`Monitoreo local durante ${minutes} minutos:`);

  while (performance.now() < end) {
    results.push(await sample('/api/reports/stats', cookie));

    const remaining = end - performance.now();

    if (remaining > 0) {
      await new Promise(resolve =>
        setTimeout(resolve, Math.min(5000, remaining))
      );
    }
  }

  const successes = results.filter(v => v.ok).length;
  const percent = 100 * successes / results.length;

  say(`Respuestas disponibles: ${successes}/${results.length}`);
  say(`Disponibilidad observada: ${percent.toFixed(2)} %`);

  say(`Meta >= 99% en ventana local: ${
    percent >= 99 ? 'CUMPLE' : 'NO CUMPLE'
  }`);

  say('La prueba no demuestra disponibilidad sostenida en produccion.');
  say(`\nFecha de fin: ${new Date().toLocaleString('es-MX')}`);

} catch (err) {
  say('ERROR: ' + err.message);
  process.exitCode = 1;

} finally {
  const dir = path.resolve('evidencias');

  fs.mkdirSync(dir, { recursive: true });

  const filename = path.join(
    dir,
    `rnf-${stamp.replaceAll(':', '-').replaceAll('.', '-')}.txt`
  );

  fs.writeFileSync(filename, records.join('\n') + '\n', 'utf8');

  console.log(`\nResultado guardado en: ${filename}`);
}
