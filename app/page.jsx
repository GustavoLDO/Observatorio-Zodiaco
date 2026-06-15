'use client';

import { useEffect, useMemo, useState } from 'react';

const CASAS = [
  { signo: 'Áries', simbolo: '♈', descricao: 'Constelação cardeal de fogo', pontos: [[18, 58], [48, 48], [72, 50], [98, 38]], linhas: [[0, 1], [1, 2], [2, 3]] },
  { signo: 'Touro', simbolo: '♉', descricao: 'Constelação fixa de terra', pontos: [[55, 56], [38, 38], [20, 22], [74, 40], [94, 22], [42, 72], [66, 74]], linhas: [[0, 1], [1, 2], [0, 3], [3, 4], [0, 5], [0, 6]] },
  { signo: 'Gêmeos', simbolo: '♊', descricao: 'Constelação mutável de ar', pontos: [[35, 16], [38, 44], [30, 74], [52, 72], [72, 16], [68, 44], [62, 74], [84, 72]], linhas: [[0, 1], [1, 2], [1, 3], [1, 5], [4, 5], [5, 6], [5, 7]] },
  { signo: 'Câncer', simbolo: '♋', descricao: 'Constelação cardeal de água', pontos: [[58, 22], [52, 50], [28, 68], [78, 72]], linhas: [[0, 1], [1, 2], [1, 3]] },
  { signo: 'Leão', simbolo: '♌', descricao: 'Constelação fixa de fogo', pontos: [[26, 24], [34, 40], [48, 46], [45, 64], [33, 75], [82, 52], [97, 70]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [4, 6]] },
  { signo: 'Virgem', simbolo: '♍', descricao: 'Constelação mutável de terra', pontos: [[16, 30], [34, 40], [52, 36], [60, 56], [80, 60], [95, 44]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
  { signo: 'Libra', simbolo: '♎', descricao: 'Constelação cardeal de ar', pontos: [[52, 20], [24, 50], [78, 50], [34, 76], [70, 76]], linhas: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4]] },
  { signo: 'Escorpião', simbolo: '♏', descricao: 'Constelação fixa de água', pontos: [[18, 22], [30, 30], [44, 34], [56, 42], [64, 56], [60, 72], [74, 78], [84, 68]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]] },
  { signo: 'Sagitário', simbolo: '♐', descricao: 'Constelação mutável de fogo', pontos: [[35, 46], [35, 66], [65, 66], [65, 46], [50, 30], [82, 56], [18, 56]], linhas: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [3, 4], [3, 5], [0, 6]] },
  { signo: 'Capricórnio', simbolo: '♑', descricao: 'Constelação cardeal de terra', pontos: [[18, 42], [55, 74], [80, 28], [96, 48]], linhas: [[0, 1], [1, 2], [2, 0], [2, 3]] },
  { signo: 'Aquário', simbolo: '♒', descricao: 'Constelação fixa de ar', pontos: [[16, 34], [35, 50], [26, 70], [50, 54], [70, 70], [62, 46], [88, 38]], linhas: [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [5, 6]] },
  { signo: 'Peixes', simbolo: '♓', descricao: 'Constelação mutável de água', pontos: [[16, 30], [38, 44], [55, 56], [74, 44], [96, 30]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4]] },
];

const STATUS_LABELS = {
  ativo: 'Ativo',
  manutencao: 'Em manutenção',
  pausado: 'Pausado',
};

function normalizarUrl(url) {
  const limpa = String(url || '').trim();
  if (!limpa) return '';
  return /^https?:\/\//i.test(limpa) ? limpa : `https://${limpa}`;
}

function formatarNomeSessao(user) {
  const nome = String(user?.name || '').trim();
  if (nome.includes(' ')) return nome;

  const email = String(user?.email || '');
  const localPart = email.split('@')[0];
  const compactName = String(user?.name || localPart)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const nomesConhecidos = {
    gustavooliveira: 'Gustavo Oliveira',
    lucasnoronha: 'Lucas Noronha',
    bernadoteles: 'Bernado Teles',
    arturpc: 'Artur Pc',
    fernanda: 'Fernanda',
    evelyn: 'Evelyn',
  };

  if (nomesConhecidos[compactName]) return nomesConhecidos[compactName];

  if (localPart.includes('.')) {
    return localPart
      .split('.')
      .filter(Boolean)
      .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1).toLowerCase())
      .join(' ');
  }

  const match = nome.match(/^([A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+)([A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+)$/);
  if (match) return `${match[1]} ${match[2]}`;

  return nome
    .split(/[._\-\s]+/)
    .filter(Boolean)
    .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1).toLowerCase())
    .join(' ');
}

function planilhaParaDados(planilha) {
  return planilha.reduce((acc, linha) => {
    acc[linha.constelacao] = {
      nome: (linha.nome || '').trim(),
      area: (linha.area || '').trim(),
      url: normalizarUrl(linha.url || ''),
      status: linha.status || 'ativo',
    };
    return acc;
  }, {});
}

function dadosParaPlanilha(dados) {
  return CASAS.map((casa) => {
    const item = dados[casa.signo] || {};
    return {
      constelacao: casa.signo,
      nome: item.nome || '',
      area: item.area || '',
      url: item.url || '',
      status: item.status || 'ativo',
    };
  });
}

function Constelacao({ casa }) {
  return (
    <svg className="constel" viewBox="0 0 120 90" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g>
        {casa.linhas.map(([a, b], index) => {
          const p1 = casa.pontos[a];
          const p2 = casa.pontos[b];
          return <line key={index} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} />;
        })}
      </g>
      <g>
        {casa.pontos.map(([x, y], index) => (
          <circle key={index} cx={x} cy={y} r={index === 0 ? 2.7 : 1.8} style={{ '--t': `${(1.8 + (index % 4) * 0.45).toFixed(1)}s` }} />
        ))}
      </g>
    </svg>
  );
}

export default function Home() {
  const [user, setUser] = useState(null);
  const [login, setLogin] = useState({ email: '' });
  const [dados, setDados] = useState({});
  const [busca, setBusca] = useState('');
  const [editando, setEditando] = useState(null);
  const [form, setForm] = useState({ nome: '', area: '', url: '', status: 'ativo' });
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);

  const estrelas = useMemo(
    () => Array.from({ length: 100 }, (_, index) => ({
      id: index,
      size: Math.random() * 2 + 0.45,
      left: Math.random() * 100,
      top: Math.random() * 100,
      dur: Math.random() * 3 + 1.8,
    })),
    [],
  );

  const podeEditar = user?.role === 'editor';
  const casasPermitidas = user ? CASAS : [];

  const termo = busca.toLowerCase().trim();
  const casasFiltradas = casasPermitidas.filter((casa) => {
    const item = dados[casa.signo] || {};
    return `${casa.signo} ${casa.descricao} ${item.nome || ''} ${item.area || ''}`.toLowerCase().includes(termo);
  });

  const ativos = casasPermitidas.filter((casa) => dados[casa.signo]?.url?.trim()).length;

  async function carregarSessao() {
    setCarregando(true);
    setErro('');
    try {
      const resposta = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!resposta.ok) {
        setUser(null);
        setDados({});
        return;
      }
      const payload = await resposta.json();
      setUser(payload.user);
      await carregarDashboards();
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  async function carregarDashboards() {
    const resposta = await fetch('/api/dashboards', { cache: 'no-store' });
    if (!resposta.ok) throw new Error('Não foi possível carregar os dashboards.');
    setDados(planilhaParaDados(await resposta.json()));
  }

  async function fazerLogin(event) {
    event.preventDefault();
    setErro('');
    try {
      const resposta = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: login.email }),
      });

      if (!resposta.ok) {
        const payload = await resposta.json();
        throw new Error(payload.error || 'Login inválido.');
      }

      const payload = await resposta.json();
      setUser(payload.user);
      setLogin({ email: '' });
      await carregarDashboards();
    } catch (error) {
      setErro(error.message);
    }
  }

  async function sair() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setDados({});
    setBusca('');
  }

  async function salvarDashboards(proximosDados) {
    const resposta = await fetch('/api/dashboards', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosParaPlanilha(proximosDados)),
    });
    if (!resposta.ok) {
      const payload = await resposta.json();
      throw new Error(payload.error || 'Não foi possível salvar os dashboards.');
    }
    setDados(planilhaParaDados(await resposta.json()));
  }

  function abrirModal(casa) {
    const item = dados[casa.signo] || {};
    setEditando(casa);
    setForm({ nome: item.nome || '', area: item.area || '', url: item.url || '', status: item.status || 'ativo' });
    setErro('');
  }

  function fecharModal() {
    setEditando(null);
    setForm({ nome: '', area: '', url: '', status: 'ativo' });
  }

  async function salvarAtual() {
    if (!editando) return;
    const proximosDados = {
      ...dados,
      [editando.signo]: {
        nome: form.nome.trim(),
        area: form.area.trim(),
        url: normalizarUrl(form.url),
        status: form.status || 'ativo',
      },
    };

    try {
      await salvarDashboards(proximosDados);
      fecharModal();
    } catch (error) {
      setErro(error.message);
    }
  }

  async function limparAtual() {
    if (!editando) return;
    const proximosDados = {
      ...dados,
      [editando.signo]: { nome: '', area: '', url: '', status: 'pausado' },
    };

    try {
      await salvarDashboards(proximosDados);
      fecharModal();
    } catch (error) {
      setErro(error.message);
    }
  }

  useEffect(() => {
    carregarSessao();
  }, []);

  return (
    <>
      <div className="estrelas" aria-hidden="true">
        {estrelas.map((estrela) => (
          <span
            key={estrela.id}
            className="estrela"
            style={{
              width: estrela.size,
              height: estrela.size,
              left: `${estrela.left}%`,
              top: `${estrela.top}%`,
              '--dur': `${estrela.dur}s`,
            }}
          />
        ))}
      </div>
      <div className="space-ring" aria-hidden="true" />

      <main className="shell">
        <section className="workspace">
          <header className="hero hero-flat">
            <div>
              <div className="eyebrow">Observatório Zodíaco</div>
              <h2>Repositório protegido das constelações</h2>
              <p>Apenas pessoas autorizadas acessam o repositório. Editores podem alterar dashboards; visualizadores acessam somente leitura.</p>
            </div>
            <div className="session-card">
              {user ? (
                <>
                  <span className="label">Sessão ativa</span>
                  <strong>{formatarNomeSessao(user)}</strong>
                  <p>{podeEditar ? 'Editor · visualiza e edita' : 'Visualizador · somente leiturkhjha'}</p>
                  <button className="btn btn-cancelar" type="button" onClick={sair}>Sair</button>
                </>
              ) : (
                <form onSubmit={fazerLogin}>
                  <span className="label">Login</span>
                  <input type="email" value={login.email} onChange={(event) => setLogin({ ...login, email: event.target.value })} placeholder="email@superinfoproducts.com" />
                  <button className="btn btn-salvar" type="submit">Entrar</button>
                </form>
              )}
            </div>
          </header>

          {user ? (
            <>
              <div className="toolbar">
                <div className="search-wrap">
                  <input value={busca} onChange={(event) => setBusca(event.target.value)} type="search" placeholder="Buscar por constelação, head ou área..." />
                </div>
                <span className="counter">
                  <b>{ativos}</b> / {casasPermitidas.length} dashboards visíveis
                </span>
              </div>

              <div className="content">
                <div className="section-head">
                  <h3>Dashboards autorizados</h3>
                  <p>{podeEditar ? 'Você pode visualizar e editar todos os dashboards.' : 'Você pode visualizar todos os dashboards, sem editar.'}</p>
                </div>

                {erro ? <div className="alerta">{erro}</div> : null}
                {carregando ? <div className="alerta">Carregando...</div> : null}

                <section className="grade grade-flat" aria-label="Dashboards por constelação">
                  {casasFiltradas.map((casa) => {
                    const item = dados[casa.signo] || {};
                    const temUrl = Boolean(item.url?.trim());
                    const status = item.status || (temUrl ? 'ativo' : 'pausado');

                    return (
                      <article className={`card ${temUrl ? '' : 'vazio'}`} key={casa.signo}>
                        <div className="card-map">
                          <Constelacao casa={casa} />
                          <span className="glyph">{casa.simbolo}</span>
                        </div>
                        <div className="card-body">
                          <div className="card-top">
                            <div>
                              <div className="slot">Constelação</div>
                              <div className="signo">{casa.signo}</div>
                              <div className="descricao">{casa.descricao}</div>
                            </div>
                            <span className={`status-dot ${status}`} title={STATUS_LABELS[status]} />
                          </div>
                          <div className="meta">
                            {item.nome ? <div className="head-nome">{item.nome}</div> : null}
                            {item.area ? <div className="head-area">{item.area}</div> : null}
                            <div className={`status-pill ${status}`}>{STATUS_LABELS[status]}</div>
                            {!item.nome && !item.area ? <div className="placeholder">Nenhum dashboard atribuído ainda.</div> : null}
                          </div>
                          <div className="card-actions">
                            {temUrl ? (
                              <a className="btn btn-abrir" href={item.url} target="_blank" rel="noopener noreferrer">Abrir dashboard</a>
                            ) : (
                              <span className="btn btn-abrir off">Sem link</span>
                            )}
                            {podeEditar ? (
                              <button className="btn btn-editar" type="button" onClick={() => abrirModal(casa)} title="Configurar">⚙</button>
                            ) : null}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </section>
              </div>
            </>
          ) : (
            <div className="content">
              {erro ? <div className="alerta">{erro}</div> : null}
              <div className="alerta">Faça login para acessar os dashboards.</div>
            </div>
          )}
        </section>
      </main>

      {editando ? (
        <div className="overlay aberto">
          <div className="modal">
            <h2>Configurar Dashboard</h2>
            <div className="casa-info">{editando.signo} · {editando.descricao}</div>
            <div className="campo">
              <label>Nome do Head</label>
              <input type="text" value={form.nome} onChange={(event) => setForm({ ...form, nome: event.target.value })} placeholder="Ex.: João Silva" />
            </div>
            <div className="campo">
              <label>Área / Departamento</label>
              <input type="text" value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })} placeholder="Ex.: Vendas" />
            </div>
            <div className="campo">
              <label htmlFor="dashboard-url">Link do Dashboard (URL)</label>
              <input id="dashboard-url" type="url" value={form.url} onChange={(event) => setForm({ ...form, url: event.target.value })} placeholder="https://..." />
            </div>
            <div className="campo">
              <label htmlFor="dashboard-status">Status</label>
              <select id="dashboard-status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                <option value="ativo">Ativo</option>
                <option value="manutencao">Em manutenção</option>
                <option value="pausado">Pausado</option>
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn btn-cancelar" type="button" onClick={fecharModal}>Cancelar</button>
              <button className="btn btn-limpar" type="button" onClick={limparAtual}>Limpar</button>
              <button className="btn btn-salvar" type="button" onClick={salvarAtual}>Salvar</button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
