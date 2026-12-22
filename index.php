<?php
// Point d’entrée unique : chaque adresse du site passe par ici (voir .htaccess).
if (PHP_VERSION_ID < 80100) {
    require __DIR__ . '/app/ancien-php.php';
    exit;
}
require __DIR__ . '/app/bootstrap.php';
dispatch(request_path());
