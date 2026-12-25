import { FormEvent, MouseEvent, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Download, FileText, Layers, MapPin, Search, ShieldCheck } from 'lucide-react';
import Layout from '../Layout';
import TesteModal from '../TesteModal';
import { rota, PLANILHA_PLANTA_URL, PLANILHA_PLANTA_CHAVE, PRODUTOS_APROVACAO } from '../config';
import { enviarFormulario, guardarPendente } from '../formulario';
import VersaoCompleta, { CHAVE_LISTA } from '../situacao/VersaoCompleta';
import LiberarCompleta, { comprou } from '../situacao/LiberarCompleta';
import { CotaDesenho, Desenho, LoteDesenho, anguloLegivel, gerarDxf, legenda, localizar, meioDaCota, montar, recentrar, remontar } from '../situacao/situacao';
import { esquinas, hachuraDoLote, loteRetangular } from '../situacao/esquina';

const RAIOS = [100, 150, 250, 400];
const CHAVE_CADASTRO = 'kp_cadastro_situacao';

function naLista() {
  try { return localStorage.getItem(CHAVE_LISTA) === '1'; } catch { return false; }
}
const metros = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function jaCadastrado() {
  try { return localStorage.getItem(CHAVE_CADASTRO) === '1'; } catch { return false; }
}

/** Prévia em SVG, no mesmo desenho do DXF (norte para cima). */
function Previa({ d, aoClicar, cota, lote }: { d: Desenho; aoClicar?: (dx: number, dy: number) => void; cota?: CotaDesenho; lote?: LoteDesenho }) {
  const ref = useRef<SVGSVGElement>(null);
  const r = d.raio, h = Math.max(2, r / 45);
  const clicar = (ev: MouseEvent<SVGSVGElement>) => {
    const svg = ref.current, m = svg?.getScreenCTM();
    if (!svg || !m || !aoClicar) return;
    const p = svg.createSVGPoint();
    p.x = ev.clientX; p.y = ev.clientY;
    const q = p.matrixTransform(m.inverse());
    if (Math.abs(q.x) > r || Math.abs(q.y) > r) return;
    aoClicar(q.x, -q.y);
  };
  const pts = (lista: { x: number; y: number }[]) => lista.map((p) => `${p.x.toFixed(2)},${(-p.y).toFixed(2)}`).join(' ');
  const rObra = Math.max(4, r / 25), nt = r * 0.09, nb = { x: r - nt * 1.1, y: r - nt * 2.4 };
  return (
    <svg ref={ref} onClick={clicar} className={`situacao-svg${aoClicar ? ' situacao-clicavel' : ''}`} viewBox={`${-r * 1.04} ${-r * 1.04} ${r * 2.08} ${r * 2.08}`} role="img" aria-label="Prévia da planta de situação">
      <defs><clipPath id="moldura"><rect x={-r} y={-r} width={2 * r} height={2 * r} /></clipPath></defs>
      <rect x={-r} y={-r} width={2 * r} height={2 * r} fill="#fff" />
      <g clipPath="url(#moldura)">
        {/* Rua = borda escura (o meio-fio, como sai no DXF) + pista clara por cima */}
        {[...d.vias].sort((a, b) => b.largura - a.largura).map((v, i) => (
          <polyline key={'b' + i} points={pts(v.pontos)} fill="none" stroke="#6f8590" strokeWidth={v.largura + r / 160} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {[...d.vias].sort((a, b) => b.largura - a.largura).map((v, i) => (
          <polyline key={'p' + i} points={pts(v.pontos)} fill="none" stroke="#dfe7eb" strokeWidth={v.largura} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {d.edificacoes.map((e, i) => <polygon key={i} points={pts(e)} fill="#eef2f4" stroke="#8a99a3" strokeWidth={r / 450} />)}
        {d.rotulos.map((t, i) => (
          <text key={i} x={t.ponto.x} y={-t.ponto.y} fontSize={h} textAnchor="middle" dominantBaseline="middle" fill="#14394f"
            transform={`rotate(${-anguloLegivel(t.angulo)} ${t.ponto.x} ${-t.ponto.y})`} style={{ fontFamily: 'Arial, sans-serif' }}>{t.nome}</text>
        ))}
      </g>
      <g stroke="#b03a8f" strokeWidth={r / 300} fill="none">
        <circle cx={0} cy={0} r={rObra} />
        <line x1={-rObra * 1.6} y1={0} x2={rObra * 1.6} y2={0} />
        <line x1={0} y1={-rObra * 1.6} x2={0} y2={rObra * 1.6} />
      </g>
      <text x={rObra * 1.9} y={-rObra * 1.2} fontSize={h} fill="#b03a8f" style={{ fontFamily: 'Arial, sans-serif', fontWeight: 700 }}>LOCAL DA OBRA</text>
      {lote && (
        <g className="situacao-lote">
          <g stroke="#b5891a" strokeWidth={r / 900}>{lote.hachura.map(([a, b], i) => <line key={i} x1={a.x} y1={-a.y} x2={b.x} y2={-b.y} />)}</g>
          <polygon points={pts(lote.pontos)} fill="rgba(240,200,90,.18)" stroke="#b5891a" strokeWidth={r / 300} />
          {lote.textos.map((t, i) => (
            <text key={i} x={t.ponto.x} y={-t.ponto.y} fontSize={t.altura} textAnchor="middle" dominantBaseline="middle" fill="#7a5a0c"
              transform={`rotate(${-t.angulo} ${t.ponto.x} ${-t.ponto.y})`} style={{ fontFamily: 'Arial, sans-serif', fontWeight: 700 }}>{t.texto}</text>
          ))}
        </g>
      )}
      {cota && cota.pontos.length >= 2 && (() => {
        const m = meioDaCota(cota.pontos, h * 0.9), pts2 = cota.pontos, t = h * 0.6;
        const tiques = [[pts2[0], pts2[1]], [pts2[pts2.length - 1], pts2[pts2.length - 2]]].map(([p, q], i) => {
          const a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 4;
          return <line key={i} x1={p.x - Math.cos(a) * t} y1={-(p.y - Math.sin(a) * t)} x2={p.x + Math.cos(a) * t} y2={-(p.y + Math.sin(a) * t)} />;
        });
        return (
          <g className="situacao-cota">
            <g stroke="#d1342f" strokeWidth={r / 320} fill="none"><polyline points={pts(cota.pontos)} />{tiques}</g>
            <text x={m.ponto.x} y={-m.ponto.y} fontSize={h} textAnchor="middle" dominantBaseline="middle" fill="#d1342f"
              transform={`rotate(${-m.angulo} ${m.ponto.x} ${-m.ponto.y})`} style={{ fontFamily: 'Arial, sans-serif', fontWeight: 700 }}>{cota.texto}</text>
          </g>
        );
      })()}
      <rect x={-r} y={-r} width={2 * r} height={2 * r} fill="none" stroke="#14394f" strokeWidth={r / 250} />
      <polygon points={pts([{ x: nb.x, y: nb.y + nt * 1.6 }, { x: nb.x - nt * 0.45, y: nb.y }, { x: nb.x + nt * 0.45, y: nb.y }])} fill="#14394f" />
      <text x={nb.x} y={-(nb.y + nt * 2.05)} fontSize={h * 1.2} textAnchor="middle" fill="#14394f" style={{ fontFamily: 'Arial, sans-serif', fontWeight: 700 }}>N</text>
    </svg>
  );
}

export default function PlantaSituacao() {
  const [busca, setBusca] = useState('');
  const [raio, setRaio] = useState(150);
  const [utmReal, setUtmReal] = useState(true);
  const [estado, setEstado] = useState<'livre' | 'buscando' | 'pronto'>('livre');
  const [passo, setPasso] = useState('');
  const [erro, setErro] = useState('');
  const [desenho, setDesenho] = useState<Desenho | null>(null);
  const [original, setOriginal] = useState<Desenho | null>(null);
  const [movendo, setMovendo] = useState(false);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [whats, setWhats] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [baixou, setBaixou] = useState(false);
  const [cadastrado, setCadastrado] = useState(jaCadastrado);
  const [testeAberto, setTesteAberto] = useState(false);
  // Versão completa (opcional): cota até a esquina. Desligada, a planta sai igual a sempre.
  const [comEsquina, setComEsquina] = useState(false);
  const [escolha, setEscolha] = useState(0);
  const [valor, setValor] = useState('');
  // quem entrou na lista antes da venda (presente de lançamento, só neste navegador) ou comprou
  const [listaOk, setListaOk] = useState(() => naLista() || comprou());
  const [comLote, setComLote] = useState(false);
  const [testada, setTestada] = useState('10');
  const [profundidade, setProfundidade] = useState('25');
  const [quadra, setQuadra] = useState('');
  const [numLote, setNumLote] = useState('');
  const num = (v: string) => Number(v.replace(',', '.'));
  const loteGeo = useMemo(() => (desenho && comLote && listaOk ? loteRetangular(desenho, num(testada), num(profundidade)) : null), [desenho, comLote, listaOk, testada, profundidade]);
  const lote: LoteDesenho | undefined = useMemo(() => {
    if (!loteGeo || !desenho) return undefined;
    const h = Math.max(2, desenho.raio / 45);
    const ang = (v: { x: number; y: number }) => anguloLegivel(Math.atan2(v.y, v.x));
    const [p1, p2, , p4] = loteGeo.pontos;
    const meio = (a: { x: number; y: number }, b: { x: number; y: number }, fora: { x: number; y: number }, dist: number) =>
      ({ x: (a.x + b.x) / 2 + fora.x * dist, y: (a.y + b.y) / 2 + fora.y * dist });
    const nome = [numLote.trim() && `LOTE ${numLote.trim().toUpperCase()}`, quadra.trim() && `QUADRA ${quadra.trim().toUpperCase()}`].filter(Boolean) as string[];
    // textos proporcionais ao lote (num lote de 10 m, letra de uns 1,5 m), sem passar da letra das ruas
    const hm = Math.min(h * 0.7, Math.max(0.6, Math.min(loteGeo.testada, loteGeo.profundidade) * 0.12));
    const hn = Math.min(h * 0.8, Math.max(0.6, loteGeo.testada * 0.14));
    const textos = [
      { texto: `${metros(loteGeo.testada)}`, ponto: meio(p1, p2, { x: loteGeo.lado.x, y: loteGeo.lado.y }, hm * 0.9), angulo: ang(loteGeo.dir), altura: hm },
      { texto: `${metros(loteGeo.profundidade)}`, ponto: meio(p1, p4, { x: -loteGeo.dir.x, y: -loteGeo.dir.y }, hm * 0.9), angulo: ang(loteGeo.lado), altura: hm },
      ...nome.map((t, i) => ({ texto: t, ponto: { x: loteGeo.centro.x + loteGeo.dir.x * (i - (nome.length - 1) / 2) * hn * 1.5, y: loteGeo.centro.y + loteGeo.dir.y * (i - (nome.length - 1) / 2) * hn * 1.5 }, angulo: ang(loteGeo.lado), altura: hn })),
    ];
    return {
      pontos: loteGeo.pontos, hachura: hachuraDoLote(loteGeo, Math.max(1.2, h * 0.7)), textos,
      legenda: `Lote${numLote.trim() ? ' ' + numLote.trim().toUpperCase() : ''}${quadra.trim() ? ', quadra ' + quadra.trim().toUpperCase() : ''}: testada ${metros(loteGeo.testada)} m, profundidade ${metros(loteGeo.profundidade)} m (medidas informadas; posição pelo mapa).`,
    };
  }, [loteGeo, desenho, numLote, quadra]);
  const opcoes = useMemo(() => (desenho && comEsquina ? esquinas(desenho, loteGeo ? loteGeo.testada / 2 : 0) : []), [desenho, comEsquina, loteGeo]);
  const esquina = opcoes[Math.min(escolha, opcoes.length - 1)];
  const cota: CotaDesenho | undefined = useMemo(() => {
    if (!comEsquina || !listaOk || !esquina) return undefined;
    const digitado = Number(valor.replace(',', '.'));
    const usa = valor.trim() && digitado > 0 ? digitado : esquina.distancia;
    const informado = !!(valor.trim() && digitado > 0 && Math.abs(digitado - esquina.distancia) > 0.004);
    return {
      pontos: esquina.cota,
      texto: `${metros(usa)} m`,
      legenda: `Distância ${loteGeo ? 'da divisa do lote' : 'do lote'} até a esquina com a ${esquina.cruza}: ${metros(usa)} m ${informado ? '(valor informado)' : '(medida pelo mapa, confira com a matrícula)'}.`,
    };
  }, [comEsquina, listaOk, esquina, valor, loteGeo]);

  const linhasLegenda = useMemo(() => (desenho ? legenda(desenho) : []), [desenho]);

  const gerar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErro(''); setDesenho(null); setBaixou(false); setEstado('buscando'); setValor(''); setEscolha(0);
    try {
      setPasso('Procurando o endereço...');
      const local = await localizar(busca);
      setPasso('Baixando as ruas do OpenStreetMap...');
      const d = await montar(local, raio);
      if (!d.vias.length && !d.edificacoes.length) throw new Error('O mapa não tem ruas cadastradas nesse raio. Tente um raio maior.');
      setDesenho(d);
      setOriginal(d);
      setEstado('pronto');
    } catch (x) {
      setErro((x as Error).message || 'Não deu para gerar agora. Tente de novo.');
      setEstado('livre');
    }
  };

  /** Clique no mapa: o local da obra vai para o ponto clicado e a planta se recentraliza. */
  const mover = async (dx: number, dy: number) => {
    if (!desenho || movendo) return;
    setBaixou(false); setValor(''); setEscolha(0);
    const perto = recentrar(desenho, dx, dy);
    if (perto) { setDesenho(perto); return; }
    setMovendo(true); setErro('');
    try { setDesenho(await remontar(desenho, dx, dy)); }
    catch (x) { setErro((x as Error).message || 'Não deu para atualizar o mapa agora.'); }
    finally { setMovendo(false); }
  };

  const baixar = () => {
    if (!desenho) return;
    const blob = new Blob([gerarDxf(desenho, utmReal, cota, lote)], { type: 'application/dxf' });
    const a = document.createElement('a');
    const primeira = desenho.local.descricao.split(',')[0] || '';
    const local = /^\s*-?\d/.test(primeira) ? 'coordenadas'
      : primeira.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase().slice(0, 40) || 'local';
    a.href = URL.createObjectURL(blob);
    a.download = `planta-de-situacao-${local}.dxf`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    setBaixou(true);
  };

  const cadastrarEBaixar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!desenho) return;
    setEnviando(true);
    const assunto = `Planta de situação — ${nome}`;
    const dados = {
      Origem: 'Planta de situação grátis (site)',
      Nome: nome,
      'E-mail': email,
      WhatsApp: whats || 'Não informado',
      'Local pesquisado': busca,
      'Endereço encontrado': desenho.local.descricao,
    };
    // Também para a planilha da sequência de e-mails (sem esperar resposta; se falhar, o e-mail acima ainda chega)
    if (PLANILHA_PLANTA_URL) {
      try {
        void fetch(PLANILHA_PLANTA_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ chave: PLANILHA_PLANTA_CHAVE, nome, email, whats }) });
      } catch { /* nada */ }
    }
    try { await enviarFormulario(assunto, dados); }
    catch { guardarPendente(assunto, dados); }
    finally {
      try { localStorage.setItem(CHAVE_CADASTRO, '1'); } catch { /* nada */ }
      setCadastrado(true);
      setEnviando(false);
      baixar();
    }
  };

  return (
    <Layout naInicial={false}>
      <section className="hero hero-legal section-padding">
        <div className="hero-orbit orbit-one" />
        <div className="eyebrow"><span className="eyebrow-dot" /> GRÁTIS · SEM CADASTRO PARA VER</div>
        <h1>Planta de situação pelo CEP, <em>pronta em DXF.</em></h1>
        <p className="hero-copy">Digite o CEP ou o endereço do lote e baixe a planta de situação com as ruas reais, os nomes, o norte e as coordenadas UTM. Abre no AutoCAD, ZWCAD, BricsCAD e qualquer CAD.</p>
      </section>

      <section className="features-section section-padding situacao-secao">
        <form className="situacao-busca" onSubmit={gerar}>
          <label className="situacao-campo">
            <span>CEP, endereço ou coordenadas</span>
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="13145-370  ou  Rua X, 100, Cidade, UF  ou  -22.76, -47.15" required />
          </label>
          <label className="situacao-raio">
            <span>Raio</span>
            <select value={raio} onChange={(e) => setRaio(Number(e.target.value))}>
              {RAIOS.map((r) => <option key={r} value={r}>{r} m</option>)}
            </select>
          </label>
          <button className="button button-primary" type="submit" disabled={estado === 'buscando'}>
            {estado === 'buscando' ? passo || 'Gerando...' : 'Gerar planta'} <Search size={17} />
          </button>
        </form>
        {erro && <p className="form-error situacao-erro">{erro}</p>}

        {desenho && (
          <div className="situacao-resultado">
            <div className="situacao-previa">
              {desenho.local.aproximado && (
                <p className="situacao-aviso">Localização aproximada: {desenho.local.aproximado}. Clique no mapa onde fica o lote, ou cole as coordenadas do Google Maps no campo de busca.</p>
              )}
              <p className="situacao-dica">
                {movendo ? 'Atualizando o mapa...' : 'Clique no mapa onde fica o lote para mover o local da obra.'}
                {original && desenho !== original && !movendo && (
                  <button type="button" className="situacao-voltar" onClick={() => { setDesenho(original); setBaixou(false); }}>Voltar ao ponto do endereço</button>
                )}
              </p>
              <Previa d={desenho} aoClicar={mover} cota={cota} lote={lote} />
              <div className={'situacao-extra' + (comEsquina ? ' ligada' : '')}>
                <label className="situacao-extra-liga">
                  <input type="checkbox" checked={comEsquina} onChange={(e) => { setComEsquina(e.target.checked); setBaixou(false); }} />
                  <span><b>Adicionar a cota até a esquina</b> <em>Novo · versão completa</em><small>Opcional. Desligado, a planta sai igual a sempre.</small></span>
                </label>
                {comEsquina && !listaOk && <LiberarCompleta item="A cota até a esquina" aoLiberar={() => setListaOk(true)} />}
                {comEsquina && listaOk && (
                  <div className="situacao-extra-corpo">
                    {!opcoes.length ? (
                      <p>Não achamos uma esquina na rua da frente dentro desta planta. Tente um raio maior ou clique no mapa mais perto do lote.</p>
                    ) : (
                      <>
                        {opcoes.length > 1 && (
                          <label>Esquina
                            <select value={escolha} onChange={(e) => { setEscolha(Number(e.target.value)); setValor(''); setBaixou(false); }}>
                              {opcoes.map((o, i) => <option key={i} value={i}>Com a {o.cruza} ({metros(o.distancia)} m pelo mapa)</option>)}
                            </select>
                          </label>
                        )}
                        <label>Distância até a esquina (m)
                          <input inputMode="decimal" value={valor} placeholder={esquina ? metros(esquina.distancia) : ''}
                            onChange={(e) => { setValor(e.target.value.replace(/[^\d,.]/g, '')); setBaixou(false); }} />
                        </label>
                        <p>Medida pelo mapa, pela {esquina?.rua}, {loteGeo ? 'da divisa do lote' : 'do meio da frente do lote'} até o alinhamento da {esquina?.cruza}. É uma referência: se a matrícula ou a planta do loteamento trouxer a distância, digite aqui. Para mudar o ponto da frente do lote, clique no mapa.</p>
                      </>
                    )}
                  </div>
                )}
              </div>
              <div className={'situacao-extra' + (comLote ? ' ligada' : '')}>
                <label className="situacao-extra-liga">
                  <input type="checkbox" checked={comLote} onChange={(e) => { setComLote(e.target.checked); setBaixou(false); }} />
                  <span><b>Adicionar o contorno do lote</b> <em>Novo · versão completa</em><small>Opcional. Desligado, a planta sai igual a sempre.</small></span>
                </label>
                {comLote && !listaOk && <LiberarCompleta item="O contorno do lote" aoLiberar={() => setListaOk(true)} />}
                {comLote && listaOk && (
                  <div className="situacao-extra-corpo">
                    <div className="situacao-extra-linha">
                      <label>Testada (m)<input inputMode="decimal" value={testada} onChange={(e) => { setTestada(e.target.value.replace(/[^\d,.]/g, '')); setBaixou(false); }} /></label>
                      <label>Profundidade (m)<input inputMode="decimal" value={profundidade} onChange={(e) => { setProfundidade(e.target.value.replace(/[^\d,.]/g, '')); setBaixou(false); }} /></label>
                    </div>
                    <div className="situacao-extra-linha">
                      <label>Lote nº<input maxLength={8} value={numLote} placeholder="opcional" onChange={(e) => { setNumLote(e.target.value); setBaixou(false); }} /></label>
                      <label>Quadra<input maxLength={8} value={quadra} placeholder="opcional" onChange={(e) => { setQuadra(e.target.value); setBaixou(false); }} /></label>
                    </div>
                    <p>{loteGeo ? 'O lote sai com a frente no alinhamento da rua mais próxima do ponto marcado. Use as medidas da matrícula. Para mudar a posição, clique no mapa na frente do lote.' : 'Digite a testada e a profundidade em metros.'}</p>
                  </div>
                )}
              </div>
              <div className="situacao-legenda">
                <b>{linhasLegenda[0]}</b>
                {linhasLegenda.slice(1, 3).map((l) => <span key={l}>{l}</span>)}
              </div>
              <p className="situacao-fonte">Mapa: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">{desenho.bruto.fonte}</a>. Confira as divisas com o levantamento do lote.</p>
            </div>

            <div className="situacao-lado">
              {!baixou ? (
                cadastrado ? (
                  <div className="situacao-cartao">
                    <h3>Sua planta está pronta.</h3>
                    <p>Arquivo DXF em metros, com camadas separadas (vias, nomes, edificações, obra e moldura).</p>
                    <label className="situacao-opcao">Posição no desenho
                      <select value={utmReal ? 'utm' : 'origem'} onChange={(e) => setUtmReal(e.target.value === 'utm')}>
                        <option value="utm">Coordenadas UTM reais (georreferenciado)</option>
                        <option value="origem">Local da obra na origem (0,0)</option>
                      </select>
                    </label>
                    <button className="button button-primary" onClick={baixar}>Baixar DXF <Download size={17} /></button>
                    <p className="situacao-dwg">Abre direto no AutoCAD. Quer em DWG? Abra o arquivo e use <b>Salvar como</b> › Desenho do AutoCAD (*.dwg).</p>
                  </div>
                ) : (
                  <form className="contact-form situacao-cartao" onSubmit={cadastrarEBaixar}>
                    <h3>Baixe o DXF grátis.</h3>
                    <p>Deixe seu contato e o download começa na hora. Pedimos só uma vez.</p>
                    <label>Nome (obrigatório)<input required type="text" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome e Sobrenome" /></label>
                    <label>E-mail (obrigatório)<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" /></label>
                    <label>WhatsApp<input type="tel" value={whats} onChange={(e) => setWhats(e.target.value)} placeholder="(00) 00000-0000" /></label>
                    <label className="situacao-opcao">Posição no desenho
                      <select value={utmReal ? 'utm' : 'origem'} onChange={(e) => setUtmReal(e.target.value === 'utm')}>
                        <option value="utm">Coordenadas UTM reais (georreferenciado)</option>
                        <option value="origem">Local da obra na origem (0,0)</option>
                      </select>
                    </label>
                    <button className="button button-primary" type="submit" disabled={enviando}>
                      {enviando ? 'Preparando...' : 'Baixar DXF'} <Download size={17} />
                    </button>
                    <p className="situacao-dwg">Abre direto no AutoCAD. Quer em DWG? Abra o arquivo e use <b>Salvar como</b> › Desenho do AutoCAD (*.dwg).</p>
                    <p className="form-note">Usamos seu contato para enviar novidades do Kit Projetista, e você pode pedir para sair quando quiser. Veja a <a href={rota('privacidade/')}>política de privacidade</a>.</p>
                  </form>
                )
              ) : (
                <div className="situacao-cartao situacao-convite">
                  <div className="success-icon"><Check size={26} /></div>
                  <h3>Download feito.</h3>
                  <p>No AutoCAD, o <b>Kit Projetista</b> faz isso com um comando, direto no desenho, e ainda o carimbo de prefeitura, o quadro de áreas, a área dos cômodos e o memorial descritivo.</p>
                  <button className="button button-primary" onClick={() => setTesteAberto(true)}>Testar o Kit 7 dias grátis <ArrowRight size={17} /></button>
                  <a className="situacao-completa-link" href="#completa">Nova: a versão completa, com a cota até a esquina e o contorno do lote, embaixo do mapa. Veja o que vem por aí <ArrowRight size={14} /></a>
                  {PRODUTOS_APROVACAO.length > 0 && <div className="situacao-extras">
                    <b>Também para a aprovação na prefeitura:</b>
                    {PRODUTOS_APROVACAO.map((p) => (
                      <a key={p.link} href={p.link} target="_blank" rel="noopener">{p.nome} ({p.formato}) · {p.preco} <ArrowRight size={14} /></a>
                    ))}
                  </div>}
                  <button className="button button-outline" onClick={baixar}>Baixar de novo <Download size={17} /></button>
                  <p className="situacao-dwg">Abre direto no AutoCAD. Quer em DWG? Abra o arquivo e use <b>Salvar como</b> › Desenho do AutoCAD (*.dwg).</p>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="features-section section-padding" style={{ paddingTop: 0 }}>
        <div className="section-heading">
          <div><div className="eyebrow dark"><span className="eyebrow-dot" /> COMO FUNCIONA</div><h2>Do CEP ao CAD <span style={{ color: '#1e6887' }}>em segundos.</span></h2></div>
          <p>Feito por quem aprova projeto na prefeitura: o que a planta de situação precisa, sem desenhar rua por rua.</p>
        </div>
        <div className="features-grid features-grid-3">
          <article className="feature-card feature-blue"><div className="feature-top"><MapPin size={25} strokeWidth={1.6} /></div><h3>Ruas reais, com nome</h3><p>Traçado e nomes do OpenStreetMap, largura da pista pelo tipo de via e as edificações em volta quando o mapa tiver.</p></article>
          <article className="feature-card feature-teal"><div className="feature-top"><Layers size={25} strokeWidth={1.6} /></div><h3>Pronto para a prancha</h3><p>Local da obra, norte, moldura e legenda com endereço e coordenadas UTM (SIRGAS 2000). Em metros, com camadas separadas.</p></article>
          <article className="feature-card feature-slate"><div className="feature-top"><FileText size={25} strokeWidth={1.6} /></div><h3>Abre em qualquer CAD</h3><p>DXF compatível com AutoCAD, ZWCAD, BricsCAD, GstarCAD e LibreCAD. É só inserir na prancha e ajustar a escala.</p></article>
        </div>

        <div className="situacao-video">
          <iframe src="https://www.youtube-nocookie.com/embed/HI89SHBiOKE" title="Como gerar a planta de situação pelo CEP" loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          <div>
            <div className="eyebrow dark"><span className="eyebrow-dot" /> VEJA EM 1 MINUTO</div>
            <h2>Como gerar a sua planta de situação</h2>
            <ol>
              <li>Digite o CEP, o endereço ou cole as coordenadas do Google Maps.</li>
              <li>Escolha o raio e clique em <b>Gerar planta</b>.</li>
              <li>Se o lote não estiver no círculo, clique nele no mapa para ajustar.</li>
              <li>Baixe o DXF e abra no seu CAD, já nas coordenadas UTM reais.</li>
            </ol>
            <button className="button button-primary" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Gerar a minha agora <ArrowRight size={17} /></button>
          </div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org', '@type': 'VideoObject',
          name: 'Como gerar a planta de situação pelo CEP, grátis, em DXF',
          description: 'Planta de situação com as ruas reais, nomes, norte e coordenadas UTM, gerada pelo CEP no site do Kit Projetista e baixada em DXF georreferenciado.',
          thumbnailUrl: 'https://i.ytimg.com/vi/HI89SHBiOKE/hqdefault.jpg',
          uploadDate: '2026-10-28T12:00:00-03:00',
          embedUrl: 'https://www.youtube.com/embed/HI89SHBiOKE',
          contentUrl: 'https://www.youtube.com/shorts/HI89SHBiOKE',
        }) }} />

        <VersaoCompleta nomeInicial={nome} emailInicial={email} whatsInicial={whats} />

        {PRODUTOS_APROVACAO.length > 0 && <div className="produtos-aprovacao" id="modelos">
          <div className="section-heading">
            <div><div className="eyebrow dark"><span className="eyebrow-dot" /> MODELOS PARA APROVAÇÃO</div><h2>O resto da papelada, <span style={{ color: '#1e6887' }}>já pronto.</span></h2></div>
            <p>A planta de situação é só uma parte do processo na prefeitura. Estes modelos poupam horas em cada projeto. Pagamento único, download na hora.</p>
          </div>
          <div className="produtos-grid">
            {PRODUTOS_APROVACAO.map((p) => (
              <article className="produto-card" key={p.link}>
                <img src={rota(p.imagem)} alt={p.nome} width={600} height={600} loading="lazy" />
                <div>
                  <h3>{p.nome}</h3>
                  <p className="produto-formato">{p.formato}</p>
                  <p>{p.texto}</p>
                  <a className="button button-primary" href={p.link} target="_blank" rel="noopener">Comprar · {p.preco} <ArrowRight size={16} /></a>
                </div>
              </article>
            ))}
          </div>
          <p className="form-note">Venda e entrega pela Hotmart. São modelos de referência: confira as exigências do seu município.</p>
        </div>}

        <div className="situacao-texto">
          <h2>O que é a planta de situação?</h2>
          <p>É o desenho que mostra onde o lote fica na cidade: as ruas em volta, com os nomes, a quadra, o norte e, em muitas prefeituras, a distância até a esquina mais próxima. Ela é pedida na aprovação de projeto, no alvará de construção, na regularização e em vários processos de cartório.</p>
          <h3>Como usar o arquivo</h3>
          <p>O DXF abre direto no AutoCAD e nos outros CADs; para guardar em DWG, abra e use Salvar como (SAVEAS) › Desenho do AutoCAD (*.dwg). Copie o desenho para a prancha e ajuste a escala (é comum 1:1000 ou 1:2000). O arquivo vem georreferenciado, nas coordenadas UTM reais (SIRGAS 2000): o levantamento topográfico e o KML do Google Earth caem no lugar certo por cima dele (veja como <a href={rota('importar-kml-autocad/')}>importar KML no AutoCAD de graça</a>). Se preferir o lote no ponto 0,0 do desenho, escolha isso antes de baixar. O círculo marca o ponto encontrado pelo endereço; se o lote estiver em outro lugar, clique nele no mapa antes de baixar e a planta se recentraliza ali. Confira as divisas com o levantamento ou a matrícula, porque o mapa é uma referência, não um levantamento topográfico.</p>
          <h3>De onde vêm os dados?</h3>
          <p>As ruas e edificações vêm do OpenStreetMap, um mapa aberto mantido por voluntários. Em cidades grandes ele costuma ser bem completo; em loteamentos novos pode faltar alguma rua. O CEP é consultado no ViaCEP. Tudo é feito no seu navegador: o desenho não passa pelos nossos servidores.</p>
        </div>

        <div className="privacy-card" style={{ marginTop: 28 }}>
          <ShieldCheck size={26} strokeWidth={1.6} />
          <div>
            <h3>Quer isso direto no AutoCAD?</h3>
            <p>O Kit Projetista desenha a planta de situação com o comando KPSITUACAO, no ponto que você escolher, e liga o satélite do próprio AutoCAD por baixo. Grátis para sempre dentro do Kit, junto com dezenas de ferramentas pagas para projeto e aprovação.</p>
            <a href={rota('')}>Conhecer o Kit Projetista <ArrowRight size={14} /></a>
          </div>
        </div>
      </section>

      <TesteModal aberto={testeAberto} fechar={() => setTesteAberto(false)} origem='planta de situação' />
    </Layout>
  );
}
