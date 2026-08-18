// ============================================================
//  BrewTale — brewtale-data.js
//  Camada de dados compartilhada entre todas as páginas e o admin
//  Usa localStorage como banco de dados
// ============================================================

const BrewData = {

  // ── CHAVES localStorage ────────────────────────────────────
  KEYS: {
    loja:       'admin_produtos_loja',
    livros:     'admin_livros',
    cafe:       'admin_cafe',
    pedidos:    'pedidos',
    alugueis:   'adminRentals',
    mensagens:  'mensagens_contato',
    user:       'currentUser',
    personagens:'brewtale_personagens',
    episodios:  'brewtale_episodios',
  },

  // ── HELPERS ────────────────────────────────────────────────
  _get(key)        { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } },
  _set(key, val)   { localStorage.setItem(key, JSON.stringify(val)); },

  // ── USUÁRIO ────────────────────────────────────────────────
  getUser() {
    try {
      const s = sessionStorage.getItem('user') || localStorage.getItem(this.KEYS.user);
      return s ? JSON.parse(s) : null;
    } catch { return null; }
  },
  setUser(u) {
    sessionStorage.setItem('user', JSON.stringify(u));
    localStorage.setItem(this.KEYS.user, JSON.stringify(u));
  },
  clearUser() {
    sessionStorage.removeItem('user');
    localStorage.removeItem(this.KEYS.user);
  },
  isAdmin() {
    const u = this.getUser();
    return u && ['admin','staff'].includes(u.role);
  },

  // ── LOJA ───────────────────────────────────────────────────
  getLoja() {
    return this._get(this.KEYS.loja) || this._defaultLoja();
  },
  saveLoja(arr) { this._set(this.KEYS.loja, arr); },
  _defaultLoja() {
    const partes = ['parte 1','parte 2','parte 3','parte 4','parte 5','parte 6'];
    const p = [];
    for (let i = 1; i <= 192; i++) {
      p.push({
        id: i,
        nome: `Produto ${i} - ${partes[Math.floor((i-1)/32)]}`,
        categoria: partes[Math.floor((i-1)/32)],
        preco: 15 + (i % 85),
        precoAntigo: i % 5 === 0 ? 20 + (i % 60) : null,
        imagem: `assets/store/produto${i}.jpg`,
        badge: i % 7 === 0 ? 'new' : (i % 11 === 0 ? 'sale' : null),
        disponivel: true,
      });
    }
    return p;
  },

  // ── LIVROS ─────────────────────────────────────────────────
  getLivros() {
    return this._get(this.KEYS.livros) || this._defaultLivros();
  },
  saveLivros(arr) { this._set(this.KEYS.livros, arr); },
  _defaultLivros() {
    return [
      { id:1, titulo:"Orgulho e Preconceito",    autor:"Jane Austen",              categoria:"romance",   preco_venda:14.90, preco_aluguel:5.00,  imagem:"https://m.media-amazon.com/images/I/719esIW3D7L.jpg", descricao:"Um dos maiores romances da literatura inglesa.", tipo:"Romance Clássico", frase_curta:"É uma verdade universalmente reconhecida..." },
      { id:2, titulo:"A Culpa é das Estrelas",   autor:"John Green",               categoria:"romance",   preco_venda:24.99, preco_aluguel:8.00,  imagem:"https://m.media-amazon.com/images/I/811ivBP1rsL.jpg", descricao:"A história emocionante de Hazel e Augustus.", tipo:"Romance Jovem", frase_curta:"Você me colocou em um infinito dentro do meu finito." },
      { id:3, titulo:"O Pequeno Príncipe",       autor:"Antoine de Saint-Exupéry", categoria:"fantasia",  preco_venda:64.90, preco_aluguel:20.00, imagem:"https://upload.wikimedia.org/wikipedia/pt/4/47/O-pequeno-pr%C3%ADncipe.jpg", descricao:"Uma fábula poética sobre amor e amizade.", tipo:"Fábula", frase_curta:"O essencial é invisível aos olhos." },
      { id:4, titulo:"Rainha Vermelha",          autor:"Victoria Aveyard",         categoria:"fantasia",  preco_venda:45.90, preco_aluguel:8.00,  imagem:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQakmlUyxPXczz6iuZwsyjZJhGAyHTgnd9vtA&s", descricao:"Uma jovem descobre ter poderes em um mundo dividido entre sangue vermelho e prateado.", tipo:"Fantasia YA", frase_curta:"Qualquer pessoa pode trair qualquer pessoa." },
      { id:5, titulo:"O Nome do Vento",          autor:"Patrick Rothfuss",         categoria:"fantasia",  preco_venda:59.90, preco_aluguel:10.00, imagem:"https://m.media-amazon.com/images/I/91b0C2YNSrL.jpg", descricao:"A lenda de Kvothe, o mago mais temido e admirado.", tipo:"Alta Fantasia", frase_curta:"Há três coisas que ninguém pode esconder." },
      { id:6, titulo:"IT — A Coisa",             autor:"Stephen King",             categoria:"suspense",  preco_venda:59.90, preco_aluguel:9.00,  imagem:"https://m.media-amazon.com/images/I/81cgGEuaVAL.jpg", descricao:"Terror clássico de Stephen King.", tipo:"Terror", frase_curta:"Eles flutuam aqui embaixo." },
    ];
  },

  // ── CAFÉ ───────────────────────────────────────────────────
  getCafe() {
    return this._get(this.KEYS.cafe) || this._defaultCafe();
  },
  saveCafe(arr) { this._set(this.KEYS.cafe, arr); },
  _defaultCafe() {
    return [
      { id:1,  nome:"Cappuccino",                descricao:"Espresso com leite vaporizado e espuma cremosa",                 categoria:1, preco:12.90, estoque:50, imagem:"https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:2,  nome:"Café com Leite",            descricao:"Clássico café artesanal com leite integral",                    categoria:1, preco:8.90,  estoque:50, imagem:"https://images.unsplash.com/photo-1561882468-9110e03e0f78?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:3,  nome:"Espresso Duplo",            descricao:"Dose dupla de espresso encorpado",                              categoria:1, preco:7.50,  estoque:50, imagem:"https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:4,  nome:"Cold Brew",                 descricao:"Café extraído a frio por 12 horas — suave e refrescante",       categoria:4, preco:14.90, estoque:30, imagem:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:5,  nome:"Caramel Latte Ice",         descricao:"Latte gelado com calda de caramelo",                            categoria:4, preco:16.90, estoque:30, imagem:"https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:6,  nome:"Matcha Latte",              descricao:"Matcha japonês com leite vaporizado",                           categoria:2, preco:13.90, estoque:25, imagem:"https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:7,  nome:"Chá Earl Grey",             descricao:"Chá preto clássico com bergamota",                              categoria:2, preco:9.90,  estoque:40, imagem:"https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:8,  nome:"Hot Chocolate",             descricao:"Chocolate belga com chantilly artesanal",                       categoria:1, preco:15.90, estoque:35, imagem:"https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:9,  nome:"Cheesecake Frutas Vermelhas",descricao:"Fatia irresistível com coulis de frutas vermelhas",            categoria:3, preco:14.00, estoque:20, imagem:"https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:10, nome:"Brownie Duplo Chocolate",   descricao:"Brownie de chocolate amargo com nozes e sorvete",               categoria:3, preco:12.90, estoque:20, imagem:"https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:11, nome:"Croissant de Presunto",     descricao:"Croissant folhado com presunto e queijo",                       categoria:5, preco:11.90, estoque:25, imagem:"https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:12, nome:"Muffin de Blueberry",       descricao:"Muffin artesanal com mirtilos frescos",                         categoria:3, preco:10.90, estoque:30, imagem:"https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:13, nome:"Suco de Laranja Natural",   descricao:"Laranja espremida na hora, 300ml",                              categoria:6, preco:9.90,  estoque:40, imagem:"https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&auto=format&fit=crop&q=60", disponivel:true },
      { id:14, nome:"Mocha Cremoso",             descricao:"Espresso + chocolate belga + leite vaporizado",                 categoria:1, preco:15.90, estoque:35, imagem:"https://images.unsplash.com/photo-1551030173-122aabc4489c?w=400&auto=format&fit=crop&q=60", disponivel:true },
    ];
  },

  // ── PEDIDOS ────────────────────────────────────────────────
  getPedidos()       { return this._get(this.KEYS.pedidos)   || []; },
  savePedidos(arr)   { this._set(this.KEYS.pedidos, arr); },
  addPedido(pedido)  {
    const lista = this.getPedidos();
    pedido.id = pedido.id || Date.now();
    pedido.createdAt = pedido.createdAt || new Date().toISOString();
    pedido.status = pedido.status || 'pendente';
    lista.push(pedido);
    this.savePedidos(lista);
    return pedido;
  },

  // ── ALUGUÉIS ──────────────────────────────────────────────
  getAlugueis()      { return this._get(this.KEYS.alugueis)  || []; },
  saveAlugueis(arr)  { this._set(this.KEYS.alugueis, arr); },

  // ── MENSAGENS ─────────────────────────────────────────────
  getMensagens()     { return this._get(this.KEYS.mensagens) || []; },
  saveMensagens(arr) { this._set(this.KEYS.mensagens, arr); },
  addMensagem(msg)   {
    const lista = this.getMensagens();
    msg.data = new Date().toISOString();
    lista.push(msg);
    this.saveMensagens(lista);
  },

  // ── PERSONAGENS ───────────────────────────────────────────
  getPersonagens() {
    return this._get(this.KEYS.personagens) || this._defaultPersonagens();
  },
  savePersonagens(arr) { this._set(this.KEYS.personagens, arr); },
  _defaultPersonagens() {
    return [
      { id:1, nome:'Ink! Sans',       papel:'Barista Principal · Artista',      descricao:'O entusiasmado barista que transforma cada café em uma obra de arte.',                     especialidade:'Latte Art Exclusivo',   emoji:'🎨', cor_fundo:'linear-gradient(135deg,#1a1a2e,#16213e)', imagem_url:'', ativo:true, ordem:1 },
      { id:2, nome:'Error! Sans',     papel:'Cozinheiro Sênior · Pasteleiro',   descricao:'Meticuloso e perfeccionista. Seus bolos são absolutamente perfeitos.',                    especialidade:'Cheesecake de Glitch', emoji:'💀', cor_fundo:'linear-gradient(135deg,#0d0d0d,#1a1a1a)', imagem_url:'', ativo:true, ordem:2 },
      { id:3, nome:'Dream! Sans',     papel:'Atendente · Sommelier de Chás',    descricao:'Sempre sorrindo, faz qualquer cliente se sentir em casa.',                               especialidade:'Blend de Sonhos',      emoji:'🌌', cor_fundo:'linear-gradient(135deg,#2c3e50,#3498db)', imagem_url:'', ativo:true, ordem:3 },
      { id:4, nome:'Nightmare! Sans', papel:'Gerente · Sommelier de Cafés',     descricao:'O enigmático gerente. Frio na aparência, dedicado à qualidade.',                        especialidade:'Espresso das Trevas',  emoji:'🌙', cor_fundo:'linear-gradient(135deg,#1c0d33,#4a0080)', imagem_url:'', ativo:true, ordem:4 },
      { id:5, nome:'Dust! Sans',      papel:'Barista · Especialista Cold Brew', descricao:'Silencioso e eficiente. O mestre do cold brew extraído por 24 horas.',                  especialidade:'Cold Brew 24h',        emoji:'⚡', cor_fundo:'linear-gradient(135deg,#7f8c8d,#bdc3c7)', imagem_url:'', ativo:true, ordem:5 },
      { id:6, nome:'Killer! Sans',    papel:'Chef de Cozinha · Salgados',       descricao:'Intenso e apaixonado. Seu Croissant Infernal é lendário.',                              especialidade:'Croissant Infernal',   emoji:'🩸', cor_fundo:'linear-gradient(135deg,#e74c3c,#c0392b)', imagem_url:'', ativo:true, ordem:6 },
    ];
  },

  // ── EPISÓDIOS ─────────────────────────────────────────────
  getEpisodios() {
    return this._get(this.KEYS.episodios) || this._defaultEpisodios();
  },
  saveEpisodios(arr) { this._set(this.KEYS.episodios, arr); },
  _defaultEpisodios() {
    return [
      { id:1, titulo:'Bem-vindo ao BrewTale',        descricao:'Episódio piloto — conheça o café, os personagens e o universo AU.',           temporada:1, numero:1, youtube_id:'dQw4w9WgXcQ', duracao:'12:34', tags:'piloto,intro',   destaque:true,  publicado:true, views:1240 },
      { id:2, titulo:'O Primeiro Café de Ink!',      descricao:'Ink! Sans prepara seu primeiro latte art exclusivo.',                         temporada:1, numero:2, youtube_id:'dQw4w9WgXcQ', duracao:'08:21', tags:'ink,latte art',  destaque:false, publicado:true, views:870  },
      { id:3, titulo:'Segredos da Cozinha de Error', descricao:'Error! Sans revela a receita secreta do Cheesecake de Glitch.',               temporada:1, numero:3, youtube_id:'dQw4w9WgXcQ', duracao:'15:07', tags:'error,receita',  destaque:false, publicado:true, views:650  },
      { id:4, titulo:'A Noite de Nightmare',         descricao:'Nightmare! Sans fica sozinho no café após o fechamento.',                     temporada:2, numero:1, youtube_id:'dQw4w9WgXcQ', duracao:'18:30', tags:'nightmare',      destaque:true,  publicado:true, views:2100 },
    ];
  },

  // ── UTILITÁRIOS ───────────────────────────────────────────
  nextId(arr)    { return arr.length ? Math.max(...arr.map(x => x.id || 0)) + 1 : 1; },
  formatDate(d)  { if (!d) return '—'; return new Date(d).toLocaleDateString('pt-BR'); },
  formatCurrency(v){ return 'R$ ' + Number(v||0).toFixed(2).replace('.',','); },
};

// Auth helpers globais
function handleLogout() {
  if (confirm('Deseja realmente sair?')) {
    sessionStorage.clear();
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
  }
}

function checkAuth(redirectTo) {
  const user = BrewData.getUser();
  if (!user) { window.location.href = redirectTo || 'login.html'; return null; }
  return user;
}

function checkAdmin() {
  const user = BrewData.getUser();
  if (!user || !['admin','staff'].includes(user.role)) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// Toast global
function showToast(msg, type = 'success') {
  const existing = document.querySelectorAll('.brewtale-toast');
  existing.forEach(e => e.remove());
  const el = document.createElement('div');
  el.className = 'brewtale-toast';
  const colors = { success:'#27ae60', error:'#c0392b', info:'#2980b9', warning:'#e67e22' };
  el.style.cssText = `position:fixed;bottom:20px;right:20px;padding:12px 20px;border-radius:10px;background:${colors[type]||colors.success};color:#fff;font-weight:600;font-family:'Poppins',sans-serif;font-size:0.9rem;z-index:99999;box-shadow:0 4px 12px rgba(0,0,0,0.2);animation:btSlide 0.3s ease;`;
  document.head.insertAdjacentHTML('beforeend','<style>@keyframes btSlide{from{transform:translateX(120%);opacity:0}to{transform:translateX(0);opacity:1}}</style>');
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}
