<?php
// ============================================================
//  BrewTale — API REST  (php/api.php)
//  Rotas: GET/POST/PUT/DELETE para todos os recursos
// ============================================================
require_once __DIR__ . '/config.php';
initSession();

$method   = $_SERVER['REQUEST_METHOD'];
$resource = $_GET['resource'] ?? '';
$id       = isset($_GET['id']) ? (int)$_GET['id'] : null;
$body     = json_decode(file_get_contents('php://input'), true) ?? [];

// Roteamento simples
match (true) {
    $resource === 'cafe'         => cafeProdutos($method, $id, $body),
    $resource === 'livros'       => livros($method, $id, $body),
    $resource === 'loja'         => lojaProdutos($method, $id, $body),
    $resource === 'pedidos'      => pedidos($method, $id, $body),
    $resource === 'alugueis'     => alugueis($method, $id, $body),
    $resource === 'mensagens'    => mensagens($method, $id, $body),
    $resource === 'usuarios'     => usuarios($method, $id, $body),
    $resource === 'personagens'  => personagens($method, $id, $body),
    $resource === 'episodios'    => episodios($method, $id, $body),
    $resource === 'dashboard'    => dashboard(),
    default => jsonResponse(false, 'Recurso não encontrado', null, 404),
};

// ============================================================
//  CAFETERIA
// ============================================================
function cafeProdutos(string $method, ?int $id, array $body): never {
    $pdo = db();
    switch ($method) {
        case 'GET':
            $cat = $_GET['categoria'] ?? null;
            if ($cat) {
                $s = $pdo->prepare('SELECT p.*, c.nome as categoria_nome, c.emoji FROM cafe_produtos p JOIN cafe_categorias c ON p.categoria_id=c.id WHERE p.categoria_id=? AND p.disponivel=1 ORDER BY p.nome');
                $s->execute([$cat]);
            } else {
                $s = $pdo->query('SELECT p.*, c.nome as categoria_nome, c.emoji FROM cafe_produtos p JOIN cafe_categorias c ON p.categoria_id=c.id ORDER BY c.id, p.nome');
            }
            $cats = $pdo->query('SELECT * FROM cafe_categorias ORDER BY id')->fetchAll();
            jsonResponse(true, '', ['produtos' => $s->fetchAll(), 'categorias' => $cats]);

        case 'POST':
            requireAdmin();
            $s = $pdo->prepare('INSERT INTO cafe_produtos (categoria_id,nome,descricao,preco,imagem_url,disponivel,destaque) VALUES (?,?,?,?,?,?,?)');
            $s->execute([$body['categoria_id'],$body['nome'],$body['descricao']??'',$body['preco'],$body['imagem_url']??null,(int)($body['disponivel']??1),(int)($body['destaque']??0)]);
            jsonResponse(true, 'Produto criado', ['id' => $pdo->lastInsertId()]);

        case 'PUT':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $s = $pdo->prepare('UPDATE cafe_produtos SET categoria_id=?,nome=?,descricao=?,preco=?,imagem_url=?,disponivel=?,destaque=? WHERE id=?');
            $s->execute([$body['categoria_id'],$body['nome'],$body['descricao']??'',$body['preco'],$body['imagem_url']??null,(int)($body['disponivel']??1),(int)($body['destaque']??0),$id]);
            jsonResponse(true, 'Produto atualizado');

        case 'DELETE':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $pdo->prepare('DELETE FROM cafe_produtos WHERE id=?')->execute([$id]);
            jsonResponse(true, 'Produto excluído');
    }
    jsonResponse(false, 'Método não suportado', null, 405);
}

// ============================================================
//  LIVROS
// ============================================================
function livros(string $method, ?int $id, array $body): never {
    $pdo = db();
    switch ($method) {
        case 'GET':
            if ($id) {
                $s = $pdo->prepare('SELECT * FROM livros WHERE id=?');
                $s->execute([$id]);
                jsonResponse(true, '', ['livro' => $s->fetch()]);
            }
            $s = $pdo->query('SELECT * FROM livros ORDER BY titulo');
            jsonResponse(true, '', ['livros' => $s->fetchAll()]);

        case 'POST':
            requireAdmin();
            $s = $pdo->prepare('INSERT INTO livros (titulo,autor,genero,sinopse,imagem_url,preco_compra,preco_aluguel,estoque,disponivel_compra,disponivel_aluguel) VALUES (?,?,?,?,?,?,?,?,?,?)');
            $s->execute([$body['titulo'],$body['autor'],$body['genero']??null,$body['sinopse']??null,$body['imagem_url']??null,$body['preco_compra']??null,$body['preco_aluguel']??null,(int)($body['estoque']??1),(int)($body['disponivel_compra']??1),(int)($body['disponivel_aluguel']??1)]);
            jsonResponse(true, 'Livro criado', ['id' => $pdo->lastInsertId()]);

        case 'PUT':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $s = $pdo->prepare('UPDATE livros SET titulo=?,autor=?,genero=?,sinopse=?,imagem_url=?,preco_compra=?,preco_aluguel=?,estoque=?,disponivel_compra=?,disponivel_aluguel=? WHERE id=?');
            $s->execute([$body['titulo'],$body['autor'],$body['genero']??null,$body['sinopse']??null,$body['imagem_url']??null,$body['preco_compra']??null,$body['preco_aluguel']??null,(int)($body['estoque']??1),(int)($body['disponivel_compra']??1),(int)($body['disponivel_aluguel']??1),$id]);
            jsonResponse(true, 'Livro atualizado');

        case 'DELETE':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $pdo->prepare('DELETE FROM livros WHERE id=?')->execute([$id]);
            jsonResponse(true, 'Livro excluído');
    }
    jsonResponse(false, 'Método não suportado', null, 405);
}

// ============================================================
//  LOJA
// ============================================================
function lojaProdutos(string $method, ?int $id, array $body): never {
    $pdo = db();
    switch ($method) {
        case 'GET':
            $s = $pdo->query('SELECT * FROM loja_produtos ORDER BY nome');
            jsonResponse(true, '', ['produtos' => $s->fetchAll()]);

        case 'POST':
            requireAdmin();
            $s = $pdo->prepare('INSERT INTO loja_produtos (nome,descricao,preco,categoria,imagem_url,estoque,disponivel) VALUES (?,?,?,?,?,?,?)');
            $s->execute([$body['nome'],$body['descricao']??'',$body['preco'],$body['categoria']??'Geral',$body['imagem_url']??null,(int)($body['estoque']??0),(int)($body['disponivel']??1)]);
            jsonResponse(true, 'Produto criado', ['id' => $pdo->lastInsertId()]);

        case 'PUT':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $s = $pdo->prepare('UPDATE loja_produtos SET nome=?,descricao=?,preco=?,categoria=?,imagem_url=?,estoque=?,disponivel=? WHERE id=?');
            $s->execute([$body['nome'],$body['descricao']??'',$body['preco'],$body['categoria']??'Geral',$body['imagem_url']??null,(int)($body['estoque']??0),(int)($body['disponivel']??1),$id]);
            jsonResponse(true, 'Produto atualizado');

        case 'DELETE':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $pdo->prepare('DELETE FROM loja_produtos WHERE id=?')->execute([$id]);
            jsonResponse(true, 'Produto excluído');
    }
    jsonResponse(false, 'Método não suportado', null, 405);
}

// ============================================================
//  PEDIDOS
// ============================================================
function pedidos(string $method, ?int $id, array $body): never {
    $pdo = db();
    switch ($method) {
        case 'GET':
            requireAuth();
            $u = currentUser();
            if (in_array($u['role'], ['admin','staff'])) {
                // Admin vê todos
                $filter = $_GET['status'] ?? null;
                if ($filter) {
                    $s = $pdo->prepare('SELECT p.*, GROUP_CONCAT(pi.nome SEPARATOR ", ") as itens_texto FROM pedidos p LEFT JOIN pedido_itens pi ON pi.pedido_id=p.id WHERE p.status=? GROUP BY p.id ORDER BY p.created_at DESC');
                    $s->execute([$filter]);
                } else {
                    $s = $pdo->query('SELECT p.*, GROUP_CONCAT(pi.nome SEPARATOR ", ") as itens_texto FROM pedidos p LEFT JOIN pedido_itens pi ON pi.pedido_id=p.id GROUP BY p.id ORDER BY p.created_at DESC');
                }
                $rows = $s->fetchAll();
            } else {
                // Cliente vê só os seus
                $s = $pdo->prepare('SELECT p.* FROM pedidos p WHERE p.usuario_id=? ORDER BY p.created_at DESC');
                $s->execute([$u['id']]);
                $rows = $s->fetchAll();
            }
            // Anexar itens
            foreach ($rows as &$row) {
                $si = $pdo->prepare('SELECT * FROM pedido_itens WHERE pedido_id=?');
                $si->execute([$row['id']]);
                $row['itens'] = $si->fetchAll();
            }
            jsonResponse(true, '', ['pedidos' => $rows]);

        case 'POST':
            requireAuth();
            $u = currentUser();
            $pdo->beginTransaction();
            try {
                $ins = $pdo->prepare('INSERT INTO pedidos (usuario_id,nome_cliente,email_cliente,tipo_entrega,endereco,pagamento,status,total,observacoes) VALUES (?,?,?,?,?,?,?,?,?)');
                $ins->execute([
                    $u['id'],
                    $body['nome_cliente'] ?? $u['nome'],
                    $body['email_cliente'] ?? $u['email'],
                    $body['tipo_entrega'] ?? 'retirada',
                    $body['endereco'] ?? null,
                    $body['pagamento'] ?? 'Pix',
                    'pendente',
                    (float)($body['total'] ?? 0),
                    $body['observacoes'] ?? null,
                ]);
                $pedidoId = $pdo->lastInsertId();
                foreach (($body['itens'] ?? []) as $item) {
                    $ii = $pdo->prepare('INSERT INTO pedido_itens (pedido_id,produto_id,tipo,nome,quantidade,preco_unit) VALUES (?,?,?,?,?,?)');
                    $ii->execute([$pedidoId, $item['produto_id']??null, $item['tipo']??'cafe', $item['nome'], (int)$item['quantidade'], (float)$item['preco_unit']]);
                }
                $pdo->commit();
                jsonResponse(true, 'Pedido criado!', ['id' => $pedidoId]);
            } catch (Exception $e) {
                $pdo->rollBack();
                jsonResponse(false, 'Erro ao criar pedido: ' . $e->getMessage());
            }

        case 'PUT':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $s = $pdo->prepare('UPDATE pedidos SET status=? WHERE id=?');
            $s->execute([$body['status'], $id]);
            jsonResponse(true, 'Status atualizado');

        case 'DELETE':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $pdo->prepare('DELETE FROM pedidos WHERE id=?')->execute([$id]);
            jsonResponse(true, 'Pedido excluído');
    }
    jsonResponse(false, 'Método não suportado', null, 405);
}

// ============================================================
//  ALUGUÉIS
// ============================================================
function alugueis(string $method, ?int $id, array $body): never {
    $pdo = db();
    switch ($method) {
        case 'GET':
            requireAuth();
            $u = currentUser();
            // Atualizar vencidos automaticamente
            $pdo->exec("UPDATE alugueis SET status='vencido' WHERE status='ativo' AND data_devolucao_prev < CURDATE()");
            if (in_array($u['role'], ['admin','staff'])) {
                $s = $pdo->query('SELECT a.*, l.titulo, l.autor FROM alugueis a JOIN livros l ON l.id=a.livro_id ORDER BY a.created_at DESC');
            } else {
                $s = $pdo->prepare('SELECT a.*, l.titulo, l.autor FROM alugueis a JOIN livros l ON l.id=a.livro_id WHERE a.usuario_id=? ORDER BY a.created_at DESC');
                $s->execute([$u['id']]);
            }
            jsonResponse(true, '', ['alugueis' => $s->fetchAll()]);

        case 'POST':
            requireAuth();
            $u = currentUser();
            // Verificar disponibilidade
            $livro = $pdo->prepare('SELECT * FROM livros WHERE id=? AND disponivel_aluguel=1 AND estoque>0');
            $livro->execute([$body['livro_id']]);
            if (!$livro->fetch()) jsonResponse(false, 'Livro não disponível para aluguel');

            $s = $pdo->prepare('INSERT INTO alugueis (livro_id,usuario_id,nome_cliente,data_retirada,data_devolucao_prev,valor_pago) VALUES (?,?,?,?,?,?)');
            $s->execute([$body['livro_id'], $u['id'], $u['nome'], $body['data_retirada'], $body['data_devolucao_prev'], (float)$body['valor_pago']]);
            // Reduzir estoque
            $pdo->prepare('UPDATE livros SET estoque=estoque-1 WHERE id=?')->execute([$body['livro_id']]);
            jsonResponse(true, 'Aluguel realizado!', ['id' => $pdo->lastInsertId()]);

        case 'PUT':
            requireAuth();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $action = $body['action'] ?? 'devolver';
            if ($action === 'devolver') {
                $a = $pdo->prepare('SELECT * FROM alugueis WHERE id=?');
                $a->execute([$id]);
                $aluguel = $a->fetch();
                if (!$aluguel) jsonResponse(false, 'Aluguel não encontrado');
                $pdo->prepare("UPDATE alugueis SET status='devolvido', data_devolucao_real=CURDATE() WHERE id=?")->execute([$id]);
                $pdo->prepare('UPDATE livros SET estoque=estoque+1 WHERE id=?')->execute([$aluguel['livro_id']]);
                jsonResponse(true, 'Livro devolvido com sucesso!');
            }
            if (in_array($u['role'] ?? '', ['admin','staff'])) {
                $s = $pdo->prepare('UPDATE alugueis SET status=? WHERE id=?');
                $s->execute([$body['status'], $id]);
                jsonResponse(true, 'Aluguel atualizado');
            }
            jsonResponse(false, 'Ação inválida');
    }
    jsonResponse(false, 'Método não suportado', null, 405);
}

// ============================================================
//  MENSAGENS DE CONTATO
// ============================================================
function mensagens(string $method, ?int $id, array $body): never {
    $pdo = db();
    switch ($method) {
        case 'GET':
            requireAdmin();
            $s = $pdo->query('SELECT * FROM mensagens_contato ORDER BY created_at DESC');
            jsonResponse(true, '', ['mensagens' => $s->fetchAll()]);

        case 'POST':
            // Público — qualquer um pode enviar
            $s = $pdo->prepare('INSERT INTO mensagens_contato (nome,email,telefone,assunto,mensagem) VALUES (?,?,?,?,?)');
            $s->execute([$body['nome'],$body['email'],$body['telefone']??null,$body['assunto'],$body['mensagem']]);
            jsonResponse(true, 'Mensagem enviada com sucesso!');

        case 'PUT':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $pdo->prepare('UPDATE mensagens_contato SET lida=1 WHERE id=?')->execute([$id]);
            jsonResponse(true, 'Mensagem marcada como lida');

        case 'DELETE':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $pdo->prepare('DELETE FROM mensagens_contato WHERE id=?')->execute([$id]);
            jsonResponse(true, 'Mensagem excluída');
    }
    jsonResponse(false, 'Método não suportado', null, 405);
}

// ============================================================
//  USUÁRIOS (admin)
// ============================================================
function usuarios(string $method, ?int $id, array $body): never {
    requireAdmin();
    $pdo = db();
    switch ($method) {
        case 'GET':
            $s = $pdo->query('SELECT id,nome,username,email,role,created_at FROM usuarios ORDER BY nome');
            jsonResponse(true, '', ['usuarios' => $s->fetchAll()]);

        case 'PUT':
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $s = $pdo->prepare('UPDATE usuarios SET role=? WHERE id=?');
            $s->execute([$body['role'], $id]);
            jsonResponse(true, 'Usuário atualizado');

        case 'DELETE':
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $pdo->prepare('DELETE FROM usuarios WHERE id=?')->execute([$id]);
            jsonResponse(true, 'Usuário excluído');
    }
    jsonResponse(false, 'Método não suportado', null, 405);
}

// ============================================================
//  PERSONAGENS
// ============================================================
function personagens(string $method, ?int $id, array $body): never {
    $pdo = db();
    switch ($method) {
        case 'GET':
            // Público — qualquer um pode listar
            if ($id) {
                $s = $pdo->prepare('SELECT * FROM personagens WHERE id = ?');
                $s->execute([$id]);
                jsonResponse(true, '', ['personagem' => $s->fetch()]);
            }
            $s = $pdo->query('SELECT * FROM personagens ORDER BY ordem ASC, id ASC');
            jsonResponse(true, '', ['personagens' => $s->fetchAll()]);

        case 'POST':
            requireAdmin();
            // Próxima ordem
            $maxOrdem = (int)$pdo->query('SELECT COALESCE(MAX(ordem),0) FROM personagens')->fetchColumn();
            $s = $pdo->prepare(
                'INSERT INTO personagens (nome, papel, descricao, especialidade, emoji, cor_fundo, imagem_url, ativo, ordem)
                 VALUES (?,?,?,?,?,?,?,?,?)'
            );
            $s->execute([
                $body['nome'],
                $body['papel']         ?? '',
                $body['descricao']     ?? null,
                $body['especialidade'] ?? null,
                $body['emoji']         ?? '🎭',
                $body['cor_fundo']     ?? 'linear-gradient(135deg,#3d2a1a,#5a3e2b)',
                $body['imagem_url']    ?? null,
                (int)($body['ativo']   ?? 1),
                (int)($body['ordem']   ?? $maxOrdem + 1),
            ]);
            jsonResponse(true, 'Personagem criado!', ['id' => $pdo->lastInsertId()]);

        case 'PUT':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $s = $pdo->prepare(
                'UPDATE personagens SET nome=?, papel=?, descricao=?, especialidade=?, emoji=?,
                 cor_fundo=?, imagem_url=?, ativo=?, ordem=? WHERE id=?'
            );
            $s->execute([
                $body['nome'],
                $body['papel']         ?? '',
                $body['descricao']     ?? null,
                $body['especialidade'] ?? null,
                $body['emoji']         ?? '🎭',
                $body['cor_fundo']     ?? 'linear-gradient(135deg,#3d2a1a,#5a3e2b)',
                $body['imagem_url']    ?? null,
                (int)($body['ativo']   ?? 1),
                (int)($body['ordem']   ?? 0),
                $id,
            ]);
            jsonResponse(true, 'Personagem atualizado!');

        case 'DELETE':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $pdo->prepare('DELETE FROM personagens WHERE id=?')->execute([$id]);
            jsonResponse(true, 'Personagem excluído!');
    }
    jsonResponse(false, 'Método não suportado', null, 405);
}

// ============================================================
//  EPISÓDIOS / VÍDEOS
// ============================================================
function episodios(string $method, ?int $id, array $body): never {
    $pdo = db();
    switch ($method) {
        case 'GET':
            // Público — qualquer visitante pode listar
            if ($id) {
                // Incrementa views ao abrir um episódio específico
                $pdo->prepare('UPDATE episodios SET views = views + 1 WHERE id = ?')->execute([$id]);
                $s = $pdo->prepare('SELECT * FROM episodios WHERE id = ?');
                $s->execute([$id]);
                jsonResponse(true, '', ['episodio' => $s->fetch()]);
            }
            $temp     = isset($_GET['temporada']) ? (int)$_GET['temporada'] : null;
            $destaque = isset($_GET['destaque'])  ? (int)$_GET['destaque']  : null;
            $busca    = $_GET['busca'] ?? null;

            $where = ['publicado = 1'];
            $params = [];
            if ($temp)     { $where[] = 'temporada = ?'; $params[] = $temp; }
            if ($destaque) { $where[] = 'destaque = 1'; }
            if ($busca)    { $where[] = '(titulo LIKE ? OR descricao LIKE ? OR tags LIKE ?)';
                             $params[] = "%$busca%"; $params[] = "%$busca%"; $params[] = "%$busca%"; }

            $sql = 'SELECT * FROM episodios WHERE ' . implode(' AND ', $where)
                 . ' ORDER BY temporada ASC, numero ASC, ordem ASC';
            $s = $pdo->prepare($sql);
            $s->execute($params);
            $eps = $s->fetchAll();

            // Temporadas disponíveis
            $ts = $pdo->query('SELECT DISTINCT temporada FROM episodios WHERE publicado=1 ORDER BY temporada ASC')->fetchAll(PDO::FETCH_COLUMN);

            jsonResponse(true, '', ['episodios' => $eps, 'temporadas' => $ts]);

        case 'POST':
            requireAdmin();
            // Extrair youtube_id de URL completa se necessário
            $ytId = extractYoutubeId($body['youtube_url'] ?? $body['youtube_id'] ?? '');
            $maxOrdem = (int)$pdo->query('SELECT COALESCE(MAX(ordem),0) FROM episodios')->fetchColumn();
            $s = $pdo->prepare(
                'INSERT INTO episodios (titulo,descricao,temporada,numero,youtube_id,video_url,thumbnail_url,duracao,tags,publicado,destaque,ordem)
                 VALUES (?,?,?,?,?,?,?,?,?,?,?,?)'
            );
            $s->execute([
                $body['titulo'],
                $body['descricao']     ?? null,
                (int)($body['temporada'] ?? 1),
                (int)($body['numero']    ?? 1),
                $ytId ?: null,
                $body['video_url']     ?? null,
                $body['thumbnail_url'] ?? null,
                $body['duracao']       ?? null,
                $body['tags']          ?? null,
                (int)($body['publicado'] ?? 1),
                (int)($body['destaque']  ?? 0),
                (int)($body['ordem']     ?? $maxOrdem + 1),
            ]);
            jsonResponse(true, 'Episódio criado!', ['id' => $pdo->lastInsertId()]);

        case 'PUT':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $ytId = extractYoutubeId($body['youtube_url'] ?? $body['youtube_id'] ?? '');
            $s = $pdo->prepare(
                'UPDATE episodios SET titulo=?,descricao=?,temporada=?,numero=?,youtube_id=?,
                 video_url=?,thumbnail_url=?,duracao=?,tags=?,publicado=?,destaque=?,ordem=? WHERE id=?'
            );
            $s->execute([
                $body['titulo'],
                $body['descricao']     ?? null,
                (int)($body['temporada'] ?? 1),
                (int)($body['numero']    ?? 1),
                $ytId ?: null,
                $body['video_url']     ?? null,
                $body['thumbnail_url'] ?? null,
                $body['duracao']       ?? null,
                $body['tags']          ?? null,
                (int)($body['publicado'] ?? 1),
                (int)($body['destaque']  ?? 0),
                (int)($body['ordem']     ?? 0),
                $id,
            ]);
            jsonResponse(true, 'Episódio atualizado!');

        case 'DELETE':
            requireAdmin();
            if (!$id) jsonResponse(false, 'ID obrigatório');
            $pdo->prepare('DELETE FROM episodios WHERE id=?')->execute([$id]);
            jsonResponse(true, 'Episódio excluído!');
    }
    jsonResponse(false, 'Método não suportado', null, 405);
}

/**
 * Extrai o ID do YouTube de uma URL ou retorna o valor direto se já for um ID.
 */
function extractYoutubeId(string $input): string {
    $input = trim($input);
    if (!$input) return '';
    // Já é um ID curto (11 chars alfanuméricos + - _)
    if (preg_match('/^[a-zA-Z0-9_\-]{11}$/', $input)) return $input;
    // youtu.be/ID
    if (preg_match('/youtu\.be\/([a-zA-Z0-9_\-]{11})/', $input, $m)) return $m[1];
    // youtube.com/watch?v=ID
    if (preg_match('/[?&]v=([a-zA-Z0-9_\-]{11})/', $input, $m)) return $m[1];
    // youtube.com/embed/ID
    if (preg_match('/embed\/([a-zA-Z0-9_\-]{11})/', $input, $m)) return $m[1];
    return $input; // fallback: retorna como veio
}

// ============================================================
//  DASHBOARD
// ============================================================
function dashboard(): never {
    requireAdmin();
    $pdo = db();
    $stats = [
        'produtos_cafe'  => $pdo->query('SELECT COUNT(*) FROM cafe_produtos')->fetchColumn(),
        'livros'         => $pdo->query('SELECT COUNT(*) FROM livros')->fetchColumn(),
        'produtos_loja'  => $pdo->query('SELECT COUNT(*) FROM loja_produtos')->fetchColumn(),
        'episodios'      => $pdo->query('SELECT COUNT(*) FROM episodios WHERE publicado=1')->fetchColumn(),
        'pedidos_total'  => $pdo->query('SELECT COUNT(*) FROM pedidos')->fetchColumn(),
        'pedidos_pend'   => $pdo->query("SELECT COUNT(*) FROM pedidos WHERE status='pendente'")->fetchColumn(),
        'alugueis_ativ'  => $pdo->query("SELECT COUNT(*) FROM alugueis WHERE status='ativo'")->fetchColumn(),
        'mensagens_nlid' => $pdo->query("SELECT COUNT(*) FROM mensagens_contato WHERE lida=0")->fetchColumn(),
        'usuarios'       => $pdo->query('SELECT COUNT(*) FROM usuarios')->fetchColumn(),
        'receita_total'  => $pdo->query("SELECT COALESCE(SUM(total),0) FROM pedidos WHERE status='entregue'")->fetchColumn(),
    ];
    // Pedidos recentes
    $recent = $pdo->query('SELECT p.id, p.nome_cliente, p.status, p.total, p.created_at FROM pedidos p ORDER BY p.created_at DESC LIMIT 5')->fetchAll();
    jsonResponse(true, '', ['stats' => $stats, 'pedidos_recentes' => $recent]);
}
