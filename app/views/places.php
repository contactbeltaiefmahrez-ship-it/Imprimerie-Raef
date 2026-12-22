<ul class="spots">
<?php foreach (config('places') as $p): $address = tr($p['address']); ?>
  <li>
    <h3><?= e(tr($p['name'])) ?></h3>
<?php if ($address): ?>
    <p><?= e($address) ?></p>
<?php else: ?>
    <p><?= t('places.pending') ?></p>
<?php endif ?>
    <p class="do">
<?php if ($p['map']): ?>
      <a class="link" href="<?= e($p['map']) ?>" target="_blank" rel="noopener"><?= t('places.map') ?><span class="sr"> <?= e(tr($p['name'])) ?></span></a>
<?php else: ?>
      <a class="link" href="<?= whatsapp(t('places.ask_msg', ['p' => tr($p['name'])])) ?>" target="_blank" rel="noopener"><?= t('places.ask') ?><span class="sr"> <?= e(tr($p['name'])) ?></span></a>
<?php endif ?>
<?php if ($p['phone']): ?>
      <a class="link" href="<?= tel($p['phone']) ?>"><bdi dir="ltr"><?= e($p['phone']) ?></bdi></a>
<?php endif ?>
    </p>
  </li>
<?php endforeach ?>
</ul>
