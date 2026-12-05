/*
  FB Modas — cores do site.
  As cores são escolhidas no admin (aba "Cores do site") e ficam guardadas em LOJA.tema.
  A partir de 4 cores, este arquivo calcula todos os tons claros e escuros do site.
*/
(function () {
  const hex = (h) => { h = String(h || "").replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); const n = parseInt(h, 16); return isNaN(n) || h.length !== 6 ? null : [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const toHex = (rgb) => "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t); // t = quanto de b
  const lum = (rgb) => { const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const W = [255, 255, 255], K = [0, 0, 0];

  // temas prontos (o primeiro é o original do site)
  const TEMAS = [
    { nome: "Rosa (original)", principal: "#B5506B", fundo: "#FDF7F8", rodape: "#4A2E37", texto: "#3A2A2E" },
    { nome: "Rose gold", principal: "#A8695B", fundo: "#FDF8F5", rodape: "#4A3430", texto: "#3A2D2A" },
    { nome: "Lilás", principal: "#80539E", fundo: "#FAF7FC", rodape: "#3D2B4A", texto: "#2F2638" },
    { nome: "Azul", principal: "#3A6794", fundo: "#F6F9FC", rodape: "#1F3347", texto: "#22303D" },
    { nome: "Verde sálvia", principal: "#4F7055", fundo: "#F7FAF6", rodape: "#2F3F32", texto: "#26302A" },
    { nome: "Nude", principal: "#8A6A4D", fundo: "#FBF8F3", rodape: "#4A3B2E", texto: "#3A3026" },
    { nome: "Preto e dourado", principal: "#86672A", fundo: "#FFFFFF", rodape: "#141414", texto: "#1E1E1E" },
    { nome: "Vinho", principal: "#8E2C48", fundo: "#FCF7F8", rodape: "#3B1520", texto: "#2E1C21" }
  ];

  // calcula todas as variáveis de cor do site a partir das 4 cores escolhidas
  function calcular(t) {
    const base = TEMAS[0];
    const p = hex(t && t.principal) || hex(base.principal), f = hex(t && t.fundo) || hex(base.fundo);
    const r = hex(t && t.rodape) || hex(base.rodape), x = hex(t && t.texto) || hex(base.texto);
    let ink = mix(p, K, 0.22); for (let i = 0; i < 10 && contraste(ink, W) < 6; i++) ink = mix(ink, K, 0.12); // tom escuro, sempre legível
    return {
      "--brand": toHex(p), "--brand-ink": toHex(ink), "--brand-soft": toHex(mix(p, W, 0.85)),
      "--sand": toHex(mix(p, W, 0.92)), "--sand-2": toHex(mix(p, W, 0.86)),
      "--soft-2": toHex(mix(p, W, 0.81)), "--soft-3": toHex(mix(p, W, 0.76)),
      "--line": toHex(mix(p, W, 0.87)), "--line-2": toHex(mix(p, W, 0.74)),
      "--cream": toHex(mix(p, W, 0.95)), "--bg": toHex(f),
      "--ink": toHex(x), "--body": toHex(mix(x, W, 0.18)), "--muted": toHex(mix(x, W, 0.34)),
      "--dark": toHex(r), "--footer-text": toHex(mix(r, W, 0.8)), "--footer-line": toHex(mix(r, W, 0.2))
    };
  }
  function aplicarTema(t, el = document.documentElement) {
    const v = calcular(t); for (const k in v) el.style.setProperty(k, v[k]); return v;
  }

  window.FBTema = { TEMAS, calcular, aplicarTema, contraste: (a, b) => contraste(hex(a), hex(b)) };
  // no site, aplica na hora (antes de desenhar a página, para não piscar a cor antiga)
  // (sem tema escolhido, o site usa as cores originais do style.css)
  if (window.LOJA && window.LOJA.tema && !window.FB_NAO_APLICAR_TEMA) aplicarTema(window.LOJA.tema);
})();
