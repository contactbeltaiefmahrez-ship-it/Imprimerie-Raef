<?php
// Espace d’administration : demandes, galerie, réglages. Un seul compte, protégé par mot de passe.
declare(strict_types=1);

const STATUSES = ['new', 'doing', 'quoted', 'done', 'closed'];
const PASS_FILE = STORAGE . '/admin.php';
const CODE_FILE = STORAGE . '/code-installation.php';

function w(string $key, array $vars = []): mixed
{
    static $words = null;
    $words ??= require __DIR__ . '/words.php';
    $v = $words[Ctx::$lang][$key] ?? $key;
    if (is_string($v)) foreach ($vars as $k => $x) $v = str_replace('{' . $k . '}', (string) $x, $v);
    return $v;
}
function admin_url(string $page = '', array $query = []): string
{
    return base_path() . '/admin/' . ($page === '' ? '' : "$page") . ($query ? '?' . http_build_query($query) : '');
}
function go(string $page = '', ?string $notice = null, array $query = []): never
{
    if ($notice) $_SESSION['notice'] = $notice;
    header('Location: ' . admin_url($page, $query), true, 303);
    exit;
}
function csrf(): string
{
    return '<input type="hidden" name="csrf" value="' . ($_SESSION['csrf'] ??= bin2hex(random_bytes(20))) . '">';
}
function show(string $view, array $vars = []): void
{
    $title = w('admin');
    extract($vars);
    $notice = $_SESSION['notice'] ?? null;
    unset($_SESSION['notice']);
    ob_start();
    require __DIR__ . "/views/$view.php";
    $body = ob_get_clean();
    require __DIR__ . '/views/frame.php';
}

/** Ce qui manque à l’hébergement pour que l’administration fonctionne. */
function missing_parts(): array
{
    $out = [];
    foreach (['storage', 'uploads'] as $dir) if (!is_writable(ROOT . "/$dir")) $out[] = "$dir/ : écriture impossible / المجلد غير قابل للكتابة (755 / 775)";
    if (!config('dsn') && !extension_loaded('pdo_sqlite')) $out[] = 'PHP : pdo_sqlite';
    foreach (['gd', 'mbstring', 'fileinfo'] as $x) if (!extension_loaded($x)) $out[] = "PHP : $x";
    return $out;
}

function admin(string $path): void
{
    if ($missing = missing_parts()) {
        header('Content-Type: text/plain; charset=utf-8', true, 500);
        exit(implode("\n", $missing));
    }
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex, nofollow');
    session_name('raef');
    session_set_cookie_params(['path' => base_path() . '/admin/', 'httponly' => true, 'secure' => is_https(), 'samesite' => 'Strict']);
    ini_set('session.use_strict_mode', '1');
    session_start();
    if (!str_ends_with((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/') && $path === '') go();
    if (in_array($_GET['langue'] ?? '', LANGS, true)) $_SESSION['lang'] = $_GET['langue'];
    Ctx::$lang = $_SESSION['lang'] ?? config('admin_lang');

    $post = $_SERVER['REQUEST_METHOD'] === 'POST';
    if ($post && !$_POST) go($path, w('bad_image', ['f' => '…'])); // envoi trop lourd, écarté par PHP
    if ($post && !hash_equals($_SESSION['csrf'] ?? '', (string) ($_POST['csrf'] ?? ''))) go($path, w('expired'));

    if (!is_file(PASS_FILE)) {
        setup($post);
        return;
    }
    // deux heures sans rien faire : on redemande le mot de passe
    if (empty($_SESSION['in']) || time() - $_SESSION['seen'] > 7200) {
        unset($_SESSION['in']);
        login($post && isset($_POST['password']) && $path === '');
        return;
    }
    $_SESSION['seen'] = time();

    if ($path === 'sortie' && $post) {
        session_destroy();
        header('Location: ' . admin_url(), true, 303);
        return;
    }
    match (true) {
        $path === '' => quotes(),
        $path === 'demandes.csv' => csv(),
        (bool) preg_match('#^demande/(\d+)(/fichier)?$#', $path, $m) => quote((int) $m[1], isset($m[2]), $post),
        $path === 'galerie' => gallery($post),
        $path === 'reglages' => settings($post),
        default => go(),
    };
}

/* ───── Entrée ───── */

function keep_password(string $password): void
{
    file_put_contents(PASS_FILE, "<?php return '" . password_hash($password, PASSWORD_DEFAULT) . "';\n", LOCK_EX);
    @chmod(PASS_FILE, 0600);
    if (function_exists('opcache_invalidate')) @opcache_invalidate(PASS_FILE, true);
}
function enter(): void
{
    session_regenerate_id(true);
    $_SESSION = ['in' => true, 'seen' => time(), 'lang' => Ctx::$lang];
}
/** Première entrée : seul celui qui a accès aux fichiers de l’hébergement peut lire le code. */
function setup(bool $post): void
{
    if (!is_file(CODE_FILE)) {
        $code = strtoupper(bin2hex(random_bytes(4)));
        file_put_contents(CODE_FILE, "<?php exit; // Code d’installation / رمز الإعداد :  $code\n", LOCK_EX);
    }
    preg_match('/ :\s+([0-9A-F]{8})/', (string) file_get_contents(CODE_FILE), $m);
    $error = null;
    if ($post) {
        if (!allowed('setup', 10, 900)) $error = w('too_many');
        elseif (!hash_equals($m[1] ?? random_bytes(8), strtoupper(trim((string) ($_POST['code'] ?? ''))))) $error = w('bad_code');
        elseif (mb_strlen((string) ($_POST['password'] ?? '')) < 10) $error = w('short');
        else {
            keep_password($_POST['password']);
            unlink(CODE_FILE);
            enter();
            go();
        }
    }
    show('door', ['title' => w('setup_title'), 'setup' => true, 'error' => $error]);
}
function login(bool $try): void
{
    $error = null;
    if ($try) {
        if (!allowed('login', 8, 900)) $error = w('too_many');
        elseif (password_verify((string) $_POST['password'], require PASS_FILE)) {
            enter();
            go();
        } else $error = w('bad_login');
    }
    show('door', ['title' => w('login_title'), 'setup' => false, 'error' => $error]);
}

/* ───── Demandes ───── */

function quotes(): void
{
    $status = in_array($_GET['etat'] ?? '', STATUSES, true) ? $_GET['etat'] : '';
    $search = mb_substr(trim((string) ($_GET['q'] ?? '')), 0, 60);
    $page = max(1, (int) ($_GET['page'] ?? 1));
    [$where, $args] = [[], []];
    if ($status) [$where[], $args[]] = ['status = ?', $status];
    else $where[] = "status <> 'closed'";
    if ($search !== '') {
        $like = '%' . addcslashes($search, '%_!') . '%';
        $where[] = "(name LIKE ? ESCAPE '!' OR phone LIKE ? ESCAPE '!' OR ref LIKE ? ESCAPE '!')";
        array_push($args, $like, '%' . (preg_replace('/\D/', '', $search) ?: '#') . '%', $like);
    }
    $rows = run('SELECT * FROM quotes WHERE ' . implode(' AND ', $where) . ' ORDER BY id DESC LIMIT 31 OFFSET ' . ($page - 1) * 30, $args)->fetchAll();
    $counts = array_column(run('SELECT status, COUNT(*) n FROM quotes GROUP BY status')->fetchAll(), 'n', 'status');
    show('quotes', ['title' => w('quotes'), 'rows' => array_slice($rows, 0, 30), 'more' => count($rows) > 30, 'counts' => $counts, 'status' => $status, 'search' => $search, 'page' => $page]);
}
function quote(int $id, bool $download, bool $post): void
{
    $q = run('SELECT * FROM quotes WHERE id = ?', [$id])->fetch();
    if (!$q) go();
    $file = $q['file'] ? STORAGE . '/fichiers/' . basename($q['file']) : '';
    if ($download) {
        if (!is_file($file)) go("demande/$id");
        header('Content-Type: application/octet-stream');
        header('Content-Length: ' . filesize($file));
        header('Content-Disposition: attachment; filename="' . basename($file) . "\"; filename*=UTF-8''" . rawurlencode($q['file_name']));
        readfile($file);
        return;
    }
    if ($post && isset($_POST['delete'])) {
        if ($file && is_file($file)) unlink($file);
        run('DELETE FROM quotes WHERE id = ?', [$id]);
        go('', w('deleted'));
    }
    if ($post) {
        $status = in_array($_POST['status'] ?? '', STATUSES, true) ? $_POST['status'] : $q['status'];
        run('UPDATE quotes SET status = ?, memo = ? WHERE id = ?', [$status, clean($_POST['memo'] ?? '', 4000), $id]);
        go("demande/$id", w('saved'));
    }
    show('quote', ['title' => $q['ref'], 'q' => $q]);
}
/** Numéro prêt pour wa.me : huit chiffres deviennent un numéro tunisien. */
function wa_number(string $phone): string
{
    $n = preg_replace('/^00/', '', preg_replace('/\D/', '', $phone));
    return strlen($n) === 8 ? "216$n" : $n;
}
function csv(): void
{
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="demandes-' . date('Y-m-d') . '.csv"');
    $out = fopen('php://output', 'w');
    fwrite($out, "\xEF\xBB\xBF"); // Excel reconnaît ainsi l’arabe
    fputcsv($out, ['Ref', w('date'), w('client'), w('phone'), w('mail'), w('request'), w('state'), w('memo')], ';', '"', '');
    // une cellule qui commence par un signe de calcul ne doit pas être exécutée par le tableur
    $safe = fn($s) => preg_match('/^[=@\-\t\r]|^\+(?!\d{8,15}$)/', (string) $s) ? "'$s" : (string) $s;
    foreach (run('SELECT * FROM quotes ORDER BY id DESC') as $q)
        fputcsv($out, array_map($safe, [$q['ref'], $q['created'], $q['name'], $q['phone'], $q['email'], $q['summary'], w('status')[$q['status']] ?? '', $q['memo']]), ';', '"', '');
}

/* ───── Galerie ───── */

/** À la première visite, les images livrées avec le site entrent dans la base pour pouvoir être gérées. */
function seed_works(): void
{
    if (run('SELECT COUNT(*) n FROM works')->fetch()['n']) return;
    foreach (data('works') as $i => $w) run('INSERT INTO works (slug, family, w, h, title_ar, title_fr, shown, pos, own) VALUES (?,?,?,?,?,?,1,?,0)', [$w['slug'], $w['family'], $w['w'], $w['h'], $w['title']['ar'], $w['title']['fr'], $i]);
}
function gallery(bool $post): void
{
    require_once __DIR__ . '/images.php';
    seed_works();
    if ($post && isset($_FILES['images'])) {
        $family = isset(data('services')[$_POST['family'] ?? '']) ? $_POST['family'] : 'papier';
        $bad = [];
        $first = (int) run('SELECT MIN(pos) p FROM works')->fetch()['p'];
        foreach ((array) $_FILES['images']['tmp_name'] as $i => $tmp) {
            if ($tmp === '' && $_FILES['images']['error'][$i] === UPLOAD_ERR_NO_FILE) continue;
            $image = $_FILES['images']['error'][$i] === UPLOAD_ERR_OK ? save_image($tmp) : null;
            if (!$image) {
                $bad[] = clean($_FILES['images']['name'][$i], 80);
                continue;
            }
            run('INSERT INTO works (slug, family, w, h, title_ar, title_fr, shown, pos, own) VALUES (?,?,?,?,?,?,1,?,1)', [$image['slug'], $family, $image['w'], $image['h'], '', '', --$first]);
        }
        build_wall();
        go('galerie', $bad ? w('bad_image', ['f' => implode(', ', $bad)]) : w('added'));
    }
    if ($post && isset($_POST['delete'])) {
        $w = run('SELECT * FROM works WHERE id = ? AND own = 1', [(int) $_POST['delete']])->fetch();
        if ($w) {
            foreach (glob(ROOT . '/uploads/' . basename($w['slug']) . '-*.webp') as $f) unlink($f);
            run('DELETE FROM works WHERE id = ?', [$w['id']]);
            build_wall();
        }
        go('galerie', w('deleted'));
    }
    if ($post) {
        db()->beginTransaction();
        foreach ((array) ($_POST['w'] ?? []) as $id => $f)
            run('UPDATE works SET title_ar = ?, title_fr = ?, family = ?, shown = ?, pos = ? WHERE id = ?', [
                clean($f['ar'] ?? '', 160), clean($f['fr'] ?? '', 160), isset(data('services')[$f['family'] ?? '']) ? $f['family'] : 'papier', empty($f['shown']) ? 0 : 1, (int) ($f['pos'] ?? 0), (int) $id,
            ]);
        db()->commit();
        build_wall();
        go('galerie', w('saved'));
    }
    show('gallery', ['title' => w('gallery'), 'works' => run('SELECT * FROM works ORDER BY pos, id')->fetchAll()]);
}

/* ───── Réglages ───── */

function settings(bool $post): void
{
    if ($post && isset($_POST['new_password'])) {
        if (!allowed('login', 8, 900)) go('reglages', w('too_many'));
        if (!password_verify((string) $_POST['now_password'], require PASS_FILE)) go('reglages', w('bad_login'));
        if (mb_strlen((string) $_POST['new_password']) < 10) go('reglages', w('short'));
        keep_password($_POST['new_password']);
        go('reglages', w('changed'));
    }
    if ($post) {
        $pair = fn($v, $max) => ['ar' => clean($v['ar'] ?? '', $max), 'fr' => clean($v['fr'] ?? '', $max)];
        $link = fn($v) => preg_match('#^https?://#i', $v = clean($v, 600)) ? $v : '';
        $mail = fn($v) => filter_var($v = clean($v, 160), FILTER_VALIDATE_EMAIL) ? $v : '';
        $whatsapp = preg_replace('/\D/', '', latin_digits(clean($_POST['whatsapp'] ?? '', 24)));
        if (!preg_match('/^\d{8,15}$/', $whatsapp)) go('reglages', w('bad_whatsapp'));
        $places = [];
        foreach ((array) ($_POST['places'] ?? []) as $p) {
            $name = $pair($p['name'] ?? [], 80);
            if ($name['ar'] . $name['fr'] === '') continue;
            $places[] = ['name' => $name, 'address' => $pair($p['address'] ?? [], 200), 'phone' => clean($p['phone'] ?? '', 24), 'map' => $link($p['map'] ?? '')];
        }
        $new = [
            'phone' => clean($_POST['phone'] ?? '', 24), 'whatsapp' => $whatsapp, 'email' => $mail($_POST['email'] ?? '') ?: config('email'), 'facebook' => $link($_POST['facebook'] ?? '') ?: config('facebook'),
            'notify' => $mail($_POST['notify'] ?? ''), 'hours' => $pair($_POST['hours'] ?? [], 400), 'places' => $places,
        ];
        file_put_contents(STORAGE . '/settings.json', json_encode($new, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT), LOCK_EX);
        go('reglages', w('saved'));
    }
    show('settings', ['title' => w('settings')]);
}
