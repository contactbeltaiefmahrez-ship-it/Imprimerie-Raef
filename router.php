<?php
// Serveur de développement :  php -S localhost:8000 router.php
$file = __DIR__ . parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (preg_match('#^/(app|storage|tools)(/|$)|/\.|\.(md|sqlite)$#', parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH))) { http_response_code(403); exit; }
if (is_file($file) && !preg_match('/\.(php|html)$/', $file)) return false;
$_SERVER['SCRIPT_NAME'] = '/index.php';
require __DIR__ . '/index.php';
