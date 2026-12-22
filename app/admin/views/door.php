<?php /** @var bool $setup @var ?string $error @var string $title */ ?>
<form class="door" method="post" action="<?= admin_url() ?>">
  <?= csrf() ?>
  <h1><?= e($title) ?></h1>
<?php if ($setup): ?>
  <p><?= w('setup_text') ?></p>
  <p><code dir="ltr">storage/code-installation.php</code></p>
  <label><?= w('code') ?><input name="code" required autocomplete="off" spellcheck="false" dir="ltr" maxlength="12"></label>
  <label><?= w('choose') ?><input name="password" type="password" required minlength="10" autocomplete="new-password" dir="ltr"></label>
<?php else: ?>
  <label><?= w('password') ?><input name="password" type="password" required autocomplete="current-password" dir="ltr" autofocus></label>
<?php endif ?>
<?php if ($error): ?><p class="error" role="alert"><?= e($error) ?></p><?php endif ?>
  <button class="main"><?= w($setup ? 'start' : 'login') ?></button>
</form>
