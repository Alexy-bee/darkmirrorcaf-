<?php
// ============================================================
//  BrewTale — Auth API  (php/auth.php)
// ============================================================
require_once __DIR__ . '/config.php';
initSession();

$action = $_GET['action'] ?? '';
$body   = json_decode(file_get_contents('php://input'), true) ?? [];

match ($action) {
    'login'    => handleLogin($body),
    'register' => handleRegister($body),
    'logout'   => handleLogout(),
    'me'       => handleMe(),
    default    => jsonResponse(false, 'Ação inválida', null, 400),
};

// ----------------------------------------------------------
function handleLogin(array $body): never {
    $login = trim($body['username'] ?? $body['email'] ?? '');
    $senha = $body['senha'] ?? $body['password'] ?? '';

    if (!$login || !$senha) {
        jsonResponse(false, 'Usuário e senha são obrigatórios');
    }

    $pdo  = db();
    $stmt = $pdo->prepare('SELECT * FROM usuarios WHERE username = ? OR email = ? LIMIT 1');
    $stmt->execute([$login, $login]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($senha, $user['senha_hash'])) {
        jsonResponse(false, 'Usuário ou senha incorretos');
    }

    // Salva sessão
    $safe = userSafe($user);
    $_SESSION['user'] = $safe;

    jsonResponse(true, 'Login realizado com sucesso', ['user' => $safe]);
}

// ----------------------------------------------------------
function handleRegister(array $body): never {
    $nome     = trim($body['nome']     ?? '');
    $email    = trim($body['email']    ?? '');
    $username = trim($body['username'] ?? '');
    $senha    = $body['senha']         ?? '';

    if (!$nome || !$email || !$username || !$senha) {
        jsonResponse(false, 'Todos os campos são obrigatórios');
    }
    if (strlen($senha) < 6) {
        jsonResponse(false, 'A senha deve ter pelo menos 6 caracteres');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(false, 'E-mail inválido');
    }

    $pdo = db();

    // Checar duplicatas
    $stmt = $pdo->prepare('SELECT id FROM usuarios WHERE email = ? OR username = ? LIMIT 1');
    $stmt->execute([$email, $username]);
    if ($stmt->fetch()) {
        jsonResponse(false, 'E-mail ou nome de usuário já cadastrado');
    }

    $hash = password_hash($senha, PASSWORD_BCRYPT, ['cost' => 12]);
    $ins  = $pdo->prepare('INSERT INTO usuarios (nome, username, email, senha_hash) VALUES (?,?,?,?)');
    $ins->execute([$nome, $username, $email, $hash]);
    $id   = (int)$pdo->lastInsertId();

    $stmt2 = $pdo->prepare('SELECT * FROM usuarios WHERE id = ?');
    $stmt2->execute([$id]);
    $user  = $stmt2->fetch();

    $safe = userSafe($user);
    $_SESSION['user'] = $safe;

    jsonResponse(true, 'Conta criada com sucesso!', ['user' => $safe]);
}

// ----------------------------------------------------------
function handleLogout(): never {
    session_destroy();
    jsonResponse(true, 'Logout realizado');
}

// ----------------------------------------------------------
function handleMe(): never {
    $user = currentUser();
    if (!$user) jsonResponse(false, 'Não autenticado', null, 401);
    jsonResponse(true, '', ['user' => $user]);
}

// ----------------------------------------------------------
function userSafe(array $u): array {
    return [
        'id'       => (int)$u['id'],
        'nome'     => $u['nome'],
        'username' => $u['username'],
        'email'    => $u['email'],
        'role'     => $u['role'],
    ];
}
