<?php
// Version statique du site : php tools/export.php dossier/
// Utile pour une présentation ou un hébergement sans PHP. Les demandes passent alors par WhatsApp.
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit;
require __DIR__ . '/../app/bootstrap.php';

$out = rtrim($argv[1] ?? '', '/');
if ($out === '') exit("Usage : php tools/export.php dossier/\n");
$put = function (string $file, string $content) use ($out): void {
    if (!is_dir(dirname("$out/$file"))) mkdir(dirname("$out/$file"), 0755, true);
    file_put_contents("$out/$file", $content);
};
foreach (LANGS as $lang) foreach (pages() as $page) {
    Ctx::$path = rtrim("$lang/$page", '/');
    Ctx::$depth = count(explode('/', Ctx::$path));
    [$view, $vars] = resolve(Ctx::$path);
    $put(Ctx::$path . '/index.html', render($view, $vars));
}
// à la racine : la page d’erreur, et l’accueil dans la langue principale
[Ctx::$lang, Ctx::$path, Ctx::$depth] = [config('default_lang'), config('default_lang'), 0];
$put('index.html', render('home'));
$put('404.html', render('missing'));

$copy = function (string $from, string $to) use (&$copy): void {
    if (is_file($from)) {
        if (!is_dir(dirname($to))) mkdir(dirname($to), 0755, true);
        copy($from, $to);
        return;
    }
    foreach (scandir($from) as $f) if ($f[0] !== '.' && !preg_match('/^(admin\.(css|js)|logo-original\.webp)$/', $f)) $copy("$from/$f", "$to/$f");
};
foreach (['assets', 'favicon.png', 'apple-touch-icon.png'] as $f) $copy(ROOT . "/$f", "$out/$f");
echo iterator_count(new RecursiveIteratorIterator(new RecursiveDirectoryIterator($out, FilesystemIterator::SKIP_DOTS))), " fichiers dans $out\n";
