<footer class="foot">
  <div class="wide">
    <p class="sign" aria-hidden="true"><?= e(tr(config('mark'))) ?></p>
    <div class="cols">
      <p class="line"><?= t('footer.line') ?></p>
      <ul>
        <li><a class="link" href="<?= whatsapp() ?>"><?= t('ui.whatsapp') ?></a></li>
        <li><a class="link" href="<?= tel(config('phone')) ?>"><bdi dir="ltr"><?= e(config('phone')) ?></bdi></a></li>
        <li><a class="link" href="mailto:<?= e(config('email')) ?>"><?= e(config('email')) ?></a></li>
        <li><a class="link" href="<?= e(config('facebook')) ?>">Facebook</a></li>
      </ul>
      <ul>
        <li><a class="link" href="<?= url('services') ?>"><?= t('ui.services') ?></a></li>
        <li><a class="link" href="<?= url('galerie') ?>"><?= t('ui.gallery') ?></a></li>
        <li><a class="link" href="<?= url('contact') ?>"><?= t('ui.contact') ?></a></li>
        <li><a class="link" href="<?= url('devis') ?>"><?= t('ui.quote') ?></a></li>
      </ul>
    </div>
    <p class="end"><small>© <span data-year><?= date('Y') ?></span> <?= e(tr(config('name'))) ?>. <?= t('footer.rights') ?>.</small><a class="link" href="#main" data-up><?= t('footer.top') ?></a></p>
  </div>
</footer>
