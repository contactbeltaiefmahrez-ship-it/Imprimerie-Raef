<?php
// Hébergement resté sur un PHP trop ancien : les pages HTML toutes prêtes prennent le relais, et les demandes passent par WhatsApp.
// Seul /admin attend PHP 8.1. Ce fichier garde une syntaxe que PHP 5.6 sait lire.
$root = dirname(__DIR__);
$base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'])), '/');
$path = trim((string) substr(rawurldecode((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)), strlen($base)), '/');
if ($path === '' || $path === 'index.php') $path = 'index.html';

if (preg_match('#^(index|404|pages/[a-z/-]+)\.html$#', $path) && is_file("$root/$path")) {
    header('Content-Type: text/html; charset=utf-8');
    readfile("$root/$path");
    return;
}
if ($path !== 'admin' && strpos($path, 'admin/') !== 0 && is_file("$root/index.html")) {
    // fr/services/papier/ devient pages/fr/services/papier.html ; toute autre adresse revient à l’accueil
    $page = preg_match('#^(ar|fr)(?:/([a-z/-]+))?$#', $path, $m) ? "pages/$m[1]/" . (isset($m[2]) ? $m[2] : 'accueil') . '.html' : '';
    header("Location: $base/" . ($page !== '' && is_file("$root/$page") ? $page : ''));
    return;
}
http_response_code(503);
header('Content-Type: text/plain; charset=utf-8');
echo "Cet espace a besoin de PHP 8.1 ou plus récent. Dans cPanel, ouvrez « Select PHP Version ».\n";
echo "تحتاج هذه الصفحة إلى PHP 8.1 أو أحدث. غيّر الإصدار من «Select PHP Version» في cPanel.\n";
echo '(PHP ' . PHP_VERSION . ')';
