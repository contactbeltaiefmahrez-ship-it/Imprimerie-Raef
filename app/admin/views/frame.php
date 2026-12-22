<?php /** @var string $title @var string $body @var ?string $notice */
$in = !empty($_SESSION['in']);
$path = trim(substr(Ctx::$path, 5), '/');
$other = Ctx::$lang === 'ar' ? 'fr' : 'ar';
$tabs = ['' => 'quotes', 'galerie' => 'gallery', 'reglages' => 'settings'];
?>
<!doctype html>
<html lang="<?= t('html') ?>" dir="<?= t('dir') ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title><?= e($title) ?> | <?= e(tr(config('name'))) ?></title>
<link rel="icon" href="<?= asset('favicon.png') ?>" type="image/png">
<link rel="stylesheet" href="<?= asset('assets/css/admin.css') ?>">
<script type="module" src="<?= asset('assets/js/admin.js') ?>"></script>
</head>
<body>
<header class="bar">
  <a class="logo" href="<?= admin_url() ?>"><img src="<?= asset('assets/img/logo.webp') ?>" alt="" width="169" height="248"><span><?= e(tr(config('name'))) ?></span></a>
<?php if ($in): ?>
  <nav aria-label="<?= w('admin') ?>">
<?php foreach ($tabs as $to => $key): $on = $to === '' ? $path === '' || str_starts_with($path, 'demande') : $path === $to; ?>
    <a href="<?= admin_url($to) ?>"<?= $on ? ' aria-current="page"' : '' ?>><?= w($key) ?></a>
<?php endforeach ?>
  </nav>
<?php endif ?>
  <div class="side">
    <a href="?<?= e(http_build_query(['langue' => $other] + $_GET)) ?>" lang="<?= $other ?>"><?= w('other') ?></a>
    <a href="<?= url() ?>" target="_blank"><?= w('site') ?></a>
<?php if ($in): ?>
    <form method="post" action="<?= admin_url('sortie') ?>"><?= csrf() ?><button><?= w('logout') ?></button></form>
<?php endif ?>
  </div>
</header>
<main>
<?php if ($notice): ?><p class="notice" role="status"><?= e($notice) ?></p><?php endif ?>
<?= $body ?>
</main>
</body>
</html>
