<?php
// Point d’entrée unique : chaque adresse du site passe par ici (voir .htaccess).
if (PHP_VERSION_ID < 80100) {
    http_response_code(500);
    header('Content-Type: text/plain; charset=utf-8');
    exit('PHP 8.1 ou plus récent est nécessaire. / يلزم الإصدار 8.1 من PHP أو أحدث. (' . PHP_VERSION . ')');
}
require __DIR__ . '/app/bootstrap.php';
dispatch(request_path());
