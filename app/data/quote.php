<?php
// Champs communs à toutes les demandes de devis.
return [
    [
        'id' => 'fichier',
        'label' => ['fr' => 'Votre fichier', 'ar' => 'ملف التصميم'],
        'short' => ['fr' => 'Fichier', 'ar' => 'ملف التصميم'],
        'type' => 'select',
        'options' => [
            ['v' => 'pret', 'l' => ['fr' => 'Prêt à imprimer', 'ar' => 'جاهز للطباعة']],
            ['v' => 'adapter', 'l' => ['fr' => 'À adapter', 'ar' => 'يحتاج تعديلًا']],
            ['v' => 'creer', 'l' => ['fr' => 'À créer', 'ar' => 'غير جاهز']],
        ],
    ],
    [
        'id' => 'echeance',
        'label' => ['fr' => 'Pour quand ?', 'ar' => 'متى تحتاجه؟'],
        'short' => ['fr' => 'Date souhaitée', 'ar' => 'التاريخ المطلوب'],
        'type' => 'date',
        'hint' => ['fr' => 'Une date souhaitée, à confirmer avec l’atelier.', 'ar' => 'تاريخ مرغوب فيه، يتأكّد مع الورشة.'],
    ],
];
