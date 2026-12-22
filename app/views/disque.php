<?php /** @var string $preload  Version HTML. Lues depuis le disque, les polices doivent arriver dans la feuille de style : les navigateurs brident les fichiers. */ ?>
<script>
var disque = !/^http/.test(location.protocol);
document.write(disque ? '<link rel="stylesheet" href="<?= asset('assets/html/polices.css') ?>">' : '<?= $preload ?><link rel="stylesheet" href="<?= asset('assets/css/polices.css') ?>">');
// Page ouverte seule, par exemple depuis l’intérieur du fichier ZIP : on dit quoi faire.
disque && addEventListener('load', function () {
  if (getComputedStyle(document.documentElement).getPropertyValue('--ink')) return;
  document.body.innerHTML = '<div style="max-width:34em;margin:14vh auto;padding:0 24px;font:18px/1.7 system-ui,sans-serif;text-align:center"><p lang="fr" dir="ltr">Cette page a besoin des fichiers qui l’accompagnent.<br>Décompressez d’abord tout le fichier ZIP, puis ouvrez <b>index.html</b> dans le dossier obtenu.</p><p lang="ar" dir="rtl">تحتاج هذه الصفحة إلى الملفات التي معها.<br>فُكّ ضغط الملف كاملًا أوّلًا، ثم افتح <b>index.html</b> من المجلّد الناتج.</p></div>';
});
</script>
<noscript><link rel="stylesheet" href="<?= asset('assets/css/polices.css') ?>"></noscript>
