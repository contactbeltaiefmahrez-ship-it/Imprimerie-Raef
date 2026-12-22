<?php /** @var string $rel @var bool $missing */
$here = explode('/', $rel)[0];
$other = t('other');
$links = ['services' => t('ui.services'), 'galerie' => t('ui.gallery'), 'contact' => t('ui.contact')];
$swap = url($missing ? '' : $rel, $other);
?>
<header class="top" data-top>
  <a class="logo" href="<?= url() ?>">
    <img src="<?= asset('assets/img/logo.webp') ?>" alt="" width="169" height="248">
    <span class="mark"><?= e(tr(config('name'))) ?></span>
  </a>
  <nav class="links" aria-label="<?= t('ui.nav') ?>">
<?php foreach ($links as $to => $label): ?>
    <a class="link" href="<?= url($to) ?>"<?= $here === $to ? ' aria-current="page"' : '' ?>><?= $label ?></a>
<?php endforeach ?>
  </nav>
  <div class="acts">
    <a class="link swap" href="<?= $swap ?>" hreflang="<?= $other ?>" lang="<?= $other ?>" data-swap><?= t('other_label') ?></a>
    <a class="btn small" href="<?= url('devis') ?>"<?= $here === 'devis' ? ' aria-current="page"' : '' ?>><?= t('ui.quote') ?></a>
    <button class="burger" type="button" aria-haspopup="dialog" data-menu><span class="sr"><?= t('ui.menu') ?></span><i></i><i></i></button>
  </div>
</header>
<dialog class="menu" data-sheet aria-label="<?= t('ui.menu') ?>">
  <button class="burger open" type="button" data-shut><span class="sr"><?= t('ui.close') ?></span><i></i><i></i></button>
  <nav aria-label="<?= t('ui.main') ?>">
    <ul class="big">
      <li><a href="<?= url() ?>"><?= t('ui.home') ?></a></li>
<?php foreach ($links as $to => $label): ?>
      <li><a href="<?= url($to) ?>"<?= $here === $to ? ' aria-current="page"' : '' ?>><?= $label ?></a></li>
<?php endforeach ?>
    </ul>
    <ul class="fine">
<?php foreach (data('services') as $id => $f): ?>
      <li><a href="<?= url("services/$id") ?>"><?= e(tr($f['name'])) ?></a></li>
<?php endforeach ?>
    </ul>
  </nav>
  <p class="reach"><a class="btn" href="<?= url('devis') ?>"><?= t('ui.quote') ?></a><a class="link" href="<?= $swap ?>" hreflang="<?= $other ?>" lang="<?= $other ?>" data-swap><?= t('other_label') ?></a></p>
</dialog>
