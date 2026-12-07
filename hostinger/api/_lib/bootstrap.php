<?php
declare(strict_types=1);

date_default_timezone_set('Asia/Kolkata');

$cfgFile = dirname(__DIR__) . '/config.php';
if (!is_file($cfgFile)) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Server not configured: copy api/config.sample.php to api/config.php']);
    exit;
}
$GLOBALS['CFG'] = require $cfgFile;

function cfg(string $key, $default = null) {
    return $GLOBALS['CFG'][$key] ?? $default;
}

ini_set('display_errors', cfg('debug') ? '1' : '0');
error_reporting(E_ALL);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('Referrer-Policy: same-origin');

set_exception_handler(function (Throwable $e) {
    error_log('[exotica-api] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    if (!headers_sent()) http_response_code(500);
    echo json_encode(['error' => cfg('debug') ? $e->getMessage() : 'Server error. Please try again.']);
    exit;
});

/* ---------- responses ---------- */

function json_out($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function fail(string $msg, int $code = 400, array $extra = []): void {
    json_out(['error' => $msg] + $extra, $code);
}

/* ---------- request ---------- */

function method(): string { return $_SERVER['REQUEST_METHOD'] ?? 'GET'; }

function require_method(string ...$allowed): void {
    if (!in_array(method(), $allowed, true)) {
        header('Allow: ' . implode(', ', $allowed));
        fail('Method not allowed', 405);
    }
    if (method() !== 'GET') check_origin();
}

/** Block cross-site state-changing requests (CSRF). */
function check_origin(): void {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '') {
        $ref = $_SERVER['HTTP_REFERER'] ?? '';
        if ($ref !== '') {
            $p = parse_url($ref);
            $origin = ($p['scheme'] ?? '') . '://' . ($p['host'] ?? '') . (isset($p['port']) ? ':' . $p['port'] : '');
        }
    }
    if ($origin === '') fail('Missing origin', 403);
    $host = $_SERVER['HTTP_HOST'] ?? '';
    $allowed = [rtrim((string) cfg('site_url'), '/'), 'https://' . $host, 'http://' . $host];
    $site = parse_url((string) cfg('site_url'));
    if (!empty($site['host'])) {
        $alt = str_starts_with($site['host'], 'www.') ? substr($site['host'], 4) : 'www.' . $site['host'];
        $allowed[] = ($site['scheme'] ?? 'https') . '://' . $alt;
    }
    if (!in_array(rtrim($origin, '/'), $allowed, true)) fail('Cross-site request blocked', 403);
}

function body(): array {
    static $data = null;
    if ($data !== null) return $data;
    $raw = file_get_contents('php://input') ?: '';
    if ($raw === '') return $data = $_POST;
    $j = json_decode($raw, true);
    if (!is_array($j)) fail('Invalid JSON body');
    return $data = $j;
}

function str_in(array $src, string $key, int $max = 255, bool $required = true): string {
    $v = isset($src[$key]) && is_scalar($src[$key]) ? trim((string) $src[$key]) : '';
    if ($required && $v === '') fail("Field '$key' is required");
    if (mb_strlen($v) > $max) fail("Field '$key' is too long");
    return $v;
}
function int_in(array $src, string $key, int $min, int $max, ?int $default = null): int {
    if (!isset($src[$key]) || $src[$key] === '') {
        if ($default === null) fail("Field '$key' is required");
        return $default;
    }
    if (!is_numeric($src[$key]) || (int) $src[$key] != $src[$key]) fail("Field '$key' must be a whole number");
    $v = (int) $src[$key];
    if ($v < $min || $v > $max) fail("Field '$key' must be between $min and $max");
    return $v;
}
function email_in(array $src, string $key = 'email'): string {
    $v = strtolower(str_in($src, $key, 190));
    if (!filter_var($v, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address');
    return $v;
}
function phone_in(array $src, string $key = 'phone', bool $required = true): string {
    $v = str_in($src, $key, 30, $required);
    if ($v !== '' && !preg_match('/^\+?[0-9 ()\-]{7,20}$/', $v)) fail('Please enter a valid phone number');
    return $v;
}
function date_in(array $src, string $key): DateTimeImmutable {
    $v = str_in($src, $key, 10);
    $d = DateTimeImmutable::createFromFormat('!Y-m-d', $v);
    if (!$d || $d->format('Y-m-d') !== $v) fail("Field '$key' must be a date (YYYY-MM-DD)");
    return $d;
}
function client_ip(): string { return substr($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0', 0, 45); }

/* ---------- database ---------- */

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $pdo = new PDO(
        'mysql:host=' . cfg('db_host') . ';dbname=' . cfg('db_name') . ';charset=utf8mb4',
        (string) cfg('db_user'),
        (string) cfg('db_pass'),
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
    $pdo->exec("SET time_zone = '+05:30'");
    return $pdo;
}
function q(string $sql, array $params = []): PDOStatement {
    $st = db()->prepare($sql);
    $st->execute($params);
    return $st;
}

/* ---------- sessions ---------- */

function start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name('EXOSESS');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    ini_set('session.use_strict_mode', '1');
    session_start();
    // Expire idle sessions after 8 hours
    $now = time();
    if (isset($_SESSION['last']) && $now - $_SESSION['last'] > 8 * 3600) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    $_SESSION['last'] = $now;
}

function current_user(): ?array {
    start_session();
    if (empty($_SESSION['user_id'])) return null;
    $u = q('SELECT id, name, email, phone, created_at FROM users WHERE id = ?', [$_SESSION['user_id']])->fetch();
    return $u ?: null;
}
function require_user(): array {
    $u = current_user();
    if (!$u) fail('Please sign in', 401);
    return $u;
}
function current_admin(): ?array {
    start_session();
    if (empty($_SESSION['admin_id'])) return null;
    $a = q('SELECT id, name, email, last_login_at FROM admins WHERE id = ?', [$_SESSION['admin_id']])->fetch();
    return $a ?: null;
}
function require_admin(): array {
    $a = current_admin();
    if (!$a) fail('Admin sign-in required', 401);
    return $a;
}

/* ---------- login rate limiting ---------- */

function throttle_check(string $scope, string $identifier): void {
    q('DELETE FROM login_attempts WHERE created_at < (NOW() - INTERVAL 1 DAY)');
    $byId = (int) q('SELECT COUNT(*) FROM login_attempts WHERE scope=? AND identifier=? AND created_at > (NOW() - INTERVAL 15 MINUTE)',
        [$scope, $identifier])->fetchColumn();
    $byIp = (int) q('SELECT COUNT(*) FROM login_attempts WHERE scope=? AND ip=? AND created_at > (NOW() - INTERVAL 15 MINUTE)',
        [$scope, client_ip()])->fetchColumn();
    if ($byId >= 5 || $byIp >= 20) fail('Too many attempts. Please wait 15 minutes and try again.', 429);
}
function throttle_fail(string $scope, string $identifier): void {
    q('INSERT INTO login_attempts (scope, identifier, ip, created_at) VALUES (?,?,?,NOW())', [$scope, $identifier, client_ip()]);
}
function throttle_clear(string $scope, string $identifier): void {
    q('DELETE FROM login_attempts WHERE scope=? AND identifier=?', [$scope, $identifier]);
}

/* ---------- mail ---------- */

function send_mail(string $to, string $subject, string $text): bool {
    if ($to === '' || !filter_var($to, FILTER_VALIDATE_EMAIL)) return false;
    $from = (string) cfg('mail_from');
    $name = (string) cfg('resort_name', 'Exotica Agonda');
    $headers = [
        'From: ' . mb_encode_mimeheader($name) . ' <' . $from . '>',
        'Reply-To: ' . cfg('admin_email'),
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
    ];
    $subject = mb_encode_mimeheader(str_replace(["\r", "\n"], ' ', $subject));
    try {
        return @mail($to, $subject, $text, implode("\r\n", $headers), '-f' . $from);
    } catch (Throwable $e) {
        error_log('[exotica-api] mail failed: ' . $e->getMessage());
        return false;
    }
}
