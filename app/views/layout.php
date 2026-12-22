<?php /** @var array $page @var string $body */
$ar = Ctx::$lang === 'ar';
$rel = explode('/', Ctx::$path, 2)[1] ?? '';
$title = $page['title'] ? $page['title'] . ' | ' . tr(config('name')) : t('meta.title');
$fonts = $ar ? ['alyamama-ar', 'ruqaa-ar', 'ysabeau-la'] : ['ysabeau-la', 'ibarra-la'];
$nonce = Ctx::$nonce ? ' nonce="' . Ctx::$nonce . '"' : '';
$shared = [
    'lang' => Ctx::$lang, 'rtl' => $ar, 'mark' => tr(config('mark')), 'words' => t('print_words'), 'whatsapp' => config('whatsapp'),
    'objects' => asset('assets/geo/objets.bin'), 'drape' => asset('assets/geo/drape.bin'), 'atlas' => wall_sheet(),
    'peek' => t('bubble.peek'),
] + ($page['data'] ?? []);
$html = Ctx::$depth !== null; // version HTML, sans PHP derrière
if ($html) $shared['pack'] = asset('assets/html/formes.js');
$preload = implode('', array_map(fn($f) => '<link rel="preload" href="' . asset("assets/fonts/$f.woff2") . '" as="font" type="font/woff2" crossorigin>', $fonts));
?>
<!doctype html>
<html lang="<?= t('html') ?>" dir="<?= t('dir') ?>" class="no-js page-<?= $page['class'] ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title><?= e($title) ?></title>
<meta name="description" content="<?= e($page['desc']) ?>">
<meta name="theme-color" content="<?= $page['tone'] ?? '#F2F7D6' ?>">
<?php if ($page['noindex']): ?><meta name="robots" content="noindex">
<?php elseif (!$html): ?>
<link rel="canonical" href="<?= e(absolute($rel)) ?>">
<?php foreach (LANGS as $l): ?><link rel="alternate" hreflang="<?= $l ?>" href="<?= e(absolute($rel, $l)) ?>">
<?php endforeach ?>
<link rel="alternate" hreflang="x-default" href="<?= e(absolute($rel, config('default_lang'))) ?>">
<meta property="og:title" content="<?= e($title) ?>">
<meta property="og:description" content="<?= e($page['desc']) ?>">
<meta property="og:image" content="<?= e(preg_replace('#/(ar|fr)/$#', '/', absolute('', Ctx::$lang)) . $page['image']) ?>">
<meta property="og:type" content="website">
<?php endif ?>
<?php if (in_array($page['class'], ['home', 'contact'], true) && !$html): ?>
<script type="application/ld+json"><?= json_encode([
    '@context' => 'https://schema.org', '@type' => 'LocalBusiness', 'name' => tr(config('name')), 'url' => absolute(), 'telephone' => config('phone'), 'email' => config('email'), 'sameAs' => [config('facebook')],
    'location' => array_values(array_map(fn($p) => ['@type' => 'Place', 'name' => tr($p['name']), 'address' => tr($p['address'])], array_filter(config('places'), fn($p) => tr($p['address']) !== ''))),
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) ?></script>
<?php endif ?>
<link rel="icon" href="<?= asset('favicon.png') ?>" type="image/png">
<link rel="apple-touch-icon" href="<?= asset('apple-touch-icon.png') ?>">
<?php if ($html): partial('disque', ['preload' => $preload]); else: ?>
<?= $preload ?>

<link rel="stylesheet" href="<?= asset('assets/css/polices.css') ?>">
<?php endif ?>
<link rel="stylesheet" href="<?= asset('assets/css/site.css') ?>">
<?php foreach ($page['css'] as $f): ?><link rel="stylesheet" href="<?= asset("assets/css/$f.css") ?>">
<?php endforeach ?>
<script<?= $nonce ?>>document.documentElement.classList.replace('no-js','js')</script>
<script type="application/json" id="site"><?= json_encode($shared, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) ?></script>
<?php if ($html): ?>
<script defer src="<?= asset('assets/html/raef.js') ?>" data-run="<?= implode(' ', ['site', ...$page['js']]) ?>"></script>
<?php else: ?>
<?php foreach (module_list($page['js']) as $f): ?><link rel="modulepreload" href="<?= asset("assets/js/$f.js") ?>">
<?php endforeach ?>
<script type="module" src="<?= asset('assets/js/site.js') ?>"></script>
<?php foreach ($page['js'] as $f): ?><script type="module" src="<?= asset("assets/js/$f.js") ?>"></script>
<?php endforeach ?>
<?php endif ?>
</head>
<body>
<i id="svh" aria-hidden="true"></i>
<a class="skip" href="#main"><?= t('ui.skip') ?></a>
<?php partial('header', ['rel' => $rel, 'missing' => $page['class'] === 'missing']) ?>
<main id="main"><?= $body ?></main>
<?php partial('footer') ?>
<?php partial('bubble') ?>
</body>
</html>
