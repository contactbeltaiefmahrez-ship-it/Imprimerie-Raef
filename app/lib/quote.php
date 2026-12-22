<?php
// Demandes de devis : contrôle, enregistrement, avertissement par courriel.
declare(strict_types=1);

/** Fichiers acceptés : type réel du contenu => extension donnée au fichier rangé. */
const FILE_TYPES = ['application/pdf' => 'pdf', 'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

/** Clé du site, créée au premier usage. En PHP : même servie par erreur, elle ne s’affiche pas. */
function secret(): string
{
    $file = STORAGE . '/cle.php';
    if (!is_file($file)) {
        if (@file_put_contents($file, "<?php return '" . bin2hex(random_bytes(32)) . "';\n", LOCK_EX) === false) return hash('sha256', __FILE__ . filemtime(__FILE__));
        @chmod($file, 0600);
    }
    return (string) require $file;
}
/** Jeton daté et signé : le formulaire vient bien de ce site. */
function form_token(): string
{
    $at = (string) time();
    return $at . '.' . hash_hmac('sha256', "devis|$at", secret());
}
function token_ok(string $token): bool
{
    [$at, $sign] = explode('.', $token, 2) + ['', ''];
    return ctype_digit($at) && hash_equals(hash_hmac('sha256', "devis|$at", secret()), $sign) && time() - (int) $at < 43200;
}
/** Taille maximale d’un fichier en Mo : celle de config.php, dans la limite de ce que l’hébergeur accepte. */
function upload_limit(): int
{
    $mb = function (string $key): float {
        $v = trim((string) ini_get($key));
        $n = (float) $v;
        return match (strtolower(substr($v, -1))) { 'g' => $n * 1024, 'm' => $n, 'k' => $n / 1024, default => $n / 1048576 };
    };
    $post = $mb('post_max_size');
    return max(1, (int) floor(min(config('max_upload_mb'), $mb('upload_max_filesize'), $post > 0 ? $post : INF)));
}

/** Texte propre : ni caractères de contrôle, ni longueur excessive. */
function clean(mixed $v, int $max): string
{
    return is_string($v) ? mb_substr(trim((string) preg_replace('/[^\P{Cc}\n]/u', '', mb_scrub($v))), 0, $max) : '';
}
function latin_digits(string $s): string
{
    return strtr($s, ['٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9', '٫' => ',']);
}
/** Réponse lisible, écrite à partir des questions connues seulement. Mêmes règles que assets/js/ui/brief.js. */
function answer(array $q, array $a): string
{
    $sep = Ctx::$lang === 'ar' ? '، ' : ', ';
    $v = clean($a[$q['id']] ?? '', 300);
    $labels = fn(array $keys) => implode($sep, array_map(fn($o) => tr($o['l']), array_filter($q['options'], fn($o) => in_array($o['v'], $keys, true))));
    switch ($q['type']) {
        case 'dims':
            $parts = array_map(fn($p) => [tr($p['label']), latin_digits(clean($a["{$q['id']}.{$p['id']}"] ?? '', 12))], $q['parts']);
            if (!array_filter($parts, fn($p) => $p[1] !== '')) return '';
            return implode($sep, array_map(fn($p) => $p[0] . ' ' . ($p[1] === '' ? t('quote.tbd') : $p[1] . ' ' . tr($q['unit'])), $parts));
        case 'checks': return $labels(explode('|', $v));
        case 'select': return $labels([$v]);
        case 'date': return preg_match('/^(\d{4})-(\d\d)-(\d\d)$/', $v, $m) && checkdate((int) $m[2], (int) $m[3], (int) $m[1]) ? "$m[3]/$m[2]/$m[1]" : '';
        default: return $q['type'] === 'number' ? latin_digits($v) : $v;
    }
}

function receive_quote(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    $say = function (int $code, array $out): void {
        http_response_code($code);
        echo json_encode($out, JSON_UNESCAPED_UNICODE);
    };
    $no = fn(string $why, int $code = 422, array $more = []) => $say($code, ['ok' => false, 'error' => $why] + $more);

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        header('Allow: POST');
        $no('e_server', 405);
        return;
    }
    $origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
    if ($origin && strcasecmp($origin, (string) preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''))) {
        $no('e_server', 403);
        return;
    }
    if (!$_POST) { // un envoi trop lourd arrive vide : PHP l’a écarté avant nous
        $no('e_file', 413);
        return;
    }
    Ctx::$lang = in_array($_POST['lang'] ?? '', LANGS, true) ? $_POST['lang'] : config('default_lang');
    if (clean($_POST['website'] ?? '', 10) !== '') { // champ invisible : seul un robot le remplit
        $say(200, ['ok' => true, 'ref' => 'RF-0000']);
        return;
    }
    if (!token_ok(clean($_POST['token'] ?? '', 120))) {
        $no('e_server', 409, ['token' => form_token()]);
        return;
    }

    $a = json_decode((string) ($_POST['answers'] ?? ''), true);
    $a = is_array($a) ? $a : [];
    $name = clean($a['_name'] ?? '', 120);
    $phone = preg_replace('/[^\d+]/', '', latin_digits(clean($a['_phone'] ?? '', 24)));
    $email = clean($a['_email'] ?? '', 160);
    $family = data('services')[$_POST['family'] ?? ''] ?? null;
    if ($name === '' || !$family) {
        $no('e_required');
        return;
    }
    if (!preg_match('/^\+?\d{8,15}$/', $phone)) {
        $no('e_phone');
        return;
    }
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $no('e_email');
        return;
    }

    try {
        if (!allowed('devis', 6, 3600)) {
            $no('e_many', 429);
            return;
        }
        $file = store_file();
        if ($file === false) {
            $no('e_file');
            return;
        }
        do {
            $ref = 'RF-' . date('dm') . '-' . random_int(100, 999);
        } while (run('SELECT id FROM quotes WHERE ref = ?', [$ref])->fetch());

        $service = current(array_filter($family['services'], fn($s) => $s['id'] === ($_POST['service'] ?? ''))) ?: null;
        $colon = Ctx::$lang === 'ar' ? ': ' : ' : ';
        $lines = [t('quote.project') . $colon . ($service ? tr($service['name']) . ' (' . tr($family['name']) . ')' : tr($family['name']))];
        $open = [];
        foreach ([...($family['overrides'][$service['id'] ?? ''] ?? $family['fields']), ...data('quote')] as $q) {
            $v = answer($q, $a);
            $label = tr($q['short'] ?? $q['label']);
            $v === '' ? $open[] = $label : $lines[] = $label . $colon . $v;
        }
        $work = current(array_filter(works(), fn($w) => $w['slug'] === ($_POST['ref'] ?? ''))) ?: null;
        if ($work) $lines[] = t('quote.like') . $colon . tr($work['title']);
        $place = config('places')[(int) ($a['_place'] ?? 0) - 1] ?? null;
        if ($place) $lines[] = t('quote.place') . $colon . tr($place['name']);
        if ($note = clean($a['_note'] ?? '', 1500)) $lines[] = t('quote.note') . $colon . $note;
        if ($open) $lines[] = t('quote.tbd') . $colon . implode(Ctx::$lang === 'ar' ? '، ' : ', ', $open);

        run('INSERT INTO quotes (ref, created, lang, name, phone, email, family, service, summary, file, file_name) VALUES (?,?,?,?,?,?,?,?,?,?,?)', [
            $ref, date('Y-m-d H:i:s'), Ctx::$lang, $name, $phone, $email, $_POST['family'], $service['id'] ?? '', implode("\n", $lines), $file['path'] ?? '', $file['name'] ?? '',
        ]);
        notify($ref, $name, $phone, $email, $lines);
        $say(200, ['ok' => true, 'ref' => $ref]);
    } catch (Throwable $e) {
        error_log('Devis : ' . $e->getMessage());
        $no('e_server', 500);
    }
}

/** Range le fichier joint hors de portée du public. Null : aucun fichier. False : fichier refusé. */
function store_file(): array|null|false
{
    $f = $_FILES['file'] ?? null;
    if (!$f || is_array($f['error']) || $f['error'] === UPLOAD_ERR_NO_FILE) return null;
    if ($f['error'] !== UPLOAD_ERR_OK || $f['size'] > upload_limit() * 1048576 || !is_uploaded_file($f['tmp_name'])) return false;
    $ext = FILE_TYPES[(new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name'])] ?? null;
    if (!$ext) return false;
    $dir = STORAGE . '/fichiers';
    if (!is_dir($dir)) mkdir($dir, 0750, true);
    $path = date('Ymd') . '-' . bin2hex(random_bytes(8)) . ".$ext";
    if (!move_uploaded_file($f['tmp_name'], "$dir/$path")) throw new RuntimeException('fichier non déplacé');
    return ['path' => $path, 'name' => clean($f['name'], 160) ?: $path];
}

/** Prévient l’imprimerie. Un échec du courriel ne perd rien : la demande est déjà enregistrée. */
function notify(string $ref, string $name, string $phone, string $email, array $lines): void
{
    $to = config('notify');
    if (!$to || !filter_var($to, FILTER_VALIDATE_EMAIL)) return;
    $host = preg_replace('/[^a-z0-9.-]/i', '', explode(':', $_SERVER['HTTP_HOST'] ?? 'localhost')[0]);
    $from = config('mail_from') ?: 'site@' . preg_replace('/^www\./', '', $host);
    $one = fn(string $s) => str_replace(["\r", "\n"], ' ', $s);
    $headers = ['From: ' . $one($from), 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64'];
    if ($email !== '') $headers[] = 'Reply-To: ' . $one($email);
    $body = "$ref\n\n$name\n$phone" . ($email ? "\n$email" : '') . "\n\n" . implode("\n", $lines) . "\n\n" . dirname(rtrim(absolute('', 'fr'), '/')) . '/admin/';
    @mail($to, mb_encode_mimeheader($one("$ref, $name"), 'UTF-8'), chunk_split(base64_encode($body)), implode("\r\n", $headers));
}
