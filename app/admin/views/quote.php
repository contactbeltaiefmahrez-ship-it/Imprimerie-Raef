<?php /** @var array $q */
$lines = array_map(fn($l) => array_map('trim', explode(':', $l, 2)) + ['', ''], explode("\n", $q['summary']));
$lang = in_array($q['lang'], LANGS, true) ? $q['lang'] : 'ar';
$hello = str_replace(['{n}', '{r}'], [$q['name'], $q['ref']], (require __DIR__ . '/../words.php')[$lang]['hello']);
?>
<p class="crumb"><a href="<?= admin_url() ?>"><?= w('back') ?></a></p>
<div class="head"><h1><bdi><?= e($q['name']) ?></bdi></h1><p class="ref"><bdi dir="ltr"><?= e($q['ref']) ?></bdi> <bdi dir="ltr"><?= date('d/m/Y H:i', strtotime($q['created'])) ?></bdi></p></div>
<div class="two">
  <section>
    <dl class="facts">
      <div><dt><?= w('phone') ?></dt><dd><bdi dir="ltr"><?= e($q['phone']) ?></bdi></dd></div>
<?php if ($q['email']): ?>      <div><dt><?= t('ui.email') ?></dt><dd><bdi dir="ltr"><?= e($q['email']) ?></bdi></dd></div>
<?php endif; foreach ($lines as [$k, $v]): ?>
      <div><dt><?= e($v === '' ? '' : $k) ?></dt><dd><bdi><?= e($v === '' ? $k : $v) ?></bdi></dd></div>
<?php endforeach ?>
    </dl>
    <p class="acts">
      <a class="main" target="_blank" rel="noopener" href="https://wa.me/<?= e(wa_number($q['phone'])) ?>?text=<?= rawurlencode($hello) ?>"><?= w('reply') ?></a>
      <a href="<?= e(tel($q['phone'])) ?>"><?= w('call') ?></a>
<?php if ($q['email']): ?>      <a href="mailto:<?= e($q['email']) ?>?subject=<?= rawurlencode($q['ref']) ?>"><?= w('mail') ?></a>
<?php endif; if ($q['file']): ?>      <a href="<?= admin_url("demande/{$q['id']}/fichier") ?>"><?= w('file') ?> <bdi>(<?= e($q['file_name']) ?>)</bdi></a>
<?php endif ?>
    </p>
  </section>
  <aside>
    <form method="post" class="card">
      <?= csrf() ?>
      <fieldset class="states"><legend><?= w('state') ?></legend>
<?php foreach (w('status') as $key => $label): ?>
        <label class="s-<?= $key ?>"><input type="radio" name="status" value="<?= $key ?>"<?= $q['status'] === $key ? ' checked' : '' ?>><span><?= $label ?></span></label>
<?php endforeach ?>
      </fieldset>
      <label><?= w('memo') ?><textarea name="memo" rows="5" dir="auto"><?= e($q['memo']) ?></textarea></label>
      <p class="acts"><button class="main"><?= w('save') ?></button><button name="delete" value="1" class="danger" formnovalidate data-sure="<?= w('sure') ?>"><?= w('delete') ?></button></p>
    </form>
  </aside>
</div>
