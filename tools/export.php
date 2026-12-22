<?php
// Version HTML du site, sans PHP ni serveur : index.html s’ouvre d’un double-clic. Les demandes y passent par WhatsApp.
//   php tools/export.php             met à jour index.html et pages/ dans ce dossier
//   php tools/export.php dossier/    écrit une copie complète ailleurs, pour un hébergement sans PHP
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit;
require __DIR__ . '/../app/bootstrap.php';

$out = rtrim($argv[1] ?? ROOT, '/');
$put = function (string $file, string $content) use ($out): void {
    if (!is_dir(dirname("$out/$file"))) mkdir(dirname("$out/$file"), 0755, true);
    file_put_contents("$out/$file", $content);
};

/* ───── Les pages ───── */
foreach (LANGS as $lang) foreach (pages() as $page) {
    $file = html_file($page, $lang);
    Ctx::$path = rtrim("$lang/$page", '/');
    Ctx::$depth = substr_count($file, '/');
    [$view, $vars] = resolve(Ctx::$path);
    $put($file, render($view, $vars));
}
[Ctx::$lang, Ctx::$path, Ctx::$depth] = [config('default_lang'), config('default_lang'), 0];
$put('404.html', render('missing'));

/* ───── Les scripts : les modules de assets/js réunis en un seul fichier, car un navigateur refuse les modules lus depuis le disque ───── */
$modules = [];
$take = function (string $name) use (&$take, &$modules): void {
    if (isset($modules[$name])) return;
    $modules[$name] = '';
    $code = file_get_contents(ROOT . "/assets/js/$name.js");
    $from = function (string $to) use ($name, $take): string {
        $path = dirname($name) === '.' ? [] : explode('/', dirname($name));
        foreach (explode('/', substr($to, 0, -3)) as $part) if ($part === '..') array_pop($path); elseif ($part !== '.') $path[] = $part;
        $take($id = implode('/', $path));
        return "use('$id')";
    };
    $code = preg_replace_callback("/^import (?:\* as ([\w$]+)|(\{[^}]+\})) from '(\.[^']+)';$/m", fn($m) => 'const ' . ($m[1] ?: str_replace(' as ', ': ', $m[2])) . ' = ' . $from($m[3]) . ';', $code);
    $code = preg_replace_callback("/\bimport\('(\.[^']+)'\)/", fn($m) => $from($m[1]), $code);
    $names = [];
    $code = preg_replace_callback('/^export ((?:const|class|function|async function) ([\w$]+))/m', function (array $m) use (&$names): string {
        $names[] = $m[2];
        return $m[1];
    }, $code);
    if (preg_match('/^(import|export)\b.*/m', $code, $m)) throw new RuntimeException("Écriture non reconnue dans $name.js : $m[0]");
    $page = !str_contains($name, '/'); // les scripts de page attendent parfois une réponse : fonction asynchrone
    $modules[$name] = "'$name': " . ($page ? 'async ' : '') . "(use) => {\n" . trim($code) . "\n" . ($names ? 'return { ' . implode(', ', $names) . " };\n" : '') . '},';
};
array_map($take, ['site', 'home', 'service', 'services', 'gallery', 'quote']);
$put('assets/html/raef.js', "// Fichier produit par tools/export.php à partir de assets/js : modifiez ces modules, pas celui-ci.\n(() => {\n'use strict';\nconst files = {\n"
    . implode("\n", $modules) . "\n};\nconst done = {};\nconst use = (name) => (done[name] ??= files[name](use));\ndocument.currentScript.dataset.run.split(' ').forEach(use);\n})();\n");

/* ───── Ce qu’un navigateur refuse de lire depuis le disque : les polices, les formes et la planche du mur ───── */
$inline = fn(string $file, string $type): string => "data:$type;base64," . base64_encode(file_get_contents(ROOT . "/$file"));
$put('assets/html/polices.css', preg_replace_callback('#\.\./(fonts/[\w-]+\.woff2)#', fn($m) => $inline("assets/$m[1]", 'font/woff2'), file_get_contents(ROOT . '/assets/css/polices.css')));
$put('assets/html/formes.js', 'window.raef = ' . json_encode([
    'objects' => $inline('assets/geo/objets.bin', 'application/octet-stream'), 'drape' => $inline('assets/geo/drape.bin', 'application/octet-stream'), 'atlas' => $inline('assets/img/planche.webp', 'image/webp'),
], JSON_UNESCAPED_SLASHES) . ";\n");

/* ───── Copie ailleurs : tout le reste suit ───── */
if (realpath($out) !== realpath(ROOT)) {
    $copy = function (string $from, string $to) use (&$copy): void {
        if (is_file($from)) {
            if (!is_dir(dirname($to))) mkdir(dirname($to), 0755, true);
            copy($from, $to);
            return;
        }
        foreach (scandir($from) as $f) if ($f[0] !== '.' && !preg_match('#(admin\.(css|js)|logo-original\.webp|assets/(js|html))$#', "$from/$f")) $copy("$from/$f", "$to/$f");
    };
    foreach (['assets', 'favicon.png', 'apple-touch-icon.png'] as $f) $copy(ROOT . "/$f", "$out/$f");
}
echo count(pages()) * count(LANGS) + 1, ' pages, ', count($modules), " scripts réunis → ", realpath($out), "/index.html\n";
