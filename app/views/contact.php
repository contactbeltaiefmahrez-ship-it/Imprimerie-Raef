<?php
$page['title'] = t('contact.title');
$page['desc'] = t('contact.text');
$page['css'] = ['pages'];
$hours = tr(config('hours'));
?>
<section class="head shaded">
  <h1><?= t('contact.title') ?></h1>
  <p class="lead"><?= t('contact.text') ?></p>
  <p class="go"><a class="btn" href="<?= whatsapp(t('contact.hello')) ?>" target="_blank" rel="noopener"><?= t('contact.write') ?></a><a class="link" href="<?= url('devis') ?>"><?= t('ui.quote') ?></a></p>
</section>

<section class="lines wide">
  <figure class="rise"><span class="frame"><?= picture(work('plaque'), '(min-width:900px) 36vw, 92vw', true, 'data-drift="0.05"') ?></span></figure>
  <dl>
    <div class="rise"><dt><?= t('ui.phone') ?></dt><dd><a href="<?= tel(config('phone')) ?>"><bdi dir="ltr"><?= e(config('phone')) ?></bdi></a></dd></div>
    <div class="rise"><dt><?= t('ui.email') ?></dt><dd><a href="mailto:<?= e(config('email')) ?>"><?= e(config('email')) ?></a></dd></div>
    <div class="rise"><dt>Facebook</dt><dd><a href="<?= e(config('facebook')) ?>" target="_blank" rel="noopener">raeftravauximpression</a></dd></div>
<?php if ($hours): ?>
    <div class="rise"><dt><?= t('contact.hours') ?></dt><dd class="calm"><?= nl2br(e($hours)) ?></dd></div>
<?php endif ?>
  </dl>
</section>

<section class="wide where" aria-labelledby="h-where">
  <h2 id="h-where" class="rise"><?= t('contact.places') ?></h2>
  <?php partial('places') ?>
</section>
