<?php
$in = function (string $name, string $label, ?string $value, string $attrs = '') { ?>
  <label><?= $label ?><input name="<?= $name ?>" value="<?= e($value) ?>" <?= $attrs ?>></label>
<?php };
$places = [...config('places'), ['name' => [], 'address' => [], 'phone' => '', 'map' => '']];
?>
<div class="head"><h1><?= w('settings') ?></h1></div>
<form method="post" class="sheet">
  <?= csrf() ?>
  <fieldset><legend><?= w('contacts') ?></legend><div class="grid">
<?php
$in('phone', w('phone'), config('phone'), 'dir="ltr" maxlength="24"');
$in('whatsapp', w('whatsapp'), config('whatsapp'), 'dir="ltr" inputmode="numeric" required maxlength="24"');
$in('email', w('email'), config('email'), 'type="email" dir="ltr"');
$in('notify', w('notify'), config('notify'), 'type="email" dir="ltr"');
$in('facebook', w('facebook'), config('facebook'), 'type="url" dir="ltr"');
?>
  </div></fieldset>
  <fieldset><legend><?= w('hours') ?></legend><p class="hint"><?= w('hours_hint') ?></p><div class="grid">
    <label><?= w('in_ar') ?><textarea name="hours[ar]" rows="3" dir="rtl"><?= e(config('hours')['ar']) ?></textarea></label>
    <label><?= w('in_fr') ?><textarea name="hours[fr]" rows="3" dir="ltr"><?= e(config('hours')['fr']) ?></textarea></label>
  </div></fieldset>
  <fieldset><legend><?= w('places') ?></legend><p class="hint"><?= w('places_hint') ?></p>
<?php foreach ($places as $i => $p): $n = "places[$i]"; ?>
    <div class="grid place">
<?php
$in($n . '[name][ar]', w('name') . ' ' . w('in_ar'), $p['name']['ar'] ?? '', 'dir="rtl" maxlength="80"');
$in($n . '[name][fr]', w('name') . ' ' . w('in_fr'), $p['name']['fr'] ?? '', 'dir="ltr" maxlength="80"');
$in($n . '[address][ar]', w('address') . ' ' . w('in_ar'), $p['address']['ar'] ?? '', 'dir="rtl" maxlength="200"');
$in($n . '[address][fr]', w('address') . ' ' . w('in_fr'), $p['address']['fr'] ?? '', 'dir="ltr" maxlength="200"');
$in($n . '[phone]', w('phone'), $p['phone'], 'dir="ltr" maxlength="24"');
$in($n . '[map]', w('map'), $p['map'], 'type="url" dir="ltr"');
?>
    </div>
<?php endforeach ?>
  </fieldset>
  <p class="dock"><button class="main"><?= w('save') ?></button></p>
</form>
<form method="post" class="sheet">
  <?= csrf() ?>
  <fieldset><legend><?= w('change') ?></legend><div class="grid">
    <label><?= w('now_password') ?><input name="now_password" type="password" required autocomplete="current-password" dir="ltr"></label>
    <label><?= w('new_password') ?><input name="new_password" type="password" required minlength="10" autocomplete="new-password" dir="ltr"></label>
  </div><p><button class="main"><?= w('change') ?></button></p></fieldset>
</form>
