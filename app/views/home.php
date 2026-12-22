<?php
$page['css'] = ['home'];
$page['js'] = ['home'];
$services = data('services');
$order = ['papier', 'packaging', 'textile', 'cadeaux', 'signaletique', 'vehicules', 'grand-format', 'ceremonies', 'atelier'];
$prints = wall();
$page['data'] = ['printed' => t('name.printed')];
?>
<canvas class="studio" data-studio aria-hidden="true"></canvas>
<svg class="sun" viewBox="0 0 120 40" aria-hidden="true" data-sun>
  <path d="M6 34A72 72 0 0 1 114 34" fill="none" stroke="currentColor"/>
  <g fill="currentColor" mask="url(#moon)"><circle r="4.6"/></g>
  <mask id="moon" maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="80"><rect x="-20" y="-20" width="160" height="80" fill="#fff"/><circle r="4.2" fill="#000"/></mask>
</svg>

<section class="scene hero on" data-scene="hero">
  <div class="stay"><div class="say">
    <h1><span class="row"><span><?= t('hero.title')[0] ?></span></span> <span class="row"><span><?= t('hero.title')[1] ?></span></span></h1>
    <p class="lead"><?= t('hero.text') ?></p>
    <p class="go"><a class="btn" href="<?= url('devis') ?>"><?= t('ui.quote') ?></a><a class="link" href="<?= url('services') ?>"><?= t('hero.services') ?></a></p>
  </div>
  <?= picture(work('flat'), '50vw', false, 'class="still"') ?>
  <p class="cue" data-cue><i aria-hidden="true"></i><?= t('hero.scroll') ?></p></div>
</section>

<section class="scene name js-only" data-scene="name" aria-labelledby="h-name">
  <div class="stay"><form class="say" data-name>
    <h2 id="h-name"><?= t('name.title') ?></h2>
    <div class="join">
      <label for="your-name"><?= t('name.label') ?></label>
      <input id="your-name" name="n" maxlength="26" autocomplete="organization" enterkeyhint="done" placeholder="<?= t('name.ph') ?>">
      <button class="btn"><?= t('name.go') ?></button>
    </div>
    <p class="after"><?= t('name.after') ?></p>
    <p class="sr" role="status" data-printed></p>
  </form></div>
</section>

<?php foreach ($order as $n => $id): $f = $services[$id]; [$verb, $line] = t('verbs.' . $f['verb']); ?>
<section class="scene verb" id="<?= $f['verb'] ?>" data-scene="<?= $f['verb'] ?>" aria-labelledby="h-<?= $id ?>">
  <div class="stay"><div class="say">
    <p class="ink" aria-hidden="true"><span><?= $verb ?></span></p>
    <h2 id="h-<?= $id ?>"><?= e(tr($f['name'])) ?></h2>
    <p class="line"><?= $line ?></p>
    <ul class="some"><?php foreach (array_slice($f['services'], 0, 4) as $s): ?><li><?= e(tr($s['name'])) ?></li><?php endforeach ?></ul>
    <p class="go"><a class="link" href="<?= url("services/$id") ?>"><?= t('ui.details') ?><span class="sr"> <?= e(tr($f['name'])) ?></span></a></p>
  </div>
  <?= picture(work($f['images'][0]), '60vw', true, 'class="still"') ?></div>
</section>
<?php endforeach ?>

<section class="scene table" data-scene="table" aria-labelledby="h-table">
  <div class="stay">
    <div class="cap">
      <h2 id="h-table"><?= t('table.title') ?></h2>
      <p><?= t('table.text') ?></p>
      <p><a class="btn" href="<?= url('galerie') ?>"><?= t('table.open') ?></a></p>
    </div>
    <ul class="prints" data-prints>
<?php foreach ($prints as $w): ?>
      <li><a href="<?= url('galerie') ?>#<?= $w['slug'] ?>" data-print="<?= $w['slug'] ?>" aria-label="<?= e(tr($w['title'])) ?>"><?= picture($w, '(min-width:900px) 24vw, 46vw') ?></a></li>
<?php endforeach ?>
    </ul>
  </div>
</section>

<section class="scene places" data-scene="places" aria-labelledby="h-places">
  <div class="wide">
    <h2 id="h-places"><?= t('places.title') ?></h2>
    <?php partial('places') ?>
  </div>
</section>

<section class="scene order" data-scene="order" aria-labelledby="h-order">
  <div class="stay"><div class="say">
    <h2 id="h-order"><?= t('order.title') ?></h2>
    <p class="lead"><?= t('order.text') ?></p>
    <p class="go"><a class="btn" href="<?= url('devis') ?>"><?= t('ui.quote') ?></a><a class="link" href="<?= whatsapp(t('contact.hello')) ?>"><?= t('contact.write') ?></a></p>
  </div>
  <?= picture(work('cards'), '50vw', true, 'class="still"') ?></div>
</section>
