<?php
// ============================================================
//  BrewTale — Configuração do Banco de Dados
// ============================================================

define('DB_HOST', 'localhost');
define('DB_PORT', '3306');
define('DB_NAME', 'brewtale');
define('DB_USER', 'root');       // ← altere para seu usuário MySQL
define('DB_PASS', '');           // ← altere para sua senha MySQL
define('DB_CHARSET', 'utf8mb4');

// Chave secreta para JWT (se usar)
define('SECRET_KEY', 'brewtale_secret_2025_change_this');
define('SESSION_NAME', 'brewtale_session');

// Tempo de sessão (segundos)
define('SESSION_LIFETIME', 3600 * 8);

// URL base do site
define('BASE_URL', 'http://localhost/brewtale');

/**
 * Retorna a conexão PDO singleton.
 */
function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=%s',
            DB_HOST, DB_PORT, DB_NAME, DB_CHARSET
        );
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            http_response_code(500);
            die(json_encode(['success' => false, 'message' => 'Erro de banco de dados: ' . $e->getMessage()]));
        }
    }
    return $pdo;
}

/**
 * Inicia sessão segura.
 */
function initSession(): void {
    if (session_status() === PHP_SESSION_NONE) {
        session_name(SESSION_NAME);
        session_set_cookie_params([
            'lifetime' => SESSION_LIFETIME,
            'path'     => '/',
            'secure'   => false,   // true em produção com HTTPS
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_start();
    }
}

/**
 * Resposta JSON padronizada.
 */
function jsonResponse(bool $success, string $message = '', mixed $data = null, int $code = 200): never {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => $success, 'message' => $message, 'data' => $data]);
    exit;
}

/**
 * Usuário logado ou null.
 */
function currentUser(): ?array {
    initSession();
    return $_SESSION['user'] ?? null;
}

/**
 * Verifica se é admin/staff.
 */
function requireAdmin(): void {
    $u = currentUser();
    if (!$u || !in_array($u['role'], ['admin', 'staff'])) {
        jsonResponse(false, 'Acesso negado', null, 403);
    }
}

/**
 * Verifica se está logado.
 */
function requireAuth(): void {
    if (!currentUser()) {
        jsonResponse(false, 'Não autenticado', null, 401);
    }
}

// Cabeçalhos CORS para desenvolvimento local
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit(0);
