import { promises as fs } from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { canEditDashboard, canSeeDashboard, getCurrentUser } from '../../../lib/auth';

const DATA_FILE = path.join(process.cwd(), 'dashboards.json');

const SIGNOS = [
  'Áries',
  'Touro',
  'Gêmeos',
  'Câncer',
  'Leão',
  'Virgem',
  'Libra',
  'Escorpião',
  'Sagitário',
  'Capricórnio',
  'Aquário',
  'Peixes',
];

function normalizarUrl(url) {
  const limpa = String(url || '').trim();
  if (!limpa) return '';
  return /^https?:\/\//i.test(limpa) ? limpa : `https://${limpa}`;
}

function normalizarStatus(status) {
  const valor = String(status || '').trim().toLowerCase();
  if (['ativo', 'manutencao', 'pausado'].includes(valor)) return valor;
  return 'ativo';
}

function sanitizePlanilha(input) {
  if (!Array.isArray(input)) {
    throw new Error('A planilha deve ser uma lista.');
  }

  return SIGNOS.map((constelacao) => {
    const linha = input.find((item) => item && item.constelacao === constelacao) || {};
    return {
      constelacao,
      nome: String(linha.nome || '').trim(),
      area: String(linha.area || '').trim(),
      url: normalizarUrl(linha.url),
      status: normalizarStatus(linha.status),
    };
  });
}

async function readDashboards() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return sanitizePlanilha(JSON.parse(raw));
  } catch (error) {
    if (error.code === 'ENOENT') {
      const empty = sanitizePlanilha([]);
      await writeDashboards(empty);
      return empty;
    }
    throw error;
  }
}

async function writeDashboards(planilha) {
  const safe = sanitizePlanilha(planilha);
  await fs.writeFile(DATA_FILE, `${JSON.stringify(safe, null, 2)}\n`, 'utf8');
  return safe;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!canSeeDashboard(user)) {
      return NextResponse.json({ error: 'Acesso não autorizado.' }, { status: 401 });
    }

    return NextResponse.json(await readDashboards(), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const user = await getCurrentUser();
    if (!canEditDashboard(user)) {
      return NextResponse.json({ error: 'Apenas editores podem alterar dashboards.' }, { status: 403 });
    }

    const payload = sanitizePlanilha(await request.json());
    return NextResponse.json(await writeDashboards(payload), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
