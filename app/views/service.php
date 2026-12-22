<?php /** @var string $id */
$f = data('services')[$id];
[$verb, $line] = t('verbs.' . $f['verb']);
$page['title'] = tr($f['name']);
$page['desc'] = tr($f['intro']) . ' ' . implode(Ctx::$lang === 'ar' ? '، ' : ', ', array_map(fn($s) => tr($s['name']), array_slice($f['services'], 0, 5))) . '.';
$page['css'] = ['pages'];
$page['js'] = ['service'];
$page['data'] = ['scene' => $f['verb']];
$pictures = array_slice(works($id) ?: array_filter(array_map('work', $f['images'])), 0, 4);
?>
<section class="solo" data-solo>
  <canvas data-studio aria-hidden="true"></canvas>
  <?= picture(work($f['images'][0]), '100vw', false, 'class="still"') ?>
  <div class="say" data-say>
    <p class="ink" aria-hidden="true"><span><?= $verb ?></span></p>
    <h1><?= e(tr($f['name'])) ?></h1>
    <p class="lead"><?= e(tr($f['intro'])) ?></p>
    <p class="go"><a class="btn" href="<?= quote_url($id) ?>"><?= t('services.ask') ?></a><a class="link" href="<?= url('services') ?>"><?= t('ui.all_services') ?></a></p>
  </div>
</section>

<section class="offer wide" aria-labelledby="h-offer">
  <h2 id="h-offer" class="rise"><?= t('services.what') ?></h2>
  <ul>
<?php foreach ($f['services'] as $s): ?>
    <li id="<?= $s['id'] ?>" class="rise">
      <h3><?= e(tr($s['name'])) ?></h3>
      <p><?= e(tr($s['text'])) ?></p>
      <p><a class="link" href="<?= quote_url($id, $s['id']) ?>"><?= t('services.ask') ?><span class="sr"> <?= e(tr($s['name'])) ?></span></a></p>
    </li>
<?php endforeach ?>
  </ul>
</section>

<section class="views wide n<?= count($pictures) ?>" aria-label="<?= t('gallery.title') ?>">
<?php foreach ($pictures as $i => $w): ?>
  <figure class="<?= $w['w'] > $w['h'] ? 'land' : 'port' ?> rise"><a href="<?= url('galerie') ?>#<?= $w['slug'] ?>"><span class="frame"><?= picture($w, '(min-width:900px) 50vw, 92vw', true, 'data-drift="0.05"') ?></span></a><figcaption><?= e(tr($w['title'])) ?></figcaption></figure>
<?php endforeach ?>
</section>

<section class="touch wide" aria-labelledby="h-touch">
  <h2 id="h-touch" class="rise"><?= t('services.finishes') ?></h2>
  <ul data-glint>
<?php foreach ($f['finishes'] as $x): ?>
    <li class="rise"><span><?= e(tr($x)) ?></span></li>
<?php endforeach ?>
  </ul>
</section>

<section class="ask wide" aria-labelledby="h-ask">
  <h2 id="h-ask" class="rise"><?= t('services.faq') ?></h2>
  <div>
<?php foreach ($f['faq'] as $q): ?>
    <details class="rise" name="faq"><summary><?= e(tr($q['q'])) ?><i aria-hidden="true"></i></summary><p><?= e(tr($q['a'])) ?></p></details>
<?php endforeach ?>
    <p class="fine rise"><?= t('services.note') ?></p>
  </div>
</section>

<nav class="near" aria-label="<?= t('services.next') ?>">
<?php foreach ($f['related'] as $r): $n = data('services')[$r]; ?>
  <a href="<?= url("services/$r") ?>">
    <?= picture(work($n['images'][0]), '50vw') ?>
    <span><span class="ink" aria-hidden="true"><?= t('verbs.' . $n['verb'])[0] ?></span><strong><?= e(tr($n['name'])) ?></strong></span>
  </a>
<?php endforeach ?>
</nav>
