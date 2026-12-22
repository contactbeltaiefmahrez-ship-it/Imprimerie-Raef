<?php
// Les neuf familles de services : textes, finitions, questions fréquentes et champs du devis.
// Chaque texte existe en arabe (ar) et en français (fr).
return [
    'papier' => [
        'verb' => 'print',
        'name' => ['fr' => 'Papier & édition', 'ar' => 'الورق والمطبوعات'],
        'intro' => ['fr' => 'Cartes, brochures et documents à remettre en main propre.', 'ar' => 'بطاقات وكتيّبات ووثائق تُسلَّم يدًا بيد.'],
        'images' => ['cards', 'flat', 'broch', 'notes'],
        'services' => [
            [
                'id' => 'papeterie-corporate',
                'name' => ['fr' => 'Cartes de visite', 'ar' => 'بطاقات أعمال'],
                'text' => [
                    'fr' => 'À glisser dans une poche : nom, métier, numéro, et un papier qu’on a envie de garder.',
                    'ar' => 'اسم ومهنة ورقم، على ورق يستحقّ أن يُحتفظ به.',
                ],
                'keywords' => ['business card', 'carte', 'carte professionnelle', 'pvc', 'visite', 'بطاقة زيارة', 'بطاقة مهنية', 'كارت', 'كارت فيزيت'],
            ],
            [
                'id' => 'flyers',
                'name' => ['fr' => 'Flyers et tracts', 'ar' => 'فلايرات ومناشير إعلانية'],
                'text' => [
                    'fr' => 'Une offre, une ouverture, une date. Un message court à distribuer largement.',
                    'ar' => 'رسالة قصيرة واضحة: عرض، افتتاح، أو موعد.',
                ],
                'keywords' => ['dépliant', 'flyer', 'prospectus', 'publicité', 'tract', 'إعلان', 'فلاير', 'مطوية', 'منشور'],
            ],
            [
                'id' => 'brochures',
                'name' => ['fr' => 'Dépliants et brochures', 'ar' => 'مطويات وكتيّبات'],
                'text' => ['fr' => 'Deux, trois plis ou agrafé, quand une seule page ne suffit plus.', 'ar' => 'طيّتان أو ثلاث أو كتيّب مدبّس، حين لا تكفي صفحة واحدة.'],
                'keywords' => ['brochure', 'dépliant', 'plaquette', 'بروشور', 'كتيب', 'مطوية'],
            ],
            [
                'id' => 'catalogues',
                'name' => ['fr' => 'Catalogues', 'ar' => 'كتالوغات'],
                'text' => ['fr' => 'Vos produits rangés, photographiés et faciles à feuilleter.', 'ar' => 'منتجاتك مرتّبة ومصوّرة، سهلة التصفّح.'],
                'keywords' => ['catalogue', 'livre', 'livret', 'magazine', 'دليل', 'كاتالوغ', 'كتالوج', 'مجلة'],
            ],
            [
                'id' => 'pochettes',
                'name' => ['fr' => 'Pochettes de présentation', 'ar' => 'حافظات تقديم'],
                'text' => ['fr' => 'Pour remettre un devis, un contrat ou un dossier de presse au propre.', 'ar' => 'لتقديم عقد أو عرض أو ملف صحفي في صورة تليق به.'],
                'keywords' => ['chemise', 'dossier', 'pochette', 'porte document', 'بوشات', 'حافظة', 'ملف'],
            ],
            [
                'id' => 'enveloppes',
                'name' => ['fr' => 'Papier à en-tête et enveloppes', 'ar' => 'ورق مراسلات وأظرف'],
                'text' => ['fr' => 'Papier à en-tête, enveloppes et cartes de correspondance dans la même charte.', 'ar' => 'ورق وأظرف وبطاقات بهوية بصرية واحدة.'],
                'keywords' => ['correspondance', 'courrier', 'en-tête', 'enveloppe', 'papier', 'papier entête', 'انفلوب', 'ظرف'],
            ],
            [
                'id' => 'calendriers',
                'name' => ['fr' => 'Calendriers de bureau', 'ar' => 'روزنامات مكتب'],
                'text' => ['fr' => 'Votre marque sur le bureau, douze mois de suite.', 'ar' => 'علامتك حاضرة على المكتب طوال السنة.'],
                'keywords' => ['agenda', 'almanach', 'calendrier', 'chevalet', 'تقويم', 'روزنامة', 'كالندري', 'يومية'],
            ],
            [
                'id' => 'carnets',
                'name' => ['fr' => 'Carnets autocopiants et reçus', 'ar' => 'دفاتر وصل ونسخ'],
                'text' => ['fr' => 'Bons de livraison, reçus et factures en deux ou trois exemplaires numérotés.', 'ar' => 'فواتير ووصولات مرقّمة، بنسختين أو ثلاث.'],
                'keywords' => ['autocopiant', 'bon de commande', 'bon de livraison', 'facture', 'facturier', 'reçu', 'بون', 'دفتر فواتير', 'فاتورة', 'وصل'],
            ],
        ],
        'finishes' => [
            ['fr' => 'Mat ou brillant', 'ar' => 'مطفأ أو لامع'],
            ['fr' => 'Coins arrondis', 'ar' => 'زوايا دائرية'],
            ['fr' => 'Papier texturé', 'ar' => 'ورق بملمس'],
            ['fr' => 'Dorure ou relief', 'ar' => 'تذهيب أو بروز'],
            ['fr' => 'Pli, agrafe ou colle', 'ar' => 'طيّ أو تدبيس أو لصق'],
        ],
        'faq' => [
            [
                'q' => ['fr' => 'Quel format choisir ?', 'ar' => 'أي مقاس أختار؟'],
                'a' => [
                    'fr' => 'Partez de l’usage. Une carte se range dans un portefeuille, un A5 se lit debout, un A4 se pose sur une table. Laissez « À définir » si vous hésitez.',
                    'ar' => 'الاستعمال هو الذي يقرّر: البطاقة للمحفظة، وA5 للقراءة السريعة، وA4 للطاولة. وإن تردّدت فاترك الخانة فارغة ونحدّد المقاس معًا.',
                ],
            ],
            [
                'q' => ['fr' => 'Je n’ai pas encore de maquette. Je peux demander un devis ?', 'ar' => 'ليس لديّ تصميم جاهز، هل يمكنني طلب عرض سعر؟'],
                'a' => [
                    'fr' => 'Oui. Indiquez « À créer » dans le devis et décrivez ce que le document doit dire.',
                    'ar' => 'نعم. اختر «غير جاهز» في الطلب، واشرح لنا ما ينبغي أن تقوله الوثيقة.',
                ],
            ],
            [
                'q' => ['fr' => 'À partir de quelle quantité ?', 'ar' => 'ما هي أقل كمية؟'],
                'a' => [
                    'fr' => 'Elle dépend du support et du procédé. Donnez la quantité souhaitée, l’atelier vous répondra pour ce cas précis.',
                    'ar' => 'تختلف حسب الخامة والتقنية. اكتب الكمية التي تحتاجها، وتجيبك الورشة بدقّة.',
                ],
            ],
        ],
        'related' => ['ceremonies', 'packaging'],
        'fields' => [
            ['id' => 'quantite', 'label' => ['fr' => 'Quantité', 'ar' => 'الكمية'], 'type' => 'number', 'ph' => ['fr' => '500', 'ar' => '500']],
            [
                'id' => 'format',
                'label' => ['fr' => 'Format', 'ar' => 'المقاس'],
                'type' => 'select',
                'options' => [
                    ['v' => '85x55', 'l' => ['fr' => '85 × 55 mm', 'ar' => '⁦85 × 55⁩ مم']],
                    ['v' => 'dl', 'l' => ['fr' => 'DL (10 × 21 cm)', 'ar' => 'DL (⁦10 × 21⁩ صم)']],
                    ['v' => 'a6', 'l' => ['fr' => 'A6', 'ar' => 'A6']],
                    ['v' => 'a5', 'l' => ['fr' => 'A5', 'ar' => 'A5']],
                    ['v' => 'a4', 'l' => ['fr' => 'A4', 'ar' => 'A4']],
                    ['v' => 'a3', 'l' => ['fr' => 'A3', 'ar' => 'A3']],
                    ['v' => 'autre', 'l' => ['fr' => 'Autre format', 'ar' => 'مقاس آخر']],
                ],
            ],
            [
                'id' => 'faces',
                'label' => ['fr' => 'Impression', 'ar' => 'الطباعة'],
                'type' => 'select',
                'options' => [['v' => 'recto', 'l' => ['fr' => 'Recto', 'ar' => 'وجه واحد']], ['v' => 'rv', 'l' => ['fr' => 'Recto verso', 'ar' => 'وجهان']]],
            ],
            [
                'id' => 'finition',
                'label' => ['fr' => 'Finition souhaitée', 'ar' => 'التشطيب المطلوب'],
                'type' => 'checks',
                'options' => [
                    ['v' => 'mat', 'l' => ['fr' => 'Mat', 'ar' => 'مطفأ']],
                    ['v' => 'brillant', 'l' => ['fr' => 'Brillant', 'ar' => 'لامع']],
                    ['v' => 'dorure', 'l' => ['fr' => 'Dorure ou relief', 'ar' => 'تذهيب أو بروز']],
                ],
            ],
        ],
        'overrides' => [],
    ],
    'packaging' => [
        'verb' => 'fold',
        'name' => ['fr' => 'Packaging & étiquettes', 'ar' => 'التغليف والملصقات'],
        'intro' => ['fr' => 'De l’étiquette à la présentation complète d’un produit.', 'ar' => 'من الملصق إلى التغليف الكامل للمنتج.'],
        'images' => ['boxes', 'oil', 'bags', 'labels'],
        'services' => [
            [
                'id' => 'etuis',
                'name' => ['fr' => 'Étuis et cartons pliants', 'ar' => 'علب كرتون مطويّة'],
                'text' => ['fr' => 'Le carton plié qui protège le produit et porte son nom en rayon.', 'ar' => 'كرتون يحمي المنتج ويحمل اسمه على الرفّ.'],
                'keywords' => ['box', 'boîte', 'carton', 'emballage', 'étui', 'بواتة', 'تغليف', 'صندوق', 'علب', 'علبة', 'كرتون'],
            ],
            [
                'id' => 'coffrets',
                'name' => ['fr' => 'Coffrets rigides', 'ar' => 'علب صلبة فاخرة'],
                'text' => ['fr' => 'Une boîte solide pour offrir, présenter ou conserver.', 'ar' => 'علب متينة للإهداء أو العرض أو الحفظ.'],
                'keywords' => ['boîte cadeau', 'coffret', 'emballage', 'rigide', 'تغليف', 'علبة صلبة', 'علبة هدية'],
            ],
            [
                'id' => 'etiquettes',
                'name' => ['fr' => 'Étiquettes adhésives et stickers', 'ar' => 'ملصقات ولاصقات'],
                'text' => ['fr' => 'En planche ou en rouleau, pour bocaux, bouteilles, boîtes et colis.', 'ar' => 'في أوراق أو بكرات، للقوارير والبرطمانات والعلب والطرود.'],
                'keywords' => ['autocollant', 'bocal', 'bouteille', 'label', 'rouleau', 'sticker', 'étiquette', 'ايتيكات', 'تيكيت', 'ستيكر', 'ملصق', 'ملصقات'],
            ],
            [
                'id' => 'sachets',
                'name' => ['fr' => 'Sachets et pochettes souples', 'ar' => 'أكياس وأغلفة مرنة'],
                'text' => ['fr' => 'Café, épices, fruits secs : un contenant souple à votre image.', 'ar' => 'للقهوة والتوابل والفواكه الجافة، بهوية علامتك.'],
                'keywords' => ['café', 'doypack', 'emballage', 'sachet', 'épices', 'تغليف', 'ساشي', 'صاشي', 'قهوة', 'كيس'],
            ],
            [
                'id' => 'sacs',
                'name' => ['fr' => 'Sacs boutique imprimés', 'ar' => 'أكياس ورقية للمحلّات'],
                'text' => [
                    'fr' => 'Le sac qui sort de la boutique et continue de parler d’elle dans la rue.',
                    'ar' => 'يخرج من المحلّ مع الزبون، ويواصل التعريف بك.',
                ],
                'keywords' => ['boutique', 'sac', 'sac kraft', 'sac papier', 'shopping', 'اكياس', 'ساك', 'كيس ورقي'],
            ],
            [
                'id' => 'conditionnement',
                'name' => ['fr' => 'Présentation et conditionnement', 'ar' => 'تجهيز وتغليف المنتجات'],
                'text' => ['fr' => 'Une gamme cohérente : étui, étiquette, carton et présentation.', 'ar' => 'علبة وملصق وكرتون وطريقة عرض، في مجموعة متناسقة.'],
                'keywords' => ['boîte', 'conditionnement', 'emballage', 'packaging', 'باكاج', 'تعبئة', 'تغليف', 'علب'],
            ],
        ],
        'finishes' => [
            ['fr' => 'Vernis sélectif', 'ar' => 'ورنيش موضعي'],
            ['fr' => 'Dorure à chaud', 'ar' => 'تذهيب حراري'],
            ['fr' => 'Fenêtre découpée', 'ar' => 'نافذة مقصوصة'],
            ['fr' => 'Étiquette en rouleau', 'ar' => 'ملصق في بكرة'],
            ['fr' => 'Pelliculage mat', 'ar' => 'تغليف مطفأ'],
        ],
        'faq' => [
            [
                'q' => ['fr' => 'Quelles mesures faut-il donner ?', 'ar' => 'ما هي القياسات المطلوبة؟'],
                'a' => [
                    'fr' => 'Longueur, largeur et hauteur du produit lui-même. Si vous avez déjà une boîte qui convient, mesurez-la et envoyez une photo.',
                    'ar' => 'طول المنتج وعرضه وارتفاعه. وإن كانت لديك علبة مناسبة، فقِسها وأرسل صورتها.',
                ],
            ],
            [
                'q' => ['fr' => 'Mon produit est alimentaire, que préciser ?', 'ar' => 'منتجي غذائي، ماذا ينبغي أن أوضّح؟'],
                'a' => [
                    'fr' => 'Dites-le dès le premier message, et précisez si l’emballage touche l’aliment. L’atelier vérifiera avec vous si un matériau adapté est disponible.',
                    'ar' => 'اذكر ذلك منذ البداية، وبيّن إن كان التغليف يلامس المنتج، لتقترح عليك الورشة الخامة المناسبة.',
                ],
            ],
            [
                'q' => ['fr' => 'Peut-on voir la boîte avant la série ?', 'ar' => 'هل يمكن رؤية العلبة قبل طباعة الكمية؟'],
                'a' => [
                    'fr' => 'Oui, demandez une épreuve en volume dans votre devis. Son coût se discute selon le projet.',
                    'ar' => 'نعم، اطلب عيّنة مجسّمة ضمن عرض السعر، وتُحدَّد كلفتها حسب المشروع.',
                ],
            ],
        ],
        'related' => ['papier', 'grand-format'],
        'fields' => [
            [
                'id' => 'dimensions',
                'label' => ['fr' => 'Format fini', 'ar' => 'المقاس النهائي'],
                'type' => 'dims',
                'unit' => ['fr' => 'mm', 'ar' => 'مم'],
                'parts' => [
                    ['id' => 'l', 'label' => ['fr' => 'Longueur', 'ar' => 'الطول']],
                    ['id' => 'w', 'label' => ['fr' => 'Largeur', 'ar' => 'العرض']],
                    ['id' => 'h', 'label' => ['fr' => 'Hauteur', 'ar' => 'الارتفاع']],
                ],
            ],
            [
                'id' => 'contenu',
                'label' => ['fr' => 'Contenu ou volume', 'ar' => 'المحتوى أو الحجم'],
                'type' => 'text',
                'ph' => ['fr' => 'bocal de 280 g', 'ar' => 'برطمان 280 غ'],
            ],
            ['id' => 'quantite', 'label' => ['fr' => 'Quantité par lot', 'ar' => 'كمية الدفعة'], 'type' => 'number', 'ph' => ['fr' => '500', 'ar' => '500']],
            [
                'id' => 'finition',
                'label' => ['fr' => 'Finition souhaitée', 'ar' => 'التشطيب المطلوب'],
                'type' => 'checks',
                'options' => [
                    ['v' => 'mat', 'l' => ['fr' => 'Mat', 'ar' => 'مطفأ']],
                    ['v' => 'brillant', 'l' => ['fr' => 'Brillant', 'ar' => 'لامع']],
                    ['v' => 'dorure', 'l' => ['fr' => 'Dorure', 'ar' => 'تذهيب']],
                    ['v' => 'fenetre', 'l' => ['fr' => 'Fenêtre', 'ar' => 'نافذة']],
                ],
            ],
        ],
        'overrides' => [
            'etiquettes' => [
                [
                    'id' => 'dimensions',
                    'label' => ['fr' => 'Taille de l’étiquette', 'ar' => 'مقاس الملصق'],
                    'type' => 'dims',
                    'unit' => ['fr' => 'mm', 'ar' => 'مم'],
                    'parts' => [['id' => 'l', 'label' => ['fr' => 'Largeur', 'ar' => 'العرض']], ['id' => 'h', 'label' => ['fr' => 'Hauteur', 'ar' => 'الارتفاع']]],
                ],
                [
                    'id' => 'contenu',
                    'label' => ['fr' => 'Posée sur', 'ar' => 'توضع على'],
                    'type' => 'text',
                    'ph' => ['fr' => 'bocal en verre', 'ar' => 'برطمان زجاجي'],
                ],
                ['id' => 'quantite', 'label' => ['fr' => 'Quantité', 'ar' => 'الكمية'], 'type' => 'number', 'ph' => ['fr' => '500', 'ar' => '500']],
                [
                    'id' => 'presentation',
                    'label' => ['fr' => 'Présentation', 'ar' => 'طريقة التسليم'],
                    'type' => 'select',
                    'options' => [
                        ['v' => 'rouleau', 'l' => ['fr' => 'En rouleau', 'ar' => 'في بكرة']],
                        ['v' => 'planche', 'l' => ['fr' => 'En planche', 'ar' => 'في أوراق']],
                        ['v' => 'unite', 'l' => ['fr' => 'À l’unité', 'ar' => 'بالقطعة']],
                    ],
                ],
            ],
        ],
    ],
    'textile' => [
        'verb' => 'wear',
        'name' => ['fr' => 'Textile personnalisé', 'ar' => 'طباعة على الملابس'],
        'intro' => ['fr' => 'Supports et marquages pour équipes, associations et marques.', 'ar' => 'طباعة على الملابس للفرق والجمعيات والعلامات.'],
        'images' => ['tee', 'tote'],
        'services' => [
            [
                'id' => 'tshirts-dtf',
                'name' => ['fr' => 'T-shirts et marquage DTF', 'ar' => 'قمصان بطباعة DTF'],
                'text' => ['fr' => 'Pour une équipe, une course, une association ou une collection.', 'ar' => 'لفريق عمل، أو جمعية، أو تظاهرة، أو مجموعة خاصّة.'],
                'keywords' => ['DTF', 'maillot', 't-shirt', 'tenue', 'tshirt', 'vêtement', 'تي شيرت', 'تيشرت', 'قميص', 'لبسة', 'مريول'],
            ],
            [
                'id' => 'casquettes-hoodies',
                'name' => ['fr' => 'Casquettes et hoodies', 'ar' => 'قبّعات وهوديز'],
                'text' => ['fr' => 'Des pièces à porter longtemps, marquées au bon endroit.', 'ar' => 'قطع تُلبس طويلًا، بعلامة في مكانها الصحيح.'],
                'keywords' => ['bonnet', 'broderie', 'casquette', 'hoodie', 'sweat', 'تطريز', 'قبعة', 'كاسكيت', 'هودي'],
            ],
            [
                'id' => 'totes-serigraphie',
                'name' => ['fr' => 'Sacs textiles et sérigraphie', 'ar' => 'حقائب قماش وسيريغرافيا'],
                'text' => ['fr' => 'Le motif posé sur la toile, en une ou plusieurs couleurs.', 'ar' => 'رسم مطبوع على القماش، بلون واحد أو أكثر.'],
                'keywords' => ['cabas', 'sac toile', 'sérigraphie', 'tote', 'tote bag', 'ساك قماش', 'سيريغرافيا', 'قماش'],
            ],
        ],
        'finishes' => [
            ['fr' => 'Transfert DTF', 'ar' => 'طباعة DTF'],
            ['fr' => 'Sérigraphie', 'ar' => 'سيريغرافيا'],
            ['fr' => 'Broderie', 'ar' => 'تطريز'],
            ['fr' => 'Marquage cœur ou dos', 'ar' => 'طباعة على الصدر أو الظهر'],
        ],
        'faq' => [
            [
                'q' => ['fr' => 'Je peux apporter mes propres t-shirts ?', 'ar' => 'هل يمكنني إحضار القمصان بنفسي؟'],
                'a' => [
                    'fr' => 'Dites-le dans la demande, avec la matière et la couleur. L’atelier vous confirme si le marquage convient.',
                    'ar' => 'اذكر ذلك في الطلب مع نوع القماش ولونه، وتؤكّد لك الورشة إمكانية الطباعة.',
                ],
            ],
            [
                'q' => ['fr' => 'Quel fichier envoyer ?', 'ar' => 'أي ملف أرسل؟'],
                'a' => [
                    'fr' => 'Un logo vectoriel est idéal. Sinon, un PNG de grande taille sur fond transparent.',
                    'ar' => 'الأفضل شعار بصيغة متّجهة (AI أو PDF أو SVG)، أو صورة PNG كبيرة بخلفية شفّافة.',
                ],
            ],
            [
                'q' => ['fr' => 'Comment donner les tailles ?', 'ar' => 'كيف أرسل المقاسات؟'],
                'a' => ['fr' => 'Une ligne suffit : 5 S, 12 M, 8 L.', 'ar' => 'سطر واحد يكفي: 5 S، و12 M، و8 L.'],
            ],
        ],
        'related' => ['cadeaux', 'grand-format'],
        'fields' => [
            ['id' => 'quantite', 'label' => ['fr' => 'Nombre de pièces', 'ar' => 'عدد القطع'], 'type' => 'number', 'ph' => ['fr' => '500', 'ar' => '500']],
            [
                'id' => 'tailles',
                'label' => ['fr' => 'Tailles', 'ar' => 'المقاسات'],
                'type' => 'text',
                'ph' => ['fr' => '5 S, 12 M, 8 L', 'ar' => '⁦5 S، 12 M، 8 L⁩'],
            ],
            [
                'id' => 'couleur',
                'label' => ['fr' => 'Couleur du textile', 'ar' => 'لون القماش'],
                'type' => 'text',
                'ph' => ['fr' => 'bleu marine', 'ar' => 'أزرق داكن'],
            ],
            [
                'id' => 'zones',
                'label' => ['fr' => 'Où marquer ?', 'ar' => 'مكان الطباعة'],
                'short' => ['fr' => 'Marquage', 'ar' => 'مكان الطباعة'],
                'type' => 'checks',
                'options' => [
                    ['v' => 'coeur', 'l' => ['fr' => 'Cœur', 'ar' => 'الصدر']],
                    ['v' => 'dos', 'l' => ['fr' => 'Dos', 'ar' => 'الظهر']],
                    ['v' => 'manche', 'l' => ['fr' => 'Manche', 'ar' => 'الكم']],
                ],
            ],
            [
                'id' => 'fourniture',
                'label' => ['fr' => 'Textile', 'ar' => 'القماش'],
                'type' => 'select',
                'options' => [
                    ['v' => 'raef', 'l' => ['fr' => 'À fournir par l’atelier', 'ar' => 'توفّره الورشة']],
                    ['v' => 'moi', 'l' => ['fr' => 'Je l’apporte', 'ar' => 'أحضره معي']],
                ],
            ],
        ],
        'overrides' => [],
    ],
    'cadeaux' => [
        'verb' => 'gift',
        'name' => ['fr' => 'Objets & trophées', 'ar' => 'الهدايا والدروع'],
        'intro' => ['fr' => 'Sélections à personnaliser pour remercier ou récompenser.', 'ar' => 'هدايا ودروع تحمل الاسم والمناسبة.'],
        'images' => ['gift', 'mugs', 'trophy'],
        'services' => [
            [
                'id' => 'mugs-gourdes',
                'name' => ['fr' => 'Mugs et gourdes personnalisés', 'ar' => 'أكواب وقوارير مخصّصة'],
                'text' => ['fr' => 'Un objet utilisé chaque jour, avec un logo ou un prénom.', 'ar' => 'قطعة تُستعمل كلّ يوم، بشعار أو باسم.'],
                'keywords' => ['bouteille', 'gourde', 'mug', 'tasse', 'thermos', 'قارورة', 'قرعة', 'كاس', 'كوب', 'ماق'],
            ],
            [
                'id' => 'trophees',
                'name' => ['fr' => 'Trophées et plaques', 'ar' => 'دروع ولوحات تكريم'],
                'text' => ['fr' => 'Une plaque, un nom, une date pour marquer le moment.', 'ar' => 'اسم وتاريخ ومناسبة، في قطعة تبقى.'],
                'keywords' => ['coupe', 'médaille', 'plaque', 'récompense', 'trophée', 'تروفي', 'تكريم', 'تكريمات', 'درع', 'كاس'],
            ],
            [
                'id' => 'goodies-pro',
                'name' => ['fr' => 'Goodies et coffrets d’entreprise', 'ar' => 'هدايا وعلب للمؤسسات'],
                'text' => ['fr' => 'Carnet, stylo et coffret d’accueil pour une équipe ou un client.', 'ar' => 'دفتر وقلم وعلبة أنيقة، لفريقك أو لزبائنك.'],
                'keywords' => ['agenda', 'cadeau entreprise', 'carnet', 'coffret', 'goodies', 'stylo', 'ستيلو', 'كادو', 'هدايا', 'هدية'],
            ],
        ],
        'finishes' => [
            ['fr' => 'Impression UV', 'ar' => 'طباعة UV'],
            ['fr' => 'Gravure', 'ar' => 'نقش'],
            ['fr' => 'Coffret assorti', 'ar' => 'علبة متناسقة'],
            ['fr' => 'Nom individuel', 'ar' => 'اسم لكل شخص'],
        ],
        'faq' => [
            [
                'q' => ['fr' => 'Peut-on mettre un nom différent sur chaque objet ?', 'ar' => 'هل يمكن كتابة اسم مختلف على كلّ قطعة؟'],
                'a' => [
                    'fr' => 'Demandez-le dans le devis et préparez la liste des noms. La faisabilité dépend de l’objet choisi.',
                    'ar' => 'نعم في أغلب القطع. أرفق قائمة الأسماء بالطلب، ونؤكّد لك الإمكانية.',
                ],
            ],
            [
                'q' => ['fr' => 'Les objets présentés sont-ils en stock ?', 'ar' => 'ما هي القطع المتوفّرة؟'],
                'a' => [
                    'fr' => 'La sélection change régulièrement. Décrivez ce que vous cherchez, l’atelier vous propose les pièces disponibles avec le devis.',
                    'ar' => 'تتجدّد القطع باستمرار. صف لنا ما تبحث عنه، ونقترح عليك المتوفّر مع عرض السعر.',
                ],
            ],
            [
                'q' => ['fr' => 'Quel texte prévoir pour un trophée ?', 'ar' => 'ماذا نكتب على الدرع؟'],
                'a' => [
                    'fr' => 'Le nom, la raison et la date. Trois lignes courtes se lisent mieux que cinq.',
                    'ar' => 'الاسم والمناسبة والتاريخ. ثلاثة أسطر قصيرة أبلغ من خمسة.',
                ],
            ],
        ],
        'related' => ['textile', 'ceremonies'],
        'fields' => [
            ['id' => 'quantite', 'label' => ['fr' => 'Quantité', 'ar' => 'الكمية'], 'type' => 'number', 'ph' => ['fr' => '500', 'ar' => '500']],
            [
                'id' => 'texte',
                'label' => ['fr' => 'Texte ou nom à inscrire', 'ar' => 'النص أو الاسم المطلوب'],
                'type' => 'text',
                'ph' => ['fr' => 'Prix de l’équipe 2027', 'ar' => 'جائزة الفريق 2027'],
            ],
            ['id' => 'evenement', 'label' => ['fr' => 'Date de remise', 'ar' => 'تاريخ التسليم للمكرّمين'], 'type' => 'date'],
        ],
        'overrides' => [],
    ],
    'signaletique' => [
        'verb' => 'shade',
        'name' => ['fr' => 'Façades & stores bannes', 'ar' => 'الواجهات ومظلّات المحلات'],
        'intro' => ['fr' => 'Habillage de vitrines, signalétique et stores tenant compte du lieu.', 'ar' => 'لافتات وواجهات ومظلّات تُصمَّم على قياس المكان.'],
        'images' => ['store', 'night', 'plaque'],
        'services' => [
            [
                'id' => 'stores-bannes',
                'name' => ['fr' => 'Stores bannes sur mesure', 'ar' => 'مظلّات محلات حسب القياس'],
                'text' => ['fr' => 'De l’ombre sur le trottoir et votre nom sur le lambrequin.', 'ar' => 'ظلّ على الرصيف، واسمك على حافة القماش.'],
                'keywords' => ['auvent', 'banne', 'marquise', 'parasol', 'store', 'tente', 'باش', 'تندة', 'تيندة', 'ستور', 'مظلة'],
            ],
            [
                'id' => 'vitrines',
                'name' => ['fr' => 'Vitrophanie et vinyle', 'ar' => 'تغليف واجهات زجاجية وفينيل'],
                'text' => ['fr' => 'Lettrage, dépoli ou visuel plein cadre posé sur le verre.', 'ar' => 'كتابة أو فينيل ضبابي أو صورة كاملة على الزجاج.'],
                'keywords' => ['dépoli', 'film', 'lettrage', 'vinyle', 'vitre', 'vitrine', 'vitrophanie', 'زجاج', 'ستيكر واجهة', 'فينيل', 'واجهة محل'],
            ],
            [
                'id' => 'enseignes',
                'name' => ['fr' => 'Enseignes et supports rétroéclairés', 'ar' => 'لافتات وإضاءة خلفية'],
                'text' => ['fr' => 'Un nom lisible le jour, et éclairé la nuit.', 'ar' => 'اسم مقروء في النهار ومضيء في الليل.'],
                'keywords' => ['backlight', 'caisson', 'enseigne', 'enseigne lumineuse', 'led', 'néon', 'panneau lumineux', 'انسان', 'اينسان', 'لافتة مضيئة', 'مضيئة', 'واجهة'],
            ],
            [
                'id' => 'panneaux-rigides',
                'name' => ['fr' => 'Panneaux rigides et signalétique', 'ar' => 'ألواح صلبة ولافتات إرشاد'],
                'text' => ['fr' => 'Plaques, flèches et panneaux pour orienter et identifier.', 'ar' => 'لوحات وأسهم تعرّف بالمكان وترشد الزائر.'],
                'keywords' => ['aluminium', 'dibond', 'enseigne', 'forex', 'plaque', 'plexi', 'pvc', 'إرشاد', 'بلاكة', 'بلكسي', 'لوحات', 'لوحة'],
            ],
        ],
        'finishes' => [
            ['fr' => 'Lambrequin imprimé', 'ar' => 'حافة مطبوعة'],
            ['fr' => 'Toile rayée ou unie', 'ar' => 'قماش مخطّط أو بلون واحد'],
            ['fr' => 'Vinyle dépoli', 'ar' => 'فينيل ضبابي'],
            ['fr' => 'Lettrage découpé', 'ar' => 'حروف مقصوصة'],
            ['fr' => 'Éclairage par l’arrière', 'ar' => 'إضاءة خلفية'],
        ],
        'faq' => [
            [
                'q' => ['fr' => 'Comment mesurer pour un store ?', 'ar' => 'كيف تُؤخذ قياسات المظلّة؟'],
                'a' => [
                    'fr' => 'Prenez la largeur de la façade à couvrir et l’avancée souhaitée sur le trottoir. Ajoutez une photo de face. Les mesures définitives se prennent sur place.',
                    'ar' => 'أرسل عرض الواجهة والبروز المطلوب مع صورة أمامية. أمّا القياسات النهائية فتُؤخذ في المكان.',
                ],
            ],
            [
                'q' => ['fr' => 'La pose est-elle comprise ?', 'ar' => 'هل يشمل السعر التركيب؟'],
                'a' => [
                    'fr' => 'Indiquez le lieu et la hauteur. La pose et ses conditions se confirment sur devis.',
                    'ar' => 'اذكر المكان والارتفاع، ونوضّح لك التركيب وشروطه في عرض السعر.',
                ],
            ],
            [
                'q' => ['fr' => 'Faut-il une autorisation ?', 'ar' => 'هل يلزم ترخيص؟'],
                'a' => [
                    'fr' => 'Renseignez-vous auprès de votre municipalité avant une enseigne ou un store sur la voie publique.',
                    'ar' => 'يُستحسن الاستفسار لدى البلدية قبل تركيب لافتة أو مظلّة مطلّة على الطريق العام.',
                ],
            ],
        ],
        'related' => ['grand-format', 'vehicules'],
        'fields' => [
            [
                'id' => 'dimensions',
                'label' => ['fr' => 'Dimensions', 'ar' => 'القياسات'],
                'type' => 'dims',
                'unit' => ['fr' => 'm', 'ar' => 'م'],
                'parts' => [['id' => 'l', 'label' => ['fr' => 'Largeur', 'ar' => 'العرض']], ['id' => 'h', 'label' => ['fr' => 'Hauteur', 'ar' => 'الارتفاع']]],
            ],
            [
                'id' => 'facade',
                'label' => ['fr' => 'Type de façade', 'ar' => 'نوع الواجهة'],
                'type' => 'select',
                'options' => [
                    ['v' => 'boutique', 'l' => ['fr' => 'Boutique sur rue', 'ar' => 'محلّ على الشارع']],
                    ['v' => 'resto', 'l' => ['fr' => 'Café ou restaurant', 'ar' => 'مقهى أو مطعم']],
                    ['v' => 'bureau', 'l' => ['fr' => 'Bureau', 'ar' => 'مكتب']],
                    ['v' => 'autre', 'l' => ['fr' => 'Autre', 'ar' => 'غير ذلك']],
                ],
            ],
            [
                'id' => 'pose',
                'label' => ['fr' => 'Pose', 'ar' => 'التركيب'],
                'type' => 'select',
                'options' => [
                    ['v' => 'oui', 'l' => ['fr' => 'À chiffrer avec la pose', 'ar' => 'السعر مع التركيب']],
                    ['v' => 'non', 'l' => ['fr' => 'Impression seule', 'ar' => 'الطباعة فقط']],
                ],
            ],
            [
                'id' => 'ville',
                'label' => ['fr' => 'Ville ou quartier', 'ar' => 'المدينة أو الحي'],
                'type' => 'text',
                'ph' => ['fr' => 'Sahloul', 'ar' => 'سهلول'],
            ],
        ],
        'overrides' => [
            'stores-bannes' => [
                [
                    'id' => 'dimensions',
                    'label' => ['fr' => 'Store', 'ar' => 'المظلّة'],
                    'type' => 'dims',
                    'unit' => ['fr' => 'm', 'ar' => 'م'],
                    'parts' => [['id' => 'l', 'label' => ['fr' => 'Largeur', 'ar' => 'العرض']], ['id' => 'a', 'label' => ['fr' => 'Avancée', 'ar' => 'البروز فوق الرصيف']]],
                ],
                [
                    'id' => 'facade',
                    'label' => ['fr' => 'Type de façade', 'ar' => 'نوع الواجهة'],
                    'type' => 'select',
                    'options' => [
                        ['v' => 'boutique', 'l' => ['fr' => 'Boutique sur rue', 'ar' => 'محلّ على الشارع']],
                        ['v' => 'resto', 'l' => ['fr' => 'Café ou restaurant', 'ar' => 'مقهى أو مطعم']],
                        ['v' => 'bureau', 'l' => ['fr' => 'Bureau', 'ar' => 'مكتب']],
                        ['v' => 'autre', 'l' => ['fr' => 'Autre', 'ar' => 'غير ذلك']],
                    ],
                ],
                [
                    'id' => 'pose',
                    'label' => ['fr' => 'Pose', 'ar' => 'التركيب'],
                    'type' => 'select',
                    'options' => [
                        ['v' => 'oui', 'l' => ['fr' => 'À chiffrer avec la pose', 'ar' => 'السعر مع التركيب']],
                        ['v' => 'non', 'l' => ['fr' => 'Impression seule', 'ar' => 'الطباعة فقط']],
                    ],
                ],
                [
                    'id' => 'ville',
                    'label' => ['fr' => 'Ville ou quartier', 'ar' => 'المدينة أو الحي'],
                    'type' => 'text',
                    'ph' => ['fr' => 'Sahloul', 'ar' => 'سهلول'],
                ],
            ],
        ],
    ],
    'vehicules' => [
        'verb' => 'wrap',
        'name' => ['fr' => 'Véhicules & flottes', 'ar' => 'تغليف المركبات والأساطيل'],
        'intro' => ['fr' => 'Marquage visuel à l’échelle d’une voiture, d’un utilitaire ou d’un camion.', 'ar' => 'هوية بصرية للسيارة والعربة النفعية والشاحنة.'],
        'images' => ['vehicle'],
        'services' => [
            [
                'id' => 'voitures',
                'name' => ['fr' => 'Marquage et covering voiture', 'ar' => 'تغليف وطباعة للسيارات'],
                'text' => ['fr' => 'Un logo sur la portière ou un habillage complet.', 'ar' => 'شعار على الباب أو تغليف كامل للسيارة.'],
                'keywords' => ['auto', 'covering', 'flocage', 'lettrage voiture', 'voiture', 'wrapping', 'تغليف سيارة', 'سيارات', 'سيارة', 'كرهبة', 'كوفرينغ'],
            ],
            [
                'id' => 'utilitaires',
                'name' => ['fr' => 'Utilitaires et fourgons', 'ar' => 'تغليف العربات النفعية'],
                'text' => ['fr' => 'Vos tournées deviennent votre affichage.', 'ar' => 'كلّ جولة توزيع تصبح ظهورًا لعلامتك.'],
                'keywords' => ['camionnette', 'fourgon', 'lettrage', 'partner', 'utilitaire', 'van', 'عربة', 'فان', 'كاميونات', 'كميونة'],
            ],
            [
                'id' => 'camions-flottes',
                'name' => ['fr' => 'Camions et flottes', 'ar' => 'شاحنات وأساطيل مركبات'],
                'text' => [
                    'fr' => 'Une même charte sur plusieurs véhicules, du flanc aux portes arrière.',
                    'ar' => 'هوية واحدة على كامل الأسطول، من الجوانب إلى الأبواب الخلفية.',
                ],
                'keywords' => ['camion', 'flotte', 'lettrage', 'poids lourd', 'semi', 'truck', 'اسطول', 'شاحنات', 'شاحنة', 'كميون'],
            ],
        ],
        'finishes' => [
            ['fr' => 'Lettrage simple', 'ar' => 'كتابة بسيطة'],
            ['fr' => 'Habillage partiel', 'ar' => 'تغليف جزئي'],
            ['fr' => 'Covering complet', 'ar' => 'تغليف كامل'],
            ['fr' => 'Vitres microperforées', 'ar' => 'فينيل مثقّب للزجاج'],
            ['fr' => 'Portes arrière', 'ar' => 'الأبواب الخلفية'],
        ],
        'faq' => [
            [
                'q' => ['fr' => 'Que faut-il envoyer pour commencer ?', 'ar' => 'ماذا أرسل في البداية؟'],
                'a' => [
                    'fr' => 'Le modèle, l’année et une photo de chaque côté. Pour une flotte, le nombre de véhicules par modèle.',
                    'ar' => 'الطراز والسنة وصورة لكلّ جانب. وللأسطول، عدد المركبات من كلّ طراز.',
                ],
            ],
            [
                'q' => ['fr' => 'Peut-on habiller seulement les portières ?', 'ar' => 'هل يمكن تغليف الأبواب فقط؟'],
                'a' => ['fr' => 'Oui, choisissez « Portières » dans les surfaces du devis.', 'ar' => 'نعم، اختر «الأبواب» ضمن المساحات في الطلب.'],
            ],
            [
                'q' => ['fr' => 'Dans quel état doit être la carrosserie ?', 'ar' => 'كيف ينبغي أن تكون حالة الهيكل؟'],
                'a' => [
                    'fr' => 'Signalez les rayures, la rouille et les anciens adhésifs. L’atelier vous dira ce qu’il faut reprendre avant la pose.',
                    'ar' => 'أعلمنا بالخدوش والصدأ والملصقات القديمة، ونخبرك بما يحتاج إلى إصلاح قبل التركيب.',
                ],
            ],
        ],
        'related' => ['signaletique', 'grand-format'],
        'fields' => [
            [
                'id' => 'modele',
                'label' => ['fr' => 'Modèle et année', 'ar' => 'الموديل والسنة'],
                'type' => 'text',
                'ph' => ['fr' => 'fourgon 2021', 'ar' => 'فان 2021'],
            ],
            ['id' => 'nombre', 'label' => ['fr' => 'Nombre de véhicules', 'ar' => 'عدد المركبات'], 'type' => 'number', 'ph' => ['fr' => '3', 'ar' => '3']],
            [
                'id' => 'surfaces',
                'label' => ['fr' => 'Surfaces à couvrir', 'ar' => 'المساحات المطلوبة'],
                'type' => 'checks',
                'options' => [
                    ['v' => 'portieres', 'l' => ['fr' => 'Portières', 'ar' => 'الأبواب']],
                    ['v' => 'flancs', 'l' => ['fr' => 'Flancs', 'ar' => 'الجوانب']],
                    ['v' => 'arriere', 'l' => ['fr' => 'Arrière', 'ar' => 'الخلف']],
                    ['v' => 'vitres', 'l' => ['fr' => 'Vitres', 'ar' => 'الزجاج']],
                    ['v' => 'complet', 'l' => ['fr' => 'Covering complet', 'ar' => 'تغليف كامل']],
                ],
            ],
        ],
        'overrides' => [],
    ],
    'grand-format' => [
        'verb' => 'unroll',
        'name' => ['fr' => 'Grand format & PLV', 'ar' => 'الطباعة الكبيرة ووسائل العرض'],
        'intro' => ['fr' => 'Bâches, roll-ups et structures imprimées pour se faire voir.', 'ar' => 'لافتات وحوامل ومعلّقات تُقرأ من بعيد.'],
        'images' => ['rolls', 'posters'],
        'services' => [
            [
                'id' => 'rollups',
                'name' => ['fr' => 'Roll-ups', 'ar' => 'رول أب'],
                'text' => ['fr' => 'Debout en quelques secondes, à l’accueil, en salon ou en réunion.', 'ar' => 'يُنصب في ثوانٍ، في الاستقبال أو المعرض أو قاعة الاجتماع.'],
                'keywords' => ['enrouleur', 'kakemono', 'kakémono', 'roll-up', 'rollup', 'رول أب', 'رولاب'],
            ],
            [
                'id' => 'drapeaux',
                'name' => ['fr' => 'Drapeaux publicitaires', 'ar' => 'أعلام إشهارية'],
                'text' => ['fr' => 'Du mouvement et de la hauteur devant une boutique ou sur une plage.', 'ar' => 'حركة وارتفاع، أمام محلّ أو على الشاطئ.'],
                'keywords' => ['beachflag', 'flag', 'oriflamme', 'voile', 'درابو', 'راية', 'علم'],
            ],
            [
                'id' => 'baches-affiches',
                'name' => ['fr' => 'Bâches et affiches grand format', 'ar' => 'لافتات وملصقات كبيرة'],
                'text' => ['fr' => 'Une lecture de loin, sur une clôture, une façade ou un mur.', 'ar' => 'رسالة تُقرأ من بعيد، على سياج أو واجهة أو جدار.'],
                'keywords' => ['affiche', 'banderole', 'bâche', 'panneau', 'poster', 'افيش', 'باش', 'بانر', 'بوستر', 'لافتة', 'معلقة'],
            ],
            [
                'id' => 'plv-studio',
                'name' => ['fr' => 'PLV et stands événementiels', 'ar' => 'حوامل عرض وأجنحة'],
                'text' => ['fr' => 'Présentoirs, comptoirs et murs imprimés pour un lancement.', 'ar' => 'حوامل وطاولات وجدران مطبوعة، لإطلاق منتج أو جناح عرض.'],
                'keywords' => ['comptoir', 'plv', 'présentoir', 'salon', 'stand', 'événement', 'جناح', 'ستاند', 'عرض'],
            ],
        ],
        'finishes' => [
            ['fr' => 'Œillets', 'ar' => 'حلقات تثبيت'],
            ['fr' => 'Ourlet renforcé', 'ar' => 'حافة مقوّاة'],
            ['fr' => 'Fourreau', 'ar' => 'جيب للتعليق'],
            ['fr' => 'Mesh pour le vent', 'ar' => 'قماش مثقّب للريح'],
            ['fr' => 'Structure fournie ou non', 'ar' => 'مع الحامل أو بدونه'],
        ],
        'faq' => [
            [
                'q' => ['fr' => 'Intérieur ou extérieur, ça change quoi ?', 'ar' => 'ما الفرق بين الداخلي والخارجي؟'],
                'a' => [
                    'fr' => 'Le support, l’encre et la fixation. Précisez le soleil, le vent et la durée d’affichage.',
                    'ar' => 'الخامة والحبر وطريقة التثبيت. اذكر التعرّض للشمس والريح ومدّة العرض.',
                ],
            ],
            [
                'q' => ['fr' => 'Ma photo est-elle assez grande ?', 'ar' => 'هل حجم صورتي كافٍ؟'],
                'a' => [
                    'fr' => 'Plus on regarde de loin, moins il faut de pixels. Envoyez le fichier avec le format souhaité, nous le vérifions avant l’impression.',
                    'ar' => 'كلّما ابتعد الناظر قلّت الدقّة المطلوبة. أرسل الملف مع المقاس، ونتحقّق منه قبل الطباعة.',
                ],
            ],
            [
                'q' => ['fr' => 'Peut-on changer le visuel d’un roll-up ?', 'ar' => 'هل يمكن تغيير صورة الرول أب؟'],
                'a' => ['fr' => 'Posez la question avec une photo de la structure et la largeur de la toile.', 'ar' => 'غالبًا نعم. أرسل صورة الحامل وعرض اللافتة لنتأكّد.'],
            ],
        ],
        'related' => ['signaletique', 'textile'],
        'fields' => [
            [
                'id' => 'dimensions',
                'label' => ['fr' => 'Dimensions', 'ar' => 'القياسات'],
                'type' => 'dims',
                'unit' => ['fr' => 'cm', 'ar' => 'صم'],
                'parts' => [['id' => 'l', 'label' => ['fr' => 'Largeur', 'ar' => 'العرض']], ['id' => 'h', 'label' => ['fr' => 'Hauteur', 'ar' => 'الارتفاع']]],
            ],
            ['id' => 'quantite', 'label' => ['fr' => 'Quantité', 'ar' => 'الكمية'], 'type' => 'number', 'ph' => ['fr' => '500', 'ar' => '500']],
            [
                'id' => 'lieu',
                'label' => ['fr' => 'Emplacement', 'ar' => 'مكان العرض'],
                'type' => 'select',
                'options' => [
                    ['v' => 'int', 'l' => ['fr' => 'Intérieur', 'ar' => 'داخلي']],
                    ['v' => 'ext', 'l' => ['fr' => 'Extérieur', 'ar' => 'خارجي']],
                    ['v' => 'mer', 'l' => ['fr' => 'Extérieur, bord de mer', 'ar' => 'خارجي قرب البحر']],
                ],
            ],
            [
                'id' => 'finition',
                'label' => ['fr' => 'Finition souhaitée', 'ar' => 'التشطيب المطلوب'],
                'type' => 'checks',
                'options' => [
                    ['v' => 'oeillets', 'l' => ['fr' => 'Œillets', 'ar' => 'حلقات تثبيت']],
                    ['v' => 'ourlet', 'l' => ['fr' => 'Ourlet', 'ar' => 'حافة مقوّاة']],
                    ['v' => 'structure', 'l' => ['fr' => 'Avec structure', 'ar' => 'مع حامل']],
                ],
            ],
        ],
        'overrides' => [],
    ],
    'ceremonies' => [
        'verb' => 'invite',
        'name' => ['fr' => 'Mariages & événements', 'ar' => 'الأفراح والمناسبات'],
        'intro' => ['fr' => 'Invitations, papeterie et supports pour le jour J.', 'ar' => 'دعوات ومطبوعات ولافتات تليق باليوم الموعود.'],
        'images' => ['invite', 'table', 'welcome'],
        'services' => [
            [
                'id' => 'faire-part',
                'name' => ['fr' => 'Faire-part et invitations', 'ar' => 'دعوات أفراح ومناسبات'],
                'text' => ['fr' => 'Papier, encre, enveloppe et mot juste pour annoncer la date.', 'ar' => 'ورق وحبر وظرف، وكلمة في مكانها.'],
                'keywords' => [
                    'cartes mariage',
                    'faire-part',
                    'fiançailles',
                    'invitation',
                    'mariage',
                    'استدعاء',
                    'استدعاءات',
                    'خطوبة',
                    'دعوات',
                    'دعوات عرس',
                    'دعوة',
                    'عرس',
                    'فارپار',
                ],
            ],
            [
                'id' => 'menus',
                'name' => ['fr' => 'Menus et marque-places', 'ar' => 'قوائم وبطاقات الضيوف'],
                'text' => ['fr' => 'Menus, marque-places et plans de table assortis à l’invitation.', 'ar' => 'قوائم طعام وبطاقات أسماء ومخطّط طاولات، متناسقة مع الدعوة.'],
                'keywords' => ['carte de restaurant', 'marque-place', 'menu', 'restaurant', 'ضيوف', 'قائمة', 'منيو', 'مينو'],
            ],
            [
                'id' => 'panneaux',
                'name' => ['fr' => 'Panneaux de bienvenue', 'ar' => 'لافتات ترحيب للأفراح'],
                'text' => ['fr' => 'Le premier mot que lisent vos invités en arrivant.', 'ar' => 'أوّل ما يقرؤه ضيوفك عند الوصول.'],
                'keywords' => ['bienvenue', 'panneau', 'plan de table', 'welcome', 'بانو', 'ترحيب'],
            ],
            [
                'id' => 'cadeaux-invites',
                'name' => ['fr' => 'Boîtes pour cadeaux d’invités', 'ar' => 'علب هدايا الضيوف'],
                'text' => ['fr' => 'De petites boîtes à vos prénoms pour les dragées et les souvenirs.', 'ar' => 'علب صغيرة تحمل اسميكما، للملبّس والتذكارات.'],
                'keywords' => ['boîte dragées', 'dragées', 'mariage', 'souvenir', 'بواتات', 'حلوى', 'عرس', 'ملبس', 'هدية'],
            ],
        ],
        'finishes' => [
            ['fr' => 'Papier coton', 'ar' => 'ورق قطني'],
            ['fr' => 'Bords irréguliers', 'ar' => 'حواف غير منتظمة'],
            ['fr' => 'Dorure', 'ar' => 'تذهيب'],
            ['fr' => 'Cachet de cire', 'ar' => 'ختم شمع'],
            ['fr' => 'Ruban et enveloppe', 'ar' => 'شريط وظرف'],
        ],
        'faq' => [
            [
                'q' => ['fr' => 'Le texte peut-il être en arabe et en français ?', 'ar' => 'هل يمكن كتابة النصّ بالعربية والفرنسية؟'],
                'a' => [
                    'fr' => 'Oui, prévoyez les deux versions du texte et l’ordre dans lequel vous souhaitez les lire.',
                    'ar' => 'نعم. أرسل النصّ باللغتين والترتيب الذي تفضّله.',
                ],
            ],
            [
                'q' => ['fr' => 'Quand faut-il s’y prendre ?', 'ar' => 'متى أبدأ التحضير؟'],
                'a' => [
                    'fr' => 'Écrivez dès que la date et le lieu sont fixés. Le calendrier se confirme avec l’atelier.',
                    'ar' => 'حالما يتحدّد التاريخ والمكان. ونتّفق معك على موعد التسليم.',
                ],
            ],
            [
                'q' => ['fr' => 'Peut-on assortir invitation, menu et panneau ?', 'ar' => 'هل يمكن تنسيق الدعوة والقائمة واللافتة؟'],
                'a' => [
                    'fr' => 'Oui, décrivez l’ensemble dans une seule demande pour garder le même papier et les mêmes motifs.',
                    'ar' => 'نعم. اجمعها في طلب واحد، لنحافظ على الورق والزخارف نفسها.',
                ],
            ],
        ],
        'related' => ['papier', 'cadeaux'],
        'fields' => [
            ['id' => 'quantite', 'label' => ['fr' => 'Nombre d’exemplaires', 'ar' => 'عدد النسخ'], 'type' => 'number', 'ph' => ['fr' => '500', 'ar' => '500']],
            ['id' => 'evenement', 'label' => ['fr' => 'Date de l’événement', 'ar' => 'تاريخ المناسبة'], 'type' => 'date'],
            [
                'id' => 'langue',
                'label' => ['fr' => 'Langue du texte', 'ar' => 'لغة النص'],
                'type' => 'select',
                'options' => [
                    ['v' => 'ar', 'l' => ['fr' => 'Arabe', 'ar' => 'العربية']],
                    ['v' => 'fr', 'l' => ['fr' => 'Français', 'ar' => 'الفرنسية']],
                    ['v' => '2', 'l' => ['fr' => 'Les deux', 'ar' => 'اللغتان']],
                ],
            ],
            [
                'id' => 'finition',
                'label' => ['fr' => 'Finition souhaitée', 'ar' => 'التشطيب المطلوب'],
                'type' => 'checks',
                'options' => [
                    ['v' => 'coton', 'l' => ['fr' => 'Papier coton', 'ar' => 'ورق قطني']],
                    ['v' => 'dorure', 'l' => ['fr' => 'Dorure', 'ar' => 'تذهيب']],
                    ['v' => 'cire', 'l' => ['fr' => 'Cachet de cire', 'ar' => 'ختم شمع']],
                ],
            ],
        ],
        'overrides' => [],
    ],
    'atelier' => [
        'verb' => 'cut',
        'name' => ['fr' => 'Atelier & techniques', 'ar' => 'الورشة وتقنيات الطباعة'],
        'intro' => ['fr' => 'Épreuves, supports, procédés et finitions à discuter avec l’atelier.', 'ar' => 'الملفات والخامات والتقنيات والتشطيبات، خطوة بخطوة.'],
        'images' => ['fan', 'stacks', 'vinyl'],
        'services' => [
            [
                'id' => 'preparation-bat',
                'name' => ['fr' => 'Préparation fichiers et épreuves', 'ar' => 'تجهيز الملفات وعيّنات الطباعة'],
                'text' => ['fr' => 'Formats, fonds perdus, couleurs : on regarde le fichier avant l’encre.', 'ar' => 'المقاسات والهوامش والألوان: نراجع كلّ ملف قبل الحبر.'],
                'keywords' => ['bat', 'bon à tirer', 'design', 'graphisme', 'maquette', 'pao', 'pdf', 'préparation', 'épreuve', 'تصميم', 'عينة', 'ملف'],
            ],
            [
                'id' => 'impression-technique',
                'name' => ['fr' => 'Impression numérique, UV et UV DTF', 'ar' => 'طباعة رقمية وUV وUV DTF'],
                'text' => ['fr' => 'Le procédé se choisit selon le support, l’usage et la quantité.', 'ar' => 'نختار التقنية حسب الخامة والاستعمال والكمية.'],
                'keywords' => ['dtf', 'grand format', 'numérique', 'traceur', 'uv', 'éco-solvant', 'دي تي اف', 'طباعة رقمية'],
            ],
            [
                'id' => 'decoupe-finitions',
                'name' => ['fr' => 'Découpe et finitions', 'ar' => 'قصّ وتشطيبات الطباعة'],
                'text' => [
                    'fr' => 'Coupe à la forme, pli, dorure ou vernis : ce que les doigts remarquent.',
                    'ar' => 'قصّ وطيّ وتذهيب وورنيش: التفاصيل التي تلمسها الأصابع أوّلًا.',
                ],
                'keywords' => ['dorure', 'découpe', 'finition', 'pelliculage', 'plotter', 'relief', 'vernis', 'تذهيب', 'تشطيب', 'قص', 'ورنيش'],
            ],
        ],
        'finishes' => [
            ['fr' => 'Découpe à la forme', 'ar' => 'قصّ حسب الشكل'],
            ['fr' => 'Rainage et pli', 'ar' => 'تحزيز وطيّ'],
            ['fr' => 'Dorure', 'ar' => 'تذهيب'],
            ['fr' => 'Vernis et pelliculage', 'ar' => 'ورنيش وتغليف'],
            ['fr' => 'Vinyle transparent', 'ar' => 'فينيل شفّاف'],
        ],
        'faq' => [
            [
                'q' => ['fr' => 'Qu’est-ce qu’un bon à tirer ?', 'ar' => 'ما هو «الموافقة على الطباعة»؟'],
                'a' => [
                    'fr' => 'C’est la dernière épreuve que vous relisez. Une fois validée, le tirage peut commencer : vérifiez les textes, les numéros et les couleurs.',
                    'ar' => 'هي آخر عيّنة تراجعها قبل الطباعة. تأكّد فيها من النصوص والأرقام والألوان.',
                ],
            ],
            [
                'q' => ['fr' => 'Pourquoi l’écran et le papier diffèrent-ils ?', 'ar' => 'لماذا يختلف اللون بين الشاشة والورق؟'],
                'a' => [
                    'fr' => 'L’écran émet de la lumière, le papier la reflète. Une épreuve sur le vrai support reste la meilleure référence.',
                    'ar' => 'الشاشة تبعث الضوء والورق يعكسه. العيّنة على الخامة الحقيقية هي أفضل مرجع.',
                ],
            ],
            [
                'q' => ['fr' => 'Quel procédé choisir ?', 'ar' => 'أي تقنية أختار؟'],
                'a' => [
                    'fr' => 'Décrivez l’objet et son usage. Le choix entre numérique, UV, DTF ou découpe revient à l’atelier.',
                    'ar' => 'صف القطعة واستعمالها، ونقترح عليك التقنية الأنسب.',
                ],
            ],
        ],
        'related' => ['papier', 'packaging'],
        'fields' => [
            [
                'id' => 'objet',
                'label' => ['fr' => 'Objet à imprimer ou à finir', 'ar' => 'القطعة المطلوب طباعتها أو تشطيبها'],
                'type' => 'text',
                'ph' => ['fr' => 'plaque acrylique', 'ar' => 'لوحة أكريليك'],
            ],
            [
                'id' => 'dimensions',
                'label' => ['fr' => 'Dimensions', 'ar' => 'القياسات'],
                'type' => 'dims',
                'unit' => ['fr' => 'cm', 'ar' => 'صم'],
                'parts' => [['id' => 'l', 'label' => ['fr' => 'Largeur', 'ar' => 'العرض']], ['id' => 'h', 'label' => ['fr' => 'Hauteur', 'ar' => 'الارتفاع']]],
            ],
            ['id' => 'quantite', 'label' => ['fr' => 'Quantité', 'ar' => 'الكمية'], 'type' => 'number', 'ph' => ['fr' => '500', 'ar' => '500']],
        ],
        'overrides' => [],
    ],
];
