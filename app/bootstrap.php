<?php
// Démarrage : réglages, langue, adresses et rendu des pages.
declare(strict_types=1);

const ROOT = __DIR__ . '/..';
const STORAGE = ROOT . '/storage';
const LANGS = ['fr', 'ar'];

mb_internal_encoding('UTF-8');
date_default_timezone_set('Africa/Tunis');
ini_set('display_errors', PHP_SAPI === 'cli-server' ? '1' : '0');

require __DIR__ . '/lib/store.php';
require __DIR__ . '/lib/quote.php';

/** État de la requête en cours. `depth` n’est rempli que pour la version HTML (tools/export.php) : c’est le nombre de dossiers à remonter. */
final class Ctx
{
    public static string $lang = 'fr';
    public static string $path = '';
    public static ?int $depth = null;
    public static string $nonce = '';
}

/** Réglages : le fichier config.php, complété par ce qui a été modifié dans /admin. */
function config(?string $key = null): mixed
{
    static $config = null;
    if ($config === null) {
        $config = require __DIR__ . '/config.php';
        $file = STORAGE . '/settings.json';
        if (is_file($file)) $config = array_replace($config, json_decode((string) file_get_contents($file), true) ?: []);
    }
    return $key === null ? $config : ($config[$key] ?? null);
}

/** Texte de l’interface : t('hero.text'). */
function t(string $key, array $vars = []): mixed
{
    static $cache = [];
    $value = $cache[Ctx::$lang] ??= require __DIR__ . '/content/' . Ctx::$lang . '.php';
    foreach (explode('.', $key) as $part) $value = $value[$part] ?? null;
    if (is_string($value) && $vars) foreach ($vars as $k => $v) $value = str_replace('{' . $k . '}', (string) $v, $value);
    return $value;
}
/** Valeur bilingue ['ar' => …, 'fr' => …] dans la langue de la page, ou dans l’autre si elle manque. */
function tr(?array $pair): string
{
    return (string) (($pair[Ctx::$lang] ?? '') ?: ($pair['ar'] ?? '') ?: ($pair['fr'] ?? ''));
}
function e(?string $s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
function data(string $name): array
{
    static $cache = [];
    return $cache[$name] ??= require __DIR__ . "/data/$name.php";
}

/* ───── Adresses ───── */

function base_path(): string
{
    return rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/index.php')), '/.');
}
function request_path(): string
{
    $path = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH));
    $base = base_path();
    if ($base !== '' && str_starts_with($path, $base)) $path = substr($path, strlen($base));
    return trim(preg_replace('#^/index\.php#', '', $path), '/');
}
/** Adresse d’une page : url('services/papier'), ou dans l’autre langue : url('galerie', 'fr'). */
function url(string $page = '', ?string $lang = null): string
{
    $lang ??= Ctx::$lang;
    if (Ctx::$depth !== null) return str_repeat('../', Ctx::$depth) . html_file($page, $lang);
    return base_path() . '/' . trim("$lang/$page", '/') . '/';
}
/** La même page dans la version HTML : index.html pour l’accueil, puis pages/fr/services.html, pages/ar/accueil.html… */
function html_file(string $page, string $lang): string
{
    return $page === '' && $lang === config('default_lang') ? 'index.html' : "pages/$lang/" . ($page ?: 'accueil') . '.html';
}
/** Fichier public, avec sa date : le navigateur recharge dès qu’il change. Scripts et polices gardent une adresse unique, partagée avec les modules et la feuille de style. */
function asset(string $file): string
{
    if (Ctx::$depth !== null) return str_repeat('../', Ctx::$depth) . $file;
    $full = ROOT . '/' . $file;
    return base_path() . "/$file" . (is_file($full) && !preg_match('#\.(js|woff2)$#', $file) ? '?v=' . base_convert((string) filemtime($full), 10, 36) : '');
}
function absolute(string $page = '', ?string $lang = null): string
{
    $root = config('site_url') ?: (is_https() ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost') . base_path();
    return rtrim($root, '/') . '/' . trim(($lang ?? Ctx::$lang) . '/' . $page, '/') . '/';
}
function is_https(): bool
{
    return ($_SERVER['HTTPS'] ?? 'off') !== 'off' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}
function whatsapp(string $text = ''): string
{
    return 'https://wa.me/' . config('whatsapp') . ($text === '' ? '' : '?text=' . rawurlencode($text));
}
function tel(string $phone): string
{
    return 'tel:' . preg_replace('/[^+\d]/', '', $phone);
}

/** Modules utiles à une page, préchargés ensemble plutôt qu’en cascade. */
function module_list(array $pages): array
{
    $list = ['core/loop', 'core/math', 'core/site', 'ui/bubble'];
    $studio = ['core/gl', 'paper/studio', 'paper/scenes', 'paper/forms', 'paper/profile', 'paper/shaders', 'paper/art'];
    $more = ['home' => [...$studio, 'ui/wall'], 'service' => $studio, 'quote' => [...$studio, 'ui/brief'], 'services' => ['ui/text']];
    foreach ($pages as $p) $list = [...$list, ...($more[$p] ?? [])];
    return $list;
}

/* ───── Pages ───── */

/** Correspondance entre une adresse et sa page. */
function resolve(string $path): array
{
    $parts = $path === '' ? [] : explode('/', $path);
    $lang = array_shift($parts);
    if (!in_array($lang, LANGS, true)) return ['missing', []];
    Ctx::$lang = $lang;
    [$page, $sub] = [$parts[0] ?? '', $parts[1] ?? null];
    if (count($parts) > 2) return ['missing', []];
    if ($page === 'services' && $sub !== null) return isset(data('services')[$sub]) ? ['service', ['id' => $sub]] : ['missing', []];
    if ($sub !== null) return ['missing', []];
    return match ($page) {
        '' => ['home', []], 'services' => ['services', []], 'galerie' => ['gallery', []], 'devis' => ['quote', []], 'contact' => ['contact', []],
        default => ['missing', []],
    };
}
/** Toutes les pages publiques, pour le plan du site et l’export statique. */
function pages(): array
{
    return ['', 'services', ...array_map(fn($id) => "services/$id", array_keys(data('services'))), 'galerie', 'devis', 'contact'];
}

function render(string $view, array $vars = []): string
{
    $page = ['title' => '', 'desc' => t('meta.desc'), 'class' => $view, 'css' => [], 'js' => [], 'image' => 'assets/img/partage-' . Ctx::$lang . '.jpg', 'noindex' => false];
    extract($vars);
    ob_start();
    require __DIR__ . "/views/$view.php";
    $body = ob_get_clean();
    ob_start();
    require __DIR__ . '/views/layout.php';
    return ob_get_clean();
}
/** Lien vers la demande de devis, déjà remplie : famille, service, image de référence. */
function quote_url(string $family = '', string $service = '', string $ref = ''): string
{
    $query = http_build_query(array_filter(['f' => $family, 's' => $service, 'ref' => $ref]));
    return url('devis') . ($query ? "?$query" : '');
}
function partial(string $view, array $vars = []): void
{
    extract($vars);
    require __DIR__ . "/views/$view.php";
}

function dispatch(string $path): void
{
    Ctx::$path = $path;
    Ctx::$nonce = base64_encode(random_bytes(12));
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header("Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-" . Ctx::$nonce . "'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; form-action 'self'; frame-ancestors 'self'; base-uri 'self'; object-src 'none'");

    Ctx::$lang = config('default_lang');
    if ($path === '') redirect(Ctx::$lang . '/', 302);
    if ($path === 'sitemap.xml') { header('Content-Type: application/xml; charset=utf-8'); echo sitemap(); return; }
    if ($path === 'robots.txt') { header('Content-Type: text/plain'); echo "User-agent: *\nDisallow: /admin/\nSitemap: " . dirname(rtrim(absolute('', 'fr'), '/')) . "/sitemap.xml\n"; return; }
    if ($path === 'api/devis') { receive_quote(); return; }
    if ($path === 'admin' || str_starts_with($path, 'admin/')) { require __DIR__ . '/admin/admin.php'; admin(trim(substr($path, 5), '/')); return; }
    // index.html et pages/ servent sans PHP ; ici, leurs adresses mènent aux pages vivantes
    if ($path === 'index.html') redirect(Ctx::$lang . '/', 302);
    if (preg_match('#^pages/(ar|fr)/([a-z/-]+)\.html$#', $path, $m)) redirect("$m[1]/" . ($m[2] === 'accueil' ? '' : "$m[2]/"), 302);
    // anciennes adresses du site
    if (preg_match('#^(ar|fr)/expertises(/.*)?$#', $path, $m)) redirect("$m[1]/services" . ($m[2] ?? '') . '/', 301);
    if (preg_match('#^(ar|fr)/(implantations|atelier|demo.*)$#', $path, $m)) redirect("$m[1]/" . ($m[2] === 'atelier' ? 'services/atelier/' : ($m[2] === 'implantations' ? 'contact/' : '')), 301);
    // une adresse sans barre finale rejoint sa version officielle
    if (!str_ends_with((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/') && resolve($path)[0] !== 'missing') redirect("$path/", 301);

    [$view, $vars] = resolve($path);
    if ($view === 'missing') http_response_code(404);
    header('Content-Type: text/html; charset=utf-8');
    header('Vary: Accept-Encoding');
    echo render($view, $vars);
}
function redirect(string $to, int $code): never
{
    $query = $_SERVER['QUERY_STRING'] ?? '';
    header('Location: ' . base_path() . "/$to" . ($query ? "?$query" : ''), true, $code);
    exit;
}
function sitemap(): string
{
    $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' . "\n";
    foreach (pages() as $page) foreach (LANGS as $lang) {
        $xml .= '<url><loc>' . e(absolute($page, $lang)) . '</loc>';
        foreach (LANGS as $l) $xml .= '<xhtml:link rel="alternate" hreflang="' . $l . '" href="' . e(absolute($page, $l)) . '"/>';
        $xml .= "</url>\n";
    }
    return $xml . '</urlset>';
}
