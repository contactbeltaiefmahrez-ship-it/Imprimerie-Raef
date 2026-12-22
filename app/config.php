<?php
// ─────────────────────────────────────────────────────────────
//  Tout ce qui change d’un client à l’autre se règle ici.
//  Les coordonnées et adresses peuvent aussi être modifiées depuis /admin.
// ─────────────────────────────────────────────────────────────
return [
    // Adresse publique, sans barre finale. Laisser vide : elle est détectée automatiquement.
    'site_url' => '',

    // Langue d’ouverture du site, pour tout le monde. L’autre reste à un clic, dans l’en-tête.
    'default_lang' => 'fr',
    // Langue de l’espace /admin.
    'admin_lang' => 'ar',

    'name' => ['ar' => 'مطبعة رائف', 'fr' => 'Imprimerie Raef'],
    // Nom imprimé sur les objets tant que le visiteur n’a pas écrit le sien.
    'mark' => ['ar' => 'رائف', 'fr' => 'Raef'],

    'phone' => '+216 56 447 448',
    'whatsapp' => '21656447448',
    'email' => 'impraef@gmail.com',
    'facebook' => 'https://www.facebook.com/raeftravauximpression',

    // Horaires affichés sur la page contact. Laisser vide pour ne rien afficher.
    'hours' => ['ar' => '', 'fr' => ''],

    'places' => [
        [
            'name' => ['ar' => 'مساكن، نهج باجة', 'fr' => 'M’saken, rue de Béja'],
            'address' => ['ar' => 'نهج باجة، مساكن 4070', 'fr' => 'Rue de Béja, 4070 M’saken'],
            'phone' => '+216 56 447 448',
            'map' => 'https://www.google.com/maps/search/?api=1&query=STE%20RAEF%20Rue%20de%20B%C3%A9ja%20Msaken&query_place_id=ChIJy1pDUAD1_RIRhLOsLLaMdQ0',
        ],
        [
            'name' => ['ar' => 'مساكن، مركز رائف للنسخ', 'fr' => 'M’saken, Raef Copie Centre'],
            'address' => ['ar' => 'نهج الإمام المازري، مساكن 4070', 'fr' => 'Rue Imam Mezri, 4070 M’saken'],
            'phone' => '+216 98 443 609',
            'map' => 'https://www.google.com/maps/search/?api=1&query=Raef%20Copie%20Centre%20Imam%20Mezri%20Msaken&query_place_id=ChIJEd9LHYT1_RIRemGGSJyTw1w',
        ],
        [
            'name' => ['ar' => 'مساكن', 'fr' => 'M’saken'],
            'address' => ['ar' => '', 'fr' => ''],
            'phone' => '',
            'map' => '',
        ],
        [
            'name' => ['ar' => 'سهلول، سوسة', 'fr' => 'Sahloul, Sousse'],
            'address' => ['ar' => '', 'fr' => ''],
            'phone' => '',
            'map' => '',
        ],
    ],

    // Demandes de devis : adresse prévenue à chaque nouvelle demande (vide = aucune notification par courriel).
    'notify' => 'impraef@gmail.com',
    'mail_from' => '',
    'max_upload_mb' => 12,

    // Base de données. SQLite par défaut : aucun réglage nécessaire.
    // Pour MySQL : 'dsn' => 'mysql:host=localhost;dbname=raef;charset=utf8mb4', 'db_user' => '…', 'db_pass' => '…'
    'dsn' => '',
    'db_user' => '',
    'db_pass' => '',
];
