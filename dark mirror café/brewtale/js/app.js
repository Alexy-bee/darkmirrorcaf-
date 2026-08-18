// ============================================================
//  BrewTale Café AU — app.js
//  Autenticação, dados e utilitários — 100% localStorage
//  Compatível com todas as páginas originais
// ============================================================

// ── Usuários padrão (criados automaticamente se não existirem) ─────
const DEFAULT_USERS = [
  { id:1, nome:'Administrador',  username:'admin',       email:'admin@brewtale.com',       senha:'password', role:'admin'   },
  { id:2, nome:'Funcionário',    username:'funcionario', email:'funcionario@brewtale.com',  senha:'password', role:'staff'   },
  { id:3, nome:'Cliente Demo',   username:'cliente',     email:'cliente@brewtale.com',      senha:'password', role:'cliente' },
];

function ensureDefaultUsers() {
  try {
    const saved = localStorage.getItem('brewtale_users');
    if (!saved || JSON.parse(saved).length === 0) {
      localStorage.setItem('brewtale_users', JSON.stringify(DEFAULT_USERS));
    }
  } catch(e) {
    localStorage.setItem('brewtale_users', JSON.stringify(DEFAULT_USERS));
  }
}
ensureDefaultUsers();

// ── Helpers de usuários ────────────────────────────────────────────
function getUsers() {
  try { return JSON.parse(localStorage.getItem('brewtale_users') || '[]'); } catch { return []; }
}
function saveUsers(users) { localStorage.setItem('brewtale_users', JSON.stringify(users)); }

// ── Sessão atual ───────────────────────────────────────────────────
function getCurrentUser() {
  try {
    const s = sessionStorage.getItem('user') || localStorage.getItem('currentUser');
    return s ? JSON.parse(s) : null;
  } catch { return null; }
}
function setCurrentUser(user) {
  const safe = { id:user.id, nome:user.nome, username:user.username, email:user.email, role:user.role };
  sessionStorage.setItem('user', JSON.stringify(safe));
  localStorage.setItem('currentUser', JSON.stringify(safe));
}
function clearCurrentUser() {
  sessionStorage.removeItem('user');
  localStorage.removeItem('currentUser');
  localStorage.removeItem('brewtale_user');
}

// ── LOGIN ──────────────────────────────────────────────────────────
function doLogin(username, password) {
  const users = getUsers();
  const user = users.find(u =>
    (u.username === username || u.email === username) && u.senha === password
  );
  if (!user) return { success: false, message: 'Usuário ou senha incorretos.' };
  setCurrentUser(user);
  return { success: true, user };
}

// ── CADASTRO ───────────────────────────────────────────────────────
function doRegister(nome, email, username, senha) {
  const users = getUsers();
  if (users.find(u => u.email === email))    return { success:false, message:'E-mail já cadastrado.' };
  if (users.find(u => u.username === username)) return { success:false, message:'Nome de usuário já em uso.' };
  if (senha.length < 6) return { success:false, message:'A senha deve ter pelo menos 6 caracteres.' };
  const newUser = {
    id: users.length ? Math.max(...users.map(u=>u.id)) + 1 : 1,
    nome, email, username, senha, role: 'cliente',
  };
  users.push(newUser);
  saveUsers(users);
  setCurrentUser(newUser);
  return { success:true, user:newUser };
}

// ── LOGOUT ─────────────────────────────────────────────────────────
function handleLogout() {
  if (confirm('Deseja realmente sair?')) {
    clearCurrentUser();
    window.location.href = 'login.html';
  }
}

// ── GUARDS ─────────────────────────────────────────────────────────
function requireLogin(redirect) {
  if (!getCurrentUser()) { window.location.href = redirect || 'login.html'; return false; }
  return true;
}
function requireAdmin() {
  const u = getCurrentUser();
  if (!u || !['admin','staff'].includes(u.role)) { window.location.href = 'login.html'; return false; }
  return true;
}

// ============================================================
//  LÓGICA DO FORMULÁRIO DE LOGIN (chamada pela página original)
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;

  // Redireciona se já estiver logado
  const user = getCurrentUser();
  if (user) {
    window.location.href = ['admin','staff'].includes(user.role) ? 'admin-unificado.html' : 'home.html';
    return;
  }

  function showMessage(text, type) {
    const msg = document.getElementById('message');
    if (!msg) return;
    msg.textContent = text;
    msg.className = type + ' show';
  }

  loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username')?.value?.trim() || '';
    const password = document.getElementById('password')?.value || '';
    if (!username || !password) { showMessage('Preencha todos os campos.', 'error'); return; }

    const btn = loginForm.querySelector('button[type=submit]');
    if (btn) { btn.disabled = true; btn.textContent = 'Entrando...'; }

    const result = doLogin(username, password);

    if (result.success) {
      showMessage('✅ Login realizado! Redirecionando...', 'success');
      setTimeout(() => {
        window.location.href = ['admin','staff'].includes(result.user.role)
          ? 'admin-unificado.html'
          : 'home.html';
      }, 800);
    } else {
      showMessage(result.message, 'error');
      if (btn) { btn.disabled = false; btn.textContent = 'Entrar'; }
    }
  });
});

// ============================================================
//  UTILITÁRIOS GLOBAIS
// ============================================================

function formatDate(d) {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('pt-BR'); } catch { return d; }
}
function formatDateTime(d) {
  if (!d) return '—';
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString('pt-BR') + ' ' + dt.toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'});
  } catch { return d; }
}
function formatCurrency(v) {
  return 'R$ ' + Number(v||0).toFixed(2).replace('.', ',');
}

// Toast global (compatível com páginas que chamam showToast)
function showToast(msg, type) {
  type = type || 'success';
  const colors = { success:'#27ae60', error:'#c0392b', info:'#2980b9', warning:'#e67e22' };
  document.querySelectorAll('.brewtale-toast').forEach(el => el.remove());
  const el = document.createElement('div');
  el.className = 'brewtale-toast';
  el.style.cssText = `position:fixed;bottom:20px;right:20px;padding:12px 20px;border-radius:10px;`
    + `background:${colors[type]||colors.success};color:#fff;font-weight:600;`
    + `font-family:'Poppins',sans-serif;font-size:0.9rem;z-index:99999;`
    + `box-shadow:0 4px 12px rgba(0,0,0,.2);animation:btToast 0.3s ease;`;
  if (!document.getElementById('bt-toast-style')) {
    const style = document.createElement('style');
    style.id = 'bt-toast-style';
    style.textContent = '@keyframes btToast{from{transform:translateX(120%);opacity:0}to{transform:translateX(0);opacity:1}}';
    document.head.appendChild(style);
  }
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ============================================================
//  DADOS COMPARTILHADOS
// ============================================================

// ── Livros ─────────────────────────────────────────────────
function getLivros() {
  try {
    const saved = localStorage.getItem('admin_livros');
    if (saved) { const p = JSON.parse(saved); if (p && p.length) return p; }
  } catch(e) {}
  return [
    {id:1,  titulo:'Orgulho e Preconceito',              autor:'Jane Austen',            categoria:'romance',  tipo:'Romance clássico',                    preco_venda:14.90, preco_aluguel:5.00,  descricao:'Um dos maiores romances da literatura inglesa, que explora temas de orgulho, preconceito e amor verdadeiro na sociedade do século XIX.',                                   frase_curta:'Quando o orgulho e o preconceito se encontram, nasce o amor.',           imagem:'https://m.media-amazon.com/images/I/719esIW3D7L._AC_UF1000,1000_QL80_.jpg', estoque:50,  disponivel:true},
  {id:2,  titulo:'A Culpa é das Estrelas',             autor:'John Green',             categoria:'romance',  tipo:'Romance jovem adulto',                preco_venda:24.99, preco_aluguel:8.00,  descricao:'A história emocionante de Hazel e Augustus, dois adolescentes que se conhecem em um grupo de apoio para pacientes com câncer.',                                            frase_curta:'Um amor intenso que desafia o tempo e a dor.',                           imagem:'https://m.media-amazon.com/images/I/811ivBP1rsL._UF1000,1000_QL80_.jpg',       estoque:50,  disponivel:true},
  {id:3,  titulo:'O Pequeno Príncipe',                 autor:'Antoine de Saint-Exupéry',categoria:'fantasia',tipo:'Fábula / Filosófico',                 preco_venda:64.90, preco_aluguel:20.00, descricao:'Uma fábula poética sobre amor, amizade e a busca pelo sentido da vida através dos olhos de um pequeno príncipe.',                                                          frase_curta:'O essencial é invisível aos olhos.',                                     imagem:'https://upload.wikimedia.org/wikipedia/pt/4/47/O-pequeno-pr%C3%ADncipe.jpg',     estoque:50,  disponivel:true},
  {id:4,  titulo:'Divergente',                         autor:'Veronica Roth',          categoria:'fantasia', tipo:'Ficção científica / Distopia',         preco_venda:78.32, preco_aluguel:25.00, descricao:'Em um futuro distópico, Beatrice deve escolher entre permanecer com sua família ou ser quem ela realmente é.',                                                             frase_curta:'Ela não pertence a nenhuma facção — e isso a torna perigosa.',           imagem:'https://m.media-amazon.com/images/I/81MyH0x3VYL._UF1000,1000_QL80_.jpg',           estoque:50,  disponivel:true},
  {id:5,  titulo:'A Rainha Vermelha',                  autor:'Victoria Aveyard',       categoria:'fantasia', tipo:'Fantasia / Distopia',                  preco_venda:101.84,preco_aluguel:30.00, descricao:'Mare Barrow descobre que possui um poder mortal que pode mudar o equilíbrio de um mundo dividido pela cor do sangue.',                                                     frase_curta:'Sangue prateado ou vermelho — o poder decide quem sobrevive.',           imagem:'https://m.media-amazon.com/images/I/718rKQisF7L._AC_UF1000,1000_QL80_.jpg',      estoque:50,  disponivel:true},
  {id:6,  titulo:'O Ladrão de Raios',                  autor:'Rick Riordan',           categoria:'fantasia', tipo:'Fantasia / Mitologia grega',           preco_venda:24.90, preco_aluguel:8.00,  descricao:'Percy Jackson descobre que é filho de Poseidon e precisa impedir uma guerra entre os deuses do Olimpo.',                                                                   frase_curta:'Um semideus descobre seu destino e precisa salvar o Olimpo.',            imagem:'https://m.media-amazon.com/images/I/61JenSx3wKL._AC_UF1000,1000_QL80_.jpg',         estoque:50,  disponivel:true},
  {id:7,  titulo:'O Mar de Monstros',                  autor:'Rick Riordan',           categoria:'fantasia', tipo:'Fantasia / Mitologia grega',           preco_venda:59.90, preco_aluguel:18.00, descricao:'Percy e seus amigos embarcam em uma jornada perigosa pelo Mar de Monstros para salvar o Acampamento Meio-Sangue.',                                                         frase_curta:'O mar guarda mais perigos do que qualquer monstro.',                     imagem:'https://upload.wikimedia.org/wikipedia/pt/f/ff/O_Mar_de_Monstros.jpg',         estoque:50,  disponivel:true},
  {id:8,  titulo:'A Maldição do Titã',                 autor:'Rick Riordan',           categoria:'fantasia', tipo:'Fantasia / Mitologia grega',           preco_venda:59.90, preco_aluguel:18.00, descricao:'Os heróis enfrentam a profecia e lutam contra o despertar dos Titãs.',                                                                                                     frase_curta:'O dever de um herói pode custar a própria vida.',                        imagem:'https://m.media-amazon.com/images/I/71ps3x0cJ9L._AC_UF1000,1000_QL80_.jpg',        estoque:50,  disponivel:true},
  {id:9,  titulo:'A Batalha do Labirinto',             autor:'Rick Riordan',           categoria:'fantasia', tipo:'Fantasia / Mitologia grega',           preco_venda:59.90, preco_aluguel:18.00, descricao:'Percy deve navegar pelo labirinto de Dédalo para impedir uma invasão ao acampamento.',                                                                                      frase_curta:'O labirinto cresce e ameaça engolir o mundo dos deuses.',               imagem:'https://m.media-amazon.com/images/I/A12XRUTsLbL._AC_UF1000,1000_QL80_.jpg',    estoque:50,  disponivel:true},
  {id:10, titulo:'O Último Olimpiano',                 autor:'Rick Riordan',           categoria:'fantasia', tipo:'Fantasia / Mitologia grega',           preco_venda:59.90, preco_aluguel:18.00, descricao:'A batalha final entre os semideuses e as forças de Cronos pelo destino do Olimpo.',                                                                                        frase_curta:'A batalha final decidirá o destino do Olimpo.',                         imagem:'https://m.media-amazon.com/images/I/61Yjvfi0obL._AC_UF1000,1000_QL80_.jpg',     estoque:50,  disponivel:true},
  {id:11, titulo:'Harry Potter e a Pedra Filosofal',   autor:'J.K. Rowling',           categoria:'fantasia', tipo:'Fantasia juvenil',                      preco_venda:38.00, preco_aluguel:12.00, descricao:'Harry Potter descobre que é um bruxo no seu 11º aniversário e entra para a Escola de Magia e Bruxaria de Hogwarts.',                                                       frase_curta:'Um menino descobre que é um bruxo e encontra seu destino.',              imagem:'https://m.media-amazon.com/images/I/61jgm6ooXzL.jpg',   estoque:50,  disponivel:true},
  {id:12, titulo:'Harry Potter e a Câmara Secreta',    autor:'J.K. Rowling',           categoria:'fantasia', tipo:'Fantasia juvenil',                      preco_venda:54.99, preco_aluguel:17.00, descricao:'Harry retorna a Hogwarts e enfrenta um mistério mortal escondido nas profundezas do castelo.',                                                                             frase_curta:'O perigo ronda Hogwarts, e um segredo mortal é revelado.',              imagem:'https://m.media-amazon.com/images/I/71NsVQ5MlwL._AC_UF1000,1000_QL80_.jpg',    estoque:50,  disponivel:true},
  {id:13, titulo:'Harry Potter e o Prisioneiro de Azkaban', autor:'J.K. Rowling',     categoria:'fantasia', tipo:'Fantasia juvenil',                      preco_venda:51.18, preco_aluguel:16.00, descricao:'Um perigoso prisioneiro escapa de Azkaban e pode estar caçando Harry Potter.',                                                                                            frase_curta:'Um fugitivo perigoso e um passado sombrio se cruzam.',                  imagem:'https://m.media-amazon.com/images/I/81QnqHwRiUL._AC_UF1000,1000_QL80_.jpg',       estoque:50,  disponivel:true},
  {id:14, titulo:'Harry Potter e o Cálice de Fogo',    autor:'J.K. Rowling',           categoria:'fantasia', tipo:'Fantasia juvenil',                      preco_venda:76.98, preco_aluguel:24.00, descricao:'Harry é misteriosamente escolhido para competir no perigoso Torneio Tribruxo.',                                                                                           frase_curta:'Três escolas, um torneio mortal e uma profecia em jogo.',               imagem:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSDazICD8Bh2Dt31lh5bfpEER9jDoZPfkHy7w&s',       estoque:50,  disponivel:true},
  {id:15, titulo:'Harry Potter e a Ordem da Fênix',    autor:'J.K. Rowling',           categoria:'fantasia', tipo:'Fantasia juvenil',                      preco_venda:98.91, preco_aluguel:30.00, descricao:'Harry e seus amigos formam uma resistência secreta contra o retorno de Voldemort.',                                                                                        frase_curta:'A resistência se ergue contra as trevas.',                              imagem:'https://m.media-amazon.com/images/I/81RI+iGwPGL.jpg',       estoque:50,  disponivel:true},
  {id:16, titulo:'Harry Potter e o Enigma do Príncipe',autor:'J.K. Rowling',           categoria:'fantasia', tipo:'Fantasia juvenil',                      preco_venda:57.30, preco_aluguel:18.00, descricao:'Harry descobre os segredos do passado de Voldemort enquanto a guerra se aproxima.',                                                                                        frase_curta:'Amizade, amor e sacrifício em tempos sombrios.',                        imagem:'https://m.media-amazon.com/images/I/81-jvnt+hgL._AC_UF1000,1000_QL80_.jpg',   estoque:50,  disponivel:true},
  {id:17, titulo:'Harry Potter e as Relíquias da Morte',autor:'J.K. Rowling',          categoria:'fantasia', tipo:'Fantasia juvenil',                      preco_venda:46.00, preco_aluguel:15.00, descricao:'A batalha final entre Harry Potter e Lord Voldemort pelo destino do mundo bruxo.',                                                                                        frase_curta:'O fim da jornada e o confronto final com o mal.',                       imagem:'https://m.media-amazon.com/images/I/81rvO7xcJOL.jpg',         estoque:50,  disponivel:true},
  {id:18, titulo:'A Seleção',                          autor:'Kiera Cass',             categoria:'romance',  tipo:'Distopia / Romance YA',                preco_venda:45.45, preco_aluguel:14.00, descricao:'America Singer participa de uma competição para conquistar o coração do Príncipe Maxon.',                                                                                  frase_curta:'Uma competição real onde o coração é o prêmio.',                        imagem:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkLAWYQcT8dVM-fblGfFEkQ_D7jIPoZqo8lQ&s',              estoque:50,  disponivel:true},
  {id:19, titulo:'Six of Crows',                       autor:'Leigh Bardugo',          categoria:'fantasia', tipo:'Fantasia / Aventura YA',                preco_venda:130.32,preco_aluguel:40.00, descricao:'Seis criminosos improváveis se unem para realizar o roubo impossível que pode mudar suas vidas.',                                                                         frase_curta:'Seis criminosos, um golpe impossível e altos riscos.',                  imagem:'https://m.media-amazon.com/images/I/91v7vX+P9SL._AC_UF1000,1000_QL80_.jpg',            estoque:50,  disponivel:true},
  {id:20, titulo:'O Príncipe Cruel',                   autor:'Holly Black',            categoria:'fantasia', tipo:'Fantasia sombria / YA',                 preco_venda:59.90, preco_aluguel:18.00, descricao:'Jude, uma mortal, deve navegar pela corte das fadas onde traição e intriga são comuns.',                                                                                   frase_curta:'Entre humanos e fadas, o poder é a maior tentação.',                    imagem:'https://m.media-amazon.com/images/I/81FH6q0EqYS._AC_UF1000,1000_QL80_.jpg',       estoque:50,  disponivel:true},
  {id:21, titulo:'Eleanor & Park',                     autor:'Rainbow Rowell',         categoria:'romance',  tipo:'Romance contemporâneo / YA',            preco_venda:49.90, preco_aluguel:15.00, descricao:'Dois adolescentes marginalizados encontram amor e conexão em meio às dificuldades da vida.',                                                                               frase_curta:'Primeiro amor, música e coragem para ser diferente.',                   imagem:'https://m.media-amazon.com/images/I/51-ki8g+Q0L._AC_UF1000,1000_QL80_.jpg',         estoque:50,  disponivel:true},
  {id:22, titulo:'A Corrida do Labirinto',              autor:'James Dashner',          categoria:'suspense', tipo:'Distopia / Aventura',                   preco_venda:59.90, preco_aluguel:18.00, descricao:'Thomas acorda em um elevador sem memória, cercado por um labirinto mortal que muda todas as noites.',                                                                      frase_curta:'Acordar sem memória foi só o começo.',                                  imagem:'https://m.media-amazon.com/images/I/61Bmp42GxZL._AC_UF1000,1000_QL80_.jpg',            estoque:50,  disponivel:true},
  {id:23, titulo:'Procurando Alaska',                  autor:'John Green',             categoria:'romance',  tipo:'Drama / Romance YA',                   preco_venda:39.90, preco_aluguel:12.00, descricao:'Miles conhece Alaska Young e sua vida muda para sempre em um internato no Alabama.',                                                                                       frase_curta:'Amizade, perdas e o mistério da vida.',                                 imagem:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTozPXlmQ70x5E76u4IRhWYrlIXPhYGj6U48w&s',    estoque:50,  disponivel:true},
  {id:24, titulo:'Treze Razões Pelas Quais',            autor:'Jay Asher',              categoria:'suspense', tipo:'Drama psicológico / YA',                preco_venda:44.90, preco_aluguel:14.00, descricao:'Clay Jensen recebe uma caixa misteriosa contendo gravações de Hannah Baker explicando por que tirou sua vida.',                                                            frase_curta:'Cada fita revela um motivo — e uma verdade dolorosa.',                  imagem:'https://m.media-amazon.com/images/I/91XE1NjuDeL._UF1000,1000_QL80_.jpg',         estoque:50,  disponivel:true},
  {id:25, titulo:'O Orfanato da Srta. Peregrine',      autor:'Ransom Riggs',           categoria:'fantasia', tipo:'Fantasia / Mistério YA',                preco_venda:69.90, preco_aluguel:22.00, descricao:'Jacob descobre um orfanato em ruínas habitado por crianças peculiares com habilidades extraordinárias.',                                                                   frase_curta:'Fotos antigas e crianças com dons extraordinários.',                    imagem:'https://m.media-amazon.com/images/I/81UsH2q8WqL._AC_UF1000,1000_QL80_.jpg',   estoque:50,  disponivel:true},
  {id:26, titulo:'Sempre em Frente (Carry On)',         autor:'Rainbow Rowell',         categoria:'fantasia', tipo:'Fantasia / Romance YA',                 preco_venda:59.90, preco_aluguel:18.00, descricao:'Simon Snow deve salvar o mundo mágico enquanto lida com seus sentimentos por seu rival Baz.',                                                                              frase_curta:'Feitiços, destino e amor em uma escola mágica.',                        imagem:'https://m.media-amazon.com/images/I/91-5ZgD4WNL._AC_UF1000,1000_QL80_.jpg',             estoque:50,  disponivel:true},
  {id:27, titulo:'Um Milhão de Finais Felizes',        autor:'Vitor Martins',          categoria:'romance',  tipo:'Romance contemporâneo / YA brasileiro', preco_venda:39.90, preco_aluguel:12.00, descricao:'Jonas escreve fanfics românticas e descobre que o amor da vida real pode ser melhor que a ficção.',                                                                        frase_curta:'O amor pode ser o final feliz que ele sempre quis escrever.',           imagem:'https://m.media-amazon.com/images/I/919V+3y46KL._UF1000,1000_QL80_.jpg',       estoque:50,  disponivel:true},
  {id:28, titulo:'Antes de Dezembro',                  autor:'Joana Marcus',           categoria:'romance',  tipo:'Romance jovem adulto',                 preco_venda:49.90, preco_aluguel:15.00, descricao:'Emma conhece um garoto misterioso que pode mudar sua vida antes do fim do ano.',                                                                                          frase_curta:'Um novo amor inesperado muda tudo.',                                    imagem:'https://m.media-amazon.com/images/I/51WHuc28tpL._AC_UF1000,1000_QL80_.jpg',       estoque:50,  disponivel:true},
  {id:29, titulo:'Céu Sem Estrelas',                   autor:'Iris Figueiredo',        categoria:'romance',  tipo:'Romance jovem adulto brasileiro',       preco_venda:44.90, preco_aluguel:14.00, descricao:'A história tocante de superação e amor em meio às dificuldades da vida.',                                                                                                 frase_curta:'Entre o amor e a dor, há um universo inteiro a descobrir.',             imagem:'https://m.media-amazon.com/images/I/81UFVuz8LDL._AC_UF1000,1000_QL80_.jpg',     estoque:50,  disponivel:true},
  {id:30, titulo:'A Elite',                            autor:'Kiera Cass',             categoria:'romance',  tipo:'Distopia / Romance YA',                preco_venda:45.45, preco_aluguel:14.00, descricao:'America continua na competição, dividida entre seus sentimentos por Maxon e seu ex-namorado Aspen.',                                                                        frase_curta:'Uma competição real onde o coração é o prêmio.',                        imagem:'https://m.media-amazon.com/images/I/91ILPH1tDSL.jpg',               estoque:50,  disponivel:true},
  {id:31, titulo:'A Escolha',                          autor:'Kiera Cass',             categoria:'romance',  tipo:'Distopia / Romance YA',                preco_venda:45.45, preco_aluguel:14.00, descricao:'O clímax da competição: ameaças rebeldes crescem e America precisa lutar pelo futuro que deseja.',                                                                          frase_curta:'Uma competição real onde o coração é o prêmio.',                        imagem:'https://m.media-amazon.com/images/I/81htmSSRhXL._AC_UF1000,1000_QL80_.jpg',             estoque:50,  disponivel:true},
  {id:32, titulo:'A Herdeira',                         autor:'Kiera Cass',             categoria:'romance',  tipo:'Distopia / Romance YA',                preco_venda:45.45, preco_aluguel:14.00, descricao:'A princesa Eadlyn é obrigada a realizar sua própria Seleção para encontrar um marido e conter a instabilidade em Illéa.',                                                  frase_curta:'Uma competição real onde o coração é o prêmio.',                        imagem:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBTQSTHOZUZKB6LcnzIABBsqqnan-meQNxkA&s',            estoque:50,  disponivel:true},
  {id:33, titulo:'Felizes Para Sempre',                autor:'Kiera Cass',             categoria:'romance',  tipo:'Distopia / Romance YA',                preco_venda:45.45, preco_aluguel:14.00, descricao:'Quatro novelas inéditas contadas pelos pontos de vista de Maxon, Amberly, Aspen e Celeste.',                                                                               frase_curta:'Uma nova visão vinda de outros personagens.',                            imagem:'https://m.media-amazon.com/images/I/91lx3pbKyKL._UF1000,1000_QL80_.jpg',             estoque:50,  disponivel:true},
  {id:34, titulo:'A Coroa',                            autor:'Kiera Cass',             categoria:'romance',  tipo:'Distopia / Romance YA',                preco_venda:45.45, preco_aluguel:14.00, descricao:'Eadlyn enfrenta o desafio de equilibrar as responsabilidades de futura rainha e as emoções despertadas pela competição.',                                                  frase_curta:'Uma competição real onde o coração é o prêmio.',                        imagem:'https://m.media-amazon.com/images/I/81RWJslDdDL.jpg',               estoque:50,  disponivel:true},
  {id:35, titulo:'The Modern Faerie Tales',            autor:'Holly Black',            categoria:'fantasia', tipo:'Fantasia sombria / YA',                 preco_venda:59.90, preco_aluguel:18.00, descricao:'Kaye e Valerie são arrastadas para o mundo traiçoeiro das fadas, onde a magia é perigosa e os reinos rivais lutam por poder.',                                            frase_curta:'Entre humanos e fadas, o poder é a maior tentação.',                    imagem:'https://m.media-amazon.com/images/I/81rGV9KB86L._AC_UF1000,1000_QL80_.jpg',           estoque:50,  disponivel:true},
  {id:36, titulo:'The Darkest Part of the Forest',     autor:'Holly Black',            categoria:'fantasia', tipo:'Fantasia sombria / YA',                 preco_venda:59.90, preco_aluguel:18.00, descricao:'Hazel e Ben vivem em uma cidade onde humanos e fadas convivem, até que um garoto de chifres desperta de um caixão de vidro.',                                             frase_curta:'Entre humanos e fadas, o poder é a maior tentação.',                    imagem:'https://m.media-amazon.com/images/I/91YGu37igiL._AC_UF1000,1000_QL80_.jpg',          estoque:50,  disponivel:true},
  {id:37, titulo:'The Lost Sisters',                   autor:'Holly Black',            categoria:'fantasia', tipo:'Fantasia sombria / YA',                 preco_venda:59.90, preco_aluguel:18.00, descricao:'Uma carta de Taryn para Jude revelando sua perspectiva sobre os acontecimentos e o relacionamento com Locke.',                                                             frase_curta:'Entre humanos e fadas, o poder é a maior tentação.',                    imagem:'https://m.media-amazon.com/images/I/91p6DutKwZL._UF894,1000_QL80_.jpg',             estoque:50,  disponivel:true},
  {id:38, titulo:'O Rei Perverso',                     autor:'Holly Black',            categoria:'fantasia', tipo:'Fantasia sombria / YA',                 preco_venda:59.90, preco_aluguel:18.00, descricao:'Jude manipula o Rei Cardan para proteger seu irmão Oak, em uma relação intensa e perigosa entre os dois.',                                                                frase_curta:'Entre humanos e fadas, o poder é a maior tentação.',                    imagem:'https://m.media-amazon.com/images/I/91N9kjbqxWS.jpg',         estoque:50,  disponivel:true},
  {id:39, titulo:'The Queen of Nothing',               autor:'Holly Black',            categoria:'fantasia', tipo:'Fantasia sombria / YA',                 preco_venda:59.90, preco_aluguel:18.00, descricao:'Após ser exilada por Cardan, Jude precisa voltar a Elfhame para salvar Taryn e enfrentar uma perigosa maldição.',                                                         frase_curta:'Entre humanos e fadas, o poder é a maior tentação.',                    imagem:'https://m.media-amazon.com/images/I/718ZAnHUCKL._AC_UF1000,1000_QL80_.jpg',            estoque:50,  disponivel:true},
  {id:40, titulo:'Venha o que vier',                   autor:'Rainbow Rowell',         categoria:'fantasia', tipo:'Fantasia / Romance YA',                 preco_venda:59.90, preco_aluguel:18.00, descricao:'Simon, Baz, Penelope e Agatha tentam seguir em frente após eventos traumáticos, lidando com questionamentos pessoais e o futuro.',                                        frase_curta:'Feitiços, destino e amor em uma escola mágica.',                        imagem:'https://cdl-static.s3-sa-east-1.amazonaws.com/covers/gg/9788555341601/venha-o-que-vier.jpg',           estoque:50,  disponivel:true},
  {id:41, titulo:'O Filho Rebelde',                    autor:'Rainbow Rowell',         categoria:'fantasia', tipo:'Fantasia / Romance YA',                 preco_venda:59.90, preco_aluguel:18.00, descricao:'Simon, Baz e Penelope embarcam em uma polêmica viagem de carro pelos Estados Unidos após Simon perder toda a sua magia.',                                                  frase_curta:'Feitiços, destino e amor em uma escola mágica.',                        imagem:'https://m.media-amazon.com/images/I/91tYhyLZTzL.jpg',        estoque:50,  disponivel:true},
  {id:42, titulo:'O Morro dos Ventos Uivantes',        autor:'Emily Brontë',           categoria:'romance',  tipo:'Romance gótico clássico',              preco_venda:29.90, preco_aluguel:9.00,  descricao:'A história sombria e apaixonada de Heathcliff e Catherine, marcada por amor obsessivo, vingança e tragédia nos páramos ingleses.',                                         frase_curta:'Um amor tão selvagem quanto os ventos que uivam no morro.',             imagem:'https://m.media-amazon.com/images/I/81JIaujrTTL._UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:43, titulo:'Jane Eyre',                          autor:'Charlotte Brontë',       categoria:'romance',  tipo:'Romance clássico / Gótico',            preco_venda:34.90, preco_aluguel:10.00, descricao:'Uma jovem governanta independente enfrenta segredos sombrios na mansão de seu empregador, o enigmático Sr. Rochester.',                                                   frase_curta:'Ela era pobre e simples — mas tinha alma de rainha.',                   imagem:'https://m.media-amazon.com/images/I/91zU70Aw9IS._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:44, titulo:'Anna Karenina',                      autor:'Liev Tolstói',           categoria:'romance',  tipo:'Romance clássico russo',               preco_venda:49.90, preco_aluguel:15.00, descricao:'A tragédia de uma mulher da alta sociedade russa que abandona tudo por amor, desafiando as convenções da época.',                                                          frase_curta:'O amor que liberta pode ser o mesmo que destrói.',                      imagem:'https://m.media-amazon.com/images/I/71z-a9gKZ4L._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:46, titulo:'It Ends with Us',                    autor:'Colleen Hoover',         categoria:'romance',  tipo:'Romance adulto / Drama',               preco_venda:54.90, preco_aluguel:17.00, descricao:'Lily encontra o amor dos sonhos em Ryle, mas começa a perceber padrões assustadoramente familiares que testam seus limites.',                                              frase_curta:'Às vezes o amor mais corajoso é saber quando parar.',                   imagem:'https://m.media-amazon.com/images/I/91CqNElQaKL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:47, titulo:'Verity',                             autor:'Colleen Hoover',         categoria:'suspense', tipo:'Thriller psicológico / Romance',        preco_venda:59.90, preco_aluguel:18.00, descricao:'Lowen Ashby encontra um manuscrito perturbador enquanto trabalha na casa de uma autora famosa acamada — e não sabe se o que leu é ficção ou confissão.',                frase_curta:'Algumas verdades são mais perigosas do que as mentiras.',                imagem:'https://m.media-amazon.com/images/I/91SDZ2eUj+L.jpg', estoque:50, disponivel:true},
  {id:48, titulo:'Novembro de Nós',                    autor:'Vitor Martins',          categoria:'romance',  tipo:'Romance contemporâneo / YA brasileiro', preco_venda:42.90, preco_aluguel:13.00, descricao:'Ben e Mia se conhecem em um avião e passam a escrever cartas um para o outro, descobrindo que as palavras podem curar feridas invisíveis.',                             frase_curta:'Às vezes um estranho entende melhor do que ninguém.',                   imagem:'https://m.media-amazon.com/images/I/91YbRs+x+cL.jpg', estoque:50, disponivel:true},
  {id:49, titulo:'Simplesmente Acontece',              autor:'Vitor Martins',          categoria:'romance',  tipo:'Romance contemporâneo / YA brasileiro', preco_venda:39.90, preco_aluguel:12.00, descricao:'Davi e Felipe se reencontram depois de anos e percebem que o sentimento nunca foi embora — mas a vida seguiu em frente.',                                                frase_curta:'Alguns amores voltam porque nunca foram embora de verdade.',             imagem:'https://br.web.img3.acsta.net/pictures/14/12/11/15/29/051042.jpg', estoque:50, disponivel:true},

  // ── FANTASIA ─────────────────────────────────────────────────────────────
  {id:50, titulo:'A Corte de Rosas e Espinhos',        autor:'Sarah J. Maas',          categoria:'fantasia', tipo:'Fantasia adulta / Romance',             preco_venda:69.90, preco_aluguel:22.00, descricao:'Feyre é levada para o mundo dos Fae depois de matar um lobo na floresta e descobre que a guerra entre os reinos é real e mortal.',                                       frase_curta:'O mundo das fadas é lindo e cruel — e ela ama os dois lados.',          imagem:'https://cdn.record.com.br/wp-content/uploads/2019/07/25225747/6123.jpeg', estoque:50, disponivel:true},
  {id:51, titulo:'A Corte de Névoa e Fúria',           autor:'Sarah J. Maas',          categoria:'fantasia', tipo:'Fantasia adulta / Romance',             preco_venda:69.90, preco_aluguel:22.00, descricao:'Feyre retorna à corte das fadas com uma missão secreta, enquanto segredos sobre si mesma e sobre o mundo mágico são revelados.',                                         frase_curta:'Ela voltou com uma missão — e um coração dividido.',                    imagem:'https://static.cedet.com.br/produtos_imagem_principal_large/19534-525x791.jpg?v=1750275923', estoque:50, disponivel:true},
  {id:52, titulo:'Cidade de Ossos',                    autor:'Cassandra Clare',        categoria:'fantasia', tipo:'Fantasia urbana / YA',                  preco_venda:49.90, preco_aluguel:15.00, descricao:'Clary Fray descobre que é uma Caçadora de Sombras e precisa enfrentar demônios, vampiros e segredos sobre sua própria família.',                                       frase_curta:'O mundo das sombras sempre esteve à sua volta — ela é parte dele.',     imagem:'https://m.media-amazon.com/images/I/91MWcXJPigL.jpg', estoque:50, disponivel:true},
  {id:53, titulo:'Cidade de Cinzas',                   autor:'Cassandra Clare',        categoria:'fantasia', tipo:'Fantasia urbana / YA',                  preco_venda:49.90, preco_aluguel:15.00, descricao:'Clary e seus aliados enfrentam uma nova ameaça enquanto segredos dolorosos sobre sua família são revelados.',                                                            frase_curta:'O inimigo tem rosto conhecido — e isso muda tudo.',                     imagem:'https://m.media-amazon.com/images/I/91J4mKAnBoL.jpg', estoque:50, disponivel:true},
  {id:54, titulo:'O Nome do Vento',                    autor:'Patrick Rothfuss',       categoria:'fantasia', tipo:'Fantasia épica',                        preco_venda:79.90, preco_aluguel:25.00, descricao:'Kvothe, o lendário mago, conta sua própria história — desde a infância humilde até se tornar o homem mais temido e admirado do mundo.',                                frase_curta:'Lendas são feitas de escolhas que ninguém viu.',                        imagem:'https://m.magazineluiza.com.br/a-static/420x420/livro-o-nome-do-vento-a-cronica-do-matador-do-rei-livro-1-editora-arqueiro/authenticlivros/429295/6d9d8a783f466410dd7c49110326352e.jpeg', estoque:50, disponivel:true},
  {id:55, titulo:'O Hobbit',                           autor:'J.R.R. Tolkien',         categoria:'fantasia', tipo:'Fantasia épica clássica',               preco_venda:44.90, preco_aluguel:14.00, descricao:'Bilbo Bolseiro é convocado pelo mago Gandalf para uma aventura inesperada junto a treze anões rumo à Montanha Solitária.',                                              frase_curta:'A maior aventura começa com um passo fora de casa.',                    imagem:'https://m.media-amazon.com/images/I/91M9xPIf10L.jpg', estoque:50, disponivel:true},
  {id:56, titulo:'O Senhor dos Anéis: A Sociedade',    autor:'J.R.R. Tolkien',         categoria:'fantasia', tipo:'Fantasia épica clássica',               preco_venda:89.90, preco_aluguel:28.00, descricao:'Frodo Bolseiro herda um anel mágico e precisa destruí-lo antes que o Senhor das Trevas use seu poder para dominar o mundo.',                                            frase_curta:'Um anel para governar todos — um hobbit para destruí-lo.',             imagem:'https://br.web.img3.acsta.net/medias/nmedia/18/92/91/32/20224832.jpg', estoque:50, disponivel:true},
  {id:57, titulo:'Lua de Sangue',                      autor:'Victoria Aveyard',       categoria:'fantasia', tipo:'Fantasia / Distopia',                   preco_venda:59.90, preco_aluguel:18.00, descricao:'Continuação de A Rainha Vermelha: Mare Barrow foge e se junta aos Vermelhos em uma guerra cada vez mais brutal.',                                                        frase_curta:'A revolução tem um preço — e ela está disposta a pagar.',               imagem:'https://m.media-amazon.com/images/I/81YWES31RuL.jpg', estoque:50, disponivel:true},
  {id:58, titulo:'Prisão do Rei',                    autor:'Victoria Aveyard',       categoria:'fantasia', tipo:'Fantasia / Distopia',                   preco_venda:59.90, preco_aluguel:18.00, descricao:'Mare precisa navegar por traições e alianças impossíveis enquanto a guerra entre Vermelhos e Prata chega ao ponto crítico.',                                             frase_curta:'Confiar pode ser mais perigoso do que lutar.',                          imagem:'https://m.media-amazon.com/images/I/81fI4WtbO4S.jpg', estoque:50, disponivel:true},
  {id:59, titulo:'A Filha da Lua',                     autor:'Leigh Bardugo',          categoria:'fantasia', tipo:'Fantasia épica / YA',                   preco_venda:74.90, preco_aluguel:23.00, descricao:'Alina Starkov descobre ter um poder lendário e é levada para uma corte mágica onde nada é o que parece.',                                                               frase_curta:'Ela nunca se imaginou poderosa — até que o mundo precisou dela.',       imagem:'https://m.media-amazon.com/images/I/71iE3lkKL2L._UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:60, titulo:'Crooked Kingdom',                    autor:'Leigh Bardugo',          categoria:'fantasia', tipo:'Fantasia / Aventura YA',                preco_venda:130.32,preco_aluguel:40.00, descricao:'Kaz Brekker e sua equipe voltam a Ketterdam com um plano de vingança tão intrincado quanto perigoso.',                                                                  frase_curta:'A vingança é uma arte — e ele é o mestre.',                             imagem:'https://m.media-amazon.com/images/I/91JLRCeFvfL.jpg', estoque:50, disponivel:true},

  // ── SUSPENSE ─────────────────────────────────────────────────────────────
  {id:61, titulo:'Garota Exemplar',                    autor:'Gillian Flynn',          categoria:'suspense', tipo:'Thriller psicológico',                  preco_venda:54.90, preco_aluguel:17.00, descricao:'O desaparecimento de Amy no aniversário de casamento lança suspeitas sobre o marido Nick em uma história de manipulação e segredos.',                                    frase_curta:'Nem toda história de amor tem um final feliz — e alguns nem são amor.',  imagem:'https://www.papodecinema.com.br/wp-content/uploads/2014/09/20210129-garota-exemplar-papo-de-cinema-cartaz.webp', estoque:50, disponivel:true},
  {id:62, titulo:'O Código Da Vinci',                  autor:'Dan Brown',              categoria:'suspense', tipo:'Thriller / Mistério',                   preco_venda:39.90, preco_aluguel:12.00, descricao:'O professor Robert Langdon é arrastado para um mistério que envolve assassinatos, símbolos secretos e uma conspiração religiosa milenar.',                             frase_curta:'A maior conspiração da história está escondida à vista de todos.',      imagem:'https://m.media-amazon.com/images/I/91QSDmqQdaL.jpg', estoque:50, disponivel:true},
  {id:63, titulo:'Inferno',                            autor:'Dan Brown',              categoria:'suspense', tipo:'Thriller / Aventura',                   preco_venda:44.90, preco_aluguel:14.00, descricao:'Robert Langdon acorda sem memória em Florença e precisa decifrar pistas baseadas na obra de Dante antes que uma catástrofe global aconteça.',                          frase_curta:'O apocalipse está escrito em versos — e o relógio corre.',              imagem:'https://upload.wikimedia.org/wikipedia/pt/7/78/Inferno_livro.jpg', estoque:50, disponivel:true},
  {id:64, titulo:'A Menina no Trem',                   autor:'Paula Hawkins',          categoria:'suspense', tipo:'Thriller psicológico',                  preco_venda:49.90, preco_aluguel:15.00, descricao:'Rachel, uma mulher perturbada, torna-se envolvida no desaparecimento de uma mulher que ela observava da janela do trem todos os dias.',                                frase_curta:'Ela via tudo da janela — mas não via a verdade.',                       imagem:'https://br.web.img3.acsta.net/pictures/16/08/16/21/02/177564.jpg', estoque:50, disponivel:true},
  {id:65, titulo:'Correr ou Morrer',                    autor:'James Dashner',          categoria:'suspense', tipo:'Distopia / Aventura',                  preco_venda:59.90, preco_aluguel:18.00, descricao:'Thomas acorda em um elevador sem memória, cercado por um grupo de jovens presos em um labirinto mortal que muda toda noite. Para sobreviver, ele precisa descobrir o segredo do Labirinto.', frase_curta:'Acordar sem memória foi só o começo.',            imagem:'https://m.media-amazon.com/images/I/81UuGTd7RuL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},

  // ── CLÁSSICOS ─────────────────────────────────────────────────────────────
  {id:66, titulo:'Dom Casmurro',                       autor:'Machado de Assis',       categoria:'clássico', tipo:'Romance clássico brasileiro',            preco_venda:19.90, preco_aluguel:6.00,  descricao:'Bentinho narra obsessivamente a história de seu amor por Capitu e a dúvida que destruiu seu casamento — mas será que podemos confiar em suas palavras?',               frase_curta:'Capitu traiu? Só ela — e o leitor — sabem a resposta.',                 imagem:'https://m.media-amazon.com/images/I/61x1ZHomWUL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:67, titulo:'Memórias Póstumas de Brás Cubas',    autor:'Machado de Assis',       categoria:'clássico', tipo:'Romance clássico brasileiro',            preco_venda:19.90, preco_aluguel:6.00,  descricao:'Narrado por um defunto, o romance satiriza a sociedade brasileira do século XIX com ironia impiedosa e humor negro.',                                                    frase_curta:'Só um morto teria a coragem de dizer tanta verdade.',                  imagem:'https://m.media-amazon.com/images/I/71OL9RU2tJL.jpg', estoque:50, disponivel:true},
  {id:68, titulo:'Cem Anos de Solidão',                autor:'Gabriel García Márquez', categoria:'clássico', tipo:'Realismo mágico',                        preco_venda:59.90, preco_aluguel:18.00, descricao:'A saga da família Buendía em Macondo atravessa gerações, misturando fantasia e realidade em uma das maiores obras da literatura mundial.',                               frase_curta:'Macondo nasce, vive e morre carregando os segredos de seis gerações.',  imagem:'https://m.media-amazon.com/images/I/816Yy5v+S5L._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:69, titulo:'O Retrato de Dorian Gray',           autor:'Oscar Wilde',            categoria:'clássico', tipo:'Romance gótico / Filosófico',            preco_venda:34.90, preco_aluguel:10.00, descricao:'Dorian Gray vende sua alma para que um retrato envelheca em seu lugar, enquanto ele permanece jovem — mas a beleza tem um preço horrível.',                           frase_curta:'A beleza que não envelhece pode corromper para sempre.',                imagem:'https://m.media-amazon.com/images/I/91ZEEdj0cCL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:70, titulo:'1984',                               autor:'George Orwell',          categoria:'clássico', tipo:'Distopia clássica',                      preco_venda:39.90, preco_aluguel:12.00, descricao:'Winston Smith vive em um estado totalitário controlado pelo Grande Irmão, onde o pensamento é crime e a história é reescrita a cada dia.',                             frase_curta:'O Grande Irmão está te observando.',                                   imagem:'https://m.media-amazon.com/images/I/61t0bwt1s3L._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:71, titulo:'A Revolução dos Bichos',             autor:'George Orwell',          categoria:'clássico', tipo:'Fábula política / Distopia',             preco_venda:29.90, preco_aluguel:9.00,  descricao:'Os animais de uma fazenda se rebelam contra o dono humano, mas descobrem que a liberdade pode ser traída por aqueles que a prometeram.',                               frase_curta:'Todos os animais são iguais — mas alguns são mais iguais que outros.',  imagem:'https://m.media-amazon.com/images/I/91BsZhxCRjL.jpg', estoque:50, disponivel:true},

  // ── AUTOAJUDA / NÃO-FICÇÃO ────────────────────────────────────────────────
  {id:72, titulo:'O Poder do Hábito',                  autor:'Charles Duhigg',         categoria:'não-ficção',tipo:'Autoajuda / Psicologia',               preco_venda:49.90, preco_aluguel:15.00, descricao:'Como os hábitos funcionam na mente humana, nas empresas e na sociedade — e como transformá-los para mudar sua vida.',                                                  frase_curta:'Mude um hábito e você muda sua vida.',                                 imagem:'https://m.media-amazon.com/images/I/815iPX0SgkL.jpg', estoque:50, disponivel:true},
  {id:73, titulo:'Mindset: A Nova Psicologia do Sucesso', autor:'Carol S. Dweck',      categoria:'não-ficção',tipo:'Autoajuda / Psicologia',               preco_venda:44.90, preco_aluguel:14.00, descricao:'A psicóloga Carol Dweck explica como a mentalidade de crescimento pode transformar a forma como aprendemos e enfrentamos desafios.',                                  frase_curta:'A diferença entre o sucesso e o fracasso está na sua mentalidade.',     imagem:'https://m.media-amazon.com/images/I/81D1T67ZflL._UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:74, titulo:'Sapiens',                            autor:'Yuval Noah Harari',      categoria:'não-ficção',tipo:'História / Ciência',                    preco_venda:69.90, preco_aluguel:22.00, descricao:'Uma visão ampla e provocativa da história da humanidade — de como Homo sapiens passou de caçador a senhor do planeta.',                                                frase_curta:'A história da humanidade resumida com coragem e inteligência.',         imagem:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMgon8xSt47dYdBUNxEV3fSE6ABehLe4MQYw&s', estoque:50, disponivel:true},
  {id:75, titulo:'O Homem em Busca de Sentido',        autor:'Viktor Frankl',          categoria:'não-ficção',tipo:'Psicologia / Filosofia',                preco_venda:34.90, preco_aluguel:10.00, descricao:'Sobrevivente do Holocausto, Frankl relata sua experiência nos campos de concentração e desenvolve a logoterapia, baseada na busca por sentido.',                     frase_curta:'Mesmo no sofrimento extremo, o ser humano pode encontrar um propósito.', imagem:'https://m.media-amazon.com/images/I/51c+CkGCk7L._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},

  // ── MAIS FANTASIA ────────────────────────────────────────────────────────
  {id:76, titulo:'A Corte de Asas e Ruína',            autor:'Sarah J. Maas',          categoria:'fantasia', tipo:'Fantasia adulta / Romance',             preco_venda:69.90, preco_aluguel:22.00, descricao:'Feyre retorna à Corte da Primavera como espiã, pronta para destruir Tamlin de dentro para fora e salvar suas irmãs.',                                                     frase_curta:'Ela voltou para destruir tudo — e eles nem desconfiaram.',              imagem:'https://m.media-amazon.com/images/I/81aZyTrwZjL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:77, titulo:'A Corte de Gelo e Estrelas',         autor:'Sarah J. Maas',          categoria:'fantasia', tipo:'Fantasia adulta / Romance',             preco_venda:54.90, preco_aluguel:17.00, descricao:'Uma novela especial que acompanha Feyre e Rhysand nas primeiras festas de inverno após os eventos de A Corte de Asas e Ruína.',                                          frase_curta:'Depois da guerra, resta aprender a viver — e a amar de novo.',          imagem:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTap37TwvbavKaOsb45uLTv6i-FTMugqXd6RQ&s', estoque:50, disponivel:true},
  {id:78, titulo:'Cidade de Vidro',                    autor:'Cassandra Clare',        categoria:'fantasia', tipo:'Fantasia urbana / YA',                  preco_venda:49.90, preco_aluguel:15.00, descricao:'Clary vai até Idris, a terra natal dos Caçadores de Sombras, para salvar sua mãe e enfrentar o vilão Valentine de uma vez por todas.',                                  frase_curta:'A guerra chegou — e ela está no centro de tudo.',                       imagem:'https://m.media-amazon.com/images/I/91H-21IQRuL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:79, titulo:'O Senhor dos Anéis: As Duas Torres', autor:'J.R.R. Tolkien',         categoria:'fantasia', tipo:'Fantasia épica clássica',               preco_venda:89.90, preco_aluguel:28.00, descricao:'A Sociedade do Anel está separada. Frodo e Sam avançam sozinhos rumo a Mordor, guiados pelo enigmático Gollum.',                                                          frase_curta:'A jornada se divide — e o peso do anel só aumenta.',                   imagem:'https://upload.wikimedia.org/wikipedia/pt/thumb/5/59/The_Lord_of_the_Rings_The_Two_Towers.jpg/250px-The_Lord_of_the_Rings_The_Two_Towers.jpg', estoque:50, disponivel:true},
  {id:80, titulo:'O Senhor dos Anéis: O Retorno do Rei', autor:'J.R.R. Tolkien',       categoria:'fantasia', tipo:'Fantasia épica clássica',               preco_venda:89.90, preco_aluguel:28.00, descricao:'A batalha final pelo destino da Terra Média enquanto Frodo se aproxima do Monte da Perdição para destruir o Um Anel.',                                                    frase_curta:'Mesmo o menor ser pode mudar o curso do mundo.',                        imagem:'https://upload.wikimedia.org/wikipedia/pt/0/0d/EsdlaIII.jpg', estoque:50, disponivel:true},
  {id:81, titulo:'A Filha das Sombras',                autor:'Leigh Bardugo',          categoria:'fantasia', tipo:'Fantasia épica / YA',                   preco_venda:74.90, preco_aluguel:23.00, descricao:'Alina enfrenta o Folclore Sombrio enquanto descobre os limites de seu próprio poder e o custo de confiar nos aliados errados.',                                           frase_curta:'O poder que ela carrega pode ser sua salvação ou sua ruína.',            imagem:'https://m.media-amazon.com/images/I/91r5UNybTUL.jpg', estoque:50, disponivel:true},
  {id:82, titulo:'Ruína e Ascensão',                   autor:'Leigh Bardugo',          categoria:'fantasia', tipo:'Fantasia épica / YA',                   preco_venda:74.90, preco_aluguel:23.00, descricao:'O confronto final entre Alina e o Folclore Sombrio. Alianças são quebradas, sacrifícios são feitos e o destino de Ravka se decide.',                                     frase_curta:'Para salvar o mundo, ela pode precisar perder tudo.',                   imagem:'https://m.media-amazon.com/images/I/914pXYUXLFS._UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:83, titulo:'Sangue e Mel',                       autor:'Victoria Aveyard',       categoria:'fantasia', tipo:'Fantasia / Distopia',                   preco_venda:59.90, preco_aluguel:18.00, descricao:'Mare Barrow enfrenta a decisão mais difícil de sua vida enquanto a guerra entre Vermelhos e Prata chega ao ponto de não retorno.',                                       frase_curta:'Entre a vitória e a sobrevivência, ela escolhe a revolução.',           imagem:'https://m.media-amazon.com/images/I/91z+I3SXadL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:84, titulo:'A Torre do Corvo',                   autor:'Victoria Aveyard',       categoria:'fantasia', tipo:'Fantasia / Distopia',                   preco_venda:59.90, preco_aluguel:18.00, descricao:'Conclusão épica da série: Mare deve unir facções rivais para enfrentar o inimigo mais poderoso que já surgiu em Norta.',                                                  frase_curta:'A batalha final chegou — e ninguém sairá ileso.',                       imagem:'https://m.media-amazon.com/images/I/71UrTNJjIPS._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:85, titulo:'A Espada do Verão',             autor:'Rick Riordan',           categoria:'fantasia', tipo:'Fantasia / Mitologia nórdica',           preco_venda:44.90, preco_aluguel:14.00, descricao:'Magnus Chase descobre que é filho de um deus nórdico e precisa impedir o apocalipse ragnarök.',                                                                           frase_curta:'Os deuses nórdicos estão acordando — e o fim do mundo está chegando.',  imagem:'https://m.media-amazon.com/images/I/A15TDmyI6wL._UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:86, titulo:'O Martelo de Thor',                  autor:'Rick Riordan',           categoria:'fantasia', tipo:'Fantasia / Mitologia nórdica',           preco_venda:44.90, preco_aluguel:14.00, descricao:'Magnus Chase embarca em uma missão para recuperar o lendário martelo de Thor antes que os gigantes o usem para destruir os nove mundos.',                                frase_curta:'Sem o martelo de Thor, o caos está garantido.',                         imagem:'https://m.media-amazon.com/images/I/91URXDMbAgL._UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:87, titulo:'O Navio dos Mortos',                 autor:'Rick Riordan',           categoria:'fantasia', tipo:'Fantasia / Mitologia nórdica',           preco_venda:44.90, preco_aluguel:14.00, descricao:'Magnus Chase enfrenta o desafio final: impedir a construção do Naglfar, o navio do apocalipse feito de unhas dos mortos.',                                              frase_curta:'O navio do fim do mundo está quase pronto — e só eles podem pará-lo.', imagem:'https://m.media-amazon.com/images/I/71uj+LqIYQL.jpg', estoque:50, disponivel:true},

  // ── MAIS ROMANCE ─────────────────────────────────────────────────────────
  {id:88, titulo:'November 9',                         autor:'Colleen Hoover',         categoria:'romance',  tipo:'Romance contemporâneo',                 preco_venda:54.90, preco_aluguel:17.00, descricao:'Fallon e Ben se encontram apenas uma vez por ano, no dia 9 de novembro, enquanto tecem uma história de amor ao longo de cinco anos.',                                    frase_curta:'Um dia por ano. Cinco anos. Uma história que não para de crescer.',     imagem:'https://m.media-amazon.com/images/I/71elzUXpa7L._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:89, titulo:'Ugly Love',                          autor:'Colleen Hoover',         categoria:'romance',  tipo:'Romance adulto / Drama',                preco_venda:54.90, preco_aluguel:17.00, descricao:'Tate e Miles concordam em um relacionamento sem compromisso — mas sentimentos não seguem regras, e o passado de Miles guarda uma dor enorme.',                           frase_curta:'Ele tinha duas regras. Ela tinha um coração.',                          imagem:'https://m.media-amazon.com/images/I/714MK13avPL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:111, titulo:'After: Depois da Verdade',           autor:'Anna Todd',              categoria:'romance',  tipo:'Romance jovem adulto / Drama',         preco_venda:44.90, preco_aluguel:14.00, descricao:'Tessa descobre uma verdade devastadora sobre como seu relacionamento com Hardin começou e precisa decidir se o amor que sente é forte o suficiente para superar a traição.', frase_curta:'A verdade pode destruir tudo — ou fortalecer o que é real.',             imagem:'https://m.media-amazon.com/images/I/81NxaDuRKoL._UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:112, titulo:'After: Depois do Desencontro',       autor:'Anna Todd',              categoria:'romance',  tipo:'Romance jovem adulto / Drama',         preco_venda:44.90, preco_aluguel:14.00, descricao:'Tessa e Hardin enfrentam a maior crise do relacionamento. Separados e feridos, cada um tenta seguir em frente enquanto o amor entre eles se recusa a desaparecer.',        frase_curta:'Às vezes se perder é o único caminho para se encontrar.',               imagem:'https://m.media-amazon.com/images/I/81R9c-frJxS._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:113, titulo:'After: Depois da Esperança',         autor:'Anna Todd',              categoria:'romance',  tipo:'Romance jovem adulto / Drama',         preco_venda:44.90, preco_aluguel:14.00, descricao:'Com segredos do passado de Hardin vindo à tona, Tessa precisa decidir se consegue perdoar e reconstruir o que foi destruído, enquanto ambos lutam por um futuro juntos.',  frase_curta:'O amor verdadeiro sobrevive até às verdades mais dolorosas.',            imagem:'https://m.media-amazon.com/images/I/811PirgSX3L._UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:114, titulo:'After: Depois da Promessa',          autor:'Anna Todd',              categoria:'romance',  tipo:'Romance jovem adulto / Drama',         preco_venda:44.90, preco_aluguel:14.00, descricao:'A conclusão da saga: Tessa e Hardin chegam ao capítulo final de sua história intensa e turbulenta, onde promessas serão cumpridas ou quebradas para sempre.',             frase_curta:'Toda história tem um último capítulo. Este é o deles.',                  imagem:'https://m.media-amazon.com/images/I/71k9dBcoBqL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:115, titulo:'Before: A História de Hardin',       autor:'Anna Todd',              categoria:'romance',  tipo:'Romance jovem adulto / Drama',         preco_venda:44.90, preco_aluguel:14.00, descricao:'A saga vista pelos olhos de Hardin Scott: seus traumas, medos e o momento em que Tessa entrou em sua vida e mudou tudo que ele acreditava sobre si mesmo e sobre o amor.',  frase_curta:'Por trás da raiva, havia uma história que ninguém conhecia.',            imagem:'https://m.media-amazon.com/images/I/71zwP-D3gbL.jpg', estoque:50, disponivel:true},
  {id:116, titulo:'Mais Forte que o Desejo',            autor:'Vitor Martins',          categoria:'romance',  tipo:'Romance contemporâneo / YA brasileiro', preco_venda:42.90, preco_aluguel:13.00, descricao:'Rafael e Lucas navegam pela descoberta do amor entre si enquanto o mundo ao redor exige que eles se encaixem em papéis que não são os seus.',                           frase_curta:'Ser quem você é pode ser o ato mais corajoso de todos.',                imagem:'https://m.media-amazon.com/images/I/51yBe1O0fJL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:117, titulo:'O Verão que Mudou Tudo',             autor:'Jenny Han',              categoria:'romance',  tipo:'Romance contemporâneo / YA',            preco_venda:44.90, preco_aluguel:14.00, descricao:'Belly sempre amou Conrad e Jeremiah, mas este verão ela terá que escolher — e a escolha vai mudar a vida dos três para sempre.',                                         frase_curta:'Um verão, dois irmãos e um amor que ela não consegue ignorar.',         imagem:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTe5Nh_HAFUSRRzz1DHXbJcNEmni5UwGHj5tQ&s', estoque:50, disponivel:true},
  {id:118, titulo:'Sem Você Não É Verão',               autor:'Jenny Han',              categoria:'romance',  tipo:'Romance contemporâneo / YA',            preco_venda:44.90, preco_aluguel:14.00, descricao:'Belly está dividida entre Conrad e Jeremiah. O que parecia resolvido volta à tona nesse segundo verão cheio de emoções, escolhas difíceis e descobertas sobre si mesma.',       frase_curta:'Alguns sentimentos voltam porque nunca foram embora de verdade.',   imagem:'https://m.media-amazon.com/images/I/81RAaO1bJ1L.jpg', estoque:50, disponivel:true},
  {id:119, titulo:'Para Todos os Garotos que Já Amei', autor:'Jenny Han',              categoria:'romance',  tipo:'Romance contemporâneo / YA',            preco_venda:44.90, preco_aluguel:14.00, descricao:'Lara Jean escrevia cartas secretas para todos os garotos que amou — e um dia todas elas foram enviadas ao mesmo tempo.',                                                  frase_curta:'Cartas que nunca deveriam sair do coração saíram pelo correio.',        imagem:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHjFqd2XbxZwR00sm0M8C4iZTiz3d86rS83A&s', estoque:50, disponivel:true},

  // ── MAIS SUSPENSE ────────────────────────────────────────────────────────
  {id:120, titulo:'A Cura Mortal',                      autor:'James Dashner',          categoria:'suspense', tipo:'Distopia / Aventura',                   preco_venda:54.90, preco_aluguel:17.00, descricao:'Thomas e os sobreviventes chegam à suposta cura — mas o preço para obtê-la pode ser maior do que qualquer um deles está disposto a pagar.',                             frase_curta:'A cura existe. Mas o remédio pode matar mais do que a doença.',         imagem:'https://m.media-amazon.com/images/I/61pR3wqzNgL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:121, titulo:'Ordem de Extermínio',                autor:'James Dashner',          categoria:'suspense', tipo:'Distopia / Aventura',                  preco_venda:54.90, preco_aluguel:17.00, descricao:'Prequela da saga: 13 anos antes dos eventos do labirinto, Mark e Trina sobrevivem às explosões solares mas enfrentam um vírus mortal que transforma humanos em assassinos furiosos.', frase_curta:'Antes do labirinto, o mundo já estava destruído.',         imagem:'https://m.media-amazon.com/images/I/61ILpNSiAuL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:122, titulo:'Origem',                             autor:'Dan Brown',              categoria:'suspense', tipo:'Thriller / Mistério',                   preco_venda:44.90, preco_aluguel:14.00, descricao:'Robert Langdon investiga o assassinato de um futurista que havia descoberto respostas para as perguntas mais antigas da humanidade: de onde viemos e para onde vamos.', frase_curta:'Dois segredos do universo — e alguém não quer que o mundo saiba.',       imagem:'https://m.media-amazon.com/images/I/81T3VDYJbGL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:123, titulo:'Anjos e Demônios',                   autor:'Dan Brown',              categoria:'suspense', tipo:'Thriller / Mistério',                   preco_venda:39.90, preco_aluguel:12.00, descricao:'Robert Langdon precisa impedir uma organização secreta de destruir o Vaticano com uma bomba de antimatéria durante o conclave papal.',                                  frase_curta:'Uma irmandade antiga, uma arma invisível e horas para salvar Roma.',    imagem:'https://m.media-amazon.com/images/I/81SlD07DNZL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:124,titulo:'O Silêncio dos Inocentes',           autor:'Thomas Harris',          categoria:'suspense', tipo:'Thriller psicológico / Crime',          preco_venda:49.90, preco_aluguel:15.00, descricao:'A agente Clarice Starling precisa da ajuda do assustador Dr. Hannibal Lecter para capturar um serial killer antes que ele ataque novamente.',                          frase_curta:'Para capturar um monstro, ela teve que conversar com outro.',           imagem:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScNA-VAIgWuOk72d3nsEdzXi6jztV1ETKi7Q&s', estoque:50, disponivel:true},

  // ── MAIS CLÁSSICOS ────────────────────────────────────────────────────────
  {id:125,titulo:'O Conde de Monte Cristo',            autor:'Alexandre Dumas',        categoria:'clássico', tipo:'Romance de aventura clássico',          preco_venda:59.90, preco_aluguel:18.00, descricao:'Edmond Dantès é preso injustamente e, após escapar, usa uma fortuna escondida para se vingar daqueles que o traíram de forma magistral.',                              frase_curta:'A paciência é a maior arma de quem espera pela vingança certa.',        imagem:'https://m.media-amazon.com/images/I/81ZswN9PVPL._AC_UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:126,titulo:'Os Miseráveis',                      autor:'Victor Hugo',            categoria:'clássico', tipo:'Romance clássico / Drama social',       preco_venda:79.90, preco_aluguel:25.00, descricao:'A épica história de Jean Valjean, um ex-presidiário que tenta se redimir enquanto é perseguido pelo implacável inspetor Javert na França do século XIX.',             frase_curta:'Nenhum homem é mau para sempre — mas o sistema pode fazê-lo acreditar.', imagem:'https://m.media-amazon.com/images/I/71L28YvPobL.jpg', estoque:50, disponivel:true},
  {id:127,titulo:'A Metamorfose',                      autor:'Franz Kafka',            categoria:'clássico', tipo:'Ficção filosófica / Absurdismo',         preco_venda:24.90, preco_aluguel:8.00,  descricao:'Gregor Samsa acorda transformado em um inseto gigante e precisa lidar com a reação de sua família enquanto sua vida desmorona ao redor dele.',                        frase_curta:'Uma manhã comum. Uma transformação impossível. Uma família que desiste.', imagem:'https://m.media-amazon.com/images/I/8115Gj1cb6L._UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:128,titulo:'Admirável Mundo Novo',               autor:'Aldous Huxley',          categoria:'clássico', tipo:'Distopia clássica',                     preco_venda:39.90, preco_aluguel:12.00, descricao:'Em uma sociedade futurista onde a felicidade é obrigatória e fabricada, um homem selvagem questiona se um mundo perfeito tem algum valor humano.',                     frase_curta:'Um mundo sem dor — e sem alma.',                                        imagem:'https://m.media-amazon.com/images/I/71Q6AA8w42L._UF1000,1000_QL80_.jpg', estoque:50, disponivel:true},
  {id:129,titulo:'Crime e Castigo',                    autor:'Fiódor Dostoiévski',     categoria:'clássico', tipo:'Romance psicológico clássico',           preco_venda:44.90, preco_aluguel:14.00, descricao:'Raskólnikov acredita que cometer um assassinato justificado o elevaria acima da lei moral comum — mas a culpa o persegue de formas que ele jamais imaginou.',         frase_curta:'Ele pensou que era superior à lei. Seu próprio inconsciente discordou.', imagem:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBrJG0ABUoHwPPfDRJEP6YJSvBwYyNC1hA2A&s', estoque:50, disponivel:true},
  {id:130, titulo:'O Verão que Mudou Minha Vida',        autor:'Jenny Han',              categoria:'romance',  tipo:'Romance contemporâneo / YA',            preco_venda:44.90, preco_aluguel:14.00, descricao:'Belly passou toda a infância apaixonada por Conrad, o filho mais velho da família Fisher. Mas neste verão algo muda — e ela começa a enxergar Jeremiah com outros olhos também.', frase_curta:'Um verão, dois irmãos e um coração que ainda não sabe escolher.',        imagem:'https://m.media-amazon.com/images/I/91UjIwmok9L.jpg', estoque:50, disponivel:true},
  {id:131, titulo:'Sempre Teremos o Verão',              autor:'Jenny Han',              categoria:'romance',  tipo:'Romance contemporâneo / YA',            preco_venda:44.90, preco_aluguel:14.00, descricao:'Belly está noiva de Jeremiah, mas quando um segredo sobre Conrad vem à tona, tudo que ela acreditava sobre o amor e sobre si mesma é colocado em questão no último verão.',     frase_curta:'O último verão vai mudar tudo — de novo.',                              imagem:'https://m.media-amazon.com/images/I/91-szq3u4AL.jpg', estoque:50, disponivel:true},
  
];
}

// ── Café ───────────────────────────────────────────────────
function getCafeProdutos() {
  // Produtos padrão completos (hardcoded como fonte de verdade)
  const DEFAULT_CAFE = [
    // CAFÉS QUENTES (cat:1)
    {id:1, nome:'Cappuccino', descricao:'Cappuccino cremoso com arte no leite', preco:9.90, cat:1, img:'https://static.itdg.com.br/images/auto-auto/40ea2d90b068df7dfb5e98a66ab502cc/cappuccino.jpg', est:50},
    {id:2, nome:'Espresso', descricao:'Espresso clássico e intenso', preco:7.00, cat:1, img:'https://cheirinbao.com.br/storage/2024/04/cafe-expresso-ou-coado-tem-mais-cafeina.webp', est:100},
    {id:3, nome:'Mocha de Chocolate Belga', descricao:'Café com chocolate belga', preco:11.00, cat:1, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQX4qPpefVQaO41CkYly-mZ-ofke1ZhbpT_sg&s', est:30},
    {id:4, nome:'Latte de Baunilha', descricao:'Latte suave com baunilha', preco:10.50, cat:1, img:'https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/vanilla_latte.jpg', est:40},
    {id:5, nome:'Café Coado Artesanal', descricao:'Método tradicional artesanal', preco:8.00, cat:1, img:'https://cafeconstantino.com.br/wp-content/uploads/2023/12/Constantino_Foto-Blog_Texto-1-1024x480.jpg', est:60},
    {id:6, nome:'Macchiato Caramelizado', descricao:'Espresso com caramelo', preco:10.00, cat:1, img:'https://www.nescafe.com/br/sites/default/files/2024-09/NES_SBU_Recipes%202024_Website_Caramel%20Ice%20Coffee_Hero%20Banner_1066x1066.jpg', est:35},
    {id:7, nome:'Affogato', descricao:'Espresso com sorvete de baunilha', preco:12.00, cat:1, img:'https://milkmellowgelato.com.br/wp-content/uploads/2023/08/affogato-threeByTwoMediumAt2X-v2.jpg', est:25},
    {id:8, nome:'Café com Leite', descricao:'Clássico brasileiro', preco:8.50, cat:1, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9s7T5wsIBRG0WavVjEI8cunrRcW5qXt_lBQ&s', est:70},
    {id:9, nome:'Flat White', descricao:'Café australiano cremoso', preco:9.50, cat:1, img:'https://uniquecafes.com.br/wp-content/uploads/2021/08/Destaque-Flat-White.jpg', est:45},
    {id:10, nome:'Irish Coffee', descricao:'Café irlandês sem álcool', preco:12.50, cat:1, img:'https://www.pamperedchef.com/iceberg/com/recipe/2132757-lg.jpg', est:20},
    {id:11, nome:'Ristretto', descricao:'Espresso mais concentrado e intenso', preco:7.50, cat:1, img:'https://cafedifamiglia.com.br/wp-content/uploads/2024/05/ristretto-a-alma-intensa-do-cafe-espresso.jpg', est:80},
    {id:12, nome:'Lungo', descricao:'Espresso alongado com mais água', preco:7.50, cat:1, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRctzNn4UH11fB8vhhTSKNoSRIaFFCuSir-RA&s', est:75},
    {id:13, nome:'Cortado', descricao:'Espresso com toque de leite vaporizado', preco:8.50, cat:1, img:'https://cdn.shopify.com/s/files/1/0801/7530/0936/files/WK_Social_10062022_4_2048x2048.png?v=1711995048', est:60},
    {id:14, nome:'Café Vienense', descricao:'Café com chantilly e chocolate', preco:11.50, cat:1, img:'https://thumbs.dreamstime.com/b/caf%C3%A9-vienense-quente-com-chantiliy-90466263.jpg', est:40},
    {id:15, nome:'Café Turco', descricao:'Tradicional café turco aromático', preco:9.00, cat:1, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqJMmT2eLGBHCv4OtpxopFWYbzWp-d5H5F5Q&s', est:35},
    {id:16, nome:'Café Bombom', descricao:'Espresso com leite condensado', preco:10.00, cat:1, img:'https://cdn7.kiwilimon.com/recetaimagen/41487/1200x600/56650.jpg.webp', est:45},
    {id:17, nome:'Americano', descricao:'Espresso diluído em água quente', preco:7.50, cat:1, img:'https://guadarrama.coffee/cdn/shop/articles/cafe-americano-en-la-taza.jpg?v=1726039331&width=1100', est:90},
    {id:18, nome:'Moccaccino', descricao:'Cappuccino com chocolate', preco:10.50, cat:1, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEms0z96WprXGWzAo1wQhKBsHNXguRJKTD_w&s', est:50},
    {id:19, nome:'Café com Doce de Leite', descricao:'Espresso com doce de leite argentino', preco:11.00, cat:1, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTR_Jf5rHnUEoWTESmOGTLOvOSR7t4Y8_R2_A&s', est:40},
    {id:20, nome:'Café Cremoso', descricao:'Café batido com açúcar formando creme', preco:9.50, cat:1, img:'https://d21wiczbqxib04.cloudfront.net/MXAkEQVe8tquBrTJSAK9r_JSY5U=/0x600/smart/https://osuper-ecommerce-supernahora.s3.sa-east-1.amazonaws.com/2036e399-5ed25a1e61b6b6123ce10c85aafc15d8c50f566778fa6.jpg', est:55},
    {id:21, nome:'Café Pingado', descricao:'Café forte com gota de leite', preco:6.50, cat:1, img:'https://www.grupoutam.com.br/_temas/t_site/imagens/pingado.jpg', est:85},
    {id:22, nome:'Cappuccino Nutella', descricao:'Cappuccino com Nutella', preco:13.00, cat:1, img:'https://i.pinimg.com/736x/06/54/2f/06542f43d389f12cf35d2fc4ee44807f.jpg', est:30},
    {id:23, nome:'Café Melado', descricao:'Café com melado de cana', preco:8.00, cat:1, img:'https://www.mexidodeideias.com.br/wp-content/uploads/2010/10/cafe-com-melado-foto-final2013.jpg', est:45},
    {id:24, nome:'Latte de Avelã', descricao:'Latte com xarope de avelã', preco:10.50, cat:1, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDWKCbZhSj6fo0Vzz7dq6G-QjWViM8LUP5rw&s', est:40},
    {id:25, nome:'Café com Especiarias', descricao:'Blend com canela, cravo e cardamomo', preco:9.50, cat:1, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRNBIsDyXt5RZ0CKk2EaEWHVlxwt1iT-PDO3Q&s', est:35},
    {id:26, nome:'Café au Lait', descricao:'Estilo francês com leite quente', preco:8.50, cat:1, img:'https://images.ctfassets.net/v601h1fyjgba/CCwO1JxpaUZpPLM7cas6j/6875a86a118947fe54825092c2fdd645/Cafe_Au_Lait.jpg', est:60},

    // CHÁS (cat:2)
    {id:101, nome:'Chá de Camomila', descricao:'Relaxante e suave', preco:6.00, cat:2, img:'https://www.estadao.com.br/resizer/x-4QkqYuMmd2cquZcUMQ-pWS7Gg=/arc-anglerfish-arc2-prod-estadao/public/NHYCJP5SCZEMHFT6HM7EKBWW7A.jpeg', est:80},
    {id:102, nome:'Chá Verde com Limão', descricao:'Refrescante e antioxidante', preco:6.50, cat:2, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRF_gN5xbiiWHOMW_pSBIWiQHfuJaHLI7e2Ig&s', est:70},
    {id:103, nome:'Chá Preto com Canela', descricao:'Aromático e encorpado', preco:6.50, cat:2, img:'https://www.seara.com.br/wp-content/uploads/2025/09/m0525-receita-de-cha-01-cha-preto-com-especiarias-990x542-1.webp', est:60},
    {id:104, nome:'Chá de Hortelã', descricao:'Digestivo e refrescante', preco:6.00, cat:2, img:'https://boomi.b-cdn.net/wp-content/uploads/2023/08/BE061.png', est:65},
    {id:105, nome:'Chá Matcha', descricao:'Verde japonês em pó', preco:12.00, cat:2, img:'https://image.tuasaude.com/media/article/ec/kx/beneficios-do-cha-matcha_54854.jpg?width=686&height=487', est:40},
    {id:106, nome:'Chá Chai', descricao:'Especiarias indianas', preco:8.50, cat:2, img:'https://www.bonsfluidos.com.br/wp-content/uploads/2025/08/CAPA-BONS-FLUIDOS-2025-08-11T152003.569.jpg', est:55},
    {id:107, nome:'Chá de Gengibre', descricao:'Picante e revigorante', preco:7.00, cat:2, img:'https://s2-receitas.glbimg.com/WhV3zakLC5ErFP6MXzspUCGzg9k=/0x0:1254x836/984x0/smart/filters:strip_icc()/i.s3.glbimg.com/v1/AUTH_bc8228b6673f488aa253bbcb03c80ec5/internal_photos/bs/2021/m/V/NAw8TWSHe607YafcPclQ/cha-de-gengibre.jpg', est:55},
    {id:108, nome:'Chá Earl Grey', descricao:'Preto com bergamota', preco:7.50, cat:2, img:'https://www.receiteria.com.br/wp-content/uploads/cha-earl-grey.png', est:60},
    {id:109, nome:'Chá de Hibisco', descricao:'Refrescante e antioxidante', preco:6.50, cat:2, img:'https://totalpass.com/wp-content/uploads/2025/02/cha-de-hibisco.jpg', est:65},
    {id:110, nome:'Chá de Frutas Vermelhas', descricao:'Blend frutado e vibrante', preco:7.50, cat:2, img:'https://img.freepik.com/fotos-premium/cha-de-frutas-vermelhas-na-xicara-e-bule_105694-54.jpg', est:60},

    // DOCES (cat:3)
    {id:201, nome:'Cheesecake de Frutas Vermelhas', descricao:'Cremoso e delicioso', preco:14.00, cat:3, img:'https://blog.docemalu.com.br/wp-content/uploads/2025/06/unnamed-78.jpg', est:15},
    {id:202, nome:'Brownie de Chocolate', descricao:'Intenso e úmido', preco:8.50, cat:3, img:'https://moinhoglobo.com.br/wp-content/uploads/2016/02/51-Brownie-scaled.jpg', est:40},
    {id:203, nome:'Torta de Limão', descricao:'Cítrica e refrescante', preco:12.00, cat:3, img:'https://guiadacozinha.com.br/wp-content/uploads/2018/04/torta-de-limao-facil.jpg', est:20},
    {id:204, nome:'Petit Gateau', descricao:'Bolo quente com sorvete', preco:16.00, cat:3, img:'https://www.nutrifrios.com.br/wp-content/uploads/2018/11/01.0163-PETIT-GATEAU-100g-C36-1-1.jpg', est:15},
    {id:205, nome:'Tiramisu', descricao:'Clássico italiano', preco:15.00, cat:3, img:'https://blog.colibrifestas.com.br/wp-content/uploads/2025/09/tiramisu-pedaco-prato-branco.jpg', est:18},
    {id:206, nome:'Mousse de Chocolate', descricao:'Cremoso e intenso', preco:10.00, cat:3, img:'https://www.receitasnestle.com.br/sites/default/files/srh_recipes/369562012750bd46ceaeef5d59a23229.jpg', est:30},
    {id:207, nome:'Macaron', descricao:'Delicado francês', preco:5.00, cat:3, img:'https://static.wixstatic.com/media/8024f8_0a8fc3fb5403423a8239b4122c8adfcb~mv2.png', est:60},
    {id:208, nome:'Bolo de Cenoura com Chocolate', descricao:'Clássico brasileiro', preco:9.00, cat:3, img:'https://bolosparavender.com/wp-content/uploads/2019/11/calda-de-chocolate-para-bolo-de-cenoura-1200x987.jpg', est:35},

    // BEBIDAS FRIAS (cat:4)
    {id:301, nome:'Frapuccino', descricao:'Café gelado batido', preco:12.00, cat:4, img:'https://saboreiaavida.nestle.pt/sites/default/files/styles/receita_card_620x560/public/2020-06/Frapuccino_de_Chocolate.png', est:30},
    {id:302, nome:'Café Gelado', descricao:'Cold brew clássico', preco:9.00, cat:4, img:'https://receitadaboa.com.br/wp-content/uploads/2024/09/cafe-gelado.jpg', est:50},
    {id:303, nome:'Milkshake de Chocolate', descricao:'Intenso e gelado', preco:13.00, cat:4, img:'https://www.receiteria.com.br/wp-content/uploads/receitas-de-milk-shake-de-chocolate.png', est:40},
    {id:304, nome:'Smoothie de Morango', descricao:'Cremoso e refrescante', preco:12.00, cat:4, img:'https://espaconatelie.com.br/wp-content/uploads/2024/10/Smoothie-de-Banana.jpg', est:45},
    {id:305, nome:'Limonada Suíça', descricao:'Refrescante com casca', preco:8.00, cat:4, img:'https://i.pinimg.com/564x/c5/39/96/c539968cf71924a0d4fcbbfe214b6add.jpg', est:60},
    {id:306, nome:'Chocolate Gelado', descricao:'Cremoso e intenso', preco:11.00, cat:4, img:'https://www.chocolatesfaultless.com.br/wp-content/uploads/2023/10/chocolate-gelado.jpg', est:45},
    {id:307, nome:'Matcha Latte Gelado', descricao:'Verde e energizante', preco:13.00, cat:4, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcIqbJHxD4r9UmCRmbIbHAtLS0xWLEjrVYMw&s', est:40},
    {id:308, nome:'Bubble Tea Morango', descricao:'Com pérolas de tapioca', preco:14.00, cat:4, img:'https://cdn7.kiwilimon.com/recetaimagen/39817/640x640/52366.jpg.jpg', est:35},

    // SALGADOS (cat:5)
    {id:401, nome:'Croissant', descricao:'Francês tradicional', preco:7.50, cat:5, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1WSvxGW7cWoovgmg_f2EDI3gfAdPnCZ4-Ig&s', est:35},
    {id:402, nome:'Sanduíche Natural', descricao:'Leve e saudável', preco:9.90, cat:5, img:'https://receitacerta.blog.br/wp-content/uploads/2024/10/receita-de-sanduiche-natural-1-jpg.webp', est:25},
    {id:403, nome:'Pão de Queijo', descricao:'Mineiro tradicional', preco:5.00, cat:5, img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSY13cHEDlw-54hGLXEb3XrrJxEtcOgX7m6Jg&s', est:60},
    {id:404, nome:'Coxinha', descricao:'Frango cremoso', preco:6.50, cat:5, img:'https://chuvisco.com.br/wp-content/uploads/2024/06/2321.jpg', est:50},
    {id:405, nome:'Empada de Frango', descricao:'Massa amanteigada', preco:7.00, cat:5, img:'https://i.pinimg.com/736x/df/f9/ee/dff9ee0ba852193e873b966f79b373dc.jpg', est:45},
    {id:406, nome:'Esfirra de Carne', descricao:'Aberta tradicional', preco:6.00, cat:5, img:'https://s2-receitas.glbimg.com/KEQ-ZKguwDiFCvG7ns3dfcnpxqs=/0x0:1366x768/984x0/smart/filters:strip_icc()/i.s3.glbimg.com/v1/AUTH_1f540e0b94d8437dbbc39d567a1dee68/internal_photos/bs/2025/6/i/z2mrzpRXSuGOzSUMEjyg/esfiha-de-carne-moida-receita.jpg', est:50},
    {id:407, nome:'Quiche Lorraine', descricao:'Bacon e queijo', preco:11.00, cat:5, img:'https://static.cordonbleu.edu/Files/MediaFile/61129.jpg', est:25},
    {id:408, nome:'Torta de Frango', descricao:'Fatia generosa', preco:9.00, cat:5, img:'https://guiadacozinha.com.br/wp-content/uploads/2019/11/torta-de-frango-com-palmito.jpg', est:30},
    {id:409, nome:'Pastel', descricao:'Crocante recheado', preco:7.50, cat:5, img:'https://s2-receitas.glbimg.com/PPW4Qw2RWMsEIkSdpskfiRT6498=/0x0:653x400/810x0/smart/filters:strip_icc()/s.glbimg.com/po/rc/media/2014/10/28/17_58_29_769_pastel_maria.jpg', est:40},

    // SUCOS (cat:6)
    {id:501, nome:'Suco de Laranja', descricao:'Natural e fresco', preco:7.00, cat:6, img:'https://static.ndmais.com.br/2025/05/suco-de-laranja.jpg', est:40},
    {id:502, nome:'Suco de Morango', descricao:'Doce e refrescante', preco:8.00, cat:6, img:'https://osaboroso.com.br/wp-content/uploads/2023/09/laranja.colageno_Dsaude-3.jpg', est:30},
    {id:503, nome:'Suco de Manga', descricao:'Doce e encorpado', preco:7.50, cat:6, img:'https://receitadaboa.com.br/wp-content/uploads/2024/12/suco-de-manga.jpg', est:30},
    {id:504, nome:'Suco de Maracujá', descricao:'Azedinho e relaxante', preco:7.00, cat:6, img:'https://marmitexdesucesso.com.br/wp-content/uploads/2025/05/Como-fazer-suco-de-maracuja-sem-liquidificador.jpg', est:30},
    {id:505, nome:'Suco de Limão', descricao:'Simples e revigorante', preco:6.00, cat:6, img:'https://image.tuasaude.com/media/article/ua/hv/suco-de-limao-desintoxicante_30808.jpg', est:30},
    {id:506, nome:'Suco de Abacaxi', descricao:'Tropical e vibrante', preco:8.50, cat:6, img:'https://espaconatelie.com.br/wp-content/uploads/2024/10/suco-de-abacaxi.jpg', est:30},
    {id:507, nome:'Suco Detox Verde', descricao:'Couve, limão e gengibre', preco:9.00, cat:6, img:'https://vitat.com.br/receitas/images/recipeshandler.jpg?id=85881&tipo=r&default=s', est:35},
    {id:508, nome:'Água de Coco', descricao:'Natural e hidratante', preco:8.00, cat:6, img:'https://conteudo.imguol.com.br/c/entretenimento/21/2018/09/23/frappe-de-coco-1537707738887_v2_1024x683.jpg', est:45}
  ];

  // Mescla: aplica edições do admin sobre o catálogo padrão (sem suprimir produtos não editados)
  try {
    const saved = localStorage.getItem('admin_cafe');
    if (saved) {
      const adminList = JSON.parse(saved);
      if (Array.isArray(adminList) && adminList.length) {
        const adminMap = new Map(adminList.map(p => [p.id, p]));
        // Atualiza produtos existentes com edições do admin; mantém todos os padrão
        const merged = DEFAULT_CAFE.map(p => adminMap.has(p.id) ? { ...p, ...adminMap.get(p.id) } : p);
        // Inclui produtos novos adicionados pelo admin (IDs que não existem no padrão)
        adminList.forEach(p => { if (!DEFAULT_CAFE.find(d => d.id === p.id)) merged.push(p); });
        return merged;
      }
    }
  } catch(e) {}

  return DEFAULT_CAFE;
}

// ── Loja ───────────────────────────────────────────────────
function getLojaProdutos() {
  try {
    const saved = localStorage.getItem('admin_produtos_loja');
    if (saved) { const p = JSON.parse(saved); if (p && p.length) return p; }
  } catch(e) {}
  // 192 produtos gerados
  const partes = ['Parte 1','Parte 2','Parte 3','Parte 4','Parte 5','Parte 6'];
  const p = [];
  for (let i = 1; i <= 192; i++) {
    const parte = partes[Math.floor((i-1)/32)];
    p.push({
      id: i, nome: `Produto ${i} — ${parte}`, categoria: parte,
      preco: parseFloat((15 + (i % 85)).toFixed(2)),
      precoAntigo: i % 5 === 0 ? parseFloat((20 + (i % 60)).toFixed(2)) : null,
      imagem: `assets/store/produto${i}.jpg`,
      badge: i % 7 === 0 ? 'new' : (i % 11 === 0 ? 'sale' : null),
      disponivel: true,
    });
  }
  return p;
}

// ── Pedidos ────────────────────────────────────────────────
function getPedidos()     { try { return JSON.parse(localStorage.getItem('pedidos')||'[]'); } catch{return[];} }
function savePedidos(arr) { localStorage.setItem('pedidos', JSON.stringify(arr)); }

// ── Aluguéis ───────────────────────────────────────────────
function getAlugueis()     { try { return JSON.parse(localStorage.getItem('adminRentals')||'[]'); } catch{return[];} }
function saveAlugueis(arr) { localStorage.setItem('adminRentals', JSON.stringify(arr)); }

// ── Mensagens contato ──────────────────────────────────────
function getMensagens()     { try { return JSON.parse(localStorage.getItem('mensagens_contato')||'[]'); } catch{return[];} }
function saveMensagens(arr) { localStorage.setItem('mensagens_contato', JSON.stringify(arr)); }

// ── Categorias café ────────────────────────────────────────
const CAFE_CATEGORIAS = {
  1: {nome:'Cafés Quentes'},
  2: {nome:'Chás'},
  3: {nome:'Doces & Bolos'},
  4: {nome:'Cafés Gelados'},
  5: {nome:'Salgados'},
  6: {nome:'Bebidas Naturais'},
};
