<?php
// Images ajoutées depuis /admin : contrôlées, réencodées en WebP à trois tailles, sans leurs données cachées.
declare(strict_types=1);

const SIZES = ['640' => 640, '1200' => 1200, 'full' => 2000];

/** Enregistre une image envoyée. Null si ce n’en est pas une. */
function save_image(string $tmp): ?array
{
    if (!is_uploaded_file($tmp) || !function_exists('imagewebp')) return null;
    $info = @getimagesize($tmp);
    if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true) || $info[0] * $info[1] > 50e6 || min($info[0], $info[1]) < 200) return null;
    @ini_set('memory_limit', '512M');
    $im = @imagecreatefromstring((string) file_get_contents($tmp));
    if (!$im) return null;
    if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
        $turn = [3 => 180, 6 => -90, 8 => 90][@exif_read_data($tmp)['Orientation'] ?? 0] ?? 0; // photo prise téléphone tourné
        if ($turn) $im = imagerotate($im, $turn, 0);
    }
    $slug = date('ymd') . '-' . bin2hex(random_bytes(4));
    [$w, $h] = [imagesx($im), imagesy($im)];
    foreach (SIZES as $name => $max) {
        $tw = min($w, $max);
        $th = (int) round($h * $tw / $w);
        $out = imagecreatetruecolor($tw, $th);
        imagefill($out, 0, 0, imagecolorallocate($out, 255, 255, 255)); // une transparence devient du papier blanc
        imagecopyresampled($out, $im, 0, 0, 0, 0, $tw, $th, $w, $h);
        imagewebp($out, ROOT . "/uploads/$slug-$name.webp", $name === '640' ? 80 : 82);
    }
    return ['slug' => $slug, 'w' => min($w, 2000), 'h' => (int) round($h * min($w, 2000) / $w)];
}

/** Planche du mur de l’accueil (6 × 4 épreuves), refaite quand la galerie change. */
function build_wall(): void
{
    foreach (glob(ROOT . '/uploads/planche-*.webp') as $old) unlink($old);
    $rows = run('SELECT * FROM works WHERE shown = 1 ORDER BY pos, id LIMIT 24')->fetchAll();
    $same = array_column($rows, 'slug') === array_slice(array_column(data('works'), 'slug'), 0, 24);
    if (!$rows || $same || !function_exists('imagewebp')) return; // la planche livrée convient
    [$cw, $ch] = [384, 480];
    $sheet = imagecreatetruecolor($cw * 6, $ch * 4);
    $cells = $rows;
    while (count($cells) < 24) $cells = [...$cells, ...$rows];
    foreach (array_slice($cells, 0, 24) as $i => $w) {
        $file = ROOT . ($w['own'] ? '/uploads/' : '/assets/img/works/') . basename($w['slug']) . '-640.webp';
        $im = is_file($file) ? @imagecreatefromwebp($file) : false;
        if (!$im) continue;
        [$iw, $ih] = [imagesx($im), imagesy($im)];
        [$sw, $sh] = $iw / $ih < 0.8 ? [$iw, (int) ($iw * 1.25)] : [(int) ($ih * 0.8), $ih];
        imagecopyresampled($sheet, $im, $i % 6 * $cw, intdiv($i, 6) * $ch, intdiv($iw - $sw, 2), intdiv($ih - $sh, 2), $cw, $ch, $sw, $sh);
    }
    imagewebp($sheet, ROOT . '/uploads/planche-' . bin2hex(random_bytes(4)) . '.webp', 76);
}
