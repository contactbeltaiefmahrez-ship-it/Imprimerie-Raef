<?php /** @var array $works */ $families = data('services'); ?>
<div class="head"><h1><?= w('gallery') ?></h1></div>
<form class="card add" method="post" enctype="multipart/form-data">
  <?= csrf() ?>
  <label><?= w('add') ?><input type="file" name="images[]" accept="image/jpeg,image/png,image/webp" multiple required></label>
  <label><?= w('family') ?><select name="family"><?php foreach ($families as $id => $f): ?><option value="<?= $id ?>"><?= e(tr($f['name'])) ?></option><?php endforeach ?></select></label>
  <button class="main"><?= w('add') ?></button>
  <p class="hint"><?= w('add_hint', ['n' => upload_limit()]) ?></p>
</form>
<form method="post" data-works>
  <?= csrf() ?>
  <p class="hint"><?= w('drag') ?></p>
  <ol class="works">
<?php foreach ($works as $i => $x): $dir = $x['own'] ? 'uploads' : 'assets/img/works'; $n = "w[{$x['id']}]"; ?>
    <li draggable="true"<?= $x['shown'] ? '' : ' class="off"' ?>>
      <img src="<?= asset("$dir/{$x['slug']}-640.webp") ?>" alt="" loading="lazy" draggable="false">
      <label><span class="sr"><?= w('title_ar') ?></span><input name="<?= $n ?>[ar]" value="<?= e($x['title_ar']) ?>" placeholder="<?= w('title_ar') ?>" dir="rtl" lang="ar" maxlength="160"></label>
      <label><span class="sr"><?= w('title_fr') ?></span><input name="<?= $n ?>[fr]" value="<?= e($x['title_fr']) ?>" placeholder="<?= w('title_fr') ?>" dir="ltr" lang="fr" maxlength="160"></label>
      <label><span class="sr"><?= w('family') ?></span><select name="<?= $n ?>[family]"><?php foreach ($families as $id => $f): ?><option value="<?= $id ?>"<?= $x['family'] === $id ? ' selected' : '' ?>><?= e(tr($f['name'])) ?></option><?php endforeach ?></select></label>
      <div class="row">
        <label class="tick"><input type="checkbox" name="<?= $n ?>[shown]" value="1"<?= $x['shown'] ? ' checked' : '' ?>><?= w('shown') ?></label>
        <label class="pos"><span class="sr"><?= w('order') ?></span><input name="<?= $n ?>[pos]" value="<?= $i ?>" inputmode="numeric" size="3"></label>
        <span class="move" hidden><button type="button" data-move="-1" aria-label="<?= w('up') ?>"></button><button type="button" data-move="1" aria-label="<?= w('down') ?>"></button></span>
<?php if ($x['own']): ?>        <button class="danger" name="delete" value="<?= $x['id'] ?>" formnovalidate data-sure="<?= w('sure') ?>"><?= w('delete') ?></button>
<?php endif ?>
      </div>
    </li>
<?php endforeach ?>
  </ol>
  <p class="dock"><button class="main"><?= w('save') ?></button></p>
</form>
