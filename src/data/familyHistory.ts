import type {
  AncestorNode,
  BiographyProfile,
  LiveEmbedItem,
  SurnameStory,
  TimelineMilestone,
} from '../types';

export const DECADES = [
  { id: '1939-1948', label: '1939–1948', subtitle: 'Primeros retratos y raíces' },
  { id: '1949-1958', label: '1949–1958', subtitle: 'Juventud, bodas y comuniones' },
  { id: '1959-1968', label: '1959–1968', subtitle: 'La familia crece' },
  { id: '1969-1978', label: '1969–1978', subtitle: 'Años de celebraciones y viajes' },
  { id: '1979-1988', label: '1979–1988', subtitle: 'Nuevas generaciones' },
  { id: '1989-1998', label: '1989–1998', subtitle: 'Recuerdos recientes y viajes' },
  { id: '2020', label: 'Década 2020', subtitle: 'Recuerdos actuales en familia' },
] as const;

export const ABUELA_DEDICATION = {
  eyebrow: 'En memoria de nuestros mayores',
  title: 'Un recuerdo que permanece siempre con nosotros',
  paragraphs: [
    'Este vídeo reúne imágenes y momentos entrañables dedicados a la abuela, guardados con todo el cariño de la familia para que su sonrisa y su huella sigan presentes generación tras generación.',
    'Junto a las Bodas de Oro de los abuelos Juan y María, las 440 fotografías del álbum y las semblanzas de Elvira y Mamaloles, compone la memoria viva de la familia Dimanuel López.',
  ],
};

export const EXTERNAL_TREES = [
  {
    title: 'Sitio Genealógico Principal — Familia Dimanuel López',
    subtitle: '646 apellidos · 1.154 personas · Hasta 15 generaciones',
    url: 'https://familia-dimanuel-lopez.blogspot.com/',
  },
  {
    title: 'FamilySearch — Árbol en abanico de Juan Dimanuel Yegles',
    subtitle: 'Línea paterna (Dimanuel, Yegler, Avi, Páyer, Tarazaga, Durillo)',
    url: 'https://www.familysearch.org/es/tree/pedigree/fanchart/G535-26V',
  },
  {
    title: 'FamilySearch — Árbol en abanico de María López Álvarez',
    subtitle: 'Línea materna (López, Álvarez, Martínez, Gómez, Coello, Soriano)',
    url: 'https://www.familysearch.org/es/tree/pedigree/fanchart/G53R-MG9',
  },
  {
    title: 'Geneanet — Árbol Familiar Dimanuel López',
    subtitle: 'Consulta pública de ramas, actas y vínculos familiares',
    url: 'https://gw.geneanet.org/dimanuel?lang=es&m=SEARCH&search_type=OR&fast=true&surname=dimanuel&exact_surname_prefix=on&first_name=&exact_first_name_prefix=on&event_birth=on&event_bapt=on&event_marriage=on&event_death=on&event_burial=on&event_other_events=on',
  },
];

export const LIVE_MEDIA_EMBEDS: LiveEmbedItem[] = [
  {
    id: 'bodas-de-oro',
    title: 'Bodas de Oro — Juan y María',
    subtitle: 'Celebración de 50 años de matrimonio (1947–1997)',
    kind: 'video',
    embedUrl: 'https://drive.google.com/file/d/1mOeC_L8C5B7Z-IAlRZT9NYPQt6lv4unA/preview',
    externalUrl: 'https://drive.google.com/file/d/1mOeC_L8C5B7Z-IAlRZT9NYPQt6lv4unA/view',
  },
  {
    id: 'slides-pueblo',
    title: 'Fotos del pueblo, ayer y hoy (con música de Ravel)',
    subtitle: 'Presentación viva — se actualiza automáticamente con nuevas diapositivas',
    kind: 'slides',
    embedUrl:
      'https://docs.google.com/presentation/d/e/2PACX-1vTm0qhNVckgVjGM5ogwwZxn0MOXH3C6iWAGuze5gyStdmbgNS7vXUY5i7MLh4GdjsoitHODw_d9QsyL/embed?start=false&loop=true&delayms=3000',
    externalUrl:
      'https://docs.google.com/presentation/d/e/2PACX-1vTm0qhNVckgVjGM5ogwwZxn0MOXH3C6iWAGuze5gyStdmbgNS7vXUY5i7MLh4GdjsoitHODw_d9QsyL/pub?start=true&loop=true&delayms=3000',
  },
  {
    id: 'slides-carolina',
    title: 'Imágenes antiguas de La Carolina',
    subtitle: 'Recorrido histórico por las calles y plazas donde creció la familia',
    kind: 'slides',
    embedUrl:
      'https://docs.google.com/presentation/d/e/2PACX-1vRhYJjFTROUx3Dd4TLjtSMSCj1gj6SdM2PpNW3mAufsajzCdO16SBgG_tuwMrlbLj5YQqHoSR3XLR5-/embed?start=false&loop=true&delayms=3000',
    externalUrl:
      'https://docs.google.com/presentation/d/e/2PACX-1vRhYJjFTROUx3Dd4TLjtSMSCj1gj6SdM2PpNW3mAufsajzCdO16SBgG_tuwMrlbLj5YQqHoSR3XLR5-/pub?start=true&loop=false&delayms=3000',
  },
  {
    id: 'slides-mineria',
    title: 'Minería en Linares–La Carolina: imágenes y datos',
    subtitle: 'Las minas de plomo de Los Guindos y el oficio de nuestros mayores',
    kind: 'slides',
    embedUrl:
      'https://docs.google.com/presentation/d/e/2PACX-1vTa7TRRxSlRpTEcWqlLGlMzBLMpfylDEJNTJQT8vvPv_SxG04VQBZ1KmuS7gh7UYFobJcXqgEMXc4Gy/embed?start=false&loop=true&delayms=3000',
    externalUrl:
      'https://docs.google.com/presentation/d/e/2PACX-1vTa7TRRxSlRpTEcWqlLGlMzBLMpfylDEJNTJQT8vvPv_SxG04VQBZ1KmuS7gh7UYFobJcXqgEMXc4Gy/pub?start=true&loop=false&delayms=3000',
  },
];

export const BIOGRAPHIES: BiographyProfile[] = [
  {
    id: 'juan-dimanuel',
    name: 'Juan Dimanuel Yegles',
    role: 'El Abuelo · Línea Paterna',
    lifespan: '1924 – 2009 (85 años)',
    birth: '12 de junio de 1924 · Las Navas de Tolosa (Jaén)',
    death: '14 de diciembre de 2009 · Linares (Jaén)',
    profession: 'Minero y Vigilante en la Compañía Los Guindos',
    summary:
      'Nacido en la Plaza de la Cruz de Las Navas de Tolosa, quedó huérfano de padre a los siete años y desde muy niño ayudó en el campo y acarreando leña al alba. Con solo 17 años entró en las minas de plomo de Los Guindos (El Guindo, La Manzana, Pozo Federico), caminando casi 9 kilómetros de ida y 9 de vuelta con albarcas y su fiambrera de zinc hasta ascender joven a Vigilante.',
    highlights: [
      'Casado el 18 de octubre de 1947 en La Carolina con María López Álvarez, con quien tuvo 12 hijos.',
      'Carácter serio y responsable por la dureza de la mina, que se fue dulcificando con los años y los nietos.',
      'Apasionado de la crianza de canarios y «mixtos» (cruce de canaria y jilguero) en un gran jaulón en el patio, además del fútbol, las quinielas y el boxeo.',
      'Inolvidables noches de verano en el patio «a la fresquita», contando a sus hijos historias como la del pastor y la oveja («¿Peso, peso, Requena?») o el leñador tragado por la Luna.',
      'Un décimo de lotería rechazado por otro comprador les permitió por fin adquirir casa en propiedad.',
    ],
    quote: '«De profesión: Minero» — 9 km al alba hacia Los Guindos, toda una vida de entrega por sus doce hijos.',
    photoPattern: 'JuanDimanuelYegles|Papa1942|PapaenLanzarote',
    photoQuery: 'Juan',
    sourceUrl: 'https://familia-dimanuel-lopez.blogspot.com/2026/11/minero-de-profesion.html',
    sourceLabel: 'Leer semblanza de Juan Dimanuel',
  },
  {
    id: 'maria-lopez',
    name: 'María López Álvarez',
    role: 'La Abuela · Línea Materna',
    lifespan: '1925 – 2002 (76 años)',
    birth: '29 de noviembre de 1925 · La Carolina (Jaén)',
    death: '15 de febrero de 2002 · Linares (Jaén)',
    profession: 'Sus Labores (SL) — Corazón y sostén de una familia de 12 hijos',
    summary:
      'Hermana de José, Severa (Tere) y Carmen, sirvió desde los 14 años en La Carolina y Madrid antes de casarse con Juan en octubre de 1947. Encarnó la entrega absoluta de las madres de posguerra: lavar en el arroyo sobre pizarras, planchar con hierro fundido sobre brasero de cisco y sacar adelante con ingenio y ternura a una familia numerosa de primera categoría.',
    highlights: [
      'Cocina inolvidable: patatas a lo pobre, arroz con conejo, albóndigas en salsa de almendras, pisto manchego, migas, torrijas, gachas dulces y pestiños.',
      'En los años de escasez, convertía en fiesta los «barquitos» de pan con aceite y azúcar y salía al campo a recoger collejas, espárragos trigueros y ajos porros.',
      'Gran amor por las plantas y las flores (parras, hortensias, geranios, rosales y aromáticas) y por la artesanía de Reyes Magos con cestillas de cartón y papel de seda.',
      'Generosidad sin límites: llegó a cuidar personalmente a una vecina enferma de tuberculosis sin pedir nada a cambio.',
    ],
    quote: '«De profesión: Sus Labores» — Una vida entera convertida en hogar, mesa puesta y cariño incondicional.',
    photoPattern: '^Mama\\.jpg$|^Mamacon18',
    photoQuery: 'Mamá',
    sourceUrl: 'https://familia-dimanuel-lopez.blogspot.com/2026/11/de-profesion-sus-labores.html',
    sourceLabel: 'Leer semblanza de María López',
  },
  {
    id: 'elvira-yegles',
    name: 'Elvira Yegles Durillo',
    role: 'Bisabuela Paterna (Madre de Juan)',
    lifespan: '1897 – 1970 (73 años)',
    birth: '5 de julio de 1897 · El Altico, Guarromán (Jaén)',
    death: '28 de diciembre de 1970 · La Carolina (Jaén)',
    profession: 'Trabajadora incansable en La Carolina',
    summary:
      'Hija de Ignacio Yegler Díaz y Ana Juana Durillo Aranda, quedó viuda muy joven en 1931 con tres hijos pequeños (Juan, Ana y Elvira). Se trasladó a La Carolina para sacarlos adelante limpiando en la tienda de ultramarinos Los Julios, el desaparecido Café Colón y la casa del alcalde Ramón Palacios.',
    highlights: [
      'Su apellido original era Yegler (descendiente directa de los colonos suizos de 1767), cambiando a «Yegles» al renovar su DNI ya de adulta.',
      'Sus nietos recordaban fascinados la caracola que guardaba sobre la cómoda para que pudieran «oír el mar».',
      'Siempre les llevaba bolsas de galletas con forma de patitos y les daba alguna «perra gorda» a escondidas.',
      'Mujer reservada, vestida siempre de luto y muy devota de la Virgen del Carmen.',
    ],
    quote: 'La caracola sobre la cómoda para oír el mar y las galletas con forma de patitos.',
    photoPattern: 'Abuela Elvira Yegles|Abuela Elvira Yeles',
    photoQuery: 'Elvira Yegles',
    sourceUrl: 'https://familia-dimanuel-lopez.blogspot.com/2026/11/las-abuelas-elvira-yegler-y-maria.html',
    sourceLabel: 'Leer semblanza de Las Abuelas',
  },
  {
    id: 'mamaloles',
    name: 'María Dolores Álvarez Gómez',
    nickname: '«Mamaloles»',
    role: 'Bisabuela Materna (Madre de María)',
    lifespan: '1900 – 1986 (85 años)',
    birth: '26 de noviembre de 1900 · Guarromán (Jaén)',
    death: '11 de marzo de 1986 · Jaén',
    profession: 'Emprendedora, cocinera en El Centenillo y emigrante en Europa',
    summary:
      'Hija de Santiago Álvarez López y Severa Gómez López, casó con el minero Ramón López Martínez (de Jorairátar) en 1923 y quedó viuda con cuatro hijos en enero de 1939. Mujer extraordinariamente enérgica y valiente, no se rindió nunca ante las adversidades.',
    highlights: [
      'Emigró como empleada doméstica a Alemania y Holanda, trabajó en Madrid y fue cocinera en la Residencia de Mayores y para los ingenieros de minas de El Centenillo.',
      'En su vejez montó un entrañable quiosquillo ambulante de chucherías con una cesta de mimbre sobre borriquetes, regalando dulces a sus nietos con su famoso «anda, coge una».',
      'Maestra del ganchillo almidonado y de la repostería tradicional: pestiños, roscos, flores de harina y gachas con matalahúga en Todos los Santos.',
      'Cantaba villancicos y saetas en Semana Santa y dictaba cartas a sus nietos desde su mecedora.',
    ],
    quote: '«Anda, coge una» — Fuerza, ingenio y dulzura desde Guarromán hasta Alemania y El Centenillo.',
    photoPattern: 'Abuela Mamaloles|Mamaloles1960|Mamaloles\\.jpg',
    photoQuery: 'Mamaloles',
    sourceUrl: 'https://familia-dimanuel-lopez.blogspot.com/2026/11/las-abuelas-elvira-yegler-y-maria.html',
    sourceLabel: 'Leer semblanza de Las Abuelas',
  },
];

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    year: 'Siglos XVI–XVII',
    title: 'Raíces más antiguas documentadas (hasta 15 generaciones)',
    place: 'Aldea del Rey · Viso del Marqués · Alcaraz (La Mancha) y País Vasco',
    branch: 'La Mancha',
    summary: 'Más de 646 apellidos y 1.154 antepasados localizados en actas parroquiales desde el siglo XVI.',
    details:
      'Las líneas manchegas (Coello, Céspedes, Prado, Ciudad, Tarazaga, Megía, Soriano) están documentadas hasta figuras como Gaspar Morena (1555–1636), Diego Coello López (n. 1564) y Cristóbal Sánchez Tarazaga (n. 1588), junto con ascendentes maternos de origen vasco.',
  },
  {
    year: '1767',
    title: 'Llegada de los colonos centroeuropeos a Sierra Morena',
    place: 'Lengnau (Suiza) y Alsacia → Caja de Almagro → La Carolina y Carboneros',
    branch: 'Yegler / Suiza',
    summary: 'Los Yegler, Suterin, Bayer/Páyer y Frank cruzan Europa bajo el Fuero de Carlos III y Olavide.',
    details:
      'El 18 de septiembre de 1767 llegan a la Caja de Almagro Joseph Bayer Baumannin (Oberlauterbach) y María Margarita Kiefelin (Stundwiller, Alsacia) con 7 hijos (suerte nº 137 de La Carolina). Desde Lengnau (cantón de Argovia, Suiza) llegan Melchor Yegler Lauberin y María Anna Suterin junto a sus hermanos, estableciéndose en Carboneros / Aldea La Mesa (suerte nº 100).',
  },
  {
    year: '1788–1818',
    title: 'Las tierras de Carboneros y el pleito de Águeda Frank',
    place: 'Carboneros · Aldea Isabela · Aldea Fernandina (Jaén)',
    branch: 'Yegler / Suiza',
    summary: 'María Águeda Frank defiende ante la justicia la herencia de su padre Pablo Frank.',
    details:
      'En 1788 María Águeda Franc Fech (esposa de Juan Melchor Yegler Suterin y madre de Juan Francisco Yegler Franc, n. 1807) reclama con éxito la suerte nº 112 de su padre Pablo Frank, alcalde pedáneo de La Carolina, uniéndola a la nº 105. En paralelo, Nicolás Dimanuel e Isabel Páyer inician la rama Dimanuel–Páyer en Aldea Isabela.',
  },
  {
    year: 'Siglo XIX',
    title: 'Auge minero de Linares–La Carolina y confluencia de ramas',
    place: 'La Carolina · Guarromán · Jorairátar (Granada) · Cartagena',
    branch: 'Dimanuel / Jaén',
    summary: 'El distrito minero llega a producir el 12,7% del plomo mundial y atrae a las ramas de Granada y La Mancha.',
    details:
      'Desde Jorairátar (La Alpujarra) llega la rama López–Martínez; desde Alcaraz, Villanueva de la Fuente y Aldea del Rey confluyen los Álvarez–Gómez en Baños de la Encina y Guarromán. En la línea paterna se unen Mateo Dimanuel Tarazaga (1848–1894) y Andrea Juana Avi Sandoval (c. 1859–1937), cuya rama en Cartagena derivó el apellido Avi en «Avil».',
  },
  {
    year: '1923–1947',
    title: 'Las bodas de los bisabuelos y de Juan y María',
    place: 'La Carolina · Las Navas de Tolosa (Jaén)',
    branch: 'López / Granada',
    summary: 'Nacen nuestros abuelos Juan (1924) y María (1925), que unen ambas líneas el 18 de octubre de 1947.',
    details:
      'En 1923 casan en La Carolina los bisabuelos Ramón López Martínez y Mamaloles (15 feb.) y Mateo Martín Dimanuel Avi y Elvira Yegles Durillo (14 jul.). Veinticuatro años después, sus hijos Juan Dimanuel Yegles y María López Álvarez forman la gran familia de 12 hijos que protagoniza este álbum.',
  },
  {
    year: '1939–Actualidad',
    title: 'Más de ocho décadas en fotografía familiar',
    place: 'La Carolina · Andalucía · Valencia · Madrid · Barcelona · Lanzarote',
    branch: 'Álbum Familiar',
    summary: '440 fotografías que retratan a los abuelos, hijos, nietos, bodas, comuniones y viajes.',
    details:
      'Desde los retratos de los años 40 de Severa Gómez, Elvira Yegles Durillo, Mamaloles y Juan Dimanuel hasta las celebraciones familiares, las Bodas de Oro (1997) y las imágenes actuales de los años 2020.',
  },
];

export const SURNAME_STORIES: SurnameStory[] = [
  {
    surname: 'Yegler → Yegles',
    evolution: 'Yegler · Yegle · Yerbes · Yegles',
    origin: 'Lengnau, cantón de Argovia / Obispado de Constanza (Suiza)',
    meaning: 'Colonos suizos llegados a Sierra Morena en 1767.',
    story:
      'Originalmente escrito con «R» final (Yegler), las transcripciones lo variaron a Yegle e incluso «Yerbes». La bisabuela Elvira Yegles Durillo adoptó definitivamente la forma «Yegles» al renovar su DNI ya de adulta.',
  },
  {
    surname: 'Lauber (Lauberin)',
    evolution: 'Laube → Lauber / Lauberin',
    origin: 'Suiza y sur de Alemania',
    meaning: 'Del alemán «Laube»: enramada o pérgola.',
    story:
      'Apellido de Bárbara Lauberin (madre de Melchor Yegler Lauberin). Designaba a quienes vivían junto a una enramada o pérgola; la terminación «-in» era el sufijo femenino tradicional en registros germánicos.',
  },
  {
    surname: 'Suterin (Suter)',
    evolution: 'Süter / Sütter → Suterin',
    origin: 'Suiza',
    meaning: 'Del alemán antiguo «Süter» y latín «sutor»: zapatero o quien cose cuero.',
    story:
      'Apellido de la pentabuela María Anna Suterin, esposa de Melchor Yegler Lauberin, llegada también desde Suiza en la colonización de 1767.',
  },
  {
    surname: 'Bayer → Páyer',
    evolution: 'Bayer · Báyer · Páyer',
    origin: 'Oberlauterbach y Stundwiller (Alsacia, antes Obispado de Speyer)',
    meaning: 'De Baviera («Bayer»), hispanizado en Sierra Morena como Páyer.',
    story:
      'Joseph Bayer Baumannin y María Margarita Kiefelin Schaubin llegaron el 18 de septiembre de 1767 a la Caja de Almagro con siete hijos tras desistir de embarcar a la Guayana Francesa. Su nieta Isabel Páyer casó con Nicolás Dimanuel.',
  },
  {
    surname: 'Dimanuel',
    evolution: 'Dimanuel (hipótesis Di Manuele / Demanuel)',
    origin: 'Aldea Isabela · La Carolina (posible origen italiano o gallego)',
    meaning: 'Primer portador documentado en la zona: Nicolás Dimanuel (c. 1770–1850).',
    story:
      'Las investigaciones barajan dos fascinantes hipótesis sobre su origen remoto: una raíz italiana (Di Manuele, de Liguria/Génova o colonos tabarkinos) frente a una raíz gallega (Demanuel, en Maside, Ourense).',
  },
  {
    surname: 'Avi → Avil',
    evolution: 'Avi · Abi · Avil',
    origin: 'Posible raíz en Trentino (Italia) → Carboneros (Jaén) → Cartagena',
    meaning: 'Rama unida a los Dimanuel por Andrea Juana Avi Sandoval (c. 1859–1937).',
    story:
      'Cuando el tío bisabuelo Andrés Dimanuel Avi se estableció en Cartagena en los años 20, el apellido Avi se fijó allí oficialmente como «Avil» entre sus descendientes.',
  },
];

export const ANCESTOR_TREE: AncestorNode[] = [
  // Gen 1: Siglos XVI-XVIII
  {
    id: 'raices-s16',
    name: 'Diego Coello López (n. 1564) · Cristóbal Sánchez Tarazaga (n. 1588)',
    relation: 'Generaciones XIII–XV · Raíces más antiguas (Siglo XVI)',
    generation: 1,
    branch: 'lopez',
    years: 'Siglos XVI–XVIII',
    origin: 'Aldea del Rey · Viso del Marqués · Alcaraz (La Mancha)',
    note: 'Las ramas manchegas (Coello, Céspedes, Prado, Tarazaga, Megía) se remontan 15 generaciones atrás, incluyendo a Phelipe Coello de Céspedes (1693–1743) en Aldea del Rey.',
  },
  {
    id: 'bayer-kiefelin',
    name: 'Joseph Bayer Baumannin (1723–1790) & María Margarita Kiefelin (1718–1781)',
    relation: 'Hexabuelos · Colonos fundadores de 1767',
    generation: 1,
    branch: 'yegler',
    years: 'Llegada 18/09/1767',
    origin: 'Oberlauterbach y Stundwiller (Alsacia) → La Carolina (suerte nº 137)',
    note: 'Llegaron a la Caja de Almagro con 7 hijos. Padres de Joseph Páyer Kiefelin y abuelos de Isabel Páyer (esposa de Nicolás Dimanuel).',
  },
  {
    id: 'melchor-lauberin',
    name: 'Melchor Yegler Lauberin († 1791) & María Anna Suterin',
    relation: 'Pentabuelos · Colonos suizos de 1767',
    generation: 1,
    branch: 'yegler',
    years: 'Llegada 1767',
    origin: 'Lengnau (Argovia, Suiza) → Carboneros / La Mesa (suerte nº 100)',
    note: 'Hijo de Antonio Yegler y Bárbara Lauberin. Llegó con sus hermanos Jorge, Johann y Susana. Padres de Juan Melchor Yegler Suterin (casado con María Águeda Franc Fech, hija de Pablo Frank).',
  },

  // Gen 2: Siglo XIX (Bisabuelos y Tatarabuelos de los abuelos)
  {
    id: 'pedro-dimanuel',
    name: 'Pedro Manuel Dimanuel Páyer (1808–1891) & Francisca Antonia Tarazaga Poveda (1820–1886)',
    relation: 'Trastatarabuelos paternos',
    generation: 2,
    branch: 'dimanuel',
    years: '1808 – 1891',
    origin: 'Aldea Isabela (La Carolina) y Viso del Marqués',
    note: 'Hijo de Nicolás Dimanuel (c. 1770–1850) e Isabel Páyer (n. 1773). Padres de Mateo Dimanuel Tarazaga.',
  },
  {
    id: 'mateo-andrea',
    name: 'Mateo Dimanuel Tarazaga (1848–1894) & Andrea Juana Avi Sandoval (c. 1859–1937)',
    relation: 'Tatarabuelos paternos',
    generation: 2,
    branch: 'dimanuel',
    years: '1848 – 1937',
    origin: 'La Carolina y Carboneros (Jaén)',
    note: 'Padres de Mateo Martín Dimanuel Avi, Andrés (rama Avil en Cartagena) y María Jesusa Tomasa (rama Jiménez Dimanuel / López Cabrero en Ibros).',
  },
  {
    id: 'ignacio-anajuana',
    name: 'Ignacio Yegler Díaz (1856–1931) & Ana Juana Durillo Aranda (1863–1923)',
    relation: 'Tatarabuelos paternos',
    generation: 2,
    branch: 'yegler',
    years: '1856 – 1931',
    origin: 'El Altico (Guarromán) y Bailén (Jaén)',
    note: 'Ignacio era hijo de Juan Francisco Yegler Franc (n. 1807, Carboneros) y Elvira Díaz Sánchez (1842–1907). Padres de Elvira y Teresa Yegles Durillo.',
  },
  {
    id: 'santiago-severa',
    name: 'Santiago Álvarez López (baut. 1863) & Severa Gómez López (n. 1874)',
    relation: 'Tatarabuelos maternos',
    generation: 2,
    branch: 'lopez',
    years: 'Casados 20/03/1893',
    origin: 'Villanueva de la Fuente, Baños de la Encina y Guarromán',
    note: 'Tuvieron 8 hijos (entre ellos Miguel Álvarez Gómez y Mamaloles). Conservamos el retrato de Severa Gómez en la década de 1939–1948.',
    photoQuery: 'Severa',
  },
  {
    id: 'jose-lopez-jorairatar',
    name: 'José López Martínez (n. 1858) & María Martínez Martínez',
    relation: 'Tatarabuelos maternos',
    generation: 2,
    branch: 'lopez',
    origin: 'Jorairátar (La Alpujarra, Granada)',
    note: 'Hijos de Manuel López y Antonia Martínez / Juan Martínez y Narcisa Martínez. Padres de Ramón López Martínez.',
  },

  // Gen 3: Bisabuelos
  {
    id: 'mateo-elvira',
    name: 'Mateo Martín Dimanuel Avi (1895–1931) & Elvira Yegles Durillo (1897–1970)',
    relation: 'Bisabuelos paternos',
    generation: 3,
    branch: 'yegler',
    years: 'Casados 14/07/1923',
    origin: 'Aldea Fernandina y El Altico (Guarromán) → La Carolina',
    note: 'Padres de Juan, Ana (Valencia) y Elvira (Barcelona). Elvira sacó adelante a sus tres hijos tras enviudar en 1931.',
    photoQuery: 'Elvira Yegles',
  },
  {
    id: 'ramon-mamaloles',
    name: 'Ramón López Martínez (1889–1939) & María Dolores Álvarez Gómez «Mamaloles» (1900–1986)',
    relation: 'Bisabuelos maternos',
    generation: 3,
    branch: 'lopez',
    years: 'Casados 15/02/1923',
    origin: 'Jorairátar (Granada) y Guarromán → La Carolina',
    note: 'Padres de María, José (Barcelona), Severa/Tere (Madrid, casada con Salvador Mateo Pico) y Carmen (Madrid, casada con Ángel Delgado).',
    photoQuery: 'Mamaloles',
  },

  // Gen 4: Abuelos
  {
    id: 'abuelos-juan-maria',
    name: 'Juan Dimanuel Yegles (1924–2009) & María López Álvarez (1925–2002)',
    relation: 'Los Abuelos — Eje central del Álbum',
    generation: 4,
    branch: 'union',
    years: 'Casados 18/10/1947 · Bodas de Oro 1997',
    origin: 'Las Navas de Tolosa y La Carolina (Jaén)',
    note: 'Minero y Vigilante en Los Guindos y madre de entrega infinita. Formaron una gran familia de 12 hijos cuyas vivencias llenan estas 440 fotografías.',
    photoQuery: 'Juan',
  },

  // Gen 5: Hijos (Padres y Tíos)
  {
    id: 'hermanos-dimanuel-lopez',
    name: 'Elvira, Maite, Juanito, Loli, José, Salva, Carmen, Ángel, Javier…',
    relation: 'Generación de Hijos (Dimanuel López)',
    generation: 5,
    branch: 'union',
    years: 'Décadas 1949–1998',
    note: 'Protagonistas de las comuniones de los 50, las ferias de los 60, las bodas de los 70 y los viajes a Valencia y Lanzarote.',
    photoQuery: 'Hermanos',
  },

  // Gen 6: Nietos y Sobrinos
  {
    id: 'generacion-nietos',
    name: 'Toni Amaya Dimanuel, Raquel, Laura, Pablo, Daniel, Jesús, Alberto, Ana…',
    relation: 'Generación de Nietos y Sobrinos',
    generation: 6,
    branch: 'union',
    years: 'Desde los años 70 hasta hoy',
    note: 'Los más pequeños del álbum de los 70, 80 y 90, guardianes actuales de esta memoria familiar.',
    photoQuery: 'Toni',
  },
];

export const MAP_LOCATIONS = [
  {
    id: 'lengnau',
    name: 'Lengnau / Argovia',
    region: 'Suiza',
    year: '1767',
    x: 69,
    y: 26,
    description: 'Origen de los pentabuelos Melchor Yegler Lauberin y María Anna Suterin, colonos de Sierra Morena.',
  },
  {
    id: 'alsacia',
    name: 'Oberlauterbach · Stundwiller',
    region: 'Alsacia (Francia)',
    year: '1767',
    x: 63,
    y: 20,
    description: 'Origen de Joseph Bayer (Páyer) Baumannin y María Margarita Kiefelin Schaubin, llegados en 1767 con 7 hijos.',
  },
  {
    id: 'la-mancha',
    name: 'Aldea del Rey · Viso del Marqués · Alcaraz',
    region: 'Castilla-La Mancha',
    year: 'Siglos XVI–XIX',
    x: 36,
    y: 66,
    description: 'Raíces más antiguas documentadas (15 generaciones): Tarazaga, Poveda, Coello, Prado, Soriano y Álvarez.',
  },
  {
    id: 'la-carolina',
    name: 'La Carolina · Navas de Tolosa · Carboneros · Guarromán',
    region: 'Jaén (Sierra Morena)',
    year: '1767–2009',
    x: 34,
    y: 74,
    description: 'Corazón de la familia Dimanuel López, las Nuevas Poblaciones de 1767 y las minas de plomo de Los Guindos.',
  },
  {
    id: 'jorairatar',
    name: 'Jorairátar (La Alpujarra)',
    region: 'Granada',
    year: 'Siglo XIX',
    x: 37,
    y: 83,
    description: 'Pueblo natal del bisabuelo Ramón López Martínez (n. 1889) y de la rama López–Martínez.',
  },
  {
    id: 'cartagena',
    name: 'Cartagena',
    region: 'Murcia',
    year: 'Años 1920',
    x: 45,
    y: 79,
    description: 'Destino de Andrés Dimanuel Avi, donde el apellido derivó en «Avil».',
  },
  {
    id: 'madrid',
    name: 'Madrid',
    region: 'Comunidad de Madrid',
    year: '1940s–1990s',
    yearLabel: '1940s–1990s',
    x: 34,
    y: 59,
    description: 'Hogar de las tías Tere López y Carmen López, y lugar donde sirvieron de jóvenes María López y Mamaloles.',
  },
  {
    id: 'valencia',
    name: 'Valencia',
    region: 'Comunidad Valenciana',
    year: '1950s–1960s',
    x: 46,
    y: 68,
    description: 'Hogar de Ana Dimanuel Yegles y sus hijos, escenario de numerosas fotografías familiares de los años 50 y 60.',
  },
  {
    id: 'barcelona',
    name: 'Barcelona',
    region: 'Cataluña',
    year: '1960s–Actualidad',
    x: 53,
    y: 57,
    description: 'Hogar de Elvira Dimanuel Yegles, el tío José López Álvarez y de las nuevas generaciones de la familia.',
  },
];
