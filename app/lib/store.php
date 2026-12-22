<?php
// Mémoire du site : demandes de devis, images de la galerie et réglages. SQLite, ou MySQL si config.php l’indique.
declare(strict_types=1);

function db(): PDO
{
    static $db = null;
    if ($db) return $db;
    $dsn = config('dsn');
    $lite = $dsn === '' || str_starts_with($dsn, 'sqlite');
    if (!$dsn) {
        // le nom du fichier est imprévisible, au cas où le serveur ignorerait .htaccess
        $file = glob(STORAGE . '/raef-*.sqlite')[0] ?? STORAGE . '/raef-' . bin2hex(random_bytes(6)) . '.sqlite';
        $dsn = 'sqlite:' . $file;
    }
    $db = new PDO($dsn, config('db_user') ?: null, config('db_pass') ?: null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $id = $lite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT UNSIGNED AUTO_INCREMENT PRIMARY KEY';
    if ($lite) $db->exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=4000');
    $db->exec("CREATE TABLE IF NOT EXISTS quotes (id $id, ref VARCHAR(16) NOT NULL, created VARCHAR(19) NOT NULL, lang VARCHAR(2), name VARCHAR(160), phone VARCHAR(40), email VARCHAR(160), family VARCHAR(40), service VARCHAR(60), summary TEXT, file VARCHAR(120), file_name VARCHAR(200), status VARCHAR(12) NOT NULL DEFAULT 'new', memo TEXT)");
    $db->exec("CREATE TABLE IF NOT EXISTS works (id $id, slug VARCHAR(60) NOT NULL, family VARCHAR(40) NOT NULL, w INTEGER, h INTEGER, title_ar VARCHAR(200), title_fr VARCHAR(200), shown INTEGER NOT NULL DEFAULT 1, pos INTEGER NOT NULL DEFAULT 0, own INTEGER NOT NULL DEFAULT 0)");
    $db->exec('CREATE TABLE IF NOT EXISTS hits (bucket VARCHAR(80) NOT NULL, at INTEGER NOT NULL)');
    return $db;
}
function run(string $sql, array $args = []): PDOStatement
{
    $q = db()->prepare($sql);
    $q->execute($args);
    return $q;
}
/** Limite de fréquence : vrai tant que l’adresse n’a pas dépassé `$max` essais en `$seconds`. */
function allowed(string $what, int $max, int $seconds): bool
{
    $bucket = $what . ':' . substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . config('whatsapp')), 0, 32);
    run('DELETE FROM hits WHERE at < ?', [time() - 86400]);
    $count = (int) run('SELECT COUNT(*) c FROM hits WHERE bucket = ? AND at > ?', [$bucket, time() - $seconds])->fetch()['c'];
    if ($count >= $max) return false;
    run('INSERT INTO hits (bucket, at) VALUES (?, ?)', [$bucket, time()]);
    return true;
}

/** Images de la galerie : celles gérées dans /admin, sinon celles livrées avec le site. */
function works(?string $family = null): array
{
    static $all = null;
    if ($all === null) {
        $all = [];
        if (Ctx::$depth === null && (glob(STORAGE . '/raef-*.sqlite') || config('dsn'))) {
            foreach (run('SELECT * FROM works WHERE shown = 1 ORDER BY pos, id')->fetchAll() as $w)
                $all[] = ['slug' => $w['slug'], 'family' => $w['family'], 'w' => (int) $w['w'], 'h' => (int) $w['h'], 'title' => ['ar' => $w['title_ar'], 'fr' => $w['title_fr']], 'own' => (bool) $w['own']];
        }
        if (!$all) $all = data('works');
    }
    return $family === null ? $all : array_values(array_filter($all, fn($w) => $w['family'] === $family));
}
/** Les vingt-quatre épreuves du mur de l’accueil. */
function wall(): array
{
    $works = works();
    while (count($works) < 24) $works = [...$works, ...$works];
    return array_slice($works, 0, 24);
}
/** Leur planche : celle refaite dans /admin, sinon celle livrée avec le site. */
function wall_sheet(): string
{
    $own = Ctx::$depth === null ? glob(ROOT . '/uploads/planche-*.webp') : [];
    return asset($own ? 'uploads/' . basename($own[0]) : 'assets/img/planche.webp');
}
/** Balise image adaptée à l’écran. */
function picture(array $work, string $sizes, bool $lazy = true, string $extra = ''): string
{
    $dir = empty($work['own']) ? 'assets/img/works' : 'uploads';
    $set = [];
    foreach ([640, 1200] as $w) if ($w === 640 || $work['w'] > 640) $set[] = asset("$dir/{$work['slug']}-$w.webp") . ' ' . min($w, $work['w']) . 'w';
    return '<img src="' . asset("$dir/{$work['slug']}-640.webp") . '" srcset="' . implode(', ', $set) . '" sizes="' . e($sizes) . '" width="' . $work['w'] . '" height="' . $work['h'] . '" alt="' . e(tr($work['title'])) . '"' . ($lazy ? ' loading="lazy"' : ' fetchpriority="high"') . ' decoding="async" ' . $extra . '>';
}
/** Image livrée avec le site, par son nom. */
function work(string $slug): ?array
{
    foreach (data('works') as $w) if ($w['slug'] === $slug) return $w;
    return null;
}
