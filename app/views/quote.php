<?php
$page['title'] = t('quote.title');
$page['desc'] = t('order.text');
$page['css'] = ['quote'];
$page['js'] = ['quote'];
$live = Ctx::$depth === null;
$max = upload_limit();

/** Une question, dans la langue de la page. */
$ask = function (array $q): array {
    $out = ['id' => $q['id'], 'type' => $q['type'], 'label' => tr($q['label'])];
    foreach (['short', 'hint', 'ph', 'unit'] as $k) if (!empty($q[$k])) $out[$k] = tr($q[$k]);
    if (!empty($q['options'])) $out['options'] = array_map(fn($o) => ['v' => $o['v'], 'l' => tr($o['l'])], $q['options']);
    if (!empty($q['parts'])) $out['parts'] = array_map(fn($p) => ['id' => $p['id'], 'label' => tr($p['label'])], $q['parts']);
    return $out;
};
$page['data'] = [
    'api' => $live ? base_path() . '/api/devis' : '', 'token' => $live ? form_token() : '', 'max' => $max,
    'families' => array_map(fn($id, $f) => [
        'id' => $id, 'verb' => t('verbs.' . $f['verb'])[0], 'name' => tr($f['name']),
        'services' => array_map(fn($s) => ['id' => $s['id'], 'name' => tr($s['name'])], $f['services']),
        'fields' => array_map($ask, $f['fields']),
        'overrides' => (object) array_map(fn($list) => array_map($ask, $list), $f['overrides']),
    ], array_keys(data('services')), data('services')),
    'common' => array_map($ask, data('quote')),
    'works' => array_map(fn($w) => ['id' => $w['slug'], 'name' => tr($w['title']), 'src' => asset((empty($w['own']) ? 'assets/img/works/' : 'uploads/') . $w['slug'] . '-640.webp')], works()),
    't' => t('quote'), 'colon' => Ctx::$lang === 'ar' ? ': ' : ' : ',
];
$field = function (string $id, string $label, string $type, string $attrs = '', bool $need = false) { ?>
      <div class="field">
        <label for="q-<?= $id ?>"><?= $label ?><?php if (!$need): ?> <span class="maybe"><?= t('quote.optional') ?></span><?php endif ?></label>
        <input id="q-<?= $id ?>" name="_<?= $id ?>" type="<?= $type ?>" aria-describedby="e-<?= $id ?>" <?= $need ? 'required ' : '' ?><?= $attrs ?>>
        <p class="err" id="e-<?= $id ?>"></p>
      </div>
<?php };
?>
<canvas class="studio" data-studio aria-hidden="true"></canvas>
<section class="desk">
  <h1 class="sr"><?= t('quote.title') ?></h1>
  <noscript><div class="plain"><p class="lead"><?= t('quote.nojs') ?></p><p class="go"><a class="btn" href="<?= whatsapp(t('quote.hello')) ?>"><?= t('contact.write') ?></a><a class="link" href="<?= tel(config('phone')) ?>"><bdi dir="ltr"><?= e(config('phone')) ?></bdi></a></p></div></noscript>

  <form class="js-only" data-form novalidate>
    <div class="road">
      <p data-where></p>
      <ol data-road aria-hidden="true"><?php for ($i = 0; $i < 5; $i++) echo '<li></li>' ?></ol>
    </div>
    <figure class="ref" data-ref hidden><img alt="" width="64" height="64"><figcaption><span><?= t('quote.like') ?></span><strong></strong><button type="button" class="link"><?= t('quote.unlike') ?></button></figcaption></figure>

    <fieldset data-step="0">
      <legend tabindex="-1"><?= t('quote.steps')[0] ?></legend>
      <ul class="picks">
<?php foreach (data('services') as $id => $f): ?>
        <li><button type="button" data-family="<?= $id ?>" aria-pressed="false"><span class="ink" aria-hidden="true"><?= t('verbs.' . $f['verb'])[0] ?></span><span><?= e(tr($f['name'])) ?></span></button></li>
<?php endforeach ?>
      </ul>
    </fieldset>

    <fieldset data-step="1" hidden><legend tabindex="-1"><?= t('quote.steps')[1] ?></legend><ul class="picks" data-services></ul></fieldset>
    <fieldset data-step="2" hidden><legend tabindex="-1"><?= t('quote.steps')[2] ?></legend><div class="grid" data-details></div></fieldset>

    <fieldset data-step="3" hidden>
      <legend tabindex="-1"><?= t('quote.steps')[3] ?></legend>
      <div class="grid">
<?php
$field('name', t('quote.name'), 'text', 'maxlength="120" autocomplete="name"', true);
$field('phone', t('quote.phone'), 'tel', 'maxlength="24" autocomplete="tel" inputmode="tel" dir="ltr"', true);
$field('email', t('quote.email'), 'email', 'maxlength="160" autocomplete="email" inputmode="email" dir="ltr"');
?>
        <div class="field">
          <label for="q-place"><?= t('quote.place') ?></label>
          <select id="q-place" name="_place"><option value=""><?= t('quote.any') ?></option><?php foreach (config('places') as $i => $p): ?><option value="<?= $i + 1 ?>"><?= e(tr($p['name'])) ?></option><?php endforeach ?></select>
        </div>
        <div class="field full">
          <label for="q-note"><?= t('quote.note') ?> <span class="maybe"><?= t('quote.optional') ?></span></label>
          <textarea id="q-note" name="_note" rows="3" maxlength="1500" placeholder="<?= t('quote.note_ph') ?>"></textarea>
        </div>
<?php if ($live): ?>
        <div class="field full file">
          <label for="q-file"><span class="btn small"><?= t('quote.file') ?></span> <span data-file><?= t('quote.file_hint', ['n' => $max]) ?></span></label>
          <input id="q-file" name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" aria-describedby="e-file">
          <p class="err" id="e-file"></p>
        </div>
<?php else: ?>
        <p class="full hint"><?= t('quote.file_wa') ?></p>
<?php endif ?>
        <div class="trap" aria-hidden="true"><label>Site web <input name="website" tabindex="-1" autocomplete="off"></label></div>
      </div>
    </fieldset>

    <fieldset data-step="4" hidden>
      <legend tabindex="-1"><?= t('quote.steps')[4] ?></legend>
      <dl class="sum" data-sum></dl>
      <p class="hint" data-open></p>
      <p class="go">
<?php if ($live): ?>
        <button class="btn" type="button" data-send><?= t('quote.send') ?></button>
        <a class="link" target="_blank" rel="noopener" data-wa href="<?= whatsapp() ?>"><?= t('quote.wa') ?></a>
<?php else: ?>
        <a class="btn" target="_blank" rel="noopener" data-wa href="<?= whatsapp() ?>"><?= t('quote.wa') ?></a>
<?php endif ?>
        <button class="link" type="button" data-copy><?= t('quote.copy') ?></button>
      </p>
      <p class="hint"><?= t('quote.privacy') ?></p>
      <p class="err big" role="alert" data-fail></p>
    </fieldset>

    <fieldset data-step="5" hidden>
      <legend tabindex="-1" data-done></legend>
      <p class="lead" data-done-text></p>
      <p class="go"><a class="btn" target="_blank" rel="noopener" data-wa href="<?= whatsapp() ?>"><?= t('quote.follow') ?></a><button class="link" type="button" data-again><?= t('quote.again') ?></button></p>
    </fieldset>

    <div class="moves"><button class="btn" type="submit" data-next><?= t('quote.next') ?></button><button class="link" type="button" data-back><?= t('quote.back') ?></button></div>
    <p class="sr" role="status" data-say></p>
  </form>
</section>
