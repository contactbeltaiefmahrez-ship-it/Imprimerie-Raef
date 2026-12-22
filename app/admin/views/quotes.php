<?php /** @var array $rows @var array $counts @var string $status @var string $search @var int $page @var bool $more */
$total = array_sum($counts) - ($counts['closed'] ?? 0);
$families = data('services');
$link = fn(array $q) => admin_url('', array_filter($q + ['etat' => $status, 'q' => $search]));
?>
<div class="head">
  <h1><?= w('quotes') ?></h1>
  <form class="search" method="get" action="<?= admin_url() ?>" role="search">
<?php if ($status): ?><input type="hidden" name="etat" value="<?= $status ?>"><?php endif ?>
    <input type="search" name="q" value="<?= e($search) ?>" placeholder="<?= w('search') ?>" aria-label="<?= w('search') ?>"><button><?= w('find') ?></button>
  </form>
</div>
<nav class="tabs" aria-label="<?= w('state') ?>">
  <a href="<?= admin_url() ?>"<?= $status === '' ? ' aria-current="true"' : '' ?>><?= w('all') ?> <b><?= $total ?></b></a>
<?php foreach (w('status') as $key => $label): ?>
  <a class="s-<?= $key ?>" href="<?= admin_url('', ['etat' => $key]) ?>"<?= $status === $key ? ' aria-current="true"' : '' ?>><?= $label ?> <b><?= $counts[$key] ?? 0 ?></b></a>
<?php endforeach ?>
</nav>
<?php if (!$rows): ?>
<div class="empty"><p><?= w('none') ?></p><p><?= w('none_text') ?></p></div>
<?php else: ?>
<ul class="list">
<?php foreach ($rows as $q): ?>
  <li>
    <a href="<?= admin_url("demande/{$q['id']}") ?>">
      <span class="who"><strong><bdi><?= e($q['name']) ?></bdi></strong><small><bdi dir="ltr"><?= e($q['phone']) ?></bdi></small></span>
      <span class="what"><?= e(tr($families[$q['family']]['name'] ?? null)) ?><small><?= e(trim(explode(':', explode("\n", $q['summary'])[0], 2)[1] ?? '')) ?></small></span>
      <span class="when"><bdi dir="ltr"><?= date('d/m/Y H:i', strtotime($q['created'])) ?></bdi><small><bdi dir="ltr"><?= e($q['ref']) ?></bdi></small></span>
      <span class="state s-<?= $q['status'] ?>"><?= w('status')[$q['status']] ?? '' ?></span>
    </a>
  </li>
<?php endforeach ?>
</ul>
<p class="foot">
<?php if ($page > 1): ?><a href="<?= $link(['page' => $page - 1]) ?>"><?= w('newer') ?></a><?php endif ?>
<?php if ($more): ?><a href="<?= $link(['page' => $page + 1]) ?>"><?= w('older') ?></a><?php endif ?>
  <a href="<?= admin_url('demandes.csv') ?>"><?= w('csv') ?></a>
</p>
<?php endif ?>
