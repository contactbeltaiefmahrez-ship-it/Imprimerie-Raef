<?php
$page['title'] = t('services.title');
$page['desc'] = t('services.text');
$page['css'] = ['pages'];
$page['js'] = ['services'];
$families = data('services');
$synonyms = data('synonyms');
?>
<section class="head shaded">
  <h1><?= t('services.title') ?></h1>
  <p class="lead"><?= t('services.text') ?></p>
  <search class="find js-only">
    <label for="find"><?= t('services.find') ?></label>
    <input id="find" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="<?= t('services.ph') ?>" data-find>
  </search>
</section>

<section class="split wide">
  <div class="pile" aria-hidden="true" data-pile>
<?php foreach ($families as $id => $f): ?>
    <figure data-of="<?= $id ?>"><?= picture(work($f['images'][0]), '40vw', $id !== 'papier') ?></figure>
<?php endforeach ?>
  </div>
  <div>
    <ul class="nine" data-nine>
<?php foreach ($families as $id => $f): ?>
      <li class="rise" data-family="<?= $id ?>">
        <a href="<?= url("services/$id") ?>">
          <?= picture(work($f['images'][0]), '(min-width:900px) 1px, 100vw', true, 'class="inline"') ?>
          <span class="ink" aria-hidden="true"><?= t('verbs.' . $f['verb'])[0] ?></span>
          <span class="what"><strong><?= e(tr($f['name'])) ?></strong><span><?= e(tr($f['intro'])) ?></span></span>
        </a>
      </li>
<?php endforeach ?>
    </ul>
    <ul class="hits" data-hits hidden>
<?php foreach ($families as $id => $f): foreach ($f['services'] as $s): ?>
      <li data-family="<?= $id ?>" data-keys="<?= e(implode(' ', [$s['name']['ar'], $s['name']['fr'], ...$s['keywords'], ...($synonyms[$s['id']] ?? [])])) ?>" data-wide="<?= e($f['name']['ar'] . ' ' . $f['name']['fr']) ?>">
        <a href="<?= url("services/$id") ?>#<?= $s['id'] ?>"><strong><?= e(tr($s['name'])) ?></strong><span><?= e(tr($f['name'])) ?></span></a>
      </li>
<?php endforeach; endforeach ?>
    </ul>
    <p class="none" data-none hidden><?= t('services.none') ?> <a class="link" href="<?= whatsapp(t('contact.hello')) ?>"><?= t('contact.write') ?></a></p>
    <p class="sr" role="status" data-heard></p>
  </div>
</section>
