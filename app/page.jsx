"use client";

import { useEffect, useMemo, useState } from "react";

const CASAS = [
	{
		signo: "Áries",
		simbolo: "♈",
		descricao: "Constelação cardeal de fogo",
		pontos: [
			[18, 58],
			[48, 48],
			[72, 50],
			[98, 38],
		],
		linhas: [
			[0, 1],
			[1, 2],
			[2, 3],
		],
	},
	{
		signo: "Touro",
		simbolo: "♉",
		descricao: "Constelação fixa de terra",
		pontos: [
			[55, 56],
			[38, 38],
			[20, 22],
			[74, 40],
			[94, 22],
			[42, 72],
			[66, 74],
		],
		linhas: [
			[0, 1],
			[1, 2],
			[0, 3],
			[3, 4],
			[0, 5],
			[0, 6],
		],
	},
	{
		signo: "Gêmeos",
		simbolo: "♊",
		descricao: "Constelação mutável de ar",
		pontos: [
			[35, 16],
			[38, 44],
			[30, 74],
			[52, 72],
			[72, 16],
			[68, 44],
			[62, 74],
			[84, 72],
		],
		linhas: [
			[0, 1],
			[1, 2],
			[1, 3],
			[1, 5],
			[4, 5],
			[5, 6],
			[5, 7],
		],
	},
	{
		signo: "Câncer",
		simbolo: "♋",
		descricao: "Constelação cardeal de água",
		pontos: [
			[58, 22],
			[52, 50],
			[28, 68],
			[78, 72],
		],
		linhas: [
			[0, 1],
			[1, 2],
			[1, 3],
		],
	},
	{
		signo: "Leão",
		simbolo: "♌",
		descricao: "Constelação fixa de fogo",
		pontos: [
			[26, 24],
			[34, 40],
			[48, 46],
			[45, 64],
			[33, 75],
			[82, 52],
			[97, 70],
		],
		linhas: [
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 4],
			[2, 5],
			[5, 6],
			[4, 6],
		],
	},
	{
		signo: "Virgem",
		simbolo: "♍",
		descricao: "Constelação mutável de terra",
		pontos: [
			[16, 30],
			[34, 40],
			[52, 36],
			[60, 56],
			[80, 60],
			[95, 44],
		],
		linhas: [
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 4],
			[4, 5],
		],
	},
	{
		signo: "Libra",
		simbolo: "♎",
		descricao: "Constelação cardeal de ar",
		pontos: [
			[52, 20],
			[24, 50],
			[78, 50],
			[34, 76],
			[70, 76],
		],
		linhas: [
			[0, 1],
			[0, 2],
			[1, 2],
			[1, 3],
			[2, 4],
		],
	},
	{
		signo: "Escorpião",
		simbolo: "♏",
		descricao: "Constelação fixa de água",
		pontos: [
			[18, 22],
			[30, 30],
			[44, 34],
			[56, 42],
			[64, 56],
			[60, 72],
			[74, 78],
			[84, 68],
		],
		linhas: [
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 4],
			[4, 5],
			[5, 6],
			[6, 7],
		],
	},
	{
		signo: "Sagitário",
		simbolo: "♐",
		descricao: "Constelação mutável de fogo",
		pontos: [
			[35, 46],
			[35, 66],
			[65, 66],
			[65, 46],
			[50, 30],
			[82, 56],
			[18, 56],
		],
		linhas: [
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 0],
			[0, 4],
			[3, 4],
			[3, 5],
			[0, 6],
		],
	},
	{
		signo: "Capricórnio",
		simbolo: "♑",
		descricao: "Constelação cardeal de terra",
		pontos: [
			[18, 42],
			[55, 74],
			[80, 28],
			[96, 48],
		],
		linhas: [
			[0, 1],
			[1, 2],
			[2, 0],
			[2, 3],
		],
	},
	{
		signo: "Aquário",
		simbolo: "♒",
		descricao: "Constelação fixa de ar",
		pontos: [
			[16, 34],
			[35, 50],
			[26, 70],
			[50, 54],
			[70, 70],
			[62, 46],
			[88, 38],
		],
		linhas: [
			[0, 1],
			[1, 2],
			[1, 3],
			[3, 4],
			[3, 5],
			[5, 6],
		],
	},
	{
		signo: "Peixes",
		simbolo: "♓",
		descricao: "Constelação mutável de água",
		pontos: [
			[16, 30],
			[38, 44],
			[55, 56],
			[74, 44],
			[96, 30],
		],
		linhas: [
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 4],
		],
	},
];

const STATUS_LABELS = {
	ativo: "Ativo",
	manutencao: "Em manutenção",
	pausado: "Pausado",
};

function normalizarUrl(url) {
	const limpa = String(url || "").trim();
	if (!limpa) return "";
	return /^https?:\/\//i.test(limpa) ? limpa : `https://${limpa}`;
}

function planilhaParaDados(planilha) {
	return planilha.reduce((acc, linha) => {
		acc[linha.constelacao] = {
			nome: (linha.nome || "").trim(),
			area: (linha.area || "").trim(),
			url: normalizarUrl(linha.url || ""),
			status: linha.status || "ativo",
		};
		return acc;
	}, {});
}

function Constelacao({ casa }) {
	return (
		<svg
			className="constel"
			viewBox="0 0 120 90"
			preserveAspectRatio="xMidYMid meet"
			aria-hidden="true"
		>
			<g>
				{casa.linhas.map(([a, b], index) => {
					const p1 = casa.pontos[a];
					const p2 = casa.pontos[b];
					return (
						<line key={index} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} />
					);
				})}
			</g>
			<g>
				{casa.pontos.map(([x, y], index) => (
					<circle
						key={index}
						cx={x}
						cy={y}
						r={index === 0 ? 2.7 : 1.8}
						style={{ "--t": `${(1.8 + (index % 4) * 0.45).toFixed(1)}s` }}
					/>
				))}
			</g>
		</svg>
	);
}

export default function Home() {
	const [dados, setDados] = useState({});
	const [busca, setBusca] = useState("");
	const [erro, setErro] = useState("");
	const [carregando, setCarregando] = useState(true);

	const estrelas = useMemo(
		() =>
			Array.from({ length: 100 }, (_, index) => ({
				id: index,
				size: Math.random() * 2 + 0.45,
				left: Math.random() * 100,
				top: Math.random() * 100,
				dur: Math.random() * 3 + 1.8,
			})),
		[],
	);

	const casasPermitidas = CASAS;
	const termo = busca.toLowerCase().trim();
	const casasFiltradas = casasPermitidas.filter((casa) => {
		const item = dados[casa.signo] || {};
		return `${casa.signo} ${casa.descricao} ${item.nome || ""} ${item.area || ""}`
			.toLowerCase()
			.includes(termo);
	});
	const ativos = casasPermitidas.filter((casa) =>
		dados[casa.signo]?.url?.trim(),
	).length;

	async function carregarDashboards() {
		setCarregando(true);
		setErro("");
		try {
			const resposta = await fetch("/api/dashboards", { cache: "no-store" });
			if (!resposta.ok) {
				throw new Error("Não foi possível carregar os dashboards.");
			}
			setDados(planilhaParaDados(await resposta.json()));
		} catch (error) {
			setErro(error.message);
		} finally {
			setCarregando(false);
		}
	}

	useEffect(() => {
		carregarDashboards();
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
							"--dur": `${estrela.dur}s`,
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
							<h2>Repositório público das constelações</h2>
							<p>
								Consulte os dashboards disponíveis sem necessidade de login ou
								email corporativo.
							</p>
						</div>
					</header>

					<div className="toolbar">
						<div className="search-wrap">
							<input
								value={busca}
								onChange={(event) => setBusca(event.target.value)}
								type="search"
								placeholder="Buscar por constelação, head ou área..."
							/>
						</div>
						<span className="counter">
							<b>{ativos}</b> / {casasPermitidas.length} dashboards visíveis
						</span>
					</div>

					<div className="content">
						<div className="section-head">
							<h3>Dashboards disponíveis</h3>
							<p>Você pode visualizar todos os dashboards sem autenticação.</p>
						</div>

						{erro ? <div className="alerta">{erro}</div> : null}
						{carregando ? <div className="alerta">Carregando...</div> : null}

						<section
							className="grade grade-flat"
							aria-label="Dashboards por constelação"
						>
							{casasFiltradas.map((casa) => {
								const item = dados[casa.signo] || {};
								const temUrl = Boolean(item.url?.trim());
								const status = item.status || (temUrl ? "ativo" : "pausado");

								return (
									<article
										className={`card ${temUrl ? "" : "vazio"}`}
										key={casa.signo}
									>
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
												<span
													className={`status-dot ${status}`}
													title={STATUS_LABELS[status]}
												/>
											</div>
											<div className="meta">
												{item.nome ? (
													<div className="head-nome">{item.nome}</div>
												) : null}
												{item.area ? (
													<div className="head-area">{item.area}</div>
												) : null}
												<div className={`status-pill ${status}`}>
													{STATUS_LABELS[status]}
												</div>
												{!item.nome && !item.area ? (
													<div className="placeholder">
														Nenhum dashboard atribuído ainda.
													</div>
												) : null}
											</div>
											<div className="card-actions">
												{temUrl ? (
													<a
														className="btn btn-abrir"
														href={item.url}
														target="_blank"
														rel="noopener noreferrer"
													>
														Abrir dashboard
													</a>
												) : (
													<span className="btn btn-abrir off">Sem link</span>
												)}
											</div>
										</div>
									</article>
								);
							})}
						</section>
					</div>
				</section>
			</main>
		</>
	);
}
