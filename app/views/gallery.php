<?php
$page['title'] = t('gallery.title');
$page['desc'] = t('gallery.text');
$page['css'] = ['pages', 'gallery'];
$page['js'] = ['gallery'];
$works = works();
$families = array_filter(data('services'), fn($id) => in_array($id, array_column($works, 'family'), true), ARRAY_FILTER_USE_KEY);
?>
<section class="head shaded">
  <h1><?= t('gallery.title') ?></h1>
  <p class="lead"><?= t('gallery.text') ?></p>
</section>

<div class="sieve wide js-only" role="group" aria-label="<?= t('gallery.filter') ?>" data-sieve>
  <button type="button" data-show="" aria-pressed="true"><?= t('gallery.all') ?></button>
<?php foreach ($families as $id => $f): ?>
  <button type="button" data-show="<?= $id ?>" aria-pressed="false"><?= e(tr($f['name'])) ?></button>
<?php endforeach ?>
</div>

<ul class="hang wide" data-hang>
<?php foreach ($works as $i => $w): $dir = empty($w['own']) ? 'assets/img/works' : 'uploads'; ?>
  <li id="<?= $w['slug'] ?>" data-family="<?= $w['family'] ?>" style="--r:<?= round($w['w'] / $w['h'], 3) ?>">
    <a href="<?= asset("$dir/{$w['slug']}-1200.webp") ?>" data-view="<?= $i ?>" data-ask="<?= e(quote_url($w['family'], '', $w['slug'])) ?>" data-more="<?= url('services/' . $w['family']) ?>" data-name="<?= e(tr(data('services')[$w['family']]['name'] ?? null)) ?>">
      <span class="frame"><?= picture($w, '(min-width:900px) 36vw, 92vw', $i > 3) ?></span>
      <span class="title" aria-hidden="true"><?= e(tr($w['title'])) ?></span>
    </a>
  </li>
<?php endforeach ?>
</ul>

<dialog class="viewer" data-viewer aria-label="<?= t('gallery.title') ?>">
  <div class="plate" data-plate><img alt="" data-big><span class="loupe" aria-hidden="true" data-loupe></span></div>
  <div class="about">
    <h2 data-title></h2>
    <p><a class="link" data-family></a></p>
    <p><a class="btn" data-ask><?= t('gallery.like') ?></a></p>
  </div>
  <p class="turn"><button type="button" data-prev><span class="sr"><?= t('gallery.prev') ?></span><i aria-hidden="true"></i></button><button type="button" data-next><span class="sr"><?= t('gallery.next') ?></span><i aria-hidden="true"></i></button></p>
  <button class="burger open" type="button" data-shut-view><span class="sr"><?= t('ui.close') ?></span><i></i><i></i></button>
</dialog>
