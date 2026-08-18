-- ============================================================
--  BrewTale Café AU — Schema MySQL
--  Criado para uso com PHP 8+ e MySQL 8+
-- ============================================================

CREATE DATABASE IF NOT EXISTS brewtale CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE brewtale;

-- ----------------------------------------------------------
-- USUÁRIOS
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(120)  NOT NULL,
  username    VARCHAR(60)   NOT NULL UNIQUE,
  email       VARCHAR(180)  NOT NULL UNIQUE,
  senha_hash  VARCHAR(255)  NOT NULL,
  role        ENUM('cliente','staff','admin') NOT NULL DEFAULT 'cliente',
  avatar_url  VARCHAR(500)  DEFAULT NULL,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Senha padrão: "password" (bcrypt)
INSERT INTO usuarios (nome, username, email, senha_hash, role) VALUES
  ('Administrador', 'admin',      'admin@brewtale.com',      '$2y$12$KiB6s.qXm3v9n1JZ5UeSdOq7kL8xDpqRwAjNcNz2fQqvSzBqoZy2a', 'admin'),
  ('Funcionário',   'funcionario','staff@brewtale.com',       '$2y$12$KiB6s.qXm3v9n1JZ5UeSdOq7kL8xDpqRwAjNcNz2fQqvSzBqoZy2a', 'staff'),
  ('Cliente Demo',  'cliente',    'cliente@brewtale.com',     '$2y$12$KiB6s.qXm3v9n1JZ5UeSdOq7kL8xDpqRwAjNcNz2fQqvSzBqoZy2a', 'cliente')
ON DUPLICATE KEY UPDATE id=id;

-- ----------------------------------------------------------
-- CATEGORIAS CAFETERIA
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS cafe_categorias (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  nome  VARCHAR(80) NOT NULL,
  emoji VARCHAR(10) DEFAULT '☕'
) ENGINE=InnoDB;

INSERT INTO cafe_categorias (nome, emoji) VALUES
  ('Cafés Quentes','☕'),
  ('Cafés Gelados','🧊'),
  ('Chás','🍵'),
  ('Bebidas Especiais','✨'),
  ('Doces & Bolos','🍰'),
  ('Salgados','🥐')
ON DUPLICATE KEY UPDATE id=id;

-- ----------------------------------------------------------
-- PRODUTOS CAFETERIA
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS cafe_produtos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  categoria_id INT          NOT NULL,
  nome         VARCHAR(120) NOT NULL,
  descricao    TEXT,
  preco        DECIMAL(8,2) NOT NULL,
  imagem_url   VARCHAR(500) DEFAULT NULL,
  disponivel   TINYINT(1)   NOT NULL DEFAULT 1,
  destaque     TINYINT(1)   NOT NULL DEFAULT 0,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (categoria_id) REFERENCES cafe_categorias(id) ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT INTO cafe_produtos (categoria_id, nome, descricao, preco, disponivel, destaque) VALUES
  (1,'Cappuccino','Espresso com leite vaporizado e espuma cremosa',12.90,1,1),
  (1,'Café com Leite','Clássico café artesanal com leite integral',8.90,1,0),
  (1,'Espresso Duplo','Dose dupla de espresso encorpado',7.50,1,0),
  (2,'Cold Brew','Café extraído a frio por 12 horas',14.90,1,1),
  (2,'Caramel Latte Ice','Latte gelado com calda de caramelo',16.90,1,0),
  (3,'Chá Matcha Latte','Matcha japonês com leite vaporizado',13.90,1,1),
  (4,'Chocolate Quente','Chocolate belga com chantilly artesanal',15.90,1,0),
  (5,'Cheesecake Frutas Vermelhas','Fatia de cheesecake com coulis de frutas',14.00,1,1),
  (5,'Brownie','Brownie de chocolate amargo com nozes',9.90,1,0),
  (6,'Croissant de Presunto','Croissant folhado com presunto e queijo',11.90,1,0)
ON DUPLICATE KEY UPDATE id=id;

-- ----------------------------------------------------------
-- LIVROS
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS livros (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  titulo          VARCHAR(200) NOT NULL,
  autor           VARCHAR(120) NOT NULL,
  genero          VARCHAR(80)  DEFAULT NULL,
  sinopse         TEXT,
  imagem_url      VARCHAR(500) DEFAULT NULL,
  preco_compra    DECIMAL(8,2) DEFAULT NULL,
  preco_aluguel   DECIMAL(8,2) DEFAULT NULL,
  estoque         INT          NOT NULL DEFAULT 1,
  disponivel_compra  TINYINT(1) NOT NULL DEFAULT 1,
  disponivel_aluguel TINYINT(1) NOT NULL DEFAULT 1,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO livros (titulo, autor, genero, sinopse, preco_compra, preco_aluguel, estoque) VALUES
  ('Rainha Vermelha','Victoria Aveyard','Fantasia','Uma jovem descobre ter poderes em um mundo dividido entre sangue vermelho e prateado.',45.90,8.00,3),
  ('A Garota do Lago','Peter Swanson','Suspense','Uma história de obsessão e segredos que ninguém deveria guardar.',39.90,7.00,2),
  ('O Nome do Vento','Patrick Rothfuss','Fantasia','A lenda de Kvothe, o mago mais temido e admirado de todos os tempos.',59.90,10.00,4),
  ('Cidade de Ossos','Cassandra Clare','Fantasia Urbana','Clary descobre um mundo oculto de caçadores de sombras em Nova York.',42.90,8.00,2),
  ('Percy Jackson e o Ladrão do Raio','Rick Riordan','Fantasia Juvenil','Um garoto descobre ser filho de Poseidon e entra em uma aventura épica.',34.90,6.00,5)
ON DUPLICATE KEY UPDATE id=id;

-- ----------------------------------------------------------
-- PRODUTOS LOJA (merch)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS loja_produtos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(120) NOT NULL,
  descricao   TEXT,
  preco       DECIMAL(8,2) NOT NULL,
  categoria   VARCHAR(60)  DEFAULT 'Geral',
  imagem_url  VARCHAR(500) DEFAULT NULL,
  estoque     INT          NOT NULL DEFAULT 0,
  disponivel  TINYINT(1)   NOT NULL DEFAULT 1,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO loja_produtos (nome, descricao, preco, categoria, estoque) VALUES
  ('Caneca BrewTale','Caneca de cerâmica com o logo exclusivo do BrewTale Café',35.90,'Utensílios',20),
  ('Camiseta Personagens','Camiseta algodão com estampa dos personagens do universo',59.90,'Vestuário',15),
  ('Caderno Artístico','Caderno A5 capa dura com ilustrações exclusivas',29.90,'Papelaria',30),
  ('Chaveiro Sans','Chaveiro acrílico do personagem Sans',12.90,'Acessórios',50),
  ('Poster Ink! Sans','Poster A3 em papel fotográfico premium',24.90,'Decoração',25)
ON DUPLICATE KEY UPDATE id=id;

-- ----------------------------------------------------------
-- PEDIDOS
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS pedidos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id    INT          DEFAULT NULL,
  nome_cliente  VARCHAR(120) NOT NULL,
  email_cliente VARCHAR(180) NOT NULL,
  tipo_entrega  ENUM('retirada','delivery') NOT NULL DEFAULT 'retirada',
  endereco      TEXT         DEFAULT NULL,
  pagamento     VARCHAR(60)  DEFAULT 'Pix',
  status        ENUM('pendente','confirmado','preparando','enviado','entregue','cancelado') NOT NULL DEFAULT 'pendente',
  total         DECIMAL(10,2) NOT NULL DEFAULT 0,
  observacoes   TEXT         DEFAULT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------
-- ITENS DOS PEDIDOS
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS pedido_itens (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id   INT          NOT NULL,
  produto_id  INT          DEFAULT NULL,
  tipo        ENUM('cafe','loja') NOT NULL DEFAULT 'cafe',
  nome        VARCHAR(200) NOT NULL,
  quantidade  INT          NOT NULL DEFAULT 1,
  preco_unit  DECIMAL(8,2) NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------
-- ALUGUÉIS DE LIVROS
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS alugueis (
  id                    INT AUTO_INCREMENT PRIMARY KEY,
  livro_id              INT          NOT NULL,
  usuario_id            INT          DEFAULT NULL,
  nome_cliente          VARCHAR(120) NOT NULL,
  data_retirada         DATE         NOT NULL,
  data_devolucao_prev   DATE         NOT NULL,
  data_devolucao_real   DATE         DEFAULT NULL,
  valor_pago            DECIMAL(8,2) NOT NULL,
  status                ENUM('ativo','vencido','devolvido') NOT NULL DEFAULT 'ativo',
  created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (livro_id)   REFERENCES livros(id)   ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------
-- MENSAGENS DE CONTATO
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS mensagens_contato (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nome       VARCHAR(120) NOT NULL,
  email      VARCHAR(180) NOT NULL,
  telefone   VARCHAR(20)  DEFAULT NULL,
  assunto    VARCHAR(80)  NOT NULL,
  mensagem   TEXT         NOT NULL,
  lida       TINYINT(1)   NOT NULL DEFAULT 0,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------
-- SESSÕES PHP (opcional, usar session nativa)
-- ----------------------------------------------------------
-- As sessões PHP serão gerenciadas via session_start() nativo.

-- ----------------------------------------------------------
-- PERSONAGENS (adicionado posteriormente)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS personagens (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(120)  NOT NULL,
  papel         VARCHAR(120)  NOT NULL,
  descricao     TEXT,
  especialidade VARCHAR(200),
  emoji         VARCHAR(10)   DEFAULT '🎭',
  cor_fundo     VARCHAR(80)   DEFAULT 'linear-gradient(135deg,#3d2a1a,#5a3e2b)',
  imagem_url    VARCHAR(500)  DEFAULT NULL,
  ativo         TINYINT(1)    NOT NULL DEFAULT 1,
  ordem         INT           NOT NULL DEFAULT 0,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO personagens (nome, papel, descricao, especialidade, emoji, cor_fundo, ordem) VALUES
  ('Ink! Sans',       'Barista Principal · Artista',      'O entusiasmado barista que transforma cada café em uma obra de arte. Apaixonado por criar, sempre tem um desenho novo para mostrar nos copos.',              'Latte Art Exclusivo',    '🎨', 'linear-gradient(135deg,#1a1a2e,#16213e)', 1),
  ('Error! Sans',     'Cozinheiro Sênior · Pasteleiro',   'Meticuloso e perfeccionista. Detesta erros na cozinha, mas seus bolos são absolutamente perfeitos — raramente, mas quando sai, é obra-prima.',             'Cheesecake de Glitch',   '💀', 'linear-gradient(135deg,#0d0d0d,#1a1a1a)', 2),
  ('Dream! Sans',     'Atendente · Sommelier de Chás',    'Sempre sorrindo, Dream é o personagem que faz qualquer cliente se sentir em casa. Especialista em harmonizar chás com momentos do dia.',                   'Blend de Sonhos',        '🌌', 'linear-gradient(135deg,#2c3e50,#3498db)', 3),
  ('Nightmare! Sans', 'Gerente · Sommelier de Cafés',     'O enigmático gerente do BrewTale. Frio na aparência, mas incrivelmente dedicado à qualidade. Seleciona pessoalmente cada grão de café.',                  'Espresso das Trevas',    '🌙', 'linear-gradient(135deg,#1c0d33,#4a0080)', 4),
  ('Dust! Sans',      'Barista · Especialista Cold Brew', 'Silencioso e eficiente. Dust é o mestre do cold brew — passa horas preparando extrações perfeitas. Fala pouco, mas cada café seu conta uma história.',     'Cold Brew 24h',          '⚡', 'linear-gradient(135deg,#7f8c8d,#bdc3c7)', 5),
  ('Killer! Sans',    'Chef de Cozinha · Salgados',       'Intenso e apaixonado, Killer cuida dos salgados com o mesmo cuidado que coloca em tudo. Seus croissants são lendários entre os clientes regulares.',      'Croissant Infernal',     '🩸', 'linear-gradient(135deg,#e74c3c,#c0392b)', 6)
ON DUPLICATE KEY UPDATE id=id;

-- ----------------------------------------------------------
-- EPISÓDIOS / VÍDEOS (watch.html)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS episodios (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  titulo        VARCHAR(200)  NOT NULL,
  descricao     TEXT,
  temporada     INT           NOT NULL DEFAULT 1,
  numero        INT           NOT NULL DEFAULT 1,
  youtube_id    VARCHAR(20)   DEFAULT NULL,
  video_url     VARCHAR(500)  DEFAULT NULL,
  thumbnail_url VARCHAR(500)  DEFAULT NULL,
  duracao       VARCHAR(10)   DEFAULT NULL,
  tags          VARCHAR(300)  DEFAULT NULL,
  publicado     TINYINT(1)    NOT NULL DEFAULT 1,
  destaque      TINYINT(1)    NOT NULL DEFAULT 0,
  ordem         INT           NOT NULL DEFAULT 0,
  views         INT           NOT NULL DEFAULT 0,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO episodios (titulo, descricao, temporada, numero, youtube_id, duracao, tags, publicado, destaque, ordem) VALUES
  ('Bem-vindo ao BrewTale',        'Episódio piloto — conheça o café, os personagens e o universo AU que deu origem a tudo.',          1, 1, 'dQw4w9WgXcQ', '12:34', 'piloto,intro,universo',          1, 1, 1),
  ('O Primeiro Café de Ink!',      'Ink! Sans prepara seu primeiro latte art exclusivo e encanta os clientes do café.',                  1, 2, 'dQw4w9WgXcQ', '08:21', 'ink,latte art,cafe',             1, 0, 2),
  ('Segredos da Cozinha de Error', 'Error! Sans revela a receita secreta do seu lendário Cheesecake de Glitch.',                        1, 3, 'dQw4w9WgXcQ', '15:07', 'error,cheesecake,receita',       1, 0, 3),
  ('Dream e o Chá da Paz',         'Dream! Sans cria um blend especial para acalmar a tensão entre os personagens do café.',             1, 4, 'dQw4w9WgXcQ', '10:45', 'dream,cha,personagens',          1, 0, 4),
  ('A Noite de Nightmare',         'Nightmare! Sans fica sozinho no café após o fechamento e revela um lado inesperado.',                2, 1, 'dQw4w9WgXcQ', '18:30', 'nightmare,especial,temporada2',  1, 1, 5),
  ('Cold Brew com Dust',           'Dust! Sans explica o processo completo do cold brew em 24 horas — tutorial dentro do episódio.',     2, 2, 'dQw4w9WgXcQ', '14:12', 'dust,cold brew,tutorial',        1, 0, 6)
ON DUPLICATE KEY UPDATE id=id;
