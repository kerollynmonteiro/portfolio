const $ = s => document.querySelector(s), tela = $('#tela'), secoes = [...tela.children];
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const O='#e2b355', V='#8a9a45';
const svg = c => `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="240" fill="#14261a"/>${c}</svg>`;
const ARTE = {
 grafico: svg(`<path d="M0 60H400M0 120H400M0 180H400" stroke="${V}" opacity=".3"/>${[50,80,65,110,95,150,185].map((h,i)=>`<rect x="${30+i*52}" y="${240-h}" width="28" height="${h}" fill="${V}" opacity=".55"/>`).join('')}<polyline points="20,190 80,150 135,168 195,105 250,125 310,65 380,35" fill="none" stroke="${O}" stroke-width="5"/>`),
 pistas: svg(`<g fill="#e9dcb8"><path d="M40 50l130-20 22 150-130 20z"/><path d="M215 40l140 18-18 130-140-18z"/></g><path d="M100 90L270 110 150 170 310 170" fill="none" stroke="#8d2f3f" stroke-width="3"/><g font-family="Georgia" font-size="56" fill="#2e1250"><text x="88" y="130">?</text><text x="262" y="140">5</text></g><circle cx="300" cy="165" r="34" fill="none" stroke="${O}" stroke-width="8"/><path d="M324 190l36 34" stroke="${O}" stroke-width="10"/>`),
 nuvem: svg(`<path d="M120 100a40 40 0 0 1 8-79 58 58 0 0 1 108 6 37 37 0 0 1 30 73z" fill="#4a1d6e" stroke="${O}" stroke-width="3"/>${[70,170,270].map(x=>`<rect x="${x}" y="130" width="60" height="110" fill="#0b140f" stroke="${V}"/>${[145,170,195,220].map(y=>`<path d="M${x+10} ${y}h28" stroke="${V}" stroke-width="6"/><rect x="${x+44}" y="${y-3}" width="6" height="6" fill="${O}"/>`).join('')}<path d="M${x+30} 100v30" stroke="${O}" stroke-dasharray="4 4"/>`).join('')}<path d="M350 235q-5-55 40-65 5 55-40 65z" fill="${V}"/>`)
};
const capa = p => p.capa ? `<img src="assets/img/${p.capa}" alt="Capa de ${p.nome}">` : ARTE[p.arte];
PROJETOS.forEach((p,i) => {
  const b = document.createElement('button'); b.className = 'dossie';
  b.innerHTML = `${capa(p)}<strong>${p.nome}</strong><span>Abrir detalhes</span>`;
  b.onclick = () => {
    $('#ficha div').innerHTML = `${capa(p)}<h3>${p.nome}</h3><p>${p.desc}</p><p>${p.faz}</p>`
      + (p.tec ? `<p><b>Tecnologias:</b> ${p.tec}</p>` : '') + (p.eu ? `<p><b>Minha participação:</b> ${p.eu}</p>` : '')
      + (p.foto ? `<img src="assets/img/${p.foto}" alt="Apresentação no Encebrac" onerror="this.remove()">` : '')
      + (p.repo ? `<a class="btn" href="${p.repo}" target="_blank" rel="noopener">Ver repositório</a>` : '');
    $('#ficha').showModal();
  };
  $('#dossies').append(b);
});
$('#frascos').innerHTML = TECNOLOGIAS.map(([s,n],i) => `<li style="--i:${i}"><span aria-hidden="true">${s}</span>${n}</li>`).join('');
secoes.forEach(s => { const a = document.createElement('a'); a.href = '#'+s.id; a.title = a.ariaLabel = s.dataset.nome; $('#trilha').append(a); });
// --p: -1 (entrando por baixo) → 0 (encaixada) → 1 (saindo por cima)
let t;
function quadro(){
  t = 0; const h = tela.clientHeight; let atual = 0;
  secoes.forEach((s,i) => {
    const r = s.getBoundingClientRect();
    if (r.top < h/2) atual = i;
    const p = r.top > 0 ? -Math.min(r.top/h,1) : Math.min(Math.max(h-r.bottom,0)/h,1);
    s.style.setProperty('--p', calmo.matches ? 0 : p.toFixed(3));
    s.style.setProperty('--a', calmo.matches ? 0 : Math.abs(p).toFixed(3));
  });
  [...$('#trilha').children].forEach((a,i) => a.setAttribute('aria-current', i===atual));
}
const pedir = () => t ||= requestAnimationFrame(quadro);
tela.addEventListener('scroll', pedir, {passive:true}); addEventListener('resize', pedir); quadro();
// Entradas escalonadas
secoes.forEach(s => s.querySelectorAll('h1,h2,h3,p,.btn,.visor,.recorte,.polaroid,.dossie,.evolucao span,#frascos span,.contato').forEach((e,i) => { e.classList.add('an'); e.style.setProperty('--i', Math.min(i,9)); }));
const olho = new IntersectionObserver(es => es.forEach(e => {
  if (e.intersectionRatio > .15) e.target.classList.add('on'); else if (!e.isIntersecting) e.target.classList.remove('on');
}), {root:tela, threshold:[0,.2]});
secoes.forEach(s => olho.observe(s));
// Capa: nuvem de pontos ligados (dados) que foge do cursor
const c = $('#pontos'), x = c.getContext('2d'), rato = {x:-999,y:-999};
const P = Array.from({length:70}, () => [Math.random(), Math.random(), (Math.random()-.5)/1500, (Math.random()-.5)/1500]);
function desenha(){
  const W = c.width = c.clientWidth, H = c.height = c.clientHeight;
  const q = P.map(p => { p[0] = (p[0]+p[2]+1)%1; p[1] = (p[1]+p[3]+1)%1;
    let X = p[0]*W, Y = p[1]*H; const d = Math.hypot(X-rato.x, Y-rato.y);
    if (d < 120) { X += (X-rato.x)*(120-d)/d; Y += (Y-rato.y)*(120-d)/d; } return [X,Y]; });
  q.forEach(([X,Y],i) => { x.fillStyle = i%3 ? '#c58bff' : '#e2b355'; x.fillRect(X-2,Y-2,4,4);
    q.slice(i+1).forEach(([a,b]) => { const d = Math.hypot(X-a,Y-b); if (d<110) { x.strokeStyle = `rgba(160,200,110,${.5-d/220})`; x.beginPath(); x.moveTo(X,Y); x.lineTo(a,b); x.stroke(); } }); });
  if (!calmo.matches) requestAnimationFrame(desenha);
}
desenha();
addEventListener('pointermove', e => { rato.x = e.clientX; rato.y = e.clientY; });
// Inclinação 3D nas fotos e projetos
if (!calmo.matches) document.querySelectorAll('.dossie,.visor,.recorte').forEach(e => {
  e.onpointermove = ev => { const r = e.getBoundingClientRect(); e.style.transform = `perspective(700px) rotateY(${((ev.clientX-r.left)/r.width-.5)*14}deg) rotateX(${(.5-(ev.clientY-r.top)/r.height)*14}deg)`; };
  e.onpointerleave = () => e.style.transform = '';
});
