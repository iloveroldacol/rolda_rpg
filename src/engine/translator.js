/**
 * ROLDA RPG2D — Motor Completo de Traducción Offline (8 Idiomas)
 * Garantiza que TODOS los diálogos de NPCs, parapentistas, animales,
 * avisos/toasts y pantallas de instrucciones se muestren en el idioma elegido:
 * es (Español), emp (Emberá), en (English), fr (Français),
 * pl (Polski), fi (Suomi), el (Ελληνικά), ar (العربية).
 */

import { getLang } from './i18n.js';

// ============================================================================
// 1. TRADUCCIONES COMPLETAS DE LOS 14 NPCS DEL PUEBLO Y ANIMALES
// ============================================================================
const TOWN_NPC_I18N = {
  don_alvaro: {
    en: {
      role: 'Farmer & Community Leader — Obelisk & Adventure Tourism',
      text: "Hello Luci! I drive my red Toyota FJ40 between the Obelisk and Aguapanela Launch. We must strengthen adventure tourism for BOTH competition pilots and freeflyers — freeflyers are often overlooked in big events!",
      opts: [
        'Support an inclusive Adventure Tourism plan at Aguapanela for both competitors and freeflyers, with local guides and bilingual signage',
        'Support only official competition flights during peak season without year-round activities for freeflyers',
        'Charge abusive tolls to Aguapanela Launch without investing in services or welcoming pilots'
      ],
      replies: [
        'That is true community leadership, Luci! Competitors, freeflyers, and locals all win.',
        'It helps partially (~40%), though freeflyers still need year-round inclusion.',
        '70% of locals and pilots strongly disagree with abusive tolls.'
      ]
    },
    fr: {
      role: 'Paysan et Leader Communautaire — Obélisque et Tourisme d’Aventure',
      text: "Bonjour Luci ! Je conduis mon Toyota FJ40 rouge entre l’Obélisque et le décollage d’Aguapanela. Nous devons soutenir le tourisme d’aventure pour les compétiteurs ET les freeflyers, souvent oubliés lors des événements !",
      opts: [
        'Lancer un plan inclusif de tourisme d’aventure à Aguapanela pour compétiteurs et freeflyers avec guides locaux et signalisation bilingue',
        'Soutenir uniquement les compétitions officielles sans activités à l’année pour les freeflyers',
        'Imposer des péages abusifs vers Aguapanela sans investir dans les services aux pilotes'
      ],
      replies: [
        'Bravo Luci ! Pilotes compétiteurs, freeflyers et habitants y gagnent tous.',
        'Cela aide en partie (~40 %), mais les freeflyers restent peu intégrés.',
        '70 % des habitants et pilotes rejettent ces péages abusifs.'
      ]
    },
    pl: {
      role: 'Rolnik i Lider Społeczności — Obelisk i Turystyka Przygodowa',
      text: 'Cześć Luci! Jeżdżę czerwoną Toyotą FJ40 między Obeliskiem a startowiskiem Aguapanela. Musimy wspierać turystykę przygodową zarówno dla zawodników, jak i pilotów freeflyer!',
      opts: [
        'Wdrożyć otwarty plan turystyki przygodowej w Aguapanela dla zawodników i freeflyerów z dwujęzycznym oznakowaniem',
        'Wspierać tylko oficjalne zawody bez całorocznej oferty dla freeflyerów',
        'Wprowadzić zawyżone opłaty na Aguapanela bez inwestycji w obsługę pilotów'
      ],
      replies: [
        'Świetna decyzja, Luci! Zyskują zawodnicy, freeflyerzy i mieszkańcy.',
        'To częściowe rozwiązanie (~40% poparcia), ale freeflyerzy nadal są pomijani.',
        '70% mieszkańców i pilotów sprzeciwia się nieuczciwym opłatom.'
      ]
    },
    fi: {
      role: 'Maanviljelijä ja yhteisöjohtaja — Obeliski ja seikkailumatkailu',
      text: 'Hei Luci! Ajan punaisella Toyota FJ40:llä Obeliskilta Aguapanelaan. Meidän on tuettava seikkailumatkailua sekä kilpailijoille että freeflyer-lentäjille!',
      opts: [
        'Luo avoin seikkailumatkailuohjelma Aguapanelaan kilpailijoille ja freeflyereille kaksikielisin opastein',
        'Tue vain virallisia kilpailuja ilman ympärivuotista toimintaa freeflyereille',
        'Peri kohtuuttomia maksuja Aguapanelaan ilman palvelujen parantamista'
      ],
      replies: [
        'Upeaa johtajuutta, Luci! Kaikki lentäjät ja paikalliset hyötyvät.',
        'Auttaa osittain (~40 %), mutta freeflyerit jäävät yhä sivuun.',
        '70 % paikallisista ja lentäjistä vastustaa kohtuuttomia maksuja.'
      ]
    },
    el: {
      role: 'Αγρότης & Ηγέτης Κοινότητας — Οβελίσκος & Τουρισμός Περιπέτειας',
      text: 'Γεια σου Luci! Οδηγώ το κόκκινο Toyota FJ40 από τον Οβελίσκο στο Aguapanela. Πρέπει να στηρίξουμε τον τουρισμό περιπέτειας τόσο για αγωνιζόμενους όσο και για freeflyers!',
      opts: [
        'Δημιουργία σχεδίου τουρισμού περιπέτειας στο Aguapanela για αγωνιζόμενους και freeflyers με δίγλωσση σήμανση',
        'Στήριξη μόνο των επίσημων αγώνων χωρίς δράσεις για freeflyers',
        'Επιβολή υπερβολικών διοδίων στο Aguapanela χωρίς επενδύσεις σε υπηρεσίες'
      ],
      replies: [
        'Εξαιρετική πρωτοβουλία, Luci! Κερδίζουν πιλότοι και κάτοικοι.',
        'Βοηθά μερικώς (~40%), αλλά οι freeflyers μένουν στο περιθώριο.',
        'Το 70% της κοινότητας διαφωνεί με τα υπερβολικά διόδια.'
      ]
    },
    ar: {
      role: 'مزارع وقائد مجتمعي — المسلة وسياحة المغامرات',
      text: 'مرحباً لوسي! أقود سيارتي تويوتا FJ40 الحمراء بين المسلة وموقع أغوابانيلا. يجب أن ندعم سياحة المغامرات للمتسابقين وطياري الطيران الحر (freeflyers) على حد سواء!',
      opts: [
        'إطلاق خطة شاملة لسياحة المغامرات في أغوابانيلا للمتسابقين والطيارين الأحرار مع لافتات ثنائية اللغة',
        'دعم المسابقات الرسمية فقط دون أنشطة سنوية لطياري الطيران الحر',
        'فرض رسوم مبالغ فيها على موقع أغوابانيلا دون تحسين الخدمات'
      ],
      replies: [
        'قرار رائع يا لوسي! يستفيد الطيارون والسكان المحليون معاً.',
        'يساعد جزئياً (~40%) لكن الطيارين الأحرار ما زالوا مهمشين.',
        'يرفض 70% من السكان والطيارين هذه الرسوم الجائرة.'
      ]
    },
    emp: {
      role: 'Drua Embena Kirá — Obelisco & Kãrã Wãdá',
      text: 'Bía bʉa Luci! Mʉ Toyota FJ40 pũrũ Obelisco kãrã Aguapanela wãdá. Embena bía ñua kãrã competidores akʉ freeflyers pũrũ bía!',
      opts: [
        'Bía kirá turismo aventura Aguapanela competidores akʉ freeflyers bía bedéa (Opción comunitaria)',
        'Competencias solo, freeflyers bía wã (Apoyo parcial 40%)',
        'Cobrar mucho en Aguapanela sin ayudar (Desacuerdo 70%)'
      ],
      replies: [
        '¡Bía bʉa Luci! Embena akʉ pilotos drua bía.',
        'Bía wã (~40%), freeflyers kirá falta.',
        'Embena 70% kãĩda (en desacuerdo).'
      ]
    }
  },

  alcalde: {
    en: {
      role: 'Municipal Mayor of Roldanillo',
      text: 'Luci, the municipality must decide how to invest our emergency reconstruction budget. Where should we focus first?',
      opts: [
        'Conduct a thorough damage & victim assessment to request national and international aid',
        'Improve roads and subsidize local shops and businesses',
        'Spend the budget only on repainting downtown facades and city image'
      ],
      replies: [
        'Responsible decision! With a real technical assessment we secure national and international support.',
        'Partial support (~40%): merchants appreciate it, though displaced families need more.',
        '70% of citizens strongly reject spending emergency funds only on cosmetics!'
      ]
    },
    fr: {
      role: 'Maire Municipal de Roldanillo',
      text: 'Luci, la mairie doit décider où investir le budget d’urgence après le séisme. Quelle priorité choisir ?',
      opts: [
        'Réaliser un diagnostic complet des dégâts et sinistrés pour solliciter l’aide nationale et internationale',
        'Améliorer les routes et subventionner les commerces locaux',
        'Investir uniquement dans la peinture des façades et l’image du centre-ville'
      ],
      replies: [
        'Excellente décision ! Ce diagnostic ouvre l’accès aux aides nationales et internationales.',
        'Soutien partiel (~40 %) : utile pour les routes, mais insuffisant pour les sinistrés.',
        '70 % des habitants rejettent un budget centré uniquement sur les façades !'
      ]
    },
    pl: {
      role: 'Burmistrz Roldanillo',
      text: 'Luci, miasto musi zdecydować, jak wydać budżet kryzysowy. Co powinno być priorytetem?',
      opts: [
        'Przeprowadzić dokładną ocenę szkód i poszkodowanych, aby pozyskać pomoc krajową i międzynarodową',
        'Poprawić drogi i dofinansować lokalny handel',
        'Wydać środki wyłącznie na odnowienie fasad i wizerunek centrum'
      ],
      replies: [
        'Mądra decyzja! Rzetelna diagnoza odblokuje pomoc krajową i międzynarodową.',
        'Częściowe poparcie (~40%): kupcy są zadowoleni, ale poszkodowani potrzebują więcej.',
        '70% mieszkańców sprzeciwia się wydawaniu środków tylko na fasady!'
      ]
    },
    fi: {
      role: 'Roldanillon pormestari',
      text: 'Luci, kaupungin on päätettävä, mihin hätäapubudjetti käytetään. Mikä on tärkeintä?',
      opts: [
        'Tee perusteellinen vahinko- ja avuntarvearvio kansallisen ja kansainvälisen tuen hakemiseksi',
        'Paranna teitä ja tue paikallisia yrityksiä',
        'Käytä varat vain keskustan julkisivujen maalaamiseen'
      ],
      replies: [
        'Vastuullinen päätös! Arvion avulla saamme laajaa tukea jälleenrakennukseen.',
        'Osittainen tuki (~40 %): auttaa kauppoja, mutta uhrit tarvitsevat enemmän.',
        '70 % asukkaista vastustaa pelkkien julkisivujen korjaamista!'
      ]
    },
    el: {
      role: 'Δήμαρχος του Roldanillo',
      text: 'Luci, ο δήμος πρέπει να αποφασίσει πού θα επενδύσει τον προϋπολογισμό έκτακτης ανάγκης. Τι προτείνεις;',
      opts: [
        'Εντατική καταγραφή ζημιών και πληγέντων για αίτημα εθνικής και διεθνούς βοήθειας',
        'Βελτίωση δρόμων και επιδότηση τοπικών καταστημάτων',
        'Δαπάνη μόνο για βάψιμο προσόψεων και εικόνα του κέντρου'
      ],
      replies: [
        'Υπεύθυνη επιλογή! Η διάγνωση εξασφαλίζει ουσιαστική βοήθεια.',
        'Μερική στήριξη (~40%): βοηθά το εμπόριο, αλλά λείπει η φροντίδα των πληγέντων.',
        'Το 70% των πολιτών αντιτίθεται σε έργα μόνο βιτρίνας!'
      ]
    },
    ar: {
      role: 'عمدة بلدية رولدانيو',
      text: 'يا لوسي، يجب أن نقرر كيف نستثمر ميزانية الطوارئ وإعادة الإعمار. أين نركز أولاً؟',
      opts: [
        'إجراء تقييم شامل للأضرار والمتضررين لطلب المساعدة الوطنية والدولية',
        'تحسين الطرق وتقديم دعم مالي للمتاجر المحلية',
        'إنفاق الميزانية فقط على طلاء واجهات وسط المدينة وتحسين الصورة'
      ],
      replies: [
        'قرار مسؤول! بالتقييم الدقيق نحصل على دعم وطني ودولي حقيقي.',
        'تأييد جزئي (~40%): يساعد التجار لكن المتضررين بحاجة لمزيد من الرعاية.',
        'يرفض 70% من المواطنين الاكتفاء بتجميل الواجهات فقط!'
      ]
    },
    emp: {
      role: 'Pũrũ Nokõ (Alcalde de Roldanillo)',
      text: 'Luci, pũrũ ne bía jirúda (¿dónde invertimos los recursos de emergencia?).',
      opts: [
        'Diagnóstico técnico de daños y damnificados para ayuda nacional e internacional (Bía kirá)',
        'Arreglar vías y subsidiar comercios (40% embena)',
        'Solo pintar fachadas del centro (70% kãĩda)'
      ],
      replies: [
        '¡Bía kirá! Ayuda nacional e internacional wãdá.',
        'Bía wã (~40% embena).',
        'Embena 70% kãĩda!'
      ]
    }
  },

  doctor: {
    en: {
      role: 'Public Health Physician — Hospital San Antonio',
      text: 'Hello Luci! At Hospital San Antonio we need clean water, safe emergency corridors, and mobile health brigades to protect families.',
      opts: [
        'Launch mobile medical brigades, safe water distribution, and mental-health support across neighborhoods',
        'Open only basic triage at the hospital entrance without visiting rural areas',
        'Ignore preventive health campaigns and wait for emergencies to pile up'
      ],
      replies: [
        'Excellent public health leadership! Lives are protected across town and countryside.',
        'Helpful (~40%), though rural families still lack preventive care.',
        '70% of residents disagree: neglecting public health puts everyone at risk.'
      ]
    },
    fr: {
      role: 'Médecin de Santé Publique — Hôpital San Antonio',
      text: 'Bonjour Luci ! À l’Hôpital San Antonio, nous devons garantir l’eau potable, les couloirs d’urgence et des brigades médicales mobiles.',
      opts: [
        'Déployer des brigades médicales mobiles, eau potable et soutien psychologique dans les quartiers',
        'Assurer uniquement un triage basique à l’hôpital sans visiter les zones rurales',
        'Ignorer la prévention sanitaire et attendre la saturation des urgences'
      ],
      replies: [
        'Excellente décision de santé publique !',
        'Utile en partie (~40 %), mais la campagne reste sans suivi.',
        '70 % des habitants désapprouvent ce manque de prévention.'
      ]
    },
    pl: {
      role: 'Lekarz Zdrowia Publicznego — Szpital San Antonio',
      text: 'Cześć Luci! W Szpitalu San Antonio potrzebujemy czystej wody, drożnych tras karetek i mobilnych brygad medycznych.',
      opts: [
        'Uruchomić mobilne brygady medyczne, dostawy czystej wody i wsparcie psychologiczne',
        'Ograniczyć się tylko do podstawowego punktu przy szpitalu bez wizyt na wsi',
        'Zignorować profilaktykę zdrowotną i czekać na pogorszenie sytuacji'
      ],
      replies: [
        'Świetna decyzja dla zdrowia całej społeczności!',
        'Częściowe wsparcie (~40%), ale tereny wiejskie nadal potrzebują pomocy.',
        '70% mieszkańców sprzeciwia się zaniedbywaniu zdrowia publicznego.'
      ]
    },
    fi: {
      role: 'Kansanterveyslääkäri — San Antonion sairaala',
      text: 'Hei Luci! San Antonion sairaalassa tarvitsemme puhdasta vettä, esteettömät ambulanssireitit ja liikkuvia terveyspartioita.',
      opts: [
        'Käynnistä liikkuvat terveyspartiot, puhtaan veden jakelu ja henkinen tuki kaupunginosiin',
        'Pidä vain peruspäivystys sairaalan ovella ilman kotikäyntejä',
        'Jätä ennaltaehkäisy väliin ja odota kriisin pahenemista'
      ],
      replies: [
        'Erinomainen kansanterveyspäätös!',
        'Auttaa hieman (~40 %), mutta maaseutu jää ilman tukea.',
        '70 % asukkaista vastustaa terveydenhuollon laiminlyöntiä.'
      ]
    },
    el: {
      role: 'Γιατρός Δημόσιας Υγείας — Νοσοκομείο San Antonio',
      text: 'Γεια σου Luci! Στο Νοσοκομείο San Antonio χρειαζόμαστε καθαρό νερό, ανοιχτούς δρόμους για ασθενοφόρα και κινητές ιατρικές ομάδες.',
      opts: [
        'Ανάπτυξη κινητών ιατρικών μονάδων, πόσιμου νερού και ψυχολογικής υποστήριξης',
        'Μόνο βασική διαλογή στην είσοδο του νοσοκομείου χωρίς αγροτικές επισκέψεις',
        'Παράβλεψη της πρόληψης μέχρι να γεμίσουν τα επείγοντα'
      ],
      replies: [
        'Εξαιρετική κίνηση για τη δημόσια υγεία!',
        'Μερική βοήθεια (~40%), αλλά η ύπαιθρος μένει ακάλυπτη.',
        'Το 70% διαφωνεί με την αμέλεια στη δημόσια υγεία.'
      ]
    },
    ar: {
      role: 'طبيب الصحة العامة — مستشفى سان أنطونيو',
      text: 'مرحباً لوسي! في مستشفى سان أنطونيو نحتاج لمياه نظيفة ومسارات آمنة للإسعاف وفرق طبية متنقلة.',
      opts: [
        'إطلاق فرق طبية متنقلة وتوزيع مياه صالحة للشرب ودعم نفسي للأحياء',
        'الاعتماد فقط على الفرز الأساسي بالمستشفى دون زيارة الريف',
        'تجاهل حملات الوقاية الصحية وانتظار تفاقم الحالات'
      ],
      replies: [
        'قرار ممتاز يحمي صحة جميع العائلات!',
        'دعم جزئي (~40%) لكن الأرياف لا تزال بحاجة للرعاية.',
        'يرفض 70% من السكان إهمال الصحة العامة.'
      ]
    },
    emp: {
      role: 'Jaibaná / Médico — Hospital San Antonio',
      text: 'Bía bʉa Luci! Hospital San Antonio pania bía akʉ brigadas de salud embena bía ñua.',
      opts: [
        'Brigadas médicas móviles, pania bía (agua limpia) y apoyo en barrios',
        'Solo atención básica en la entrada del hospital (40%)',
        'No hacer prevención de salud (70% kãĩda)'
      ],
      replies: ['¡Bía kirá salud embena!', 'Bía wã (~40%).', 'Embena 70% kãĩda.']
    }
  },

  felipe: {
    en: {
      role: 'Technology Merchant — CellTech Rolda',
      text: 'Hey Luci! At CellTech we can deploy solar Wi-Fi nodes, digital bilingual menus for local shops, and transparent citizen updates.',
      opts: [
        'Install free solar Wi-Fi nodes and a bilingual digital catalog for shops, restaurants, and Hostel Home',
        'Set up internet only in two downtown stores without helping small vendors',
        'Cut off public connectivity and charge excessive fees for emergency access'
      ],
      replies: [
        'Awesome tech boost! Local merchants and international pilots love the bilingual catalog.',
        'Decent start (~40%), though many shops remain disconnected.',
        '70% of citizens oppose blocking emergency communications!'
      ]
    },
    fr: {
      role: 'Commerçant Tech — CellTech Rolda',
      text: 'Salut Luci ! Chez CellTech, on peut installer du Wi-Fi solaire et des menus numériques bilingues pour les commerces et pilotes.',
      opts: [
        'Installer des bornes Wi-Fi solaires gratuites et un catalogue numérique bilingue pour commerces et Hostel Home',
        'Connecter seulement deux boutiques du centre sans aider les petits vendeurs',
        'Couper l’accès public et facturer des tarifs excessifs en pleine urgence'
      ],
      replies: [
        'Super initiative numérique ! Commerçants et pilotes adorent les menus bilingues.',
        'Début partiel (~40 %), beaucoup de commerces restent hors ligne.',
        '70 % des citoyens rejettent ces tarifs abusifs !'
      ]
    },
    pl: {
      role: 'Przedsiębiorca Tech — CellTech Rolda',
      text: 'Hej Luci! W CellTech możemy uruchomić solarne Wi-Fi i dwujęzyczne cyfrowe menu dla restauracji i pilotów.',
      opts: [
        'Zainstalować darmowe solarne Wi-Fi i dwujęzyczny katalog cyfrowy dla sklepów i Hostel Home',
        'Podłączyć tylko dwa sklepy w centrum bez wsparcia dla małych firm',
        'Ograniczyć darmowy dostęp i pobierać zawyżone opłaty w kryzysie'
      ],
      replies: [
        'Świetny impuls technologiczny i dwujęzyczna obsługa!',
        'Częściowe wsparcie (~40%), reszta sklepów nadal czeka.',
        '70% mieszkańców sprzeciwia się blokowaniu łączności!'
      ]
    },
    fi: {
      role: 'Teknologiayrittäjä — CellTech Rolda',
      text: 'Moi Luci! CellTech voi asentaa aurinkoenergialla toimivan Wi-Fin ja kaksikieliset digitaaliset ruokalistat kauppoihin.',
      opts: [
        'Asenna ilmainen aurinko-Wi-Fi ja kaksikielinen digikatalogi kaupoille ja Hostel Homelle',
        'Yhdistä vain kaksi keskustan kauppaa ilman tukea pienyrittäjille',
        'Sulje julkinen verkko ja peri korkeita maksuja hätätilanteessa'
      ],
      replies: [
        'Mahtava teknologiaratkaisu paikallisille ja lentäjille!',
        'Osittainen hyöty (~40 %), monet kaupat jäivät ulkopuolelle.',
        '70 % asukkaista vastustaa yhteyksien rajoittamista!'
      ]
    },
    el: {
      role: 'Έμπορος Τεχνολογίας — CellTech Rolda',
      text: 'Γεια Luci! Στο CellTech μπορούμε να στήσουμε ηλιακό Wi-Fi και δίγλωσσα ψηφιακά μενού για καταστήματα και πιλότους.',
      opts: [
        'Εγκατάσταση δωρεάν ηλιακού Wi-Fi και δίγλωσσου ψηφιακού καταλόγου για καταστήματα και Hostel Home',
        'Σύνδεση μόνο σε δύο κεντρικά μαγαζιά χωρίς βοήθεια στους μικρούς εμπόρους',
        'Διακοπή δωρεάν πρόσβασης και υπερβολικές χρεώσεις στην κρίση'
      ],
      replies: [
        'Τέλεια τεχνολογική ώθηση με δίγλωσση εξυπηρέτηση!',
        'Μερικό όφελος (~40%), πολλά μαγαζιά μένουν εκτός.',
        'Το 70% αντιτίθεται στον αποκλεισμό της επικοινωνίας!'
      ]
    },
    ar: {
      role: 'تاجر تقنية — سيل تيك رولدا',
      text: 'أهلاً لوسي! في CellTech يمكننا تركيب شبكات واي فاي بالطاقة الشمسية وقوائم رقمية ثنائية اللغة للمتاجر والطيارين.',
      opts: [
        'تركيب نقاط واي فاي شمسية مجانية ودليل رقمي ثنائي اللغة للمتاجر وهستل هوم',
        'توصيل الإنترنت لمتجرين فقط دون مساعدة التجار الصغار',
        'قطع الاتصال العام وفرض رسوم باهظة وقت الطوارئ'
      ],
      replies: [
        'مبادرة تقنية رائعة يرحب بها التجار والطيارون!',
        'دعم جزئي (~40%) لكن معظم المتاجر ما زالت غير متصلة.',
        'يرفض 70% من المواطنين استغلال أزمة الاتصالات!'
      ]
    },
    emp: {
      role: 'CellTech Embena Tecnología',
      text: 'Bía bʉa Luci! CellTech Wi-Fi solar akʉ menús bilingües pũrũ comercios bía.',
      opts: [
        'Wi-Fi solar gratis y catálogo digital bilingüe para comercios y Hostel Home',
        'Internet solo en dos locales del centro (40%)',
        'Cobrar caro por internet en emergencia (70% kãĩda)'
      ],
      replies: ['¡Bía tecnología embena!', 'Bía wã (~40%).', 'Embena 70% kãĩda.']
    }
  },

  maria: {
    en: {
      role: 'University Professor & Structural Engineering Consultant',
      text: 'Hello Luci! Our University’s historic Republican Building needs deep seismic reinforcement. How should we organize engineering work?',
      opts: [
        'Form a seismic engineering workshop with students to reinforce the Republican Building and train builders',
        'Patch only visible surface cracks without reinforcing columns',
        'Demolish the historic Republican Building instead of restoring our heritage'
      ],
      replies: [
        'Brilliant engineering & education alliance! Heritage and safety go hand in hand.',
        'Surface patches only (~40%): structural vulnerability remains.',
        '70% of citizens oppose demolishing Roldanillo’s architectural heritage!'
      ]
    },
    fr: {
      role: 'Professeure Universitaire et Ingénieure Consultante',
      text: 'Bonjour Luci ! Le bâtiment républicain historique de l’université exige un renforcement sismique profond. Que faisons-nous ?',
      opts: [
        'Créer un atelier d’ingénierie parasismique avec les étudiants pour renforcer le bâtiment et former les maçons',
        'Reboucher seulement les fissures superficielles sans renforcer la structure',
        'Démolir le bâtiment républicain historique au lieu de le restaurer'
      ],
      replies: [
        'Excellente alliance entre patrimoine, sécurité et éducation !',
        'Réparation superficielle (~40 %) : la structure reste fragile.',
        '70 % des habitants refusent la démolition du patrimoine !'
      ]
    },
    pl: {
      role: 'Wykładowczyni i Inżynier Konstrukcji',
      text: 'Cześć Luci! Zabytkowy Budynek Republikański Uniwersytetu wymaga głębokiego wzmocnienia sejsmicznego. Co wybieramy?',
      opts: [
        'Zorganizować warsztaty inżynierii sejsmicznej ze studentami, wzmocnić budynek i przeszkolić budowlańców',
        'Załatać tylko powierzchowne pęknięcia bez wzmacniania konstrukcji',
        'Wyburzyć zabytkowy budynek zamiast go odrestaurować'
      ],
      replies: [
        'Świetne połączenie nauki, bezpieczeństwa i ochrony dziedzictwa!',
        'Powierzchowne łatanie (~40%): konstrukcja nadal jest słaba.',
        '70% mieszkańców sprzeciwia się wyburzeniu zabytku!'
      ]
    },
    fi: {
      role: 'Yliopisto-opettaja ja rakenneinsinööri',
      text: 'Hei Luci! Yliopiston historiallinen tasavaltalaisrakennus tarvitsee perusteellisen maanjäristysvahvistuksen. Miten toimimme?',
      opts: [
        'Perusta opiskelijoiden insinöörityöpaja rakennuksen vahvistamiseen ja rakentajien kouluttamiseen',
        'Paikkaa vain pintahalkeamat vahvistamatta rakenteita',
        'Pura historiallinen rakennus kunnostamisen sijaan'
      ],
      replies: [
        'Hieno yhdistelmä koulutusta, turvallisuutta ja kulttuuriperintöä!',
        'Vain pintakorjaus (~40 %): rakenne jää haavoittuvaksi.',
        '70 % asukkaista vastustaa perintörakennuksen purkamista!'
      ]
    },
    el: {
      role: 'Πανεπιστημιακή Καθηγήτρια & Πολιτικός Μηχανικός',
      text: 'Γεια Luci! Το ιστορικό Ρεπουμπλικανικό Κτίριο του Πανεπιστημίου χρειάζεται βαθιά αντισεισμική ενίσχυση. Τι κάνουμε;',
      opts: [
        'Δημιουργία εργαστηρίου αντισεισμικής μηχανικής με φοιτητές για ενίσχυση του κτιρίου',
        'Επιδιόρθωση μόνο των επιφανειακών ρωγμών χωρίς στατική ενίσχυση',
        'Κατεδάφιση του ιστορικού κτιρίου αντί για αποκατάσταση'
      ],
      replies: [
        'Υπέροχη συνεργασία παιδείας, ασφάλειας και κληρονομιάς!',
        'Επιφανειακή λύση (~40%): η δομή παραμένει ευάλωτη.',
        'Το 70% αντιτίθεται στην κατεδάφιση της κληρονομιάς μας!'
      ]
    },
    ar: {
      role: 'أستاذة جامعية ومستشارة هندسة إنشائية',
      text: 'أهلاً لوسي! المبنى الجمهوري التاريخي في الجامعة يحتاج لتدعيم زلزالي عميق. كيف نتحرك؟',
      opts: [
        'تشكيل ورشة هندسة مقاومة للزلازل مع الطلاب لتدعيم المبنى وتدريب العمال',
        'ترميم الشقوق السطحية فقط دون تدعيم الأعمدة',
        'هدم المبنى التاريخي بدلاً من ترميم التراث'
      ],
      replies: [
        'تحالف رائع بين التعليم والسلامة والتراث!',
        'ترميم سطحي (~40%) لا يحل المشكلة الإنشائية.',
        'يرفض 70% من السكان هدم التراث المعماري!'
      ]
    },
    emp: {
      role: 'Jirú Wera / Ingeniera Universidad',
      text: 'Bía bʉa Luci! Universidad Edificio Republicano bía reforzar ñua.',
      opts: [
        'Taller de ingeniería sismorresistente con estudiantes para reforzar el edificio',
        'Tapar solo grietas superficiales (40%)',
        'Demoler el edificio histórico (70% kãĩda)'
      ],
      replies: ['¡Bía jirú ingeniería!', 'Bía wã (~40%).', 'Embena 70% kãĩda.']
    }
  },

  barrendera: {
    en: {
      role: 'Street Sweeper & Live Neighborhood Informant',
      text: 'I sweep every corner of Roldanillo, Luci, so I always hear what just happened in other blocks! How should we organize street cleanup?',
      opts: [
        'Coordinate recycling points, clean walkways, and real-time neighborhood alerts with the Youth Brigade',
        'Sweep only around the main square leaving side streets dirty',
        'Dump debris into storm drains without separating recyclable materials'
      ],
      replies: [
        'Spotless streets and informed neighbors — thank you, Luci!',
        'Main square looks neat (~40%), though side blocks still need care.',
        '70% of residents strongly disagree: clogged drains cause floods!'
      ]
    },
    fr: {
      role: 'Balayeuse et Informatrice Locale en Direct',
      text: 'Je balaie chaque coin de Roldanillo, Luci, alors j’entends toujours ce qui vient de se passer ailleurs ! Comment organiser le nettoyage ?',
      opts: [
        'Coordonner les points de recyclage, rues propres et alertes de quartier avec la Brigade de Jeunes',
        'Balayer uniquement la place centrale en laissant les autres rues',
        'Jeter les gravats dans les égouts sans trier les matériaux'
      ],
      replies: [
        'Rues impeccables et voisins bien informés, merci Luci !',
        'Place propre (~40 %), mais les ruelles ont encore besoin d’aide.',
        '70 % des voisins refusent de boucher les égouts !'
      ]
    },
    pl: {
      role: 'Zamiataczka i Miejska Informatorka na Żywo',
      text: 'Zamiatam każdy zakątek Roldanillo, Luci, więc zawsze wiem, co właśnie wydarzyło się w mieście! Jak zorganizujemy porządki?',
      opts: [
        'Skoordynować punkty recyklingu i szybką komunikację z Brygadą Młodzieżową',
        'Posprzątać tylko rynek, zostawiając boczne ulice',
        'Wyrzucić gruz do studzienek bez segregacji'
      ],
      replies: [
        'Czyste ulice i świetna współpraca sąsiedzka, dziękuję Luci!',
        'Rynek jest czysty (~40%), ale boczne ulice wciąż czekają.',
        '70% mieszkańców sprzeciwia się zatykaniu kanalizacji!'
      ]
    },
    fi: {
      role: 'Katujen lakaisija ja kaupungin uutisvahti',
      text: 'Lakaisen Roldanillon joka kulman, Luci, joten kuulen aina mitä muualla juuri tapahtui! Miten järjestämme siivouksen?',
      opts: [
        'Järjestä kierrätyspisteet ja reaaliaikaiset katutiedot nuorisoprikaatin kanssa',
        'Lakaise vain keskusaukio ja jätä sivukadut siivoamatta',
        'Kaada rauniot viemäreihin lajittelematta'
      ],
      replies: [
        'Puhtaat kadut ja hereillä oleva yhteisö, kiitos Luci!',
        'Aukio on siisti (~40 %), mutta sivukadut kaipaavat apua.',
        '70 % asukkaista vastustaa viemäreiden tukkimista!'
      ]
    },
    el: {
      role: 'Οδοκαθαρίστρια & Ζωντανή Ρεπόρτερ της Πόλης',
      text: 'Σκουπίζω κάθε γωνιά του Roldanillo, Luci, και μαθαίνω αμέσως τι έγινε αλλού! Πώς να οργανώσουμε την καθαριότητα;',
      opts: [
        'Συντονισμός ανακύκλωσης και ενημέρωσης γειτονιών με την Ομάδα Νέων',
        'Καθαρισμός μόνο της κεντρικής πλατείας αφήνοντας τους πλαϊνούς δρόμους',
        'Απόρριψη μπάζων στα φρεάτια χωρίς ανακύκλωση'
      ],
      replies: [
        'Καθαροί δρόμοι και ενημερωμένοι πολίτες, ευχαριστώ Luci!',
        'Καθαρή πλατεία (~40%), αλλά τα στενά χρειάζονται φροντίδα.',
        'Το 70% διαφωνεί: τα φραγμένα φρεάτια φέρνουν πλημμύρες!'
      ]
    },
    ar: {
      role: 'عاملة نظافة ومراسلة أخبار الأحياء المباشرة',
      text: 'أكنس كل زوايا رولدانيو يا لوسي، لذا أعرف دائماً ما حدث للتو في بقية المدينة! كيف ننسق النظافة؟',
      opts: [
        'تنسيق نقاط إعادة التدوير وتبادل الأخبار الفورية مع فريق الشباب المتطوع',
        'تنظيف الساحة المركزية فقط وترك الشوارع الجانبية',
        'رمي الأنقاض في المصارف دون فرز أو تدوير'
      ],
      replies: [
        'شوارع نظيفة ومجتمع واعٍ، شكراً يا لوسي!',
        'الساحة نظيفة (~40%) لكن الشوارع الجانبية ما زالت بحاجة لتنظيف.',
        'يرفض 70% من السكان سد مصارف المياه!'
      ]
    },
    emp: {
      role: 'Doña Rosa — O Bía Wera (Barrendera)',
      text: 'Bía bʉa Luci! Mʉ pũrũ o bía barriendo, ¡todo lo escucho en Roldanillo!',
      opts: [
        'Coordinar reciclaje y alertas de barrio con la Brigada Juvenil',
        'Limpiar solo el parque central (40%)',
        'Botar escombros al alcantarillado (70% kãĩda)'
      ],
      replies: ['¡Pũrũ o bía Luci!', 'Bía wã (~40%).', 'Embena 70% kãĩda.']
    }
  },

  anciano: {
    en: {
      role: 'Town Elder — Historical Memory & Secret Tips',
      text: 'Listen closely, Luci! I have little political sway, yet I know Roldanillo’s 450-year secrets: check the Obelisk for a Time Capsule (Turbo!), explore the Cemetery mystery, and visit Aguapanela Launch!',
      opts: [
        'Preserve our 450-year historical archives and follow his clues across Roldanillo',
        'Listen politely without recording the town’s oral history',
        'Dismiss elders’ wisdom and ignore historical warnings'
      ],
      replies: [
        'Bless you, Luci! Memory guides a resilient future.',
        'Nice chat (~40%), though preserving history helps everyone.',
        '70% of neighbors frown on ignoring our elders’ wisdom.'
      ]
    },
    fr: {
      role: 'Sage Ancien — Mémoire Historique et Astuces',
      text: 'Écoute-moi bien, Luci ! Je connais les secrets des 450 ans de Roldanillo : cherche la Capsule Temporelle près de l’Obélisque (mode Turbo !), le mystère du cimetière et le Voladero Aguapanela !',
      opts: [
        'Préserver les archives historiques des 450 ans et suivre ses indices dans Roldanillo',
        'Écouter poliment sans consigner la mémoire orale',
        'Mépriser la sagesse des anciens et ignorer leurs conseils'
      ],
      replies: [
        'Merci Luci ! La mémoire éclaire l’avenir.',
        'Aimable (~40 %), mais préserver l’histoire vaut bien plus.',
        '70 % des voisins désapprouvent d’ignorer les anciens.'
      ]
    },
    pl: {
      role: 'Senior Miasta — Pamięć Historyczna i Sekrety',
      text: 'Posłuchaj, Luci! Znam tajemnice 450-lecia Roldanillo: przy Obelisku kryje się Kapsuła Czasu (tryb Turbo!), na cmentarzu jest zagadka, a na północy startowisko Aguapanela!',
      opts: [
        'Ocalić archiwa 450-lecia i podążyć za jego wskazówkami po Roldanillo',
        'Wysłuchać uprzejmie bez spisywania historii miasta',
        'Zlekceważyć mądrość seniorów i ich ostrzeżenia'
      ],
      replies: [
        'Dziękuję, Luci! Pamięć buduje silną przyszłość.',
        'Miła rozmowa (~40%), ale warto zachować historię.',
        '70% mieszkańców nie zgadza się na lekceważenie starszych.'
      ]
    },
    fi: {
      role: 'Kaupungin vanhin — Historia ja salaiset vinkit',
      text: 'Kuuntele tarkkaan, Luci! Tunnen Roldanillon 450 vuoden salaisuudet: Obeliskilla on aikakapseli (Turbo!), hautausmaalla mysteeri ja pohjoisessa Aguapanelan lähtöpaikka!',
      opts: [
        'Tallenna 450-vuotishistoria ja seuraa vihjeitä Roldanillossa',
        'Kuuntele kohteliaasti kirjaamatta muistoja talteen',
        'Ohita vanhusten viisaus ja varoitukset'
      ],
      replies: [
        'Kiitos Luci! Historia ohjaa meitä kohti kestävää tulevaisuutta.',
        'Mukava juttutuokio (~40 %), mutta arkistointi on tärkeää.',
        '70 % asukkaista ei hyväksy vanhusten sivuuttamista.'
      ]
    },
    el: {
      role: 'Πρεσβύτερος — Ιστορική Μνήμη & Μυστικά',
      text: 'Άκουσέ με καλά, Luci! Ξέρω τα μυστικά των 450 χρόνων του Roldanillo: στον Οβελίσκο κρύβεται η Χρονοκάψουλα (Τούρμπο!), στο νεκροταφείο υπάρχει μυστήριο και βόρεια το Aguapanela!',
      opts: [
        'Διάσωση των ιστορικών αρχείων των 450 ετών και εξερεύνηση των στοιχείων',
        'Ευγενική ακρόαση χωρίς καταγραφή της προφορικής ιστορίας',
        'Αγνόηση της σοφίας των ηλικιωμένων'
      ],
      replies: [
        'Ευχαριστώ Luci! Η μνήμη φωτίζει το μέλλον.',
        'Καλό (~40%), αλλά η καταγραφή έχει μεγαλύτερη αξία.',
        'Το 70% απορρίπτει την απαξίωση των ηλικιωμένων.'
      ]
    },
    ar: {
      role: 'حكيم البلدة — الذاكرة التاريخية والأسرار',
      text: 'استمعي جيداً يا لوسي! أعرف أسرار 450 عاماً من تاريخ رولدانيو: عند المسلة توجد كبسولة الزمن (وضع التوربو!)، وفي المقبرة لغز قديم، وشمالاً موقع أغوابانيلا!',
      opts: [
        'حفظ الأرشيف التاريخي لـ 450 عاماً وتتبع دلائله في رولدانيو',
        'الاستماع بأدب دون توثيق الذاكرة الشعبية',
        'تجاهل حكمة كبار السن وتحذيراتهم'
      ],
      replies: [
        'بارك الله فيك يا لوسي! الذاكرة تصنع مستقبلاً صامداً.',
        'حديث لطيف (~40%) لكن التوثيق أهم.',
        'يرفض 70% من السكان تجاهل حكمة كبار السن.'
      ]
    },
    emp: {
      role: 'Embena Kirá Anciano — Memoria 450 años',
      text: 'Bía bʉa Luci! Obelisco kirá Cápsula del Tiempo (Turbo!), cementerio misterio akʉ Aguapanela kãrã!',
      opts: [
        'Rescatar la memoria de 450 años y seguir las pistas',
        'Escuchar sin guardar los archivos (40%)',
        'Ignorar la sabiduría de los mayores (70% kãĩda)'
      ],
      replies: ['¡Bía kirá anciano!', 'Bía wã (~40%).', 'Embena 70% kãĩda.']
    }
  },

  granjera: {
    en: {
      role: 'Poultry Farmer & Rural Entrepreneur — South Countryside',
      text: 'Welcome to the countryside, Luci! My chicken farm supplies eggs and rural jobs. Let’s apply balanced N-P-K agroecology to grow, bloom, and fill harvests!',
      opts: [
        'Build a fair-price farm-to-market alliance and train farmers in N-P-K agroecology',
        'Sell only limited baskets at the farm gate without reaching downtown markets',
        'Overuse harsh chemicals that harm soil and rivers'
      ],
      replies: [
        'Wonderful! Fresh food for Roldanillo and thriving rural jobs.',
        'Helps a little (~40%), though downtown families still need produce.',
        '70% of rural and town neighbors reject polluting our soil and water!'
      ]
    },
    fr: {
      role: 'Fermière Avicole et Entrepreneure Rurale',
      text: 'Bienvenue à la campagne, Luci ! Ma ferme avicole crée des emplois et nourrit la ville. Utilisons l’agroécologie N-P-K pour des récoltes saines !',
      opts: [
        'Créer une alliance ferme-marché à prix justes et former à l’agroécologie N-P-K',
        'Vendre seulement quelques paniers à la ferme sans approvisionner le centre',
        'Abuser de produits chimiques polluant les sols et les rivières'
      ],
      replies: [
        'Formidable ! Aliments frais et emplois ruraux préservés.',
        'Aide partielle (~40 %), le centre manque encore de produits.',
        '70 % des habitants refusent la pollution de nos terres !'
      ]
    },
    pl: {
      role: 'Rolniczka i Przedsiębiorczyni — Gospodarstwo na Południu',
      text: 'Witaj na wsi, Luci! Moja farma dostarcza jajka i miejsca pracy. Zadbajmy o zbilansowane nawożenie N-P-K i zdrowe plony!',
      opts: [
        'Stworzyć sprawiedliwy sojusz rolników z targiem i promować agroekologię N-P-K',
        'Sprzedawać tylko małe kosze przy farmie bez dostaw do centrum',
        'Stosować nadmiar chemii niszczącej glebę i rzeki'
      ],
      replies: [
        'Wspaniale! Świeża żywność dla Roldanillo i wsparcie wsi.',
        'Częściowa pomoc (~40%), centrum wciąż czeka na dostawy.',
        '70% mieszkańców sprzeciwia się zanieczyszczaniu ziemi!'
      ]
    },
    fi: {
      role: 'Maatilayrittäjä — Eteläinen maaseutu',
      text: 'Tervetuloa maaseudulle, Luci! Kanatilani tuo ruokaa ja työtä. Käytetään kestävää N-P-K-viljelyä terveelliseen satoon!',
      opts: [
        'Luo reilun hinnan torikumppanuus ja kouluta viljelijöitä N-P-K-agroekologiaan',
        'Myy vain pieni määrä tuotteita tilalta ilman keskustan jakelua',
        'Käytä liikaa maaperää ja jokia saastuttavia kemikaaleja'
      ],
      replies: [
        'Hienoa! Tuoretta ruokaa ja elinvoimainen maaseutu.',
        'Auttaa hieman (~40 %), mutta keskusta tarvitsee ruokaa.',
        '70 % asukkaista vastustaa vesistöjen saastuttamista!'
      ]
    },
    el: {
      role: 'Αγρότισσα & Επιχειρηματίας — Νότια Ύπαιθρος',
      text: 'Καλώς ήρθες στην ύπαιθρο, Luci! Η φάρμα μου προσφέρει αυγά και θέσεις εργασίας. Ας εφαρμόσουμε αγροοικολογία N-P-K!',
      opts: [
        'Δίκαιη συνεργασία αγροτών-αγοράς και εκπαίδευση στην αγροοικολογία N-P-K',
        'Πώληση λίγων καλαθιών μόνο στη φάρμα χωρίς τροφοδοσία του κέντρου',
        'Υπερβολική χρήση χημικών που ρυπαίνουν το έδαφος και το ποτάμι'
      ],
      replies: [
        'Υπέροχα! Φρέσκα τρόφιμα και ισχυρή τοπική οικονομία.',
        'Μερική βοήθεια (~40%), το κέντρο χρειάζεται προμήθειες.',
        'Το 70% απορρίπτει τη ρύπανση της γης και των νερών!'
      ]
    },
    ar: {
      role: 'مزارعة ورائدة أعمال ريفية — الريف الجنوبي',
      text: 'مرحباً بك في الريف يا لوسي! مزرعتي توفر البيض وفرص العمل. لنطبق الزراعة المستدامة N-P-K لمحاصيل صحية!',
      opts: [
        'إنشاء تحالف مباشر بأسعار عادلة بين المزارعين والسوق وتدريب على الزراعة N-P-K',
        'بيع كميات محدودة بالمزرعة فقط دون إمداد وسط المدينة',
        'الإفراط في المواد الكيميائية الملوثة للتربة والأنهار'
      ],
      replies: [
        'رائع! غذاء طازج لرولدانيو ووظائف ريفية مزدهرة.',
        'مساعدة جزئية (~40%) لكن وسط المدينة لا يزال بحاجة للإمداد.',
        'يرفض 70% من السكان تلويث التربة والمياه!'
      ]
    },
    emp: {
      role: 'Drua Wera (Granjera del Campo)',
      text: 'Bía bʉa Luci! Mʉ granja gallinas drua bía N-P-K cultivos ñua.',
      opts: [
        'Alianza directa con mercados a precio justo y agroecología N-P-K',
        'Vender solo un poco en la granja (40%)',
        'Usar químicos dañinos que contaminan el agua (70% kãĩda)'
      ],
      replies: ['¡Drua bía cosecha!', 'Bía wã (~40%).', 'Embena 70% kãĩda.']
    }
  },

  brigada_juvenil: {
    en: {
      role: 'Youth Volunteer Brigade (Mateo, Sofía & Camilo — Collective)',
      text: 'Hey Luci! We are Mateo, Sofía, and Camilo — the Youth Debris Brigade! Tell us how to deploy our wheelbarrows right now:',
      opts: [
        'Activate FULL-SPEED rubble cleanup across all blocked avenues right now!',
        'Combine steady debris clearing with recycling & sorting bricks for rebuilding',
        'Take a break and clear only a few bricks slowly'
      ],
      replies: [
        'Copy that, Luci! Youth Brigade rolling out at full speed to clear every road!',
        'Awesome eco-rebuilding! Sorting reusable bricks while clearing streets.',
        'Got it — resting for now; talk to us anytime to go full speed!'
      ]
    },
    fr: {
      role: 'Brigade de Jeunes Volontaires (Mateo, Sofía et Camilo)',
      text: 'Salut Luci ! Nous sommes Mateo, Sofía et Camilo, la Brigade de Jeunes ! Quelle mission nous donnes-tu maintenant ?',
      opts: [
        'Activer le déblaiement INTENSIF des gravats sur toutes les rues bloquées !',
        'Déblayer tout en recyclant les briques réutilisables pour la reconstruction',
        'Faire une pause et ramasser lentement quelques gravats'
      ],
      replies: [
        'C’est parti Luci ! La brigade nettoie toute la ville à pleine vitesse !',
        'Super recyclage solidaire ! On trie les briques utiles.',
        'Entendu, on ralentit ; appelle-nous quand tu veux accélérer !'
      ]
    },
    pl: {
      role: 'Młodzieżowa Brygada Wolontariuszy (Mateo, Sofía i Camilo)',
      text: 'Hej Luci! Jesteśmy Mateo, Sofía i Camilo — Młodzieżowa Brygada! Jak mamy teraz działać?',
      opts: [
        'Uruchomić PEŁNE tempo sprzątania gruzu ze wszystkich zablokowanych ulic!',
        'Sprzątać gruz i jednocześnie segregować cegły do ponownej odbudowy',
        'Zrobić przerwę i sprzątać powoli tylko małe sterty'
      ],
      replies: [
        'Ruszamy pełną parą, Luci! Ulice będą czyste!',
        'Świetny plan ekologicznej odbudowy!',
        'Dobrze — odpoczywamy; zawołaj nas, gdy mamy przyspieszyć!'
      ]
    },
    fi: {
      role: 'Nuorten vapaaehtoisprikaati (Mateo, Sofía ja Camilo)',
      text: 'Hei Luci! Olemme Mateo, Sofía ja Camilo — nuorisoprikaati! Mihin ohjaat meidät nyt?',
      opts: [
        'Käynnistä TÄYSI raivausteho kaikille tukituille kaduille heti!',
        'Siivoa rauniot ja kierrätä ehjät tiilet jälleenrakennukseen',
        'Pidä tauko ja siivoa vain hitaasti muutama kasa'
      ],
      replies: [
        'Selvä Luci! Nuorisoprikaati lähtee täydellä vauhdilla!',
        'Mahtavaa kierrätystä ja jälleenrakennusta!',
        'Selvä — lepäämme hetken; kutsu meidät taas milloin vain!'
      ]
    },
    el: {
      role: 'Ομάδα Νέων Εθελοντών (Mateo, Sofía & Camilo)',
      text: 'Γεια Luci! Είμαστε ο Mateo, η Sofía και ο Camilo — η Ομάδα Νέων! Πώς να δράσουμε τώρα;',
      opts: [
        'Ενεργοποίηση ΠΛΗΡΟΥΣ ρυθμού καθαρισμού μπάζων σε όλους τους δρόμους!',
        'Καθαρισμός μπάζων με ανακύκλωση τούβλων για ανοικοδόμηση',
        'Μικρό διάλειμμα και αργός καθαρισμός'
      ],
      replies: [
        'Έγινε Luci! Ξεκινάμε με πλήρη ταχύτητα!',
        'Τέλεια ιδέα ανακύκλωσης και ανοικοδόμησης!',
        'Εντάξει — μίλησέ μας όποτε θέλεις να επιταχύνουμε!'
      ]
    },
    ar: {
      role: 'فريق الشباب المتطوع (ماتيو وصوفيا وكاميلو)',
      text: 'مرحباً لوسي! نحن ماتيو وصوفيا وكاميلو — فريق الشباب لإزالة الأنقاض! كيف نتحرك الآن؟',
      opts: [
        'تفعيل تنظيف الأنقاض بأقصى سرعة في جميع الشوارع المغلقة الآن!',
        'تنظيف الأنقاض مع فرز الطوب الصالح لإعادة البناء والتدوير',
        'أخذ استراحة والعمل ببطء على كميات قليلة'
      ],
      replies: [
        'حاضر يا لوسي! فريق الشباب ينطلق بأقصى سرعة لفتح الطرق!',
        'فكرة رائعة لإعادة التدوير والبناء!',
        'حسناً، سنرتاح قليلاً — نادِنا في أي وقت للتنشيط!'
      ]
    },
    emp: {
      role: 'Brigada Juvenil (Mateo, Sofía akʉ Camilo)',
      text: 'Bía bʉa Luci! Brigada Juvenil o bía escombros limpiar lista:',
      opts: [
        '¡Limpiar escombros a máxima velocidad ahora mismo!',
        'Limpiar y reciclar ladrillos útiles para reconstruir',
        'Descansar un poco y limpiar despacio'
      ],
      replies: ['¡Brigada Juvenil en marcha rápida!', '¡Reciclaje y limpieza bía!', 'En pausa, avísanos pronto.']
    }
  },

  don_leo: {
    en: {
      role: 'Hardware Store Owner — Logistics & Reconstruction Pricing',
      text: "Hey Luci! I'm Don Leo, owner of the Hardware Store. Roofing sheets, iron rebar, and cement all move through my store — fair pricing and smart logistics make or break Roldanillo's recovery. What policy should we adopt?",
      opts: [
        'Freeze fair community prices, coordinate direct supplier logistics, and prioritize urgent buildings & families',
        'Keep standard market prices with small discounts only for large private contractors',
        'Raise margins and hoard key materials to sell to the highest bidder during scarcity'
      ],
      replies: [
        'Deal, Luci! Fair prices and coordinated deliveries will lift Roldanillo back up fast.',
        'Partial support (~40%): contractors benefit, though families need fairer access.',
        '70% of residents strongly reject price gouging on essential rebuilding materials!'
      ]
    },
    fr: {
      role: 'Propriétaire de la Quincaillerie — Logistique & Prix',
      text: 'Salut Luci ! Je suis Don Leo, propriétaire de la Quincaillerie. Tôles, fers et ciment passent par ici : une bonne logistique et des prix justes sont décisifs pour reconstruire Roldanillo. Quelle stratégie choisir ?',
      opts: [
        'Bloquer des prix solidaires, organiser la logistique directe et prioriser les urgences',
        'Garder les prix du marché avec des remises réservées aux grands entrepreneurs',
        'Augmenter les prix et stocker les matériaux pour les vendre au plus offrant'
      ],
      replies: [
        'Marché conclu, Luci ! Prix justes et livraisons rapides pour toute la communauté.',
        'Soutien partiel (~40 %), les familles attendent davantage d’aide.',
        '70 % des habitants rejettent fermement la spéculation sur les matériaux !'
      ]
    },
    pl: {
      role: 'Właściciel Sklepu Budowlanego — Logistyka i Ceny',
      text: 'Cześć Luci! Jestem Don Leo, właściciel sklepu budowlanego. Blachy, pręty i cement przechodzą przez mój magazyn — uczciwe ceny i dobra logistyka decydują o odbudowie Roldanillo. Co robimy?',
      opts: [
        'Utrzymać uczciwe ceny solidarnościowe, skoordynować dostawy i nadać priorytet kluczowym budynkom',
        'Stosować ceny rynkowe ze zniżkami tylko dla dużych wykonawców',
        'Podnieść ceny i gromadzić materiały, sprzedając je temu, kto da najwięcej'
      ],
      replies: [
        'Umowa stoi, Luci! Uczciwe ceny i sprawna logistyka przyspieszą odbudowę.',
        'Częściowe poparcie (~40%), rodziny nadal mają wysokie koszty.',
        '70% mieszkańców sprzeciwia się spekulacji materiałami budowlanymi!'
      ]
    },
    fi: {
      role: 'Rautakaupan omistaja — Logistiikka ja hinnat',
      text: 'Hei Luci! Olen Don Leo, rautakaupan omistaja. Kattopellit, harjateräs ja sementti kulkevat kauttani — reilut hinnat ja hyvä logistiikka ratkaisevat Roldanillon jälleenrakennuksen. Mitä päätämme?',
      opts: [
        'Jäädytä reilut yhteisöhinnat, järjestä suorat kuljetukset ja priorisoi kiireelliset kohteet',
        'Pidä markkinahinnat ja anna alennuksia vain suurille urakoitsijoille',
        'Nosta hintoja pulan aikana ja myy eniten tarjoavalle'
      ],
      replies: [
        'Selvä juttu, Luci! Reilut hinnat ja nopea logistiikka nostavat kaupungin jaloilleen.',
        'Osittainen tuki (~40 %), perheet tarvitsevat lisää tukea.',
        '70 % asukkaista vastustaa hintakeinottelua!'
      ]
    },
    el: {
      role: 'Ιδιοκτήτης Σιδηροπωλείου — Εφοδιασμός & Τιμές',
      text: 'Γεια σου Luci! Είμαι ο Don Leo, ιδιοκτήτης του σιδηροπωλείου. Δίκαιες τιμές και σωστή εφοδιαστική αλυσίδα κρίνουν την ανοικοδόμηση του Roldanillo. Τι προτείνεις;',
      opts: [
        'Δίκαιες τιμές αλληλεγγύης, συντονισμένες παραδόσεις και προτεραιότητα σε κρίσιμα κτίρια',
        'Τιμές αγοράς με εκπτώσεις μόνο για μεγάλους εργολάβους',
        'Αύξηση τιμών εκμεταλλευόμενοι την έλλειψη υλικών'
      ],
      replies: [
        'Συμφωνώ, Luci! Δίκαιες τιμές και γρήγορος εφοδιασμός για όλους.',
        'Μερική στήριξη (~40%), οι οικογένειες χρειάζονται περισσότερη βοήθεια.',
        'Το 70% απορρίπτει την αισχροκέρδεια στα οικοδομικά υλικά!'
      ]
    },
    ar: {
      role: 'صاحب متجر مواد البناء — اللوجستيات والأسعار',
      text: 'مرحباً لوسي! أنا دون ليو، صاحب متجر مواد البناء. الأسعار العادلة وتنظيم التوريد حاسمان لإعادة إعمار رولدانيو. أي سياسة نعتمد؟',
      opts: [
        'تثبيت أسعار عادلة وتنظيم التوصيل المباشر وإعطاء الأولوية للمباني العاجلة والأسر المتضررة',
        'إبقاء أسعار السوق مع خصومات لكبار المقاولين فقط',
        'رفع الأسعار واحتكار المواد لبيعها لمن يدفع أكثر'
      ],
      replies: [
        'اتفقنا يا لوسي! الأسعار العادلة واللوجستيات السريعة ستنهض بالبلدة.',
        'تأييد جزئي (~40%)، فالأسر الصغيرة ما زالت تحتاج دعماً أكبر.',
        'يرفض 70% من السكان استغلال الأزمة ورفع أسعار مواد البناء!'
      ]
    },
    emp: {
      role: 'Ferretería Kirá — Don Leo (Logística akʉ Precios)',
      text: '¡Quiubo Luci! Mʉ Don Leo, dueño de la Ferretería. Logística y precios justos son clave para reconstruir Roldanillo:',
      opts: [
        'Precios justos solidarios y logística directa prioritaria para la comunidad',
        'Descuentos solo a grandes obras (40%)',
        'Subir precios y acaparar materiales (70% kãĩda)'
      ],
      replies: ['¡Trato hecho, Luci! Precios justos bía.', 'Bía wã (~40%).', 'Embena 70% kãĩda.']
    }
  }
};

// ============================================================================
// 2. TRADUCCIONES DE LOS 3 ESTILOS DE PARAPENTISTAS (Competidor / Freeflyer / Novato)
// ============================================================================
const PARAGLIDER_I18N = {
  competidor: {
    en: {
      role: (p) => `Competition Paraglider — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Competitor] Hi Luci! I'm ${p.name}. I came to compete at Aguapanela Launch, and administrative order is crucial: punctual task logistics, quiet places to rest well before race tasks, healthy meals, and urgently — bilingual menus and bilingual customer service!`,
      opts: [
        'Promote administrative order at Aguapanela, quiet rest hours, healthy bilingual menus, and English staff training',
        'Organize task transport only, without improving bilingual menus or healthy food options',
        'Keep administrative chaos, late-night noise, and zero bilingual service for competitors'
      ],
      replies: [
        'Spot on! Good logistics, proper rest, healthy food, and bilingual service make Roldanillo world-class.',
        'Helps a bit (~40%), but without bilingual menus and healthy meals competitors still struggle.',
        '70% of locals and pilots disagree: without order, rest, and bilingual service, competitions will leave!'
      ]
    },
    fr: {
      role: (p) => `Parapentiste Compétiteur — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Compétiteur] Salut Luci ! Je suis ${p.name}. Je participe aux manches à Aguapanela : il nous faut un bon ordre administratif, du repos au calme, une cuisine saine, et surtout des menus bilingues et du personnel bilingue !`,
      opts: [
        'Renforcer l’ordre administratif à Aguapanela, le repos nocturne, les menus sains bilingues et la formation du personnel',
        'Organiser seulement le transport sans menus bilingues ni repas sains',
        'Laisser le désordre administratif, le bruit nocturne et aucun service bilingue'
      ],
      replies: [
        'Exactement ! Organisation, repos, cuisine saine et accueil bilingue feront rayonner Roldanillo.',
        'Aide partielle (~40 %), mais le manque de menus bilingues reste un frein.',
        '70 % des habitants et pilotes désapprouvent ce manque d’organisation !'
      ]
    },
    pl: {
      role: (p) => `Paralotniarz Zawodnik — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Zawodnik] Cześć Luci! Jestem ${p.name}. Przyleciałem na zawody w Aguapanela: zależy nam na porządku organizacyjnym, spokojnym śnie przed konkurencjami, zdrowym jedzeniu oraz dwujęzycznych menu i obsłudze!`,
      opts: [
        'Wprowadzić porządek organizacyjny w Aguapanela, ciszę nocną, zdrowe dwujęzyczne menu i szkolenie obsługi',
        'Zorganizować tylko transport na start bez dwujęzycznych menu i zdrowej diety',
        'Zostawić chaos organizacyjny, hałas w nocy i brak obsługi dwujęzycznej'
      ],
      replies: [
        'Świetnie! Dobra logistyka, wypoczynek, zdrowa kuchnia i obsługa dwujęzyczna to sukces.',
        'Częściowe wsparcie (~40%), ale brak dwujęzycznych menu nadal przeszkadza.',
        '70% mieszkańców i pilotów sprzeciwia się takiemu zaniedbaniu!'
      ]
    },
    fi: {
      role: (p) => `Kilpavarjoliitäjä — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Kilpailija] Hei Luci! Olen ${p.name}. Tulin kilpailemaan Aguapanelaan: tarvitsemme hyvää hallinnollista järjestystä, rauhallista lepoa, terveellistä ruokaa sekä kaksikielisiä ruokalistoja ja palvelua!`,
      opts: [
        'Kehitä Aguapanelan hallintoa, yörauhaa, terveellisiä kaksikielisiä ruokalistoja ja kielikoulutusta',
        'Järjestä vain kuljetukset ilman kaksikielisiä ruokalistoja tai terveellistä ruokaa',
        'Säilytä hallinnollinen kaaos, yömelu ja pelkkä yksikielinen palvelu'
      ],
      replies: [
        'Täydellistä! Hyvä lepo, järjestys, terveellinen ruoka ja kaksikielisyys nostavat Roldanillon huipulle.',
        'Auttaa hieman (~40 %), mutta kaksikieliset ruokalistat puuttuvat yhä.',
        '70 % paikallisista ja lentäjistä vastustaa tätä!'
      ]
    },
    el: {
      role: (p) => `Αγωνιζόμενος Αλεξιπτωτιστής — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Αγωνιζόμενος] Γεια Luci! Είμαι ο/η ${p.name}. Ήρθα για τους αγώνες στο Aguapanela: χρειαζόμαστε διοικητική τάξη, ήσυχη ξεκούραση, υγιεινό φαγητό και δίγλωσσα μενού με δίγλωσσο προσωπικό!`,
      opts: [
        'Διοικητική τάξη στο Aguapanela, ήσυχη ξεκούραση, υγιεινά δίγλωσσα μενού και εκπαίδευση προσωπικού',
        'Μόνο μεταφορά στις πτήσεις χωρίς δίγλωσσα μενού ή υγιεινή διατροφή',
        'Διατήρηση αταξίας, νυχτερινού θορύβου και καμίας δίγλωσσης εξυπηρέτησης'
      ],
      replies: [
        'Ακριβώς! Τάξη, ξεκούραση, υγιεινό φαγητό και δίγλωσση εξυπηρέτηση κάνουν τη διαφορά.',
        'Μερική βοήθεια (~40%), αλλά λείπουν τα δίγλωσσα μενού.',
        'Το 70% διαφωνεί με την έλλειψη οργάνωσης και δίγλωσσης εξυπηρέτησης!'
      ]
    },
    ar: {
      role: (p) => `طيار شراعي متسابق — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • متسابق] مرحباً لوسي! أنا ${p.name}. جئت للمنافسة في أغوابانيلا، ويهمنا التنظيم الإداري الجيد والراحة الهادئة والطعام الصحي، وخاصة توفير قوائم طعام وموظفين ثنائيي اللغة!`,
      opts: [
        'تعزيز التنظيم الإداري في أغوابانيلا وساعات الهدوء والقوائم الصحية ثنائية اللغة وتدريب الموظفين',
        'تنظيم النقل للمنافسات فقط دون تحسين القوائم ثنائية اللغة أو الطعام الصحي',
        'الإبقاء على الفوضى الإدارية والضوضاء الليلية دون أي خدمة ثنائية اللغة'
      ],
      replies: [
        'ممتاز! بالتنظيم والراحة والغذاء الصحي والخدمة ثنائية اللغة تصبح رولدانيو عالمية.',
        'دعم جزئي (~40%) لكن غياب القوائم ثنائية اللغة ما زال صعباً.',
        'يرفض 70% من السكان والطيارين هذا الإهمال!'
      ]
    },
    emp: {
      role: (p) => `Kãrã Competidor — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Competidor] Bía bʉa Luci! Mʉ ${p.name}. Aguapanela mangas orden administrativo, buen descanso, comida saludable akʉ menús bilingües falta!`,
      opts: [
        'Orden administrativo en Aguapanela, descanso tranquilo, comida saludable y servicio bilingüe',
        'Solo transporte a mangas sin menús bilingües (40%)',
        'Desorden, ruido nocturno y cero atención bilingüe (70% kãĩda)'
      ],
      replies: ['¡Bía kirá competidores!', 'Bía wã (~40%).', 'Embena 70% kãĩda.']
    }
  },

  freeflyer: {
    en: {
      role: (p) => `Freeflyer Paraglider — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Freeflyer] Hi Luci! I'm ${p.name}. Besides free-flying from Aguapanela, I love local and regional tourism — coffee farms, Museo Rayo, food, and non-flying activities! We just really need bilingual menus and bilingual staff.`,
      opts: [
        'Create regional tourism routes for freeflyers (Museo Rayo, coffee, hiking, culture) with bilingual guides and menus',
        'Hand out a Spanish-only town map with no regional activities or bilingual staff',
        'Ignore freeflyers, offer no local tourism, and provide zero bilingual hospitality'
      ],
      replies: [
        'Amazing! Freeflyers will stay longer exploring the whole region and recommending Roldanillo!',
        'Somewhat helpful (~40%), though bilingual hospitality would unlock so much more.',
        '70% of locals and hosts disagree: freeflyers bring vibrant tourism all year!'
      ]
    },
    fr: {
      role: (p) => `Parapentiste Freeflyer — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Freeflyer] Salut Luci ! Je suis ${p.name}. En plus du vol libre à Aguapanela, j’adore le tourisme local et régional : café, Musée Rayo, gastronomie et activités hors vol ! Il manque juste des menus et un accueil bilingues.`,
      opts: [
        'Créer des circuits de tourisme régional pour freeflyers avec guides et menus bilingues',
        'Donner seulement un plan en espagnol sans activités régionales ni personnel bilingue',
        'Ignorer les freeflyers sans offre touristique ni accueil bilingue'
      ],
      replies: [
        'Génial ! Les freeflyers resteront plus longtemps découvrir toute la région.',
        'Aide limitée (~40 %), le manque de service bilingue freine les visites.',
        '70 % des habitants désapprouvent de négliger les freeflyers !'
      ]
    },
    pl: {
      role: (p) => `Paralotniarz Freeflyer — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Freeflyer] Cześć Luci! Jestem ${p.name}. Oprócz latania w Aguapanela uwielbiam lokalną i regionalną turystykę — kawę, Muzeum Rayo i atrakcje poza lataniem! Brakuje tylko dwujęzycznych menu i obsługi.`,
      opts: [
        'Stworzyć regionalne trasy turystyczne dla freeflyerów z dwujęzycznymi przewodnikami i menu',
        'Rozdać tylko mapę po hiszpańsku bez regionalnych atrakcji i dwujęzycznej obsługi',
        'Zignorować freeflyerów i nie rozwijać turystyki ani dwujęzyczności'
      ],
      replies: [
        'Wspaniale! Freeflyerzy zostaną dłużej i polecą Roldanillo całemu światu!',
        'Częściowa pomoc (~40%), brak obsługi po angielsku nadal utrudnia zwiedzanie.',
        '70% mieszkańców sprzeciwia się pomijaniu freeflyerów!'
      ]
    },
    fi: {
      role: (p) => `Freeflyer-varjoliitäjä — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Freeflyer] Hei Luci! Olen ${p.name}. Lentämisen lisäksi rakastan paikallista ja alueellista matkailua — kahvitiloja, Rayo-museota ja kulttuuria! Kaipaamme vain kaksikielisiä ruokalistoja ja palvelua.`,
      opts: [
        'Luo alueellisia matkailureittejä freeflyereille kaksikielisin oppain ja ruokalistoin',
        'Anna vain espanjankielinen kartta ilman aktiviteetteja tai kaksikielistä palvelua',
        'Ohita freeflyerit ilman matkailutarjontaa tai kielipalveluja'
      ],
      replies: [
        'Upeaa! Freeflyerit viipyvät pidempään tutustumassa alueeseen!',
        'Auttaa hieman (~40 %), mutta kielimuuri vaikeuttaa matkailua.',
        '70 % paikallisista vastustaa freeflyereiden sivuuttamista!'
      ]
    },
    el: {
      role: (p) => `Freeflyer Αλεξιπτωτιστής — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Freeflyer] Γεια Luci! Είμαι ο/η ${p.name}. Πέρα από την πτήση στο Aguapanela, απολαμβάνω τον τοπικό και περιφερειακό τουρισμό και δράσεις εκτός πτήσης! Λείπουν μόνο δίγλωσσα μενού και εξυπηρέτηση.`,
      opts: [
        'Δημιουργία διαδρομών περιφερειακού τουρισμού για freeflyers με δίγλωσσους οδηγούς και μενού',
        'Μόνο ένας χάρτης στα ισπανικά χωρίς δραστηριότητες ή δίγλωσσο προσωπικό',
        'Αγνόηση των freeflyers χωρίς τουριστική προσφορά ή δίγλωσση εξυπηρέτηση'
      ],
      replies: [
        'Φανταστικά! Οι freeflyers θα μένουν περισσότερο στην περιοχή!',
        'Μερική βοήθεια (~40%), η έλλειψη δίγλωσσης εξυπηρέτησης περιορίζει τις δράσεις.',
        'Το 70% διαφωνεί με την παραμέληση των freeflyers!'
      ]
    },
    ar: {
      role: (p) => `طيار شراعي حر (Freeflyer) — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • طيران حر] مرحباً لوسي! أنا ${p.name}. إلى جانب الطيران من أغوابانيلا، أستمتع بالسياحة المحلية والإقليمية وزيارة متحف رايو والمزارع والأنشطة الثقافية! نحتاج فقط لقوائم وخدمة ثنائية اللغة.`,
      opts: [
        'إنشاء مسارات سياحة إقليمية للطيارين الأحرار مع مرشدين وقوائم طعام ثنائية اللغة',
        'تقديم خريطة بالإسبانية فقط دون أنشطة إقليمية أو موظفين ثنائيي اللغة',
        'تجاهل الطيارين الأحرار دون عروض سياحية أو خدمة ثنائية اللغة'
      ],
      replies: [
        'رائع! سيبقى الطيارون الأحرار لفترة أطول لاستكشاف المنطقة كلها!',
        'مساعدة محدودة (~40%) مع استمرار حاجز اللغة.',
        'يرفض 70% من السكان إهمال طياري الطيران الحر!'
      ]
    },
    emp: {
      role: (p) => `Kãrã Freeflyer — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Freeflyer] Bía bʉa Luci! Mʉ ${p.name}. Aguapanela vuelo akʉ turismo local y regional bía, ¡hace falta servicio y menús bilingües!`,
      opts: [
        'Rutas de turismo regional y cultural con guías y menús bilingües',
        'Solo folleto en español sin servicio bilingüe (40%)',
        'Ignorar a los freeflyers y al turismo local (70% kãĩda)'
      ],
      replies: ['¡Turismo regional bía!', 'Bía wã (~40%).', 'Embena 70% kãĩda.']
    }
  },

  novato: {
    en: {
      role: (p) => `Novice Paraglider — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Novice] Hi Luci! I'm ${p.name}. I'm learning to fly safely at Aguapanela Launch, and bilingual instructions plus bilingual restaurant menus would help newcomers so much!`,
      opts: [
        'Connect newcomers with certified bilingual instructors, clear Aguapanela signage, and bilingual shop guides',
        'Give brief Spanish-only notes without bilingual menus or guides',
        'Let novices launch without equipment checks, translators, or wind warnings'
      ],
      replies: [
        'What a relief to have bilingual instruction and warm hospitality!',
        'Basic help (~40%), though the language barrier still makes things tricky.',
        '70% of leaders reject putting novice pilots at risk!'
      ]
    },
    fr: {
      role: (p) => `Parapentiste Débutant — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Débutant] Salut Luci ! Je suis ${p.name}. J’apprends à voler à Aguapanela : des instructeurs bilingues et des menus traduits aideraient énormément !`,
      opts: [
        'Mettre en relation avec des instructeurs bilingues certifiés et des commerces avec menus bilingues',
        'Donner seulement quelques indications en espagnol sans traduction',
        'Laisser décoller les débutants sans contrôle ni avertissement météo'
      ],
      replies: [
        'Quel soulagement d’avoir un accompagnement bilingue et sûr !',
        'Aide basique (~40 %), la barrière de la langue reste difficile.',
        '70 % de la communauté refuse de mettre les débutants en danger !'
      ]
    },
    pl: {
      role: (p) => `Początkujący Paralotniarz — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Początkujący] Cześć Luci! Jestem ${p.name}. Uczę się latać w Aguapanela — dwujęzyczni instruktorzy i dwujęzyczne menu bardzo by pomogły!`,
      opts: [
        'Połączyć z dwujęzycznymi instruktorami, czytelnym oznakowaniem i dwujęzycznym przewodnikiem po mieście',
        'Dać tylko krótką ulotkę po hiszpańsku bez tłumaczenia',
        'Pozwolić na start bez kontroli sprzętu i ostrzeżeń pogodowych'
      ],
      replies: [
        'Świetnie! Dwujęzyczna opieka daje pewność i bezpieczeństwo.',
        'Podstawowa pomoc (~40%), ale bariera językowa pozostaje.',
        '70% społeczności nie zgadza się na ryzykowanie bezpieczeństwa!'
      ]
    },
    fi: {
      role: (p) => `Aloitteleva varjoliitäjä — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Aloittelija] Hei Luci! Olen ${p.name}. Opettelen lentämään Aguapanelassa — kaksikielinen ohjaus ja ruokalistat auttaisivat todella paljon!`,
      opts: [
        'Yhdistä kaksikielisiin kouluttajiin, selkeisiin opasteisiin ja kaksikielisiin ravintoloihin',
        'Anna vain lyhyet espanjankieliset ohjeet ilman käännöksiä',
        'Anna aloittelijoiden lentää ilman turvatarkastusta ja tuulivaroituksia'
      ],
      replies: [
        'Mahtavaa saada kaksikielistä ohjausta ja turvaa!',
        'Perusapu (~40 %), mutta kielimuuri haittaa yhä.',
        '70 % yhteisöstä vastustaa turvallisuuden vaarantamista!'
      ]
    },
    el: {
      role: (p) => `Αρχάριος Αλεξιπτωτιστής — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Αρχάριος] Γεια Luci! Είμαι ο/η ${p.name}. Μαθαίνω στο Aguapanela και οι δίγλωσσοι εκπαιδευτές με δίγλωσσα μενού θα βοηθούσαν πολύ!`,
      opts: [
        'Σύνδεση με πιστοποιημένους δίγλωσσους εκπαιδευτές και δίγλωσσο οδηγό καταστημάτων',
        'Σύντομες οδηγίες μόνο στα ισπανικά χωρίς δίγλωσσα μενού',
        'Απογείωση αρχαρίων χωρίς έλεγχο εξοπλισμού και προειδοποίηση ανέμου'
      ],
      replies: [
        'Τι ανακούφιση να υπάρχει δίγλωσση καθοδήγηση!',
        'Βασική βοήθεια (~40%), αλλά το γλωσσικό εμπόδιο μένει.',
        'Το 70% απορρίπτει κάθε κίνδυνο για τους αρχάριους!'
      ]
    },
    ar: {
      role: (p) => `طيار شراعي مبتدئ — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • مبتدئ] مرحباً لوسي! أنا ${p.name}. أتعلم الطيران بأمان في أغوابانيلا، وسيساعدني كثيراً وجود مدربين وقوائم طعام ثنائية اللغة!`,
      opts: [
        'ربطه بمدربين محليين ثنائيي اللغة ولافتات واضحة ودليل مطاعم ثنائي اللغة',
        'تقديم إرشادات سريعة بالإسبانية فقط دون ترجمة',
        'السماح بالإقلاع دون فحص المعدات أو تحذيرات الرياح'
      ],
      replies: [
        'يا للراحة بوجود تدريب وضيافة ثنائية اللغة!',
        'مساعدة أساسية (~40%) لكن حاجز اللغة لا يزال صعباً.',
        'يرفض 70% من القادة تعريض المبتدئين للخطر!'
      ]
    },
    emp: {
      role: (p) => `Kãrã Novato — ${p.flag} ${p.nationality}`,
      text: (p) => `[${p.flag} ${p.nationality} • Novato] Bía bʉa Luci! Mʉ ${p.name}. Aguapanela aprendiendo a volar, ¡instructores y menús bilingües ayudan mucho!`,
      opts: [
        'Instructores locales bilingües y guía bilingüe de comercios',
        'Solo indicaciones en español (40%)',
        'Despegar sin revisión ni traductor (70% kãĩda)'
      ],
      replies: ['¡Bía seguridad bilingüe!', 'Bía wã (~40%).', 'Embena 70% kãĩda.']
    }
  }
};

const ANIMAL_SOUNDS = {
  dog: {
    es: '🐕 ¡Guau, guau! (Firulais mueve la cola alegremente bajo el Samán).',
    emp: '🐕 ¡Guau, guau! (Usa Firulais drua bía bajo el Samán).',
    en: '🐕 Woof, woof! (Firulais wags his tail happily under the Samán tree).',
    fr: '🐕 Ouaf, ouaf ! (Firulais remue joyeusement la queue sous le Samán).',
    pl: '🐕 Hau, hau! (Firulais radośnie merda ogonem pod drzewem Samán).',
    fi: '🐕 Hau, hau! (Firulais heiluttaa häntäänsä iloisesti Samán-puun alla).',
    el: '🐕 Γαβ, γαβ! (Ο Firulais κουνάει χαρούμενα την ουρά του κάτω από το Samán).',
    ar: '🐕 هاو هاو! (فيرولايس يهز ذيله بسعادة تحت شجرة السامان).'
  },
  cat: {
    es: '🐱 ¡Miau! (Michi ronronea frente a Hostel Home y vigila el Obelisco).',
    emp: '🐱 ¡Miau! (Michi Hostel Home akʉ Obelisco bía).',
    en: '🐱 Meow! (Michi purrs in front of Hostel Home watching the Obelisk).',
    fr: '🐱 Miaou ! (Michi ronronne devant Hostel Home face à l’Obélisque).',
    pl: '🐱 Miau! (Michi mruczy przed Hostel Home i pilnuje Obelisku).',
    fi: '🐱 Miau! (Michi kehrää Hostel Homen edessä vartioiden Obeliskia).',
    el: '🐱 Νιάου! (Η Michi γουργουρίζει μπροστά στο Hostel Home).',
    ar: '🐱 مياو! (ميتشي تخرخر أمام هوستل هوم وتراقب المسلة).'
  },
  horse: {
    es: '🐎 ¡Hiiiiii! (Relámpago pasta tranquilo cerca de la granja).',
    emp: '🐎 ¡Hiiiiii! (Caballo Relámpago drua bía).',
    en: '🐎 Neigh! (Relámpago grazes peacefully near the farm).',
    fr: '🐎 Hiiii ! (Relámpago broute paisiblement près de la ferme).',
    pl: '🐎 Ihaha! (Relámpago spokojnie pasie się przy gospodarstwie).',
    fi: '🐎 Ihahaa! (Relámpago laiduntaa rauhassa maatilan lähellä).',
    el: '🐎 Χλιμίντρισμα! (Ο Relámpago βόσκει ήρεμα κοντά στη φάρμα).',
    ar: '🐎 صهيل! (ريلامباغو يرعى بهدوء قرب المزرعة).'
  },
  cow: {
    es: '🐄 ¡Muuu! (Lola disfruta el pasto verde del Valle).',
    emp: '🐄 ¡Muuu! (Vaca Lola drua pasto bía).',
    en: '🐄 Mooo! (Lola enjoys the lush green Valley pasture).',
    fr: '🐄 Meuh ! (Lola savoure l’herbe verte de la Vallée).',
    pl: '🐄 Muuu! (Lola skubie zieloną trawę w Dolinie).',
    fi: '🐄 Ammuu! (Lola nauttii vihreästä laitumesta).',
    el: '🐄 Μουου! (Η Lola απολαμβάνει το πράσινο λιβάδι).',
    ar: '🐄 مووو! (لولا تستمتع بالعشب الأخضر في الوادي).'
  },
  bird: {
    es: '🕊️ ¡Currucucú! (Las aves anidan en las ramas altas del gran Samán).',
    emp: '🕊️ ¡Currucucú! (Imbána aves Samán kãrã bía).',
    en: '🕊️ Coo-coo! (Birds nest in the tall branches of the great Samán).',
    fr: '🕊️ Roucou ! (Les oiseaux nichent dans les hautes branches du Samán).',
    pl: '🕊️ Gru-gru! (Ptaki gniazdują w koronie wielkiego Samána).',
    fi: '🕊️ Kuu-kuu! (Linnut pesivät suuren Samán-puun oksilla).',
    el: '🕊️ Κουρουκού! (Τα πουλιά φωλιάζουν στα κλαδιά του Samán).',
    ar: '🕊️ هديل! (الطيور تعشش في أغصان شجرة السامان العالية).'
  }
};

// ============================================================================
// 3. REPORTE EN VIVO DE DOÑA ROSA EN LOS 8 IDIOMAS
// ============================================================================
export function translateDonaRosaLiveNote(lang, { latestPost, debrisCount, damagedName, season, quakeOccurred }) {
  if (lang === 'es') return null; // Español usa el generador completo de narrative.js
  if (debrisCount > 0 && quakeOccurred) {
    const m = {
      en: `🧹 Street update: I just counted ${debrisCount} rubble piles blocking streets across town — call the Youth Brigade!`,
      fr: `🧹 Nouvelles de la rue : je viens de compter ${debrisCount} tas de gravats dans d’autres rues — appelle la Brigade !`,
      pl: `🧹 Wieści z miasta: naliczyłam właśnie ${debrisCount} sterty gruzu na innych ulicach — wezwij Brygadę Młodzieżową!`,
      fi: `🧹 Katutiedote: laskin juuri ${debrisCount} rauniokasaa muilla kaduilla — kutsu nuorisoprikaati!`,
      el: `🧹 Νέα από τους δρόμους: μέτρησα ${debrisCount} σωρούς μπάζων αλλού στην πόλη — κάλεσε την Ομάδα Νέων!`,
      ar: `🧹 أخبار الشوارع: أحصيت للتو ${debrisCount} كومة أنقاض في شوارع أخرى — استدعِ فريق الشباب!`,
      emp: `🧹 O bía noticia: ¡todavía hay ${debrisCount} escombros en las calles de Roldanillo!`
    };
    return m[lang] || m.en;
  }
  if (damagedName) {
    const m = {
      en: `🏗️ Word on the street: neighbors over in the other sector say "${damagedName}" still needs urgent repair!`,
      fr: `🏗️ Écho du quartier : on raconte que "${damagedName}" a encore besoin de réparations urgentes !`,
      pl: `🏗️ Wieści z dzielnicy: mieszkańcy mówią, że "${damagedName}" wciąż wymaga pilnej naprawy!`,
      fi: `🏗️ Kaupungilla puhutaan, että "${damagedName}" kaipaa yhä kiireellistä korjausta!`,
      el: `🏗️ Νέα από την πόλη: οι γείτονες λένε ότι το "${damagedName}" χρειάζεται ακόμα επισκευή!`,
      ar: `🏗️ أخبار الأحياء: يقول الجيران إن "${damagedName}" ما زال بحاجة ماسة للإصلاح!`,
      emp: `🏗️ Pũrũ noticia: vecinos dicen que "${damagedName}" bía reparar falta.`
    };
    return m[lang] || m.en;
  }
  if (latestPost) {
    const m = {
      en: `📰 Fresh Roldanillo gossip! ${latestPost.author} just stirred things up in another part of town!`,
      fr: `📰 Dernière nouvelle ! ${latestPost.author} vient de faire parler de lui dans un autre quartier !`,
      pl: `📰 Świeże wieści z Roldanillo! ${latestPost.author} właśnie podjął działania w innej części miasta!`,
      fi: `📰 Tuoreita uutisia Roldanillosta! ${latestPost.author} oli juuri toiminnassa toisella puolella kaupunkia!`,
      el: `📰 Φρέσκα νέα! Ο/Η ${latestPost.author} μόλις έδρασε σε άλλη γειτονιά του Roldanillo!`,
      ar: `📰 أخبار طازجة من رولدانيو! ${latestPost.author} قام للتو بتحرك مهم في حي آخر!`,
      emp: `📰 Pũrũ noticia fresca: ¡${latestPost.author} acaba de actuar en otro barrio!`
    };
    return m[lang] || m.en;
  }
  if (season === 'december') {
    const m = {
      en: '🎄 December magic! Christmas trees and fireworks are lighting up the parks and the band is rehearsing "Feliz Navidad"!',
      fr: '🎄 Magie de décembre ! Sapins lumineux et feux d’artifice illuminent les parcs !',
      pl: '🎄 Grudniowa magia! Choinki i fajerwerki rozświetlają parki, a orkiestra gra "Feliz Navidad"!',
      fi: '🎄 Joulukuun taikaa! Joulukuuset ja ilotulitukset loistavat puistoissa!',
      el: '🎄 Μαγεία Δεκεμβρίου! Χριστουγεννιάτικα δέντρα και πυροτεχνήματα φωτίζουν τα πάρκα!',
      ar: '🎄 سحر ديسمبر! أشجار الميلاد والألعاب النارية تضيء الحدائق والفرقة تعزف ألحان العيد!',
      emp: '🎄 ¡Bía Diciembre! Árboles de Navidad y luces brillan en los parques de Rolda.'
    };
    return m[lang] || m.en;
  }
  return null;
}

// ============================================================================
// 4. TRADUCTOR PRINCIPAL DE DIÁLOGO DE NPC
// ============================================================================
export function translateNpcContent(npc, resolved, state) {
  const lang = getLang();
  if (lang === 'es') {
    return { role: npc.role || '', text: resolved.text, options: resolved.options };
  }

  // Animales
  if (npc.isAnimal) {
    const aType = npc.animalType || 'dog';
    const sound = ANIMAL_SOUNDS[aType]?.[lang] || ANIMAL_SOUNDS[aType]?.en || resolved.text;
    return { role: '', text: sound, options: [] };
  }

  // Parapentistas (competidor / freeflyer / novato)
  if (npc.isParaglider) {
    const style = npc.flightStyle || 'freeflyer';
    const pack = PARAGLIDER_I18N[style]?.[lang] || PARAGLIDER_I18N[style]?.en;
    if (pack) {
      return {
        role: pack.role(npc),
        text: pack.text(npc),
        options: (resolved.options || []).map((opt, idx) => ({
          ...opt,
          label: pack.opts[idx] || opt.label,
          reply: pack.replies[idx] || opt.reply
        }))
      };
    }
  }

  // NPCs del pueblo
  const pack = TOWN_NPC_I18N[npc.id]?.[lang] || TOWN_NPC_I18N[npc.id]?.en;
  if (pack) {
    let text = pack.text;
    if (npc.id === 'barrendera') {
      const activeDebris = (state.debrisList || []).filter((d) => !d.cleared);
      const damaged = (state.buildings || []).find((b) => !b.isHouseBlock && (b.status === 'destruido' || b.status === 'averiado'));
      const latestPost = (state.socialFeed || [])[state.socialFeed.length - 1];
      const live = translateDonaRosaLiveNote(lang, {
        latestPost,
        debrisCount: activeDebris.length,
        damagedName: damaged?.name,
        season: state.season,
        quakeOccurred: state.quakeOccurred
      });
      if (live) text = `${live}\n\n${text}`;
    }
    return {
      role: pack.role,
      text,
      options: (resolved.options || []).map((opt, idx) => ({
        ...opt,
        label: pack.opts[idx] || opt.label,
        reply: pack.replies[idx] || opt.reply
      }))
    };
  }

  return { role: npc.role || '', text: resolved.text, options: resolved.options };
}

// ============================================================================
// 5. TRADUCTOR DE AVISOS / TOASTS EN LOS 8 IDIOMAS
// ============================================================================
const NOTICE_PATTERNS = [
  {
    match: /Temporada|comenzado la temporada/i,
    tr: {
      en: '📅 New season active! Check the seasonal music and town atmosphere.',
      fr: '📅 Nouvelle saison active ! Découvrez la musique et l’ambiance du village.',
      pl: '📅 Nowy sezon aktywny! Posłuchaj muzyki sezonowej i sprawdź miasto.',
      fi: '📅 Uusi kausi alkanut! Kuuntele kauden musiikkia ja tutki kaupunkia.',
      el: '📅 Νέα περίοδος ενεργή! Απολαύστε τη μουσική και την ατμόσφαιρα της πόλης.',
      ar: '📅 بدأ موسم جديد! استمتع بالموسيقى الموسمية وأجواء البلدة.',
      emp: '📅 ¡Bía nueva temporada en Roldanillo!'
    }
  },
  {
    match: /Terremoto|TERREMOTO|sismo|7\.5/i,
    tr: {
      en: '🚨 EARTHQUAKE M 7.5! Buildings damaged and debris fell on the streets. Lead the recovery!',
      fr: '🚨 SÉISME M 7.5 ! Des bâtiments sont endommagés et des gravats bloquent les rues.',
      pl: '🚨 TRZĘSIENIE ZIEMI M 7.5! Budynki uszkodzone, gruz na ulicach. Pokieruj odbudową!',
      fi: '🚨 MAANJÄRISTYS M 7.5! Rakennuksia vaurioitui ja kaduilla on raunioita. Johda jälleenrakennusta!',
      el: '🚨 ΣΕΙΣΜΟΣ M 7.5! Κτίρια υπέστησαν ζημιές και μπάζα έπεσαν στους δρόμους!',
      ar: '🚨 زلزال بقوة 7.5! تضررت المباني وسقطت الأنقاض في الشوارع. قُد جهود التعافي!',
      emp: '🚨 ¡DRUA KĨRÃ 7.5! El terremoto dañó edificios y caminos. ¡Ayuda a Roldanillo!'
    }
  },
  {
    match: /Réplica|réplica/i,
    tr: {
      en: '🌋 Aftershock felt in Roldanillo! Stay alert and clear any new rubble.',
      fr: '🌋 Réplique ressentie à Roldanillo ! Restez vigilants et déblayez les rues.',
      pl: '🌋 Wstrząs wtórny w Roldanillo! Zachowaj ostrożność i usuń nowy gruz.',
      fi: '🌋 Jälkijäristys tuntui Roldanillossa! Pysy valppaana ja siivoa uudet rauniot.',
      el: '🌋 Μετασεισμός στο Roldanillo! Μείνετε σε εγρήγορση και καθαρίστε τα μπάζα.',
      ar: '🌋 هزة ارتدادية في رولدانيو! ابقَ متيقظاً وأزل أي أنقاض جديدة.',
      emp: '🌋 ¡Drua réplica! Sigue cuidando a la comunidad.'
    }
  },
  {
    match: /Escombros retirados/i,
    tr: {
      en: '🧹 Debris cleared by Luci! (+Mobility, +Environment)',
      fr: '🧹 Débris nettoyés par Luci ! (+Mobilité, +Environnement)',
      pl: '🧹 Gruz uprzątnięty przez Luci! (+Mobilność, +Środowisko)',
      fi: '🧹 Luci siivosi rauniot! (+Liikkuvuus, +Ympäristö)',
      el: '🧹 Η Luci καθάρισε τα μπάζα! (+Κινητικότητα, +Περιβάλλον)',
      ar: '🧹 أزالت لوسي الأنقاض! (+التنقل، +البيئة)',
      emp: '🧹 ¡O bía! Luci retiró los escombros (+O Bía, +Drua).'
    }
  },
  {
    match: /agregado a Contactos/i,
    tr: {
      en: '📇 New neighbor added to your Phone Contacts!',
      fr: '📇 Nouveau voisin ajouté aux Contacts de ton téléphone !',
      pl: '📇 Nowy mieszkaniec dodany do Kontaktów w telefonie!',
      fi: '📇 Uusi naapuri lisätty puhelimesi yhteystietoihin!',
      el: '📇 Νέος κάτοικος προστέθηκε στις Επαφές του κινητού σου!',
      ar: '📇 تمت إضافة جار جديد إلى جهات الاتصال في هاتفك!',
      emp: '📇 ¡Embena nuevo agregado a tus Contactos!'
    }
  },
  {
    match: /Viaje exitoso|Aguapanela/i,
    tr: {
      en: '🚙🏆 Successful FJ40 trip to Aguapanela Launch! (+Tourism, +Mobility)',
      fr: '🚙🏆 Trajet FJ40 réussi vers Aguapanela ! (+Tourisme, +Mobilité)',
      pl: '🚙🏆 Udany kurs FJ40 na startowisko Aguapanela! (+Turystyka, +Mobilność)',
      fi: '🚙🏆 Onnistunut FJ40-matka Aguapanelaan! (+Matkailu, +Liikkuvuus)',
      el: '🚙🏆 Επιτυχημένη διαδρομή FJ40 προς Aguapanela! (+Τουρισμός, +Κινητικότητα)',
      ar: '🚙🏆 رحلة ناجحة بسيارة FJ40 إلى أغوابانيلا! (+السياحة، +التنقل)',
      emp: '🚙🏆 ¡Bía viaje FJ40 a Aguapanela! (+Wãdá Pũrũ, +O Bía)'
    }
  },
  {
    match: /Has entrado a:/i,
    tr: {
      en: '🌍 Entered a new exploration world!',
      fr: '🌍 Tu viens d’entrer dans un nouveau monde d’exploration !',
      pl: '🌍 Wkroczono do nowego świata eksploracji!',
      fi: '🌍 Saavuit uudelle tutkimusalueelle!',
      el: '🌍 Μπήκες σε έναν νέο κόσμο εξερεύνησης!',
      ar: '🌍 دخلت عالماً جديداً للاستكشاف!',
      emp: '🌍 ¡Drua nuevo! Explorando el territorio.'
    }
  },
  {
    match: /Acierto|completado|Aterrizaje|Diana|Concierto/i,
    tr: {
      en: '🏆 Great job, Luci! Community KPIs and landmark recovery increased.',
      fr: '🏆 Bravo Luci ! Les indicateurs et la reconstruction progressent.',
      pl: '🏆 Świetna robota, Luci! Wskaźniki miasta i odbudowa wzrosły.',
      fi: '🏆 Hienoa työtä, Luci! Kaupungin mittarit ja jälleenrakennus edistyivät.',
      el: '🏆 Μπράβο Luci! Οι δείκτες και η αποκατάσταση προχώρησαν.',
      ar: '🏆 عمل رائع يا لوسي! ارتفعت مؤشرات المدينة وتقدم الإصلاح.',
      emp: '🏆 ¡Bía kirá Luci! Roldanillo mejora.'
    }
  },
  {
    match: /Música silenciada/i,
    tr: {
      en: '🔇 Music muted',
      fr: '🔇 Musique en sourdine',
      pl: '🔇 Muzyka wyciszona',
      fi: '🔇 Musiikki mykistetty',
      el: '🔇 Μουσική σε σίγαση',
      ar: '🔇 تم كتم الموسيقى',
      emp: '🔇 Kãrĩ silencio'
    }
  },
  {
    match: /Sonando:/i,
    tr: {
      en: '🎶 Colombian seasonal music playing!',
      fr: '🎶 Musique traditionnelle colombienne activée !',
      pl: '🎶 Gra kolumbijska muzyka sezonowa!',
      fi: '🎶 Kolumbialainen kausimusiikki soi!',
      el: '🎶 Παίζει παραδοσιακή κολομβιανή μουσική!',
      ar: '🎶 تشغيل الموسيقى الكولومبية الموسمية!',
      emp: '🎶 ¡Kãrĩ música de Roldanillo!'
    }
  },
  {
    match: /Cápsula del Tiempo/i,
    tr: {
      en: '⏳ 450-Year Time Capsule opened! Turbo cheat unlocked.',
      fr: '⏳ Capsule temporelle (450 ans) ouverte ! Mode Turbo débloqué.',
      pl: '⏳ Kapsuła Czasu (450 lat) otwarta! Tryb Turbo odblokowany.',
      fi: '⏳ 450-vuotinen aikakapseli avattu! Turbo-tila avattu.',
      el: '⏳ Η Χρονοκάψουλα 450 ετών άνοιξε! Ξεκλειδώθηκε το Τούρμπο.',
      ar: '⏳ تم فتح كبسولة الزمن! تم تفعيل وضع التوربو.',
      emp: '⏳ ¡Cápsula 450 años abierta! Turbo bía.'
    }
  }
];

export function translateNotice(msg) {
  const lang = getLang();
  if (lang === 'es' || !msg) return msg;
  for (const rule of NOTICE_PATTERNS) {
    if (rule.match.test(msg)) {
      return rule.tr[lang] || rule.tr.en || msg;
    }
  }
  return msg;
}

// ============================================================================
// 6. TRADUCTOR DE INSTRUCCIONES DE MINIJUEGOS EN LOS 8 IDIOMAS
// ============================================================================
const MINIGAME_I18N = {
  paraglider: {
    en: { title: 'Aguapanela Launch — Paragliding', goal: 'Glide across thermals, collect rings, and pass ABOVE or BELOW the final power lines before landing (touching wires = instant loss).', controls: 'Arrow Keys / WASD / Joystick to steer • Space for thermal boost.' },
    fr: { title: 'Aguapanela — Vol en Parapente', goal: 'Planez dans les thermiques, passez les anneaux et évitez les câbles électriques AU-DESSUS ou EN DESSOUS avant d’atterrir.', controls: 'Flèches / WASD / Joystick • Espace pour pousser.' },
    pl: { title: 'Aguapanela — Lot Paralotnią', goal: 'Łap kominy termiczne, zbieraj pierścienie i omiń linię wysokiego napięcia GÓRĄ lub DOŁEM przed lądowaniem.', controls: 'Strzałki / WASD / Joystick • Spacja: impuls.' },
    fi: { title: 'Aguapanela — Varjoliito', goal: 'Hyödynnä termiikit, kerää renkaat ja ohita sähköjohdot YLÄ- tai ALAPUOLELTA ennen laskeutumista.', controls: 'Nuolet / WASD / Ohjain • Välilyönti: noste.' },
    el: { title: 'Aguapanela — Αλεξίπτωτο Πλαγιάς', goal: 'Αξιοποίησε τα θερμικά, πέρασε τους δακτυλίους και απόφυγε τα ηλεκτρικά καλώδια ΠΑΝΩ ή ΚΑΤΩ πριν προσγειωθείς.', controls: 'Βελάκια / WASD / Joystick • Space: ώθηση.' },
    ar: { title: 'أغوابانيلا — الطيران الشراعي', goal: 'حلّق عبر التيارات الحرارية، اجمع الحلقات وتجنب الأسلاك الكهربائية من الأعلى أو الأسفل قبل الهبوط.', controls: 'الأسهم / WASD • المسافة للرفع.' },
    emp: { title: 'Aguapanela — Kãrã Parapente', goal: 'Planea en térmicas, pasa los anillos y esquiva los cables eléctricos ARRIBA o ABAJO antes de aterrizar.', controls: 'Flechas / WASD • Espacio para subir.' }
  },
  fj40: {
    en: { title: 'Obelisk Park — Red Toyota FJ40 to Aguapanela', goal: 'Invite 5 paragliders near the Obelisk into your red FJ40, then drive to Aguapanela Launch avoiding potholes, debris, cars, people, and animals (max 5 hits).', controls: 'Arrows / WASD / Joystick to walk & drive • E / Space to invite pilots.' },
    fr: { title: 'Obélisque — Toyota FJ40 Rouge vers Aguapanela', goal: 'Invitez 5 parapentistes dans votre FJ40 rouge puis conduisez jusqu’à Aguapanela en évitant nids-de-poule, gravats, voitures, piétons et animaux (5 coups max).', controls: 'Flèches / WASD / Joystick • E / Espace pour inviter.' },
    pl: { title: 'Obelisk — Czerwona Toyota FJ40 do Aguapanela', goal: 'Zaproś 5 paralotniarzy do FJ40 i dojedź do Aguapanela omijając dziury, gruz, auta, pieszych i zwierzęta (maks. 5 uderzeń).', controls: 'Strzałki / WASD / Joystick • E / Spacja: zaproś.' },
    fi: { title: 'Obeliski — Punainen Toyota FJ40 Aguapanelaan', goal: 'Kutsu 5 varjoliitäjää FJ40-autoon ja aja Aguapanelaan väistäen kuoppia, raunioita, autoja, jalankulkijoita ja eläimiä (maks. 5 osumaa).', controls: 'Nuolet / WASD / Ohjain • E / Välilyönti: kutsu.' },
    el: { title: 'Οβελίσκος — Κόκκινο Toyota FJ40 προς Aguapanela', goal: 'Κάλεσε 5 πιλότους στο κόκκινο FJ40 και οδήγησε στο Aguapanela αποφεύγοντας λακκούβες, μπάζα, οχήματα, πεζούς και ζώα (μέγ. 5 χτυπήματα).', controls: 'Βελάκια / WASD / Joystick • E / Space: πρόσκληση.' },
    ar: { title: 'حديقة المسلة — قيادة تويوتا FJ40 إلى أغوابانيلا', goal: 'ادعُ 5 طيارين لركوب سيارة FJ40 الحمراء ثم قُد إلى أغوابانيلا متجنباً الحفر والأنقاض والسيارات والمارة والحيوانات (5 صدمات كحد أقصى).', controls: 'الأسهم / WASD • E أو المسافة للدعوة.' },
    emp: { title: 'Obelisco — Toyota FJ40 a Aguapanela', goal: 'Invita 5 pilotos al FJ40 rojo y conduce a Aguapanela esquivando baches, escombros, autos, personas y animales.', controls: 'Flechas / WASD • E / Espacio para invitar.' }
  },
  alcaldia: {
    en: { title: 'Town Hall — Humanitarian Aid Distribution', goal: 'Coordinate your 3 blue officials to deliver 10 aid baskets to the citizen queue, while clicking corrupt officials with cronies behind them to BLOCK them before they steal from the shelf!', controls: 'Click/tap blue officials to deliver • Click/tap corrupt officials (🕶️) to block theft.' },
    fr: { title: 'Mairie — Distribution d’Aide Humanitaire', goal: 'Coordonnez vos 3 agents bleus pour livrer 10 paniers à la file citoyenne tout en bloquant les agents corrompus et leurs amis avant qu’ils n’atteignent l’étagère !', controls: 'Cliquez sur les agents bleus pour livrer • Cliquez sur les corrompus (🕶️) pour bloquer.' },
    pl: { title: 'Ratusz — Dystrybucja Pomocy Humanitarnej', goal: 'Koordynuj 3 uczciwych urzędników, aby wydać 10 paczek mieszkańcom, i blokuj skorumpowanych urzędników z kolegami zanim dotrą do półki!', controls: 'Kliknij niebieskich urzędników, aby wydać paczkę • Kliknij skorumpowanych (🕶️), aby zablokować.' },
    fi: { title: 'Kaupungintalo — Humanitaarinen Avunjako', goal: 'Ohjaa 3 sinistä virkailijaa jakamaan 10 ruokakoria jonolle ja estä korruptoituneet virkailijat kavereineen ennen kuin he ehtivät hyllylle!', controls: 'Napauta sinisiä virkailijoita jakoon • Napauta korruptoituneita (🕶️) estääksesi varkauden.' },
    el: { title: 'Δημαρχείο — Διανομή Ανθρωπιστικής Βοήθειας', goal: 'Συντόνισε τους 3 έντιμους υπαλλήλους να δώσουν 10 πακέτα στην ουρά πολιτών και μπλόκαρε τους διεφθαρμένους υπαλλήλους με τους φίλους τους πριν φτάσουν στο ράφι!', controls: 'Κλικ στους μπλε υπαλλήλους για διανομή • Κλικ στους διεφθαρμένους (🕶️) για μπλοκάρισμα.' },
    ar: { title: 'البلدية — توزيع المساعدات الإنسانية', goal: 'نسّق الموظفين الثلاثة لتسليم 10 سلال غذائية لصف المواطنين، وامنع الموظفين الفاسدين وأصدقاءهم من الوصول إلى رف التبرعات!', controls: 'اضغط على الموظفين الزرق للتوزيع • اضغط على الفاسدين (🕶️) لمنع السرقة.' },
    emp: { title: 'Alcaldía — Entrega de Ayudas Humanitarias', goal: 'Coordina a los 3 funcionarios para entregar 10 mercados a la fila y bloquea a los funcionarios corruptos con sus amigos antes de llegar a la estantería.', controls: 'Toca los 3 funcionarios azules • Toca a los corruptos (🕶️) para bloquear.' }
  },
  clarinet: {
    en: { title: 'House of Culture — Clarinet & Symphony Band', goal: 'Follow the tall Conductor’s baton and play the seasonal song (in December: "Feliz Navidad") using ONLY the 4 arrow keys!', controls: 'Use ONLY the 4 Arrow Keys (↑ → ↓ ←) matching the 4 staff lines.' },
    fr: { title: 'Maison de la Culture — Clarinette & Orchestre', goal: 'Suivez la baguette du grand Chef d’orchestre et jouez la mélodie de saison (en décembre : « Feliz Navidad ») avec les 4 flèches uniquement !', controls: 'Utilisez UNIQUEMENT les 4 flèches directionnelles (↑ → ↓ ←).' },
    pl: { title: 'Dom Kultury — Klarnet i Orkiestra Symfoniczna', goal: 'Podążaj za batutą wysokiego Dyrygenta i zagraj melodię sezonu (w grudniu: „Feliz Navidad”) używając TYLKO 4 strzałek!', controls: 'Używaj TYLKO 4 strzałek kierunkowych (↑ → ↓ ←).' },
    fi: { title: 'Kulttuuritalo — Klarinetti ja Sinfoniaorkesteri', goal: 'Seuraa pitkän kapellimestarin tahtipuikkoa ja soita kauden kappale (joulukuussa "Feliz Navidad") VAIN 4 nuolinäppäimellä!', controls: 'Käytä VAIN 4 nuolinäppäintä (↑ → ↓ ←).' },
    el: { title: 'Πολιτιστικό Κέντρο — Κλαρινέτο & Ορχήστρα', goal: 'Ακολούθησε τη μπαγκέτα του ψηλού Μαέστρου και παίξε το τραγούδι της εποχής (τον Δεκέμβριο: "Feliz Navidad") ΜΟΝΟ με τα 4 βελάκια!', controls: 'Χρησιμοποίησε ΜΟΝΟ τα 4 βελάκια (↑ → ↓ ←).' },
    ar: { title: 'بيت الثقافة — الكلارينيت والفرقة السيمفونية', goal: 'اتبع عصا المايسترو الطويل واعزف لحن الموسم (في ديسمبر: «فيليز نافيداد») باستخدام الأسهم الأربعة فقط!', controls: 'استخدم الأسهم الأربعة فقط (↑ → ↓ ←).' },
    emp: { title: 'Casa de la Cultura — Clarinete y Director', goal: 'Sigue la batuta del Director alto y toca la canción de temporada (en diciembre: "Feliz Navidad") solo con las 4 flechas.', controls: 'Solo las 4 flechas (↑ → ↓ ←).' }
  },
  hospital: {
    en: { title: 'Hospital San Antonio — Stretcher Delivery', goal: 'Grab the stretcher from the ambulance, dodge hallway obstacles, and deliver 4 unique patients (no repeated departments) to Urgencias, Imágenes, Pediatría, and Cirugía.', controls: 'Arrows / WASD • E / Space to grab stretcher.' },
    fr: { title: 'Hôpital San Antonio — Brancardier', goal: 'Prenez le brancard à l’ambulance, évitez les obstacles et emmenez 4 patients vers 4 services différents sans répétition.', controls: 'Flèches / WASD • E / Espace pour tenir le brancard.' },
    pl: { title: 'Szpital San Antonio — Transport Noszy', goal: 'Chwyć nosze przy karetce, omijaj przeszkody i dostarcz 4 pacjentów do 4 różnych oddziałów bez powtórek.', controls: 'Strzałki / WASD • E / Spacja: chwyć nosze.' },
    fi: { title: 'San Antonion sairaala — Paarikuljetus', goal: 'Tartu paareihin ambulanssilla, väistä esteet ja vie 4 eri potilasta 4 eri osastolle.', controls: 'Nuolet / WASD • E / Välilyönti: tartu.' },
    el: { title: 'Νοσοκομείο San Antonio — Μεταφορά Φορείου', goal: 'Πιάσε το φορείο, απόφυγε εμπόδια και πήγαινε 4 διαφορετικούς ασθενείς στις 4 αντίστοιχες πόρτες.', controls: 'Βελάκια / WASD • E / Space: κράτημα.' },
    ar: { title: 'مستشفى سان أنطونيو — نقل النقالة', goal: 'أمسك النقالة من الإسعاف وتجاوز العقبات لتوصيل 4 مرضى إلى الأقسام الأربعة المختلفة دون تكرار.', controls: 'الأسهم / WASD • E أو المسافة للإمساك.' },
    emp: { title: 'Hospital San Antonio — Camilla', goal: 'Lleva cada paciente a una puerta diferente sin repetir departamento.', controls: 'Flechas / WASD • E / Espacio.' }
  },
  church: {
    en: { title: 'Church — Tithe Collection Before Mass Bells', goal: 'Fill the 3 altar urns in order: Large Urn (Vatican), Medium Urn (Archdiocese), and Small Urn (Parish — where tithes become scarce!) before the bells ring. One south exit door.', controls: 'Arrows / WASD • Shift for Turbo.' },
    fr: { title: 'Église — Quête Avant les Cloches', goal: 'Remplissez les 3 urnes de l’autel : Grande (Vatican), Moyenne (Archidiocèse) et Petite (Paroisse, où les dons se font rares !) avant les cloches. Une seule sortie au sud.', controls: 'Flèches / WASD • Shift pour Turbo.' },
    pl: { title: 'Kościół — Zbiórka Przed Dzwonami', goal: 'Wypełnij po kolei 3 urny (Watykan, Archidiecezja, Parafia — gdzie datki stają się rzadsze!), zanim zadzwonią dzwony! Jedno wyjście na południu.', controls: 'Strzałki / WASD • Shift: Turbo.' },
    fi: { title: 'Kirkko — Keräys Ennen Kelloja', goal: 'Täytä 3 uurnaa järjestyksessä (Vatikaani, Arkkihiippakunta, Seurakunta) ennen kuin kellot soivat! Yksi uloskäynti etelässä.', controls: 'Nuolet / WASD • Shift: Turbo.' },
    el: { title: 'Εκκλησία — Συλλογή Πριν τις Καμπάνες', goal: 'Γέμισε τις 3 κάλπες με τη σειρά (Βατικανό, Αρχιεπισκοπή, Ενορία) πριν χτυπήσουν οι καμπάνες! Μία μόνο έξοδος νότια.', controls: 'Βελάκια / WASD • Shift: Τούρμπο.' },
    ar: { title: 'الكنيسة — جمع التبرعات قبل قرع الأجراس', goal: 'املأ الصناديق/الجرار الثلاث بالترتيب (الفاتيكان، الأبرشية، الرعية) قبل أن تقرع الأجراس! مخرج واحد فقط في الجنوب.', controls: 'الأسهم / WASD • Shift للتوربو.' },
    emp: { title: 'Iglesia — Diezmos Antes de Campanas', goal: 'Llena las 3 urnas en orden (Vaticano, Arquidiócesis y Parroquia) antes de que suenen las campanas. Una sola salida al sur.', controls: 'Flechas / WASD • Shift Turbo.' }
  },
  museum: {
    en: { title: 'Museo Rayo — Curate 10 Artworks', goal: 'Classify 10 artworks by style: Intaglio (geometric folds), Pointillism (landscape/animal in dots), Maderismo (wood-grain portraits), and Impressionism (light brushwork).', controls: 'Click or tap the matching artistic style.' },
    fr: { title: 'Musée Rayo — 10 Œuvres à Classer', goal: 'Classez 10 œuvres : Intaglio (plis géométriques), Pointillisme, Maderismo (portraits sur bois) et Impressionnisme.', controls: 'Cliquez sur le style artistique correspondant.' },
    pl: { title: 'Muzeum Rayo — Klasyfikacja 10 Dzieł', goal: 'Rozpoznaj styl 10 obrazów: Intaglio, Puentylizm, Maderismo (portrety w drewnie) i Impresjonizm.', controls: 'Kliknij właściwy styl artystyczny.' },
    fi: { title: 'Rayo-museo — 10 Taideteosta', goal: 'Luokittele 10 teosta: Intaglio, Pointillismi, Maderismo (puusyy-muotokuvat) ja Impressionismi.', controls: 'Valitse oikea taidetyyli.' },
    el: { title: 'Μουσείο Rayo — 10 Έργα Τέχνης', goal: 'Ταξινόμησε 10 έργα: Intaglio, Πουαντιγισμός, Maderismo (πορτρέτα ξύλου) και Ιμπρεσιονισμός.', controls: 'Κάνε κλικ στο σωστό καλλιτεχνικό ρεύμα.' },
    ar: { title: 'متحف رايو — تصنيف 10 أعمال فنية', goal: 'صنّف 10 أعمال فنية: إنتاغليو الهندسي، التنقيطية، الماديريسمو الخشبي، والانطباعية.', controls: 'اضغط على الأسلوب الفني الصحيح.' },
    emp: { title: 'Museo Rayo — 10 Obras', goal: 'Clasifica las 10 obras: Intaglio, Puntillismo, Maderismo e Impresionismo.', controls: 'Toca el estilo correcto.' }
  },
  arcade: {
    en: { title: 'Reconstruction Arcade — 3 Lives', goal: 'Deliver 3 supply crates to the green goal zone dodging sparks, falling bricks, and steam! You can take up to 3 hits before exiting.', controls: 'Arrows / WASD • Space: Jump • E: Grab • F: Cut Spark • Shift: Turbo.' },
    fr: { title: 'Arcade de Chantier — 3 Vies', goal: 'Apportez 3 caisses de matériaux à la zone verte en évitant étincelles, briques et vapeur (3 coups max).', controls: 'Flèches / WASD • Espace : Sauter • E : Prendre • F : Couper étincelle.' },
    pl: { title: 'Zręcznościówka Budowlana — 3 Życia', goal: 'Dostarcz 3 skrzynie materiałów unikając iskier, cegieł i pary (maks. 3 obrażenia).', controls: 'Strzałki / WASD • Spacja: Skok • E: Chwyć • F: Odetnij iskrę.' },
    fi: { title: 'Rakennusarcade — 3 Elämää', goal: 'Vie 3 tarvikelaatikkoa maalialueelle väistäen kipinöitä, tiiliä ja höyryä (enintään 3 osumaa).', controls: 'Nuolet / WASD • Välilyönti: Hyppy • E: Tartu • F: Katkaise kipinä.' },
    el: { title: 'Arcade Ανοικοδόμησης — 3 Ζωές', goal: 'Παράδωσε 3 κιβώτια υλικών αποφεύγοντας σπινθήρες, τούβλα και ατμό (μέγ. 3 χτυπήματα).', controls: 'Βελάκια / WASD • Space: Άλμα • E: Πιάσε • F: Κόψε σπινθήρα.' },
    ar: { title: 'أركيد إعادة البناء — 3 محاولات', goal: 'أوصل 3 صناديق مواد مع تجنب الشرر والطوب والبخار (3 إصابات كحد أقصى).', controls: 'الأسهم / WASD • المسافة للقفز • E للإمساك.' },
    emp: { title: 'Arcade de Obra — 3 Vidas', goal: 'Entrega 3 cajas esquivando peligros; con 3 daños sales del minijuego.', controls: 'Flechas / WASD • Espacio: Saltar • E: Agarrar.' }
  },
  celltech: {
    en: { title: 'CellTech — Smartphone Repair Bench', goal: 'Replace the swollen battery, cracked screen, and burnt charging port. Always align the connector (🔄) before installing — wrong installation damages the phone!', controls: 'Click broken part to remove • Pick replacement • Press 🔄 Align • Click phone slot.' },
    fr: { title: 'CellTech — Atelier de Réparation Mobile', goal: 'Remplacez batterie, écran et port de charge. Alignez toujours le connecteur (🔄) avant l’installation — une mauvaise pose endommage le téléphone !', controls: 'Cliquez sur la pièce cassée • Choisissez le composant • Cliquez 🔄 Aligner • Installez.' },
    pl: { title: 'CellTech — Serwis Smartfonów', goal: 'Wymień baterię, ekran i port ładowania. Wyrównaj złącze (🔄) przed montażem — zły montaż uszkodzi telefon!', controls: 'Kliknij uszkodzoną część • Wybierz nową • Naciśnij 🔄 • Zamontuj.' },
    fi: { title: 'CellTech — Puhelinkorjaamo', goal: 'Vaihda akku, näyttö ja latausportti. Kohdista liitin (🔄) ennen asennusta — väärä asennus rikkoo puhelimen!', controls: 'Napauta rikkinäistä osaa • Valitse uusi • Paina 🔄 • Asenna.' },
    el: { title: 'CellTech — Επισκευή Κινητών', goal: 'Άλλαξε μπαταρία, οθόνη και θύρα φόρτισης. Ευθυγράμμισε το βύσμα (🔄) πριν την τοποθέτηση — λάθος εγκατάσταση καταστρέφει το κινητό!', controls: 'Κλικ στο χαλασμένο εξάρτημα • Επίλεξε ανταλλακτικό • Πάτα 🔄 • Τοποθέτησε.' },
    ar: { title: 'CellTech — ورشة صيانة الهواتف', goal: 'استبدل البطارية والشاشة ومنفذ الشحن. قم بمحاذاة الموصل (🔄) قبل التركيب — التركيب الخاطئ يتلف الهاتف!', controls: 'اضغط لإزالة الجزء التالف • اختر البديل • اضغط 🔄 للمحاذاة • ركّب القطعة.' },
    emp: { title: 'CellTech — Reparar Celulares', goal: 'Cambia batería, pantalla y puerto de carga alineando el conector (🔄); si lo instalas mal el celular se daña.', controls: 'Toca pieza dañada • Elige repuesto • Pulsa 🔄 • Instala.' }
  },
  fuel_barrels: {
    en: { title: 'Fuel Depot — Organize Oil Barrels', goal: 'Sort all 6 barrels into their matching bays (Diesel, Gasoline, Crude) before fuel prices surge to $21,000!', controls: 'Click a barrel on the yard, then click its matching bay above.' },
    fr: { title: 'Dépôt Carburant — Barils de Pétrole', goal: 'Rangez les 6 barils (Diesel, Essence, Brut) dans leur zone avant que le prix n’atteigne 21 000 $ !', controls: 'Cliquez sur un baril puis sur sa zone correspondante en haut.' },
    pl: { title: 'Magazyn Paliw — Beczki Ropy', goal: 'Poukładaj 6 beczek (Diesel, Benzyna, Ropa) zanim cena paliwa wzrośnie do 21 000 $!', controls: 'Kliknij beczkę, a potem właściwą strefę u góry.' },
    fi: { title: 'Polttoainevarasto — Öljytynnyrit', goal: 'Järjestä kaikki 6 tynnyriä oikeisiin lokeroihin ennen kuin hinta nousee 21 000 $:iin!', controls: 'Napauta tynnyriä ja sitten oikeaa lokeroa ylhäällä.' },
    el: { title: 'Αποθήκη Καυσίμων — Βαρέλια Πετρελαίου', goal: 'Οργάνωσε τα 6 βαρέλια στις σωστές θέσεις πριν η τιμή φτάσει τα 21.000$!', controls: 'Κλικ στο βαρέλι και μετά στη σωστή θέση επάνω.' },
    ar: { title: 'مستودع الوقود — تنظيم براميل النفط', goal: 'رتّب البراميل الستة في خاناتها (ديزل، بنزين، خام) قبل ارتفاع السعر إلى 21,000$!', controls: 'اضغط على البرميل ثم اضغط على الخانة المناسبة في الأعلى.' },
    emp: { title: 'Combustibles — Barriles de Petróleo', goal: 'Organiza los 6 barriles en sus bahías antes de que el precio llegue a $21.000.', controls: 'Toca un barril y luego su bahía.' }
  },
  hardware: {
    en: { title: 'Hardware Store (Ferretería) — Truck Loading vs Inflation', goal: 'Carry long roofing sheets and iron rebar from the warehouse shelves to the delivery truck while dodging obstacles and shoppers. Prices rise over time and drain your fixed truck budget — fill OVER 50% to win!', controls: 'Arrows / WASD / Joystick move • Shift Turbo • E / Space to grab materials.' },
    fr: { title: 'Quincaillerie — Chargement du Camion', goal: 'Portez tôles longues et barres de fer des rayons au camion en évitant obstacles et clients. Les prix montent et réduisent le budget — remplissez PLUS DE 50 % !', controls: 'Flèches / WASD • Shift Turbo • E / Espace pour prendre.' },
    pl: { title: 'Sklep Budowlany — Ładowanie Ciężarówki', goal: 'Noś długie blachy i pręty żelazne do ciężarówki, omijając przeszkody i klientów. Ceny rosną z czasem — załaduj PONAD 50% zanim skończy się czas lub budżet!', controls: 'Strzałki / WASD • Shift Turbo • E / Spacja: weź materiał.' },
    fi: { title: 'Rautakauppa — Kuorma-auton Lastaus', goal: 'Kanna peltilevyjä ja rautatankoja kuorma-autoon esteitä väistellen. Hinnat nousevat ajan myötä — täytä YLI 50 % ennen ajan tai budjetin loppumista!', controls: 'Nuolet / WASD • Shift Turbo • E / Välilyönti: poimi.' },
    el: { title: 'Σιδηροπωλείο — Φόρτωση Φορτηγού', goal: 'Μετέφερε λαμαρίνες και σιδερόβεργες στο φορτηγό αποφεύγοντας εμπόδια. Οι τιμές ανεβαίνουν — γέμισε ΠΑΝΩ ΑΠΟ 50%!', controls: 'Βελάκια / WASD • Shift Τούρμπο • E / Space: λήψη.' },
    ar: { title: 'متجر مواد البناء — تحميل الشاحنة قبل التضخم', goal: 'احمل ألواح السقف وقضبان الحديد إلى الشاحنة متجنباً العقبات والمتسوقين. الأسعار ترتفع مع الوقت وتستهلك الميزانية — املأ أكثر من 50% للفوز!', controls: 'الأسهم / WASD • Shift توربو • E / المسافة للحمل.' },
    emp: { title: 'Ferretería — Carga del Camión', goal: 'Lleva tejas largas y varillas al camión esquivando obstáculos y personas antes de que suban los precios y se acabe el presupuesto (> 50%).', controls: 'Flechas / WASD • E / Espacio para cargar.' }
  },
  hostelhome: {
    en: { title: 'Hostel Home — 2-Floor International Hospitality Arcade', goal: 'Serve 12 international pilots across 3 progressive shifts on both floors: grab highlighted orders downstairs (🥗 Healthy, ☕ Coffee, 🗺️ Tour, 📘 Guide in their language, or 🗣️ Spanish Translator — only for non-Spanish speakers), deliver to the glowing guest, and quiet the 2nd-floor speaker (🤫) when needed!', controls: 'Arrows / WASD / Joystick (center stairs) • Shift Turbo • E / Space or pause briefly at a station to grab.' },
    fr: { title: 'Hostel Home — Arcade d’Hospitalité (3 Services)', goal: 'Servez 12 pilotes internationaux sur 3 services aux 2 étages : prenez les commandes éclairées en bas (🥗☕🗺️📘 Guide dans leur langue ou 🗣️ Traducteur vers l’espagnol — uniquement pour non-hispanophones), livrez au bon hôte et baissez le haut-parleur (🤫) !', controls: 'Flèches / WASD • Shift Turbo • E / Espace ou stationner brièvement pour prendre.' },
    pl: { title: 'Hostel Home — 2-Piętrowa Obsługa (3 Zmiany)', goal: 'Obsłuż 12 pilotów w 3 zmianach na 2 piętrach: weź zamówienia na dole (🥗☕🗺️📘 Przewodnik w ich języku lub 🗣️ Tłumacz na hiszpański — tylko dla niehiszpańskojęzycznych), dostarcz do gościa i ścisz głośnik (🤫)!', controls: 'Strzałki / WASD • Shift Turbo • E / Spacja lub krótki postój na stacji.' },
    fi: { title: 'Hostel Home — 2-kerroksinen Palvelu (3 Vuoroa)', goal: 'Palvele 12 lentäjää 3 vuorossa 2 kerroksessa: poimi tilaus alhaalta (🥗☕🗺️📘 Opas omalla kielellä tai 🗣️ Kääntäjä espanjaan — vain muille kuin espanjankielisille), vie vieraalle ja hiljennä kaiutin (🤫)!', controls: 'Nuolet / WASD • Shift Turbo • E / Välilyönti.' },
    el: { title: 'Hostel Home — Φιλοξενία 2 Ορόφων (3 Βάρδιες)', goal: 'Εξυπηρέτησε 12 διεθνείς πιλότους σε 3 βάρδιες: πάρε παραγγελίες κάτω (🥗☕🗺️📘 Οδηγός στη γλώσσα τους ή 🗣️ Μεταφραστής στα Ισπανικά — μόνο για μη ισπανόφωνους), παράδωσε στον επισκέπτη και χαμήλωσε το ηχείο (🤫)!', controls: 'Βελάκια / WASD • Shift Τούρμπο • E / Space.' },
    ar: { title: 'هوستل هوم — أركيد الضيافة (3 ورديات)', goal: 'اخدم 12 طياراً دولياً خلال 3 ورديات في الطابقين: التقط الطلب المضيء بالأسفل (🥗☕🗺️📘 دليل بلغتهم أو 🗣️ مترجم إلى الإسبانية لغير الناطقين بها) وسلّمه للضيف، واخفض صوت السماعة (🤫)!', controls: 'الأسهم / WASD • Shift توربو • E / المسافة.' },
    emp: { title: 'Hostel Home — 3 Turnos en 2 Pisos', goal: 'Atiende a 12 pilotos internacionales en 3 turnos: recoge abajo (🥗☕🗺️📘 Guía en su idioma o 🗣️ Traductor a Español solo para extranjeros), entrégalo al huésped y baja el parlante (🤫) en el 2° piso.', controls: 'Flechas / WASD • E / Espacio.' }
  },
  restaurant: {
    en: { title: 'Restaurants — Menus & Tourist Guides by Pilot Nationality', goal: 'Deliver the matching menu or regional tourist guide to each international pilot according to their nationality (Halal AR, English Menu, Mediterranean IT/GR, Nordic/PL Guide, Valley Route BR/ES).', controls: 'Click the menu/guide on the bottom counter, then click the matching pilot’s table.' },
    fr: { title: 'Restaurants — Menus et Guides par Nationalité', goal: 'Apportez à chaque pilote le menu ou le guide touristique adapté à sa nationalité.', controls: 'Cliquez sur le menu/guide en bas, puis sur la table du pilote.' },
    pl: { title: 'Restauracje — Menu i Przewodniki wg Narodowości', goal: 'Dostarcz każdemu pilotowi właściwe menu lub przewodnik turystyczny dopasowany do jego narodowości.', controls: 'Kliknij menu/przewodnik na dole, a potem stolik pilota.' },
    fi: { title: 'Ravintolat — Ruokalistat ja Oppaat Kansallisuuden Mukaan', goal: 'Vie jokaiselle lentäjälle hänen kansallisuuteensa sopiva ruokalista tai matkailuopas.', controls: 'Valitse lista/opas alhaalta ja napauta lentäjän pöytää.' },
    el: { title: 'Εστιατόρια — Μενού & Οδηγοί ανά Εθνικότητα', goal: 'Δώσε σε κάθε πιλότο το κατάλληλο μενού ή τουριστικό οδηγό ανάλογα με την εθνικότητά του.', controls: 'Κλικ στο μενού/οδηγό κάτω και μετά στο τραπέζι του πιλότου.' },
    ar: { title: 'المطاعم — القوائم والمرشد السياحي حسب الجنسية', goal: 'قدّم لكل طيار دولي القائمة (مثل الحلال أو المتوسطية) أو الدليل السياحي المناسب لجنسيته.', controls: 'اضغط على القائمة بالأسفل ثم اضغط على طاولة الطيار.' },
    emp: { title: 'Restaurantes — Menús por Nacionalidad', goal: 'Lleva el menú o guía turística adecuada a cada piloto según su país.', controls: 'Toca el menú abajo y luego la mesa del piloto.' }
  },
  crops: {
    en: { title: 'Agronomic Farm — N-P-K Crop Nutrition', goal: 'Feed the plant according to its crop type: FRUIT crops (Tomato) need N → P → K → K (double Potassium at the end); GRAIN crops (Corn) need N → N → P → K (double Nitrogen). Warning: excess N turns leaves YELLOW (loss), excess K turns the crop BLACK (loss)!', controls: 'Click the N, P, or K fertilizer bags (or press 1/N, 2/P, 3/K).' },
    fr: { title: 'Ferme — Nutrition Agricole N-P-K', goal: 'Culture FRUITIÈRE : N → P → K → K (double Potassium à la fin). CÉRÉALE (Maïs) : N → N → P → K (double Azote). Trop de N jaunit les feuilles (défaite) ; trop de K noircit la plante (défaite) !', controls: 'Cliquez sur les sacs N, P ou K (ou touches 1, 2, 3).' },
    pl: { title: 'Farma — Nawożenie Upraw N-P-K', goal: 'Rośliny OWOCOWE: N → P → K → K (podwójny Potas na końcu). ZBOŻA (Kukurydza): N → N → P → K (podwójny Azot). Nadmiar N żółci liście (przegrana), nadmiar K czerni roślinę (przegrana)!', controls: 'Kliknij worki N, P, K (lub 1, 2, 3).' },
    fi: { title: 'Maatila — N-P-K Kasviravitsemus', goal: 'HEDELMÄKASVI: N → P → K → K (tupla-kalium lopussa). VILJAKASVI (Maissi): N → N → P → K (tupla-typpi). Liika N kellastaa lehdet (häviö), liika K mustuttaa kasvin (häviö)!', controls: 'Napauta N-, P- tai K-säkkejä (tai 1, 2, 3).' },
    el: { title: 'Φάρμα — Θρέψη Καλλιεργειών N-P-K', goal: 'ΚΑΡΠΟΦΟΡΑ: N → P → K → K (διπλό Κάλιο στο τέλος). ΣΙΤΗΡΑ (Καλαμπόκι): N → N → P → K (διπλό Άζωτο). Υπερβολικό N κιτρινίζει τα φύλλα (ήττα), υπερβολικό K μαυρίζει το φυτό (ήττα)!', controls: 'Κλικ στους σάκους N, P, K (ή 1, 2, 3).' },
    ar: { title: 'المزرعة — تغذية المحاصيل N-P-K', goal: 'محصول الثمار (طماطم): يحتاج بوتاسيوم مرتين في النهاية (N → P → K → K). محصول الحبوب (ذرة): يحتاج نيتروجين مضاعف (N → N → P → K). زيادة النيتروجين تصفر الأوراق وتخسر، وزيادة البوتاسيوم تسود المحصول وتخسر!', controls: 'اضغط على أكياس N أو P أو K (أو المفاتيح 1، 2، 3).' },
    emp: { title: 'Granja — Cultivos N-P-K', goal: 'Fruto: doble Potasio (K) al final; Gramínea: doble Nitrógeno (N). Exceso de N pone hojas amarillas y pierdes; exceso de K pone la planta negra y pierdes.', controls: 'Toca los sacos N, P o K.' }
  },
  agro_counter: {
    en: { title: 'Agro-Supply Counter — Livestock & Agricultural Store', goal: 'Serve 5 farmers one by one at the counter: fulfill each 2–3 item order from Livestock (Hay, Concentrate, Vet Medicine) and Agriculture (15-15-15 Chemical Fertilizer, Solid Organic, Liquid Organic, Irrigation Hose), restock empty shelves, and give exact change at checkout!', controls: 'Tap shelf items to place on the counter, tap empty shelves to restock, then choose the exact change.' },
    fr: { title: 'Comptoir Agro-Fournitures — Élevage & Agriculture', goal: 'Servez 5 producteurs un par un : préparez 2 à 3 articles (Élevage : Foin, Concentré, Médecine Vétérinaire ; Agriculture : Engrais 15-15-15, Organique Solide/Liquide, Tuyau d’arrosage), réapprovisionnez les rayons et rendez la monnaie exacte !', controls: 'Cliquez sur les produits en rayon, réapprovisionnez si vide, puis rendez la monnaie exacte.' },
    pl: { title: 'Lada Sklepu Rolniczego — Hodowla i Uprawy', goal: 'Obsłuż kolejno 5 rolników: wydaj po 2–3 artykuły (Hodowla: Siano, Pasza, Lek weterynaryjny; Rolnictwo: Nawóz 15-15-15, Organiczny stały/płynny, Wąż nawadniający), uzupełniaj półki i wydaj dokładną resztę!', controls: 'Kliknij produkty na półkach, uzupełnij puste i wybierz właściwą resztę.' },
    fi: { title: 'Maatalouskaupan Tiski — Karja ja Viljely', goal: 'Palvele 5 viljelijää yksi kerrallaan: kerää 2–3 tuotetta (Heinä, Rehu, Eläinlääke / 15-15-15-lannoite, Kiinteä & Nestemäinen luomulannoite, Kasteluletku), täydennä hyllyt ja anna oikea vaihtoraha!', controls: 'Napauta tuotteita hyllyistä, täydennä tyhjät ja valitse oikea vaihtoraha.' },
    el: { title: 'Πάγκος Αγροτικών Εφοδίων — Κτηνοτροφία & Γεωργία', goal: 'Εξυπηρέτησε 5 παραγωγούς έναν-έναν με 2–3 είδη (Κτηνοτροφία & Γεωργία), ανεφοδίασε τα ράφια και δώσε τα σωστά ρέστα στο ταμείο!', controls: 'Κλικ στα προϊόντα, ανεφοδίασε αν αδειάσουν, και επίλεξε τα σωστά ρέστα.' },
    ar: { title: 'متجر المستلزمات الزراعية والبيطرية', goal: 'اخدم 5 مزارعين واحداً تلو الآخر بتجهيز 2 إلى 3 منتجات من قسم الثروة الحيوانية والزراعة، أعد تعبئة الرفوف الفارغة وأعطِ الباقي الصحيح عند الدفع!', controls: 'اضغط على المنتجات، أعد التعبئة عند النفاد، واختر الباقي الصحيح.' },
    emp: { title: 'Mostrador de Agroinsumos — Pecuario y Agrícola', goal: 'Atiende a 5 campesinos uno por uno despachando 2 o 3 artículos de Pecuario y Agrícola, reabastece estantes y entrega la devuelta exacta.', controls: 'Toca los artículos en las estanterías y selecciona la devuelta correcta.' }
  },
  cemetery: {
    en: { title: 'Municipal Cemetery — Fresh Flowers & Mystery Bonus', goal: 'Replace wilted flowers (🥀) on all 6 graves with fresh blooms. BONUS: Finish in record time (< 10s) to collapse a secret wall and uncover a Mysterious Box to deliver to the Police!', controls: 'Click each wilted grave quickly, then grab the Mysterious Box if the wall falls.' },
    fr: { title: 'Cimetière — Fleurs Fraîches & Bonus Mystère', goal: 'Remplacez les fleurs fanées (🥀) sur les 6 tombes. BONUS : finissez en moins de 10 s pour faire tomber un mur et révéler une Boîte Mystérieuse à remettre à la Police !', controls: 'Cliquez vite sur chaque tombe fanée, puis prenez la Boîte Mystérieuse.' },
    pl: { title: 'Cmentarz — Świeże Kwiaty i Tajemniczy Bonus', goal: 'Wymień zwiędłe kwiaty (🥀) na 6 grobach. BONUS: ukończ w rekordowym czasie (< 10s), a zawali się mur odkrywając Tajemniczą Skrzynię dla Policji!', controls: 'Klikaj szybko zwiędłe groby, potem zabierz Tajemniczą Skrzynię.' },
    fi: { title: 'Hautausmaa — Tuoreet Kukat ja Salaperäinen Bonus', goal: 'Vaihda kuihtuneet kukat (🥀) 6 haudalla. BONUS: alle 10 sekunnissa muuri sortuu ja paljastaa salaperäisen laatikon poliisille vietäväksi!', controls: 'Napauta nopeasti kuihtuneita hautoja ja ota salaperäinen laatikko.' },
    el: { title: 'Νεκροταφείο — Φρέσκα Λουλούδια & Μυστήριο', goal: 'Άλλαξε τα μαραμένα λουλούδια (🥀) σε 6 τάφους. BONUS: κάτω από 10s πέφτει ένας τοίχος αποκαλύπτοντας ένα Μυστηριώδες Κουτί για την Αστυνομία!', controls: 'Κλικ γρήγορα σε κάθε τάφο και πάρε το Μυστηριώδες Κουτί.' },
    ar: { title: 'المقبرة — تبديل الزهور ولغز الصندوق الغامض', goal: 'استبدل الزهور الذابلة (🥀) على القبور الستة. مكافأة: أنهِ في وقت قياسي (< 10 ثوانٍ) ليسقط الجدار ويكشف صندوقاً غامضاً لتسليمه للشرطة!', controls: 'اضغط بسرعة على القبور الذابلة ثم خذ الصندوق الغامض.' },
    emp: { title: 'Cementerio — Flores y Caja Misteriosa', goal: 'Cambia las flores marchitas en 6 tumbas; en tiempo récord (< 10s) cae el muro con una Caja Misteriosa para llevar a la Policía.', controls: 'Toca cada tumba rápido y recoge la Caja Misteriosa.' }
  }
};

export function translateMinigameIntro(cfg) {
  const lang = getLang();
  if (lang === 'es') return cfg;
  const titleLower = (cfg.title || '').toLowerCase();
  let key = null;
  if (titleLower.includes('parapente') || titleLower.includes('aguapanela')) key = 'paraglider';
  if (titleLower.includes('fj40') || titleLower.includes('obelisco')) key = 'fj40';
  else if (titleLower.includes('alcaldía') || titleLower.includes('mercados')) key = 'alcaldia';
  else if (titleLower.includes('clarinete') || titleLower.includes('cultura')) key = 'clarinet';
  else if (titleLower.includes('hospital')) key = 'hospital';
  else if (titleLower.includes('diezmos') || titleLower.includes('ermita') || titleLower.includes('sebastián') || titleLower.includes('trinidad')) key = 'church';
  else if (titleLower.includes('museo')) key = 'museum';
  else if (titleLower.includes('celltech') || titleLower.includes('celulares')) key = 'celltech';
  else if (titleLower.includes('barriles') || titleLower.includes('petróleo') || titleLower.includes('combustibles')) key = 'fuel_barrels';
  else if (titleLower.includes('ferretería') || titleLower.includes('camión') || titleLower.includes('inflación')) key = 'hardware';
  else if (titleLower.includes('hostel') || titleLower.includes('hostal') || titleLower.includes('hospitalidad')) key = 'hostelhome';
  else if (titleLower.includes('restaurante') || titleLower.includes('nacionalidad')) key = 'restaurant';
  else if (titleLower.includes('cultivo') || titleLower.includes('n-p-k')) key = 'crops';
  else if (titleLower.includes('insumos') || titleLower.includes('agroinsumos') || titleLower.includes('pecuario')) key = 'agro_counter';
  else if (titleLower.includes('cementerio') || titleLower.includes('flores')) key = 'cemetery';
  else if (titleLower.includes('obra') || titleLower.includes('reparación')) key = 'arcade';

  const tr = key && (MINIGAME_I18N[key]?.[lang] || MINIGAME_I18N[key]?.en);
  if (tr) return { ...cfg, title: tr.title, goal: tr.goal, controls: tr.controls };
  return cfg;
}
