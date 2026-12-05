/* FB Modas — funcionamento do site (cabeçalho, sacola, páginas) */
(function () {
  const L = window.LOJA;
  // produtos marcados como "ocultos" no admin não aparecem no site
  const P = window.PRODUTOS.filter((p) => !p.oculto).map((p) => {
    const fotos = (p.fotos && p.fotos.length ? p.fotos : [p.imagem]).filter(Boolean);
    return { ...p, fotos, imagem: fotos[0] || "" };
  });

  /* ---------- utilidades ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const brl = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const params = new URLSearchParams(location.search);
  const byId = (id) => P.find((p) => p.id === id);
  const parcela = (v) => `ou ${L.parcelasSemJuros}x de ${brl(v / L.parcelasSemJuros)} sem juros`;
  const off = (p) => (p.precoAntigo > p.preco ? Math.round((1 - p.preco / p.precoAntigo) * 100) : 0);
  const foto = (p, label = "Foto do produto") =>
    p && p.imagem ? `<img class="cover" src="${esc(p.imagem)}" alt="${esc(p.nome)}" loading="lazy">` : esc(label);
  /* ---------- busca: ignora acentos, plural, ordem das palavras e pequenos erros de digitação ---------- */
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const STOP = new Set(["de", "da", "do", "das", "dos", "e", "com", "para", "pra", "p", "a", "o", "as", "os", "em", "um", "uma"]);
  const stem = (w) => w.replace(/ois$/, "ol").replace(/oes$|aes$/, "ao").replace(/ns$/, "m").replace(/(r|z|s)es$/, "$1").replace(/s$/, "").replace(/m$/, "n");
  const words = (s) => norm(s).split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w)).map(stem);
  function close1(a, b) { // as duas palavras diferem em no máximo 1 letra (troca, falta ou sobra)
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  const wordHit = (t, w) => w.startsWith(t) || (t.length >= 4 && t.startsWith(w) && w.length >= 3) || (t.length >= 5 && close1(t, w.slice(0, t.length + 1)) ) || (t.length >= 5 && close1(t, w));
  function searchProducts(query, list = P) {
    const terms = words(query); if (!terms.length) return [];
    return list.map((p) => {
      const nameW = words(p.nome), allW = nameW.concat(words([p.categoria, p.tipo, (p.cores || []).join(" "), (p.tamanhos || []).join(" "), p.descricao].join(" ")));
      let score = 0;
      for (const t of terms) { if (nameW.some((w) => wordHit(t, w))) score += 3; else if (allW.some((w) => wordHit(t, w))) score += 1; else return null; }
      return { p, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).map((x) => x.p);
  }

  const subsDe = (cat) => (L.menu[cat] || []).filter((s) => s && s !== "Lançamentos");
  const catUrl = (c, sub) => `categoria.html?c=${encodeURIComponent(c)}${sub ? "&sub=" + encodeURIComponent(sub) : ""}`;

  const icon = {
    search: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    user: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    bag: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 12H6.2L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
    heart: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>',
    trash: '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    menu: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    help: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 015 .8c0 1.7-2.5 2.3-2.5 3.8"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/></svg>',
    instagram: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V10.5H7.8v3h2.6V21h3.1z"/></svg>',
    tiktok: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 3c.4 2.2 1.8 3.6 4 3.8v3.1c-1.5.1-2.8-.4-4-1.2v6.1c0 3.4-2.6 5.7-5.7 5.7S5.2 18.2 5.2 15c0-3.3 2.8-5.8 6.3-5.4v3.2c-1.6-.4-3.1.6-3.1 2.2 0 1.3 1 2.3 2.4 2.3 1.5 0 2.5-1 2.5-2.7V3h3.3z"/></svg>',
    whatsapp: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a9.4 9.4 0 00-8.1 14.2L2.6 21.5l4.9-1.3A9.4 9.4 0 1012 2.5zm0 17.1c-1.5 0-2.9-.4-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A7.7 7.7 0 1112 19.6zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.3 6.3 0 01-3.1-2.7c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.4c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.4c.1.1 1.6 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z"/></svg>',
    chat: '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1.3-3.9A8 8 0 1112 20a8 8 0 01-4-1.1L4 20z"/></svg>'
  };

  /* ---------- armazenamento (sacola e favoritos ficam salvos no navegador) ---------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  // tira da sacola produtos que foram excluídos, ocultados ou que esgotaram
  let cart = store.get("fb_sacola", []).filter((i) => { const p = byId(i.id); return p && !p.esgotado; });
  let favs = store.get("fb_favoritos", []);
  const saveCart = () => { store.set("fb_sacola", cart); renderBag(); };
  const cartCount = () => cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = () => cart.reduce((s, i) => s + (byId(i.id)?.preco || 0) * i.qty, 0);

  function addToCart(id, cor, tamanho, qty = 1) {
    const p = byId(id); if (!p) return;
    if (p.esgotado) { toast("Este produto está esgotado no momento."); return; }
    cor = cor || p.cores?.[0] || ""; tamanho = tamanho || p.tamanhos?.[0] || "";
    const f = cart.find((i) => i.id === id && i.cor === cor && i.tamanho === tamanho);
    if (f) f.qty += qty; else cart.push({ id, cor, tamanho, qty });
    saveCart(); openBag(true);
  }

  function toast(msg) {
    let t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(t._h); t._h = setTimeout(() => (t.hidden = true), 2600);
  }

  /* ---------- logotipo: imagem, se tiver; senão o nome escrito ---------- */
  function logoHtml() {
    return L.logo
      ? `<a href="index.html" class="logo logo-has-img logo-shine" aria-label="${esc(L.nome)} — página inicial"><img src="${esc(L.logo)}" alt="${esc(L.nome)}" class="logo-img"></a>`
      : `<a href="index.html" class="logo"><b>${esc(L.nome)}</b><small>${esc(L.subtitulo)}</small></a>`;
  }
  const checkoutLogo = $("#checkout-logo");
  if (checkoutLogo) checkoutLogo.outerHTML = logoHtml();

  /* ---------- cabeçalho ---------- */
  function renderHeader() {
    const el = $("#site-header"); if (!el) return;
    const navLabels = Object.keys(L.menu);
    const current = params.get("c") || params.get("filtro");
    el.innerHTML = `
      <div class="topbar"><div class="container">
        <span>${esc(L.faixaTopo || `Frete grátis acima de ${brl(L.freteGratisAcima)} · Parcele em até ${L.parcelasSemJuros}x sem juros`)}</span>
        <nav aria-label="Links rápidos"><a href="#rodape">Saiba mais</a><a href="#rodape">Nossas lojas</a><a href="https://wa.me/${esc(L.whatsapp)}?text=${encodeURIComponent("Olá! Quero rastrear meu pedido.")}" target="_blank" rel="noopener">Rastrear pedido</a></nav>
      </div></div>
      <header class="site-header">
        <div class="container header-main">
          <button type="button" class="menu-toggle" aria-label="Abrir menu" aria-expanded="false" id="menu-toggle">${icon.menu}</button>
          ${logoHtml()}
          <form class="search" action="categoria.html" role="search">
            <label for="busca" class="sr-only">Buscar produtos</label>
            <input id="busca" name="q" type="search" placeholder="O que você procura?" autocomplete="off" aria-autocomplete="list" aria-controls="sugestoes" value="${esc(params.get("q") || "")}">
            <button type="submit" aria-label="Buscar">${icon.search}</button>
            <div class="suggest" id="sugestoes" hidden></div>
          </form>
          <div class="header-actions">
            <a href="https://wa.me/${esc(L.whatsapp)}" target="_blank" rel="noopener" aria-label="Atendimento pelo WhatsApp">${icon.user}<span class="account-label">Atendimento</span></a>
            <a href="favoritos.html" aria-label="Meus favoritos">${icon.heart}<span><span class="account-label">Favoritos </span>(<span id="fav-count">0</span>)</span></a>
            <button type="button" class="bag-btn" id="bag-btn">${icon.bag} <span><span class="bag-label">Minha sacola </span>(<span id="bag-count">0</span>)</span></button>
            <a href="index.html#faq" aria-label="Dúvidas frequentes">${icon.help}<span class="account-label">Dúvidas frequentes</span></a>
          </div>
        </div>
        <nav class="cat-nav" aria-label="Categorias" data-open="false" id="cat-nav">
          <div class="container">
            ${navLabels.map((l) => {
              const subs = subsDe(l);
              // categoria com subcategorias: o clique só abre a lista (não muda de página)
              if (subs.length) return `<a href="${catUrl(l)}" role="button" data-menu="${esc(l)}" aria-expanded="false" class="${current === l ? "active" : ""}">${esc(l)} <span class="caret" aria-hidden="true">▾</span></a>
                <div class="m-subs" data-for="${esc(l)}" hidden>${subs.map((s) => `<a href="${catUrl(l, s)}">${esc(s)}</a>`).join("")}<a href="${catUrl(l)}" class="all">Ver tudo em ${esc(l)}</a></div>`;
              return `<a href="${catUrl(l)}" data-menu="${esc(l)}" class="${current === l ? "active" : ""}">${esc(l)}</a>`;
            }).join("")}
          </div>
          <div class="mega" id="mega" hidden><div class="container">
            <div class="mega-links" id="mega-links"></div>
            <figure class="mega-fig"><div class="mega-img ph" id="mega-img">Imagem da coleção</div>
              <figcaption class="photo-note">Imagem meramente ilustrativa</figcaption></figure>
          </div></div>
        </nav>
      </header>
      <div class="drawer" id="drawer" hidden>
        <button type="button" class="drawer-backdrop" aria-label="Fechar sacola" data-close></button>
        <aside aria-label="Minha sacola">
          <div class="drawer-head"><strong>Minha sacola (<span id="drawer-count">0</span> itens)</strong><button type="button" class="icon-btn" aria-label="Fechar" data-close>×</button></div>
          <div class="drawer-body" id="drawer-body"></div>
          <div class="drawer-foot">
            <div class="row"><span>Subtotal</span><strong id="drawer-total">R$ 0,00</strong></div>
            <button type="button" class="btn btn-upper" data-send id="drawer-send">Enviar pedido pelo WhatsApp</button>
            <a href="carrinho.html" class="btn btn-outline">Revisar sacola</a>
            <button type="button" class="btn btn-outline" data-close>Continuar escolhendo</button>
          </div>
        </aside>
      </div>
      <a class="whats" href="https://wa.me/${esc(L.whatsapp)}" target="_blank" rel="noopener" aria-label="Fale conosco pelo WhatsApp">${icon.chat}</a>`;

    // mega menu
    const nav = $("#cat-nav"), mega = $("#mega");
    const isMobile = () => window.matchMedia("(max-width: 760px)").matches;
    const closeMega = () => { mega.hidden = true; nav.querySelectorAll("[data-menu][aria-expanded]").forEach((x) => x.setAttribute("aria-expanded", "false")); };
    const showMega = (a) => {
      const cat = a.dataset.menu, subs = subsDe(cat);
      if (!subs.length || isMobile()) { closeMega(); return; }
      $("#mega-links").innerHTML = subs.map((s) => `<a href="${catUrl(cat, s)}">${esc(s)}</a>`).join("") + `<a href="${catUrl(cat)}" class="all">Ver tudo em ${esc(cat)} →</a>`;
      const img = (L.catImagens || {})[cat];
      $("#mega-img").innerHTML = img ? `<img class="cover" src="${esc(img)}" alt="">` : esc("Imagem da coleção — " + cat);
      nav.querySelectorAll("[data-menu][aria-expanded]").forEach((x) => x.setAttribute("aria-expanded", String(x === a)));
      mega.hidden = false;
    };
    // Só abre ao passar o mouse depois que a pessoa realmente mexeu o mouse na página,
    // e só se ele ficar um instante em cima (assim não abre sozinho quando a página
    // carrega com o mouse parado em cima de "Mesa", nem ao cruzar o menu sem querer).
    let mexeuMouse = false, hoverTimer = null;
    document.addEventListener("mousemove", (e) => { if (e.movementX || e.movementY) mexeuMouse = true; });
    nav.querySelectorAll("[data-menu]").forEach((a) => {
      a.addEventListener("mouseenter", () => { if (!mexeuMouse) return; clearTimeout(hoverTimer); hoverTimer = setTimeout(() => showMega(a), 150); });
      a.addEventListener("mouseleave", () => clearTimeout(hoverTimer));
      a.addEventListener("focus", () => { if (a.matches(":focus-visible")) showMega(a); }); // só pelo teclado (Tab)
      if (!subsDe(a.dataset.menu).length) return;
      a.addEventListener("click", (e) => {
        e.preventDefault(); // não sai da página: só mostra as subcategorias
        if (isMobile()) {
          const box = nav.querySelector(`.m-subs[data-for="${CSS.escape(a.dataset.menu)}"]`);
          box.hidden = !box.hidden; a.setAttribute("aria-expanded", String(!box.hidden));
        } else showMega(a);
      });
    });
    nav.addEventListener("mouseleave", closeMega);
    document.addEventListener("click", (e) => { if (!nav.contains(e.target)) closeMega(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMega(); openBag(false); } });

    // sugestões enquanto digita na busca
    const busca = $("#busca"), sug = $("#sugestoes"), form = busca.form;
    busca.addEventListener("input", () => {
      const q = busca.value.trim();
      if (q.length < 2) { sug.hidden = true; return; }
      const found = searchProducts(q);
      sug.innerHTML = found.length
        ? found.slice(0, 6).map((p) => `<a href="produto.html?id=${esc(p.id)}"><span class="ph">${foto(p, "")}</span><span><b>${esc(p.nome)}</b><small>${brl(p.preco)}${p.esgotado ? " · esgotado" : ""}</small></span></a>`).join("")
          + `<button type="submit" class="all">Ver ${found.length === 1 ? "o resultado" : `todos os ${found.length} resultados`} →</button>`
        : `<p>Nada encontrado para “${esc(q)}”.</p>`;
      sug.hidden = false;
    });
    busca.addEventListener("keydown", (e) => { if (e.key === "Escape") sug.hidden = true; });
    document.addEventListener("click", (e) => { if (!form.contains(e.target)) sug.hidden = true; });
    form.addEventListener("submit", (e) => { if (!busca.value.trim()) { e.preventDefault(); busca.focus(); } });

    // menu no celular
    $("#menu-toggle").addEventListener("click", (e) => {
      const open = nav.dataset.open !== "true";
      nav.dataset.open = String(open);
      e.currentTarget.setAttribute("aria-expanded", String(open));
    });

    // sacola
    $("#bag-btn").addEventListener("click", () => openBag(true));
    $("#drawer").querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => openBag(false)));
    $("#drawer-body").addEventListener("click", (e) => {
      const q = e.target.closest("[data-bq]"), rm = e.target.closest("[data-brm]");
      if (q) { const it = cart[Number(q.dataset.bq)]; it.qty += Number(q.dataset.d); if (it.qty < 1) cart.splice(Number(q.dataset.bq), 1); saveCart(); }
      if (rm) { cart.splice(Number(rm.dataset.brm), 1); saveCart(); toast("Produto removido da sacola."); }
      if (e.target.closest("[data-bclear]") && confirm("Tirar todos os produtos da sacola?")) { cart = []; saveCart(); }
    });
    renderBag();
  }

  function openBag(open) { const d = $("#drawer"); if (d) d.hidden = !open; }

  function renderBag() {
    const n = cartCount();
    ["#bag-count", "#drawer-count"].forEach((s) => { const e = $(s); if (e) e.textContent = n; });
    if (document.body.dataset.page === "carrinho") renderCartPage();
    const body = $("#drawer-body"); if (!body) return;
    body.innerHTML = cart.length
      ? cart.map((i, idx) => { const p = byId(i.id); if (!p) return ""; return `
          <div class="drawer-item">
            <div class="ph">${foto(p, "Foto")}</div>
            <div class="di-info"><a href="produto.html?id=${esc(p.id)}">${esc(p.nome)}</a>
              <span>${esc([i.cor, i.tamanho].filter(Boolean).join(" · "))}</span>
              <strong>${brl(p.preco * i.qty)}</strong>
              <div class="di-actions">
                <div class="qty qty-sm"><button type="button" aria-label="Diminuir quantidade de ${esc(p.nome)}" data-bq="${idx}" data-d="-1">−</button><span>${i.qty}</span><button type="button" aria-label="Aumentar quantidade de ${esc(p.nome)}" data-bq="${idx}" data-d="1">+</button></div>
                <button type="button" class="remove" data-brm="${idx}" aria-label="Remover ${esc(p.nome)} da sacola">${icon.trash} Remover</button>
              </div>
            </div>
          </div>`; }).join("") + `<button type="button" class="clear-bag" data-bclear>Esvaziar sacola</button>`
      : `<p class="drawer-empty">Sua sacola está vazia.</p>`;
    $("#drawer-total").textContent = brl(cartTotal());
  }

  /* ---------- rodapé ---------- */
  /* ---------- redes sociais (ícones redondos) ---------- */
  // aceita "@usuario", "usuario" ou o link completo
  const perfil = (v, base) => { v = String(v || "").trim(); if (!v) return ""; if (/^https?:\/\//i.test(v)) return v; return base + v.replace(/^@/, ""); };
  function redesHtml() {
    const r = [
      ["instagram", "Instagram", perfil(L.instagram, "https://www.instagram.com/")],
      ["facebook", "Facebook", perfil(L.facebook, "https://www.facebook.com/")],
      ["whatsapp", "WhatsApp", `https://wa.me/${L.whatsapp}`]
    ].filter(([, , u]) => u);
    return r.map(([k, nome, u]) => `<a class="round-ico ${k}" href="${esc(u)}" target="_blank" rel="noopener" aria-label="${nome}" title="${nome}">${icon[k]}</a>`).join("");
  }

  function renderFooter() {
    const el = $("#site-footer"); if (!el) return;
    el.innerHTML = `
      <footer class="site-footer" id="rodape">
        <div class="container footer-cols">
          <div><span class="brand">${esc(L.nome)}</span><span>${esc(L.slogan)}</span>
            <div class="social" aria-label="Redes sociais">${redesHtml()}</div></div>
          <div><strong>Ajuda e suporte</strong><a href="index.html#faq">Perguntas frequentes</a><a href="#">Entrega e frete</a><a href="#">Trocas e devoluções</a><a href="#">Política de privacidade</a><a href="#">Termos de uso</a></div>
          <div><strong>Atendimento</strong><span>Telefone: ${esc(L.telefone)}</span><a href="https://wa.me/${esc(L.whatsapp)}" target="_blank" rel="noopener">WhatsApp: ${esc(L.whatsappTexto)}</a><span>${esc(L.horario)}</span><a href="mailto:${esc(L.email)}">${esc(L.email)}</a></div>
        </div>
        <div class="container footer-bottom">
          <span>Pedidos pelo WhatsApp · Pagamento combinado direto com a loja (Pix ou cartão)</span>
          <span>© ${new Date().getFullYear()} ${esc(L.nome)} · Todos os direitos reservados</span>
        </div>
      </footer>`;
  }

  /* ---------- card de produto ---------- */
  function card(p, { buy = false } = {}) {
    const pct = off(p);
    const badge = p.esgotado ? `<span class="badge soldout">Esgotado</span>` : pct ? `<span class="badge sale">${pct}% off</span>` : p.destaque === "novo" ? `<span class="badge">Novo</span>` : "";
    const avise = `https://wa.me/${esc(L.whatsapp)}?text=${encodeURIComponent(`Olá! O produto "${p.nome}" vai voltar ao estoque?`)}`;
    const isFav = favs.includes(p.id);
    return `<article class="card">
      <div class="card-media">
        <a href="produto.html?id=${esc(p.id)}" class="ph">${foto(p)}</a>${badge}
        <button type="button" class="fav" aria-label="Favoritar ${esc(p.nome)}" aria-pressed="${isFav}" data-fav="${esc(p.id)}">${icon.heart}</button>
      </div>
      <div class="card-body">
        <a href="produto.html?id=${esc(p.id)}" class="name">${esc(p.nome)}</a>
        ${pct ? `<span class="old">De ${brl(p.precoAntigo)}</span>` : ""}
        <span class="from">A partir de:</span>
        <strong class="price">${brl(p.preco)}</strong>
        <span class="from">${parcela(p.preco)}</span>
        ${p.esgotado ? `<a href="${avise}" target="_blank" rel="noopener" class="btn btn-outline">Avise-me</a>`
          : buy ? `<button type="button" class="btn" data-buy="${esc(p.id)}">Comprar</button>`
              : `<a href="produto.html?id=${esc(p.id)}" class="btn btn-outline" style="border-color:var(--brand);color:var(--brand)">Ver produto</a>`}
      </div></article>`;
  }

  /* ---------- favoritos (ficam salvos no navegador, sem login) ---------- */
  function updateFavCount() {
    favs = favs.filter((id) => byId(id)); // some sozinho se o produto foi excluído da loja
    const e = $("#fav-count"); if (e) e.textContent = favs.length;
  }
  function renderFavoritos() {
    const el = $("#fav-list"); if (!el) return;
    const list = favs.map(byId).filter(Boolean);
    $("#fav-total").textContent = list.length ? `${list.length} ${list.length === 1 ? "produto salvo" : "produtos salvos"}` : "";
    $("#fav-actions").style.display = list.length ? "flex" : "none";
    el.innerHTML = list.length ? `<div class="grid">${list.map((p) => card(p, { buy: true })).join("")}</div>`
      : `<div class="empty-box"><h2>Você ainda não tem favoritos.</h2><p>Toque no coração ♡ dos produtos que você gostar. Eles ficam guardados aqui, mesmo se você fechar o site.</p><a href="categoria.html" class="btn btn-upper">Ver produtos</a></div>`;
  }
  function initFavoritos() {
    $("#fav-all").addEventListener("click", () => { favs.forEach((id) => { const p = byId(id); if (p) { const f = cart.find((i) => i.id === id && i.cor === (p.cores?.[0] || "") && i.tamanho === (p.tamanhos?.[0] || "")); if (!f) cart.push({ id, cor: p.cores?.[0] || "", tamanho: p.tamanhos?.[0] || "", qty: 1 }); } }); saveCart(); openBag(true); });
    $("#fav-clear").addEventListener("click", () => { if (!confirm("Tirar todos os produtos dos favoritos?")) return; favs = []; store.set("fb_favoritos", favs); updateFavCount(); renderFavoritos(); });
    renderFavoritos();
  }
  // se a pessoa tiver o site aberto em outra aba, os favoritos e a sacola se atualizam juntos
  window.addEventListener("storage", (e) => {
    if (e.key === "fb_favoritos") { favs = store.get("fb_favoritos", []); updateFavCount(); renderFavoritos(); document.querySelectorAll("[data-fav]").forEach((b) => b.setAttribute("aria-pressed", String(favs.includes(b.dataset.fav)))); }
    if (e.key === "fb_sacola") { cart = store.get("fb_sacola", []); renderBag(); }
  });

  // cliques de favoritar e comprar em qualquer página
  document.addEventListener("click", (e) => {
    const f = e.target.closest("[data-fav]");
    if (f) {
      const id = f.dataset.fav;
      const added = !favs.includes(id);
      favs = added ? [...favs, id] : favs.filter((x) => x !== id);
      store.set("fb_favoritos", favs);
      document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach((b) => b.setAttribute("aria-pressed", String(favs.includes(id))));
      updateFavCount();
      if (document.body.dataset.page === "favoritos") renderFavoritos();
      toast(added ? "Salvo nos favoritos ♥" : "Removido dos favoritos.");
      return;
    }
    const b = e.target.closest("[data-buy]");
    if (b) addToCart(b.dataset.buy);
  });

  function accordion(list, openIndex = 0) {
    return list.map((x, i) => `<div class="acc">
      <button type="button" aria-expanded="${i === openIndex}" data-acc><span>${esc(x.t)}</span><span aria-hidden="true">${i === openIndex ? "−" : "+"}</span></button>
      <p ${i === openIndex ? "" : "hidden"}>${esc(x.c)}</p></div>`).join("");
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-acc]"); if (!b) return;
    const group = b.closest("[data-acc-group]");
    const willOpen = b.getAttribute("aria-expanded") !== "true";
    group.querySelectorAll("[data-acc]").forEach((x) => {
      x.setAttribute("aria-expanded", "false"); x.lastElementChild.textContent = "+"; x.nextElementSibling.hidden = true;
    });
    if (willOpen) { b.setAttribute("aria-expanded", "true"); b.lastElementChild.textContent = "−"; b.nextElementSibling.hidden = false; }
  });

  /* ---------- página inicial ---------- */
  function initHome() {
    // banner
    let slide = 0, tick = 0;
    const hero = $("#hero");
    const many = L.banners.length > 1;
    if (!L.banners.length) hero.hidden = true;
    const drawHero = () => {
      const s = L.banners[slide]; if (!s) return;
      hero.innerHTML = `<div class="hero-slide ${s.imagem ? "has-img" : ""}" ${s.imagem ? `style="background-image:url('${esc(s.imagem)}')"` : ""}>
        <div class="hero-text">${s.kicker ? `<p class="kicker">${esc(s.kicker)}</p>` : ""}<h1>${esc(s.titulo)}</h1>${s.texto ? `<p>${esc(s.texto)}</p>` : ""}
        <a href="categoria.html" class="btn">Ver produtos</a></div>
        ${many ? `<button type="button" class="hero-arrow prev" aria-label="Banner anterior" data-go="-1">‹</button>
        <button type="button" class="hero-arrow next" aria-label="Próximo banner" data-go="1">›</button>
        <div class="hero-dots">${L.banners.map((_, i) => `<button type="button" aria-label="Ir para o banner ${i + 1}" aria-current="${i === slide}" data-to="${i}"><span></span></button>`).join("")}</div>` : ""}
      </div>`;
    };
    hero.addEventListener("click", (e) => {
      const g = e.target.closest("[data-go]"), t = e.target.closest("[data-to]");
      if (g) slide = (slide + Number(g.dataset.go) + L.banners.length) % L.banners.length;
      else if (t) slide = Number(t.dataset.to); else return;
      tick = 0; drawHero();
    });
    drawHero();

    // troca de banner a cada 6 segundos (só se tiver mais de um)
    if (many) setInterval(() => { if (++tick % 6 === 0) { slide = (slide + 1) % L.banners.length; drawHero(); } }, 1000);

    const ci = L.catImagens || {};
    $("#cats").innerHTML = Object.keys(L.menu).map((c) =>
      `<a href="${catUrl(c)}"><div class="ph">${ci[c] ? `<img class="cover" src="${esc(ci[c])}" alt="" loading="lazy">` : "Imagem"}</div><span>${esc(c)}</span></a>`).join("");

    // títulos das seções (editáveis no admin)
    const T = L.titulos || {};
    const setTxt = (sel, v) => { const e = $(sel); if (e && v) e.textContent = v; };
    setTxt("#t-ofertas", T.ofertas); setTxt("#t-novidades", T.novidades); setTxt("#t-faq", T.faq); setTxt("#t-sobre", T.sobre);

    const deals = P.filter((p) => p.destaque === "oferta").slice(0, 4);
    const news = P.filter((p) => p.destaque === "novo").slice(0, 4);
    $("#deals").innerHTML = deals.map((p) => card(p, { buy: true })).join("");
    $("#news").innerHTML = news.map((p) => card(p)).join("");
    $("#sec-ofertas").hidden = !deals.length; // some se não tiver nenhum produto marcado
    $("#sec-novidades").hidden = !news.length;

    // blocos de coleção (editáveis no admin). Cada um escolhe onde aparece.
    const padrao = { mostrar: true, lugar: "ofertas", kicker: "Coleção verão", titulo: "Banho, praia e piscina", texto: "Toalhas macias e felpudas para os dias de sol.", botao: "Ver coleção", link: catUrl("Banho"), imagem: "" };
    const blocos = L.promos || [L.promo || padrao];
    const slots = { topo: "#promo-topo", ofertas: "#promo", novidades: "#promo-novidades", faq: "#promo-faq" };
    blocos.filter((b) => b && b.mostrar !== false).forEach((b) => {
      const slot = $(slots[b.lugar] || "#promo");
      slot.insertAdjacentHTML("beforeend", `<section class="section promo-wrap"><a href="${esc(b.link || "categoria.html")}" class="promo">
        <div class="promo-text">${b.kicker ? `<p class="kicker">${esc(b.kicker)}</p>` : ""}<h2>${esc(b.titulo)}</h2>${b.texto ? `<p>${esc(b.texto)}</p>` : ""}<span class="btn">${esc(b.botao || "Ver coleção")}</span></div>
        <div class="promo-img ph">${b.imagem ? `<img class="cover" src="${esc(b.imagem)}" alt="" loading="lazy">` : "Imagem do bloco"}</div></a></section>`);
    });
    // alterna a imagem entre direita e esquerda, na ordem em que os blocos aparecem na página
    document.querySelectorAll(".promo-slot .promo").forEach((el, i) => el.classList.toggle("reverse", i % 2 === 1));

    const V = L.vantagens || [
      { t: "Frete grátis", d: `Acima de ${brl(L.freteGratisAcima)}` }, { t: "Parcele sem juros", d: `Em até ${L.parcelasSemJuros}x no cartão` },
      { t: "Troca fácil", d: "Primeira troca grátis" }, { t: "Pedido pelo WhatsApp", d: "Sem pagamento pelo site" }];
    $("#perks").innerHTML = V.map((v) => `<div><strong>${esc(v.t)}</strong><span>${esc(v.d)}</span></div>`).join("");
    $("#perks").parentElement.hidden = !V.length;
    $("#faq-list").innerHTML = accordion(L.faq.map((f) => ({ t: f.p, c: f.r })));
    $("#sobre").textContent = L.sobre;
  }

  /* ---------- categoria / busca ---------- */
  function initCategoria() {
    const c = params.get("c"), sub = params.get("sub"), q = (params.get("q") || "").trim(), filtro = params.get("filtro");
    let base = P, title = "Todos os produtos";
    if (c) { base = base.filter((p) => p.categoria === c); title = c; }
    if (filtro === "oferta") { base = base.filter((p) => p.destaque === "oferta"); title = "Ofertas"; }
    if (filtro === "outlet") { base = base.filter((p) => off(p) > 0); title = "Outlet"; }
    if (q) { base = searchProducts(q, base); title = `Busca: “${q}”`; }
    document.title = `${title} — ${L.nome}`;
    $("#cat-title").textContent = title;
    $("#crumb").innerHTML = c ? `<a href="${catUrl(c)}">${esc(c)}</a>${sub ? ` <span aria-hidden="true">›</span> <b>${esc(sub)}</b>` : ""}` : `<b>${esc(title)}</b>`;
    if (!sub && c) $("#crumb").innerHTML = `<b>${esc(c)}</b>`;

    const uniq = (arr) => [...new Set(arr)].filter(Boolean);
    const groups = [
      { k: "tipo", t: "Tipo", opts: uniq(base.map((p) => p.tipo)) },
      { k: "tam", t: "Tamanho", opts: uniq(base.flatMap((p) => p.tamanhos || [])) },
      { k: "cor", t: "Cor", opts: uniq(base.flatMap((p) => p.cores || [])) },
      { k: "preco", t: "Preço", opts: ["Até R$ 100", "R$ 100 a R$ 200", "Acima de R$ 200"] }
    ].filter((g) => g.opts.length);
    const on = { tipo: new Set(sub ? [sub] : []), tam: new Set(), cor: new Set(), preco: new Set() };

    const filtersEl = $("#filters");
    filtersEl.innerHTML = groups.map((g) => `<fieldset><legend>${g.t}</legend>
      ${g.opts.map((o) => `<label><input type="checkbox" data-k="${g.k}" value="${esc(o)}" ${on[g.k].has(o) ? "checked" : ""}>${esc(o)}</label>`).join("")}</fieldset>`).join("")
      + `<button type="button" class="btn btn-outline" id="clear">Limpar filtros (<span id="active">0</span>)</button>`;

    const inPrice = (p, r) => r === "Até R$ 100" ? p.preco <= 100 : r === "R$ 100 a R$ 200" ? p.preco > 100 && p.preco <= 200 : p.preco > 200;
    const draw = () => {
      let list = base.filter((p) =>
        (!on.tipo.size || on.tipo.has(p.tipo)) &&
        (!on.tam.size || (p.tamanhos || []).some((x) => on.tam.has(x))) &&
        (!on.cor.size || (p.cores || []).some((x) => on.cor.has(x))) &&
        (!on.preco.size || [...on.preco].some((r) => inPrice(p, r))));
      const sort = $("#sort").value;
      if (sort === "menor") list = [...list].sort((a, b) => a.preco - b.preco);
      if (sort === "maior") list = [...list].sort((a, b) => b.preco - a.preco);
      if (sort === "desconto") list = [...list].sort((a, b) => off(b) - off(a));
      if (sort === "novos") list = [...list].sort((a, b) => (b.destaque === "novo") - (a.destaque === "novo"));
      $("#count").textContent = `${list.length} ${list.length === 1 ? "produto" : "produtos"}`;
      const nActive = Object.values(on).reduce((s, x) => s + x.size, 0);
      $("#active").textContent = nActive;
      const fb = $("#filter-badge"); if (fb) fb.textContent = nActive ? `(${nActive})` : "";
      $("#results").innerHTML = list.length ? `<div class="grid">${list.map((p) => card(p, { buy: true })).join("")}</div>`
        : q && !nActive
          ? `<div class="empty-box"><h2>Não encontramos “${esc(q)}”</h2><p>Tente outra palavra ou veja as categorias:</p>
              <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:20px">${Object.keys(L.menu).map((k) => `<a href="${catUrl(k)}" class="btn btn-outline btn-sm">${esc(k)}</a>`).join("")}</div>
              <a href="https://wa.me/${esc(L.whatsapp)}?text=${encodeURIComponent(`Olá! Vocês têm ${q}?`)}" target="_blank" rel="noopener" class="btn btn-upper">Perguntar no WhatsApp</a></div>`
          : `<div class="empty-box"><h2>Nenhum produto encontrado</h2><p>Tente limpar os filtros ou buscar outro termo.</p><a href="categoria.html" class="btn btn-upper">Ver todos os produtos</a></div>`;
    };
    filtersEl.addEventListener("change", (e) => {
      const i = e.target; if (!i.dataset.k) return;
      i.checked ? on[i.dataset.k].add(i.value) : on[i.dataset.k].delete(i.value); draw();
    });
    $("#clear").addEventListener("click", () => { Object.values(on).forEach((s) => s.clear()); filtersEl.querySelectorAll("input").forEach((i) => (i.checked = false)); draw(); });
    $("#sort").addEventListener("change", draw);
    draw();
  }

  /* ---------- produto ---------- */
  function initProduto() {
    const p = byId(params.get("id")) || P[0];
    document.title = `${p.nome} — ${L.nome}`;
    const st = { cor: p.cores?.[0] || "", tam: p.tamanhos?.[0] || "", qty: 1, foto: 1 };
    const pct = off(p);
    const pix = p.preco * (1 - L.descontoPix / 100);
    const url = location.href;

    $("#crumb").innerHTML = `<a href="${catUrl(p.categoria)}">${esc(p.categoria)}</a> <span aria-hidden="true">›</span> <a href="${catUrl(p.categoria, p.tipo)}">${esc(p.tipo)}</a> <span aria-hidden="true">›</span> <b>${esc(p.nome)}</b>`;
    $("#pdp").innerHTML = `
      <div class="gallery">
        ${p.fotos.length > 1 ? `<div class="thumbs">${p.fotos.map((f, i) => `<button type="button" aria-label="Ver foto ${i + 1}" aria-current="${i === 0}" data-foto="${i}"><img class="cover" src="${esc(f)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
        <div class="main-photo ph" id="main-photo">${p.imagem ? foto(p) : "Foto do produto"}</div>
      </div>
      <div class="info">
        <div><h1>${esc(p.nome)}</h1><p class="code">Cód.: ${esc(p.id.toUpperCase())}</p></div>
        <div>${pct ? `<p class="old" style="margin:0">De ${brl(p.precoAntigo)}</p>` : ""}
          <p class="big-price">${brl(p.preco)}</p>
          <p class="small">${parcela(p.preco)} · ${brl(pix)} no Pix (${L.descontoPix}% off)</p></div>
        ${p.cores?.length ? `<div style="border-top:1px solid var(--line);padding-top:18px"><p class="opt-title">Cor: <span id="cor-label">${esc(st.cor)}</span></p>
          <div class="swatches">${p.cores.map((c, i) => `<button type="button" aria-label="${esc(c)}" aria-pressed="${i === 0}" data-cor="${esc(c)}"><span style="background:${window.CORES[c] || "#ccc"}"></span></button>`).join("")}</div></div>` : ""}
        ${p.tamanhos?.length ? `<div><p class="opt-title">Tamanho: <span id="tam-label">${esc(st.tam)}</span></p>
          <div class="sizes">${p.tamanhos.map((t, i) => `<button type="button" class="${t.length <= 3 ? "round" : ""}" aria-pressed="${i === 0}" data-tam="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>` : ""}
        <div style="display:flex;align-items:center;gap:14px"><span class="opt-title" style="margin:0">Quantidade:</span>
          <div class="qty"><button type="button" aria-label="Diminuir quantidade" data-q="-1">−</button><span aria-live="polite" id="qty">1</span><button type="button" aria-label="Aumentar quantidade" data-q="1">+</button></div></div>
        ${p.esgotado ? `<p class="soldout-msg">Esgotado no momento. Fale com a gente para saber quando volta.</p>` : ""}
        <div class="buy-row">${p.esgotado
          ? `<a class="btn" href="https://wa.me/${esc(L.whatsapp)}?text=${encodeURIComponent(`Olá! O produto "${p.nome}" vai voltar ao estoque?`)}" target="_blank" rel="noopener">Avise-me pelo WhatsApp</a>`
          : `<button type="button" class="btn" id="buy">Comprar</button>`}
          <button type="button" class="fav" aria-label="Favoritar" aria-pressed="${favs.includes(p.id)}" data-fav="${esc(p.id)}">${icon.heart}</button></div>
        <div><p class="opt-title">Compartilhe este produto:</p><div class="share">
          <a class="round-ico whatsapp" href="https://wa.me/?text=${encodeURIComponent(p.nome + " " + url)}" target="_blank" rel="noopener" aria-label="Compartilhar no WhatsApp" title="WhatsApp">${icon.whatsapp}</a>
          <a class="round-ico facebook" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener" aria-label="Compartilhar no Facebook" title="Facebook">${icon.facebook}</a>
          <button type="button" class="round-ico instagram" id="share-ig" aria-label="Compartilhar no Instagram" title="Instagram">${icon.instagram}</button></div></div>
        <div class="tabs" data-acc-group>${accordion([
          { t: "Descrição", c: p.descricao || "[Descreva o produto: tecido, toque, acabamento e para quem ele é ideal.]" },
          { t: "Composição e medidas", c: p.composicao || "Composição: [X]% algodão\nMedidas: [medidas]" },
          { t: "Cuidados", c: p.cuidados || "[Instruções de lavagem, secagem e passadoria.]" }])}</div>
      </div>`;

    const pdp = $("#pdp");
    pdp.addEventListener("click", (e) => {
      const f = e.target.closest("[data-foto]"), c = e.target.closest("[data-cor]"), t = e.target.closest("[data-tam]"), q = e.target.closest("[data-q]");
      if (f) { pdp.querySelectorAll("[data-foto]").forEach((b) => b.setAttribute("aria-current", String(b === f))); $("#main-photo").innerHTML = `<img class="cover" src="${esc(p.fotos[Number(f.dataset.foto)])}" alt="${esc(p.nome)}">`; }
      if (c) { st.cor = c.dataset.cor; $("#cor-label").textContent = st.cor; pdp.querySelectorAll("[data-cor]").forEach((b) => b.setAttribute("aria-pressed", String(b === c))); }
      if (t) { st.tam = t.dataset.tam; $("#tam-label").textContent = st.tam; pdp.querySelectorAll("[data-tam]").forEach((b) => b.setAttribute("aria-pressed", String(b === t))); }
      if (q) { st.qty = Math.max(1, st.qty + Number(q.dataset.q)); $("#qty").textContent = st.qty; }
    });
    $("#buy")?.addEventListener("click", () => addToCart(p.id, st.cor, st.tam, st.qty));
    // Instagram não tem botão de compartilhar pela internet: no celular abre o menu de compartilhar
    // (onde aparece o Instagram); no computador, copia o link para colar no Instagram.
    $("#share-ig").addEventListener("click", async () => {
      if (navigator.share) { try { await navigator.share({ title: p.nome, text: p.nome, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
      try { await navigator.clipboard.writeText(url); toast("Link copiado! Cole no Instagram (Direct ou Stories)."); }
      catch (e) { prompt("Copie o link e cole no Instagram:", url); }
      window.open("https://www.instagram.com/", "_blank", "noopener");
    });

    $("#related").innerHTML = P.filter((x) => x.id !== p.id && x.categoria === p.categoria).concat(P.filter((x) => x.categoria !== p.categoria)).slice(0, 4).map((x) => card(x)).join("");
  }

  /* ---------- carrinho ---------- */
  function renderCartPage() {
    const main = $("#cart"); if (!main) return;
    const keep = { nome: $("#nome")?.value || "", cep: $("#cep-cart")?.value || "" };
    setTimeout(() => { if ($("#nome")) { $("#nome").value = keep.nome; $("#cep-cart").value = keep.cep; } });
    if (!cart.length) {
      main.innerHTML = `<div class="empty-box"><h2>Seu carrinho está vazio.</h2><p>Para continuar comprando, navegue pelas categorias do site ou faça uma busca pelo seu produto.</p><a href="categoria.html" class="btn btn-upper">Escolher produtos</a></div>`;
      return;
    }
    const sub = cartTotal();
    const frete = sub >= L.freteGratisAcima ? "Grátis" : "A combinar";
    main.innerHTML = `<div class="cart-layout">
      <div class="cart-list">
        ${cart.map((i, idx) => { const p = byId(i.id); if (!p) return ""; return `<div class="cart-item">
          <div class="ph">${foto(p, "Foto")}</div>
          <div class="meta"><a href="produto.html?id=${esc(p.id)}" style="font-size:15px;font-weight:500">${esc(p.nome)}</a>
            <span>${esc([i.cor && "Cor: " + i.cor, i.tamanho && "Tamanho: " + i.tamanho].filter(Boolean).join(" · "))}</span>
            <button type="button" class="remove" data-rm="${idx}">Remover</button></div>
          <div class="qty"><button type="button" aria-label="Diminuir quantidade" data-dq="${idx}" data-d="-1">−</button><span>${i.qty}</span><button type="button" aria-label="Aumentar quantidade" data-dq="${idx}" data-d="1">+</button></div>
          <strong class="line-total">${brl(p.preco * i.qty)}</strong></div>`; }).join("")}
        <a href="categoria.html" style="display:inline-block;padding:18px 0;font-size:14px;font-weight:600;color:var(--brand)">← Continuar comprando</a>
      </div>
      <aside class="summary" aria-label="Resumo do pedido">
        <h2>Resumo do pedido</h2>
        <div class="totals">
          <div><span>Subtotal (${cartCount()} itens)</span><span>${brl(sub)}</span></div>
          <div><span>Frete</span><span>${frete}</span></div>
          ${sub < L.freteGratisAcima ? `<div class="note"><span>Faltam ${brl(L.freteGratisAcima - sub)} para o frete grátis</span></div>` : ""}
          <div class="grand"><span>Total</span><span>${brl(sub)}</span></div>
        </div>
        <div><label for="nome">Seu nome</label><div class="field-row"><input id="nome" autocomplete="name" placeholder="Como podemos te chamar?" style="border-right:1px solid var(--line-2)"></div></div>
        <div><label for="cep-cart">CEP de entrega</label><div class="field-row"><input id="cep-cart" inputmode="numeric" placeholder="Digite seu CEP" style="border-right:1px solid var(--line-2)"></div></div>
        <button type="button" class="btn btn-upper" data-send style="min-height:54px;border-radius:0;font-size:15px">Enviar pedido pelo WhatsApp</button>
        <span class="note" style="text-align:center">Nada é pago pelo site. O pedido abre no WhatsApp da ${esc(L.nome)} e lá combinamos pagamento (Pix ou cartão) e entrega.</span>
      </aside></div>`;
  }

  function initCarrinho() {
    $("#cart").addEventListener("click", (e) => {
      const rm = e.target.closest("[data-rm]"), dq = e.target.closest("[data-dq]");
      if (rm) { cart.splice(Number(rm.dataset.rm), 1); saveCart(); }
      if (dq) { const it = cart[Number(dq.dataset.dq)]; it.qty = Math.max(1, it.qty + Number(dq.dataset.d)); saveCart(); }
    });
    renderCartPage();
  }

  /* ---------- enviar o pedido para o WhatsApp da loja ---------- */
  function pedidoTexto() {
    const nome = $("#nome")?.value.trim(), cep = $("#cep-cart")?.value.trim();
    const linhas = cart.map((i) => { const p = byId(i.id); return p ? `• ${i.qty}x ${p.nome}${i.cor ? " — " + i.cor : ""}${i.tamanho ? " / " + i.tamanho : ""} — ${brl(p.preco * i.qty)}` : ""; }).filter(Boolean);
    return `Olá, ${L.nome}! Quero fazer este pedido:\n\n${linhas.join("\n")}\n\nTotal: ${brl(cartTotal())}${nome ? "\nNome: " + nome : ""}${cep ? "\nCEP: " + cep : ""}`;
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-send]")) return;
    if (!cart.length) { toast("Sua sacola está vazia."); return; }
    window.open(`https://wa.me/${L.whatsapp}?text=${encodeURIComponent(pedidoTexto())}`, "_blank", "noopener");
  });

  /* ---------- iniciar ---------- */
  renderHeader();
  renderFooter();
  updateFavCount();
  // pede ao navegador para não apagar sozinho os dados salvos (favoritos e sacola)
  try { navigator.storage?.persist?.(); } catch (e) {}
  const page = document.body.dataset.page;
  if (page === "favoritos") initFavoritos();
  if (page === "home") initHome();
  if (page === "categoria") initCategoria();
  if (page === "produto") initProduto();
  if (page === "carrinho") initCarrinho();
})();
