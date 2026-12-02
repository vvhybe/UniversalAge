/**
 * The planets of the solar system, in English, French and Arabic, as the 2022 app told them. Each planet's
 * year (`rev`) is its sidereal orbital period in Earth days, from NASA's planetary fact sheets
 * (nssdc.gsfc.nasa.gov/planetary/factsheet); an age on a planet is the days lived over it. Earth's age is
 * counted by the calendar instead (age.ts), so it turns over on the birthday itself.
 */

/** The app's name, as its welcome card wrote it in every language. */
export const title = "The UniversalAge";

/** Where the planets' maps come from: credited in the app, as their licences ask. */
export const mapCredits = [
  {
    who: "Solar System Scope",
    what: "planet maps",
    licence: "CC BY 4.0",
    href: "https://www.solarsystemscope.com/textures/",
    licenceHref: "https://creativecommons.org/licenses/by/4.0/",
  },
  {
    who: "NASA / JHUAPL / SwRI",
    what: "Pluto, from New Horizons",
    licence: "public domain",
    href: "https://www.nasa.gov/image-article/pluto-global-color-map/",
  },
];

export type Lang = "en" | "fr" | "ar";

export const languages: { id: Lang; name: string; dir: "ltr" | "rtl" }[] = [
  { id: "en", name: "english", dir: "ltr" },
  { id: "fr", name: "français", dir: "ltr" },
  { id: "ar", name: "العربية", dir: "rtl" },
];

export type PlanetId = "mercury" | "venus" | "earth" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto";

/** A planet as one language tells it. The figures are strings: each language writes its own units. */
export type PlanetText = {
  name: string;
  distance: string;
  radius: string;
  surfaceArea: string;
  mass: string;
  density: string;
  /** the planet's own age */
  age: string;
  overview: string;
};

export type Planet = {
  id: PlanetId;
  /** the orbital period, in Earth days */
  rev: number;
  text: Record<Lang, PlanetText>;
};

export type Fact = Exclude<keyof PlanetText, "name" | "overview">;

/** The facts shown for every planet, in this order. */
export const facts: Fact[] = ["distance", "radius", "surfaceArea", "mass", "density", "age"];

/** The app's own words. */
export type Words = Record<Fact, string> & {
  welcome: string;
  lead: string;
  birthday: string;
  confirm: string;
  planets: string;
  previous: string;
  next: string;
  language: string;
  myAge: (planet: string) => string;
  /** the next birthday on the planet: the age it brings, on which day, and how long until it */
  nextBirthday: string;
  turning: (age: number, day: string) => string;
  /** what comes before the time left: "in" 29 days 14:00:00 */
  until: string;
};

export const words: Record<Lang, Words> = {
  en: {
    distance: "Distance",
    radius: "Radius",
    surfaceArea: "Surface Area",
    mass: "Mass",
    density: "Density",
    age: "Planet's Age",
    welcome: "Welcome to",
    lead: "Where you will be able to see your age on Earth, from the angle of our solar system planets.",
    birthday: "Your birthday",
    confirm: "Confirm",
    planets: "planets",
    previous: "previous planet",
    next: "next planet",
    language: "language",
    myAge: (planet) => `my age on the planet ${planet}`,
    nextBirthday: "next birthday",
    turning: (age, day) => `you turn ${age} on ${day}`,
    until: "in",
  },
  fr: {
    distance: "La Distance",
    radius: "Le Rayon",
    surfaceArea: "La Superficie",
    mass: "La Masse",
    density: "La Densité",
    age: "L'âge De La Planète",
    welcome: "Bienvenue dans",
    lead: "Où vous pourrez voir votre âge sur Terre, sous l'angle des planètes de notre système solaire.",
    birthday: "Votre date de naissance",
    confirm: "Confirmer",
    planets: "planètes",
    previous: "planète précédente",
    next: "planète suivante",
    language: "langue",
    myAge: (planet) => `mon âge sur la planète ${planet}`,
    nextBirthday: "prochain anniversaire",
    turning: (age, day) => `vous aurez ${age} ans le ${day}`,
    until: "dans",
  },
  ar: {
    distance: "البعد",
    radius: "الشعاع",
    surfaceArea: "المساحة",
    mass: "الكتلة",
    density: "الكثافة",
    age: "عمر الكوكب",
    welcome: "مرحبا بك في",
    lead: "حيث يمكنك أن ترى عمرك على الأرض، من زاوية كواكب مجموعتنا الشمسية.",
    birthday: "تاريخ ميلادك",
    confirm: "تأكيد",
    planets: "الكواكب",
    previous: "الكوكب السابق",
    next: "الكوكب التالي",
    language: "اللغة",
    myAge: (planet) => `عمري على كوكب ${planet}`,
    nextBirthday: "عيد ميلادك القادم",
    turning: (age, day) => `سيصبح عمرك ${age} في ${day}`,
    until: "بعد",
  },
};

export const planets: Planet[] = [
  {
    id: "mercury",
    rev: 87.969,
    text: {
      en: {
        name: "mercury",
        distance: "58 million km",
        radius: "2,439.7 km",
        surfaceArea: "74.8 million km²",
        mass: "3.285 × 10^23 kg",
        density: "5.43 g/cm³",
        age: "4.503 billion years",
        overview:
          "Mercury is the smallest planet in the Solar System and the closest to the Sun. Its orbit around the Sun takes 87.97 Earth days, the shortest of all the Sun's planets.",
      },
      fr: {
        name: "mercure",
        distance: "58 millions de km",
        radius: "2 439,7 km",
        surfaceArea: "74,8 millions de km²",
        mass: "3,285 × 10^23 kg",
        density: "5,43 g/cm³",
        age: "4,503 milliards d'années",
        overview:
          "Mercure est la plus petite planète du système solaire et la plus proche du Soleil. Son orbite autour du Soleil prend 87,97 jours terrestres, la plus courte de toutes les planètes du Soleil.",
      },
      ar: {
        name: "عطارد",
        distance: "58 مليون كم",
        radius: "2,439.7 كم",
        surfaceArea: "74.8 مليون كم²",
        mass: "3.285 × 10^23 كلغ",
        density: "5.43 غ/سم³",
        age: "4.503 مليار سنة",
        overview:
          "عطارد هو أصغر كوكب في المجموعة الشمسية والأقرب إلى الشمس. يستغرق مداره حول الشمس 87.97 يومًا من أيام الأرض ، وهو الأقصر بين جميع كواكب الشمس.",
      },
    },
  },
  {
    id: "venus",
    rev: 224.701,
    text: {
      en: {
        name: "venus",
        distance: "108.2 million km",
        radius: "6,051.8 km",
        surfaceArea: "460.2 million km²",
        mass: "4.867 × 10^24 kg",
        density: "5.24 g/cm³",
        age: "4.503 billion years",
        overview:
          "Venus is the second planet from the Sun, orbiting it the closest to Earth. It is sometimes called Earth's 'sister' or 'twin' planet as it is almost as large and has a similar composition.",
      },
      fr: {
        name: "vénus",
        distance: "108,2 millions de km",
        radius: "6 051,8 km",
        surfaceArea: "460,2 millions de km²",
        mass: "4,867 × 10^24 kg",
        density: "5,24 g/cm³",
        age: "4,503 milliards d'années",
        overview:
          "Vénus est la deuxième planète à partir du Soleil, en orbite autour de celle-ci la plus proche de la Terre. On l'appelle parfois la planète 'sœur' ou 'jumelle' de la Terre car elle est presque aussi grande et a une composition similaire.",
      },
      ar: {
        name: "الزهرة",
        distance: "108.2 مليون كم",
        radius: "6,051.8 كم",
        surfaceArea: "460.2 مليون كم²",
        mass: "4.867 × 10^24 كلغ",
        density: "5.24 غ/سم³",
        age: "4.503 مليار سنة",
        overview:
          "كوكب الزهرة هو الكوكب الثاني من النظام الشمسي ، وهو الأقرب إلى مدار الأرض. يطلق عليه أحيانًا الكوكب ' الشقيق' أو' التوأم'  لأنه يكاد يكون بنفس حجم  و تركيبة  الأرض.",
      },
    },
  },
  {
    id: "earth",
    rev: 365.256,
    text: {
      en: {
        name: "earth",
        distance: "149.6 million km",
        radius: "6,371 km",
        surfaceArea: "510.1 million km²",
        mass: "5.972 × 10^24 kg",
        density: "5.51 g/cm³",
        age: "4.543 billion years",
        overview:
          "Earth is the third planet from the Sun and the only astronomical object known to harbor life. While large volumes of water can be found throughout the Solar System, only Earth sustains liquid surface water. About 71% of Earth's surface is made up of the ocean, dwarfing Earth's polar ice, lakes, and rivers.",
      },
      fr: {
        name: "terre",
        distance: "149,6 millions de km",
        radius: "6 371 km",
        surfaceArea: "510,1 millions de km²",
        mass: "5,972 × 10^24 kg",
        density: "5,51 g/cm³",
        age: "4,543 milliards d'années",
        overview:
          "La Terre est la troisième planète à partir du Soleil et le seul objet astronomique connu pour abriter la vie. Alors que de grands volumes d'eau peuvent être trouvés dans tout le système solaire, seule la Terre soutient l'eau de surface liquide. Environ 71% de la surface de la Terre est constituée d'océan, éclipsant la glace polaire, les lacs et les rivières de la Terre.",
      },
      ar: {
        name: "الأرض",
        distance: "149.6 مليون كم",
        radius: "6,371 كم",
        surfaceArea: "510.1 مليون كم²",
        mass: "5.972 × 10^24 كلغ",
        density: "5.51 غ/سم³",
        age: "4.543 مليار سنة",
        overview:
          "الأرض هي الكوكب الثالث من النظام الشمسي  والجسم الفلكي الوحيد المعروف بأنه يؤوي الحياة. بينما يمكن العثور على كميات كبيرة من المياه في جميع أنحاء النظام الشمسي ، فإن الأرض فقط هي التي تحافظ على المياه السطحية السائلة. يتكون حوالي 71 ٪ من سطح الأرض من المحيط ، مما يؤدي إلى تقزيم الجليد القطبي والبحيرات والأنهار.",
      },
    },
  },
  {
    id: "mars",
    rev: 686.98,
    text: {
      en: {
        name: "mars",
        distance: "227.9 million km",
        radius: "3,389.5 km",
        surfaceArea: "144.8 million km²",
        mass: "6.39 × 10^23 kg",
        density: "3.93 g/cm³",
        age: "4.603 billion years",
        overview:
          "Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System, being larger than only Mercury. In the English language, Mars is named for the Roman god of war.",
      },
      fr: {
        name: "mars",
        distance: "227,9 millions de km",
        radius: "3 389,5 km",
        surfaceArea: "144,8 millions de km²",
        mass: "6,39 × 10^23 kg",
        density: "3,93 g/cm³",
        age: "4,603 milliards d'années",
        overview:
          "Mars est la quatrième planète à partir du Soleil et la deuxième plus petite planète du système solaire, étant plus grande que Mercure. En anglais, Mars porte le nom du dieu romain de la guerre.",
      },
      ar: {
        name: "المريخ",
        distance: "227.9 مليون كم",
        radius: "3,389.5 كم",
        surfaceArea: "144.8 مليون كم²",
        mass: "6.39 × 10^23 كلغ",
        density: "3.93 غ/سم³",
        age: "4.603 مليار سنة",
        overview:
          "المريخ هو رابع كوكب من المجموعة الشمسية  وثاني أصغر كوكب في النظام الشمسي ، وهو أكبر من عطارد فقط. في اللغة الإنجليزية ، تم تسمية المريخ باسم إله الحرب الروماني.",
      },
    },
  },
  {
    id: "jupiter",
    rev: 4332.589,
    text: {
      en: {
        name: "jupiter",
        distance: "778.5 million km",
        radius: "69,911 km",
        surfaceArea: "61.42 billion km²",
        mass: "1.898 × 10^27 kg",
        density: "1.33 g/cm³",
        age: "4.603 billion years",
        overview:
          "Jupiter is the fifth planet from the Sun and the largest in the Solar System. It is a gas giant with a mass more than two and a half times that of all the other planets in the Solar System combined, but slightly less than one-thousandth the mass of the Sun.",
      },
      fr: {
        name: "jupiter",
        distance: "778,5 millions de km",
        radius: "69 911 km",
        surfaceArea: "61,42 milliards de km²",
        mass: "1,898 × 10^27 kg",
        density: "1,33 g/cm³",
        age: "4,603 milliards d'années",
        overview:
          "Jupiter est la cinquième planète à partir du Soleil et la plus grande du système solaire. C'est une géante gazeuse dont la masse est plus de deux fois et demie celle de toutes les autres planètes du système solaire combinées, mais légèrement inférieure à un millième de la masse du Soleil.",
      },
      ar: {
        name: "المشتري",
        distance: "778.5 مليون كم",
        radius: "69,911 كم",
        surfaceArea: "61.42 مليار كم²",
        mass: "1.898 × 10^27 كلغ",
        density: "1.33 غ/سم³",
        age: "4.603 مليار سنة",
        overview:
          "كوكب المشتري هو الكوكب الخامس والأكبر في المجموعة الشمسية.  سمي بالمشتري لأنه يستشري في سيره أي يلـجُّ ويمضي ويَـجِدُّ فيه بلا فتور ولا انكسار. وكان المشتري معروفاً للفلكيين القدماء وارتبط بأساطير وأديان العديد من الشعوب. وقد أطلق الرومان عليه اسم جوبيتر وهو إله السماء والبرق. حيث  إنه عملاق غازي كتلته تزيد مرتين ونصف عن كتلة جميع الكواكب الأخرى في النظام الشمسي مجتمعة ، ولكنها أقل بقليل من واحد في الألف من كتلة الشمس.",
      },
    },
  },
  {
    id: "saturn",
    rev: 10759.22,
    text: {
      en: {
        name: "saturn",
        distance: "1.434 billion km",
        radius: "58,232 km",
        surfaceArea: "42.7 billion km²",
        mass: "5.683 × 10^26 kg",
        density: "0.69 g/cm³",
        age: "4.503 billion years",
        overview:
          "Saturn is the sixth planet from the Sun and the second-largest in the Solar System, after Jupiter. It is a gas giant with an average radius of about nine and a half times Earth's. It has only one-eighth the average density of Earth; however, with its larger volume, Saturn is over 95 times more massive.",
      },
      fr: {
        name: "saturne",
        distance: "1,434 milliard de km",
        radius: "58 232 km",
        surfaceArea: "42,7 milliards de km²",
        mass: "5,683 × 10^26 kg",
        density: "0,69 g/cm³",
        age: "4,503 milliards d'années",
        overview:
          "Saturne est la sixième planète à partir du Soleil et la deuxième plus grande du système solaire, après Jupiter. C'est une géante gazeuse avec un rayon moyen d'environ neuf fois et demi celui de la Terre. Il n'a qu'un huitième de la densité moyenne de la Terre; cependant, avec son plus grand volume, Saturne est plus de 95 fois plus massive.",
      },
      ar: {
        name: "زحل",
        distance: "1.434 مليار كم",
        radius: "58,232 كم",
        surfaceArea: "42.7 مليار كم²",
        mass: "5.683 × 10^26 كلغ",
        density: "0.69 غ/سم³",
        age: "4.503 مليار سنة",
        overview:
          "زحل هو سادس كوكب وثاني أكبر كوكب في المجموعة الشمسية بعد كوكب المشتري. إنه عملاق غازي يبلغ متوسط نصف قطره حوالي تسعة أضعاف ونصف قطر الأرض. لديها فقط ثُمن متوسط كثافة الأرض ؛ ومع ذلك ، مع حجمه الأكبر ، زحل أكبر بـ 95 مرة.",
      },
    },
  },
  {
    id: "uranus",
    rev: 30685.4,
    text: {
      en: {
        name: "uranus",
        distance: "2.871 billion km",
        radius: "25,362 km",
        surfaceArea: "8.083 billion km²",
        mass: "8.681 × 10^25 kg",
        density: "1.27 g/cm³",
        age: "4.503 billion years",
        overview:
          "Uranus is the seventh planet from the Sun. Its name refers to the Greek god of the sky, Uranus, who, according to Greek mythology, was the great-grandfather of Ares, grandfather of Zeus, and father of Cronus. It has the third-largest planetary radius and fourth-largest planetary mass in the Solar System.",
      },
      fr: {
        name: "uranus",
        distance: "2,871 milliards de km",
        radius: "25 362 km",
        surfaceArea: "8,083 milliards de km²",
        mass: "8,681 × 10^25 kg",
        density: "1,27 g/cm³",
        age: "4,503 milliards d'années",
        overview:
          "Uranus est la septième planète à partir du Soleil. Son nom fait référence au dieu grec du ciel, Uranus, qui, selon la mythologie grecque, était l'arrière-grand-père d'Arès, le grand-père de Zeus et le père de Cronos. Il a le troisième plus grand rayon planétaire et la quatrième plus grande masse planétaire du système solaire.",
      },
      ar: {
        name: "أورانوس",
        distance: "2.871 مليار كم",
        radius: "25,362 كم",
        surfaceArea: "8.083 مليار كم²",
        mass: "8.681 × 10^25 كلغ",
        density: "1.27 غ/سم³",
        age: "4.503 مليار سنة",
        overview:
          "أورانوس هو الكوكب السابع في المجموعة الشمسية . يشير اسمه إلى إله السماء اليوناني ، أورانوس ، الذي ، وفقًا للأساطير اليونانية ، كان الجد الأكبر لآريس ، وجد زيوس ، ووالد كرونوس. لديه ثالث أكبر نصف قطر كوكبي ورابع أكبر كتلة كوكبية في النظام الشمسي.",
      },
    },
  },
  {
    id: "neptune",
    rev: 60189,
    text: {
      en: {
        name: "neptune",
        distance: "4.495 billion km",
        radius: "24,622 km",
        surfaceArea: "7.618 billion km²",
        mass: "1.024 × 10^26 kg",
        density: "1.64 g/cm³",
        age: "4.503 billion years",
        overview:
          "Neptune is the eighth planet from the Sun and the farthest known solar planet. In the Solar System, it is the fourth-largest planet by diameter, the third-most-massive planet, and the densest giant planet. It is 17 times the mass of Earth, and slightly more massive than its near-twin Uranus.",
      },
      fr: {
        name: "neptune",
        distance: "4,495 milliards de km",
        radius: "24 622 km",
        surfaceArea: "7,618 milliards de km²",
        mass: "1,024 × 10^26 kg",
        density: "1,64 g/cm³",
        age: "4,503 milliards d'années",
        overview:
          "Neptune est la huitième planète à partir du Soleil et la planète solaire connue la plus éloignée. Dans le système solaire, c'est la quatrième plus grande planète en diamètre, la troisième planète la plus massive et la planète géante la plus dense. Il fait 17 fois la masse de la Terre et légèrement plus massif que son quasi-jumeau Uranus.",
      },
      ar: {
        name: "نبتون",
        distance: "4.495 مليار كم",
        radius: "24,622 كم",
        surfaceArea: "7.618 مليار كم²",
        mass: "1.024 × 10^26 كلغ",
        density: "1.64 غ/سم³",
        age: "4.503 مليار سنة",
        overview:
          "نبتون هو الكوكب الثامن وأبعد كوكب شمسي معروف. في النظام الشمسي ، هو رابع أكبر كوكب من حيث القطر ، وثالث أكبر كوكب من حيث الكتلة ، وأكبر كوكب عملاق كثافة. تبلغ كتلته 17 مرة كتلة الأرض ، وأكبر بقليل من توأمه أورانوس.",
      },
    },
  },
  {
    id: "pluto",
    rev: 90560,
    text: {
      en: {
        name: "pluto",
        distance: "5.9 billion km",
        radius: "1,188.3 km",
        surfaceArea: "16.7 million km²",
        mass: "1.309 × 10^22 kg",
        density: "1.88 g/cm³",
        age: "4.600 billion years",
        overview:
          "Pluto is a dwarf planet in the Kuiper belt, a ring of bodies beyond the orbit of Neptune. It is the ninth-largest and tenth-most-massive known object to orbit the Sun directly. It is the largest known trans-Neptunian object by volume, by a small margin, but is slightly less massive than Eris.",
      },
      fr: {
        name: "pluton",
        distance: "5,9 milliards de km",
        radius: "1 188,3 km",
        surfaceArea: "16,7 millions de km²",
        mass: "1,309 × 10^22 kg",
        density: "1,88 g/cm³",
        age: "4,600 milliards d'années",
        overview:
          "Pluton est une planète naine dans la ceinture de Kuiper, un anneau de corps au-delà de l'orbite de Neptune. C'est le neuvième plus grand et le dixième objet connu le plus massif à orbiter directement autour du Soleil. C'est le plus grand objet trans-neptunien connu en volume, par une petite marge, mais il est légèrement moins massif qu'Eris.",
      },
      ar: {
        name: "بلوتو",
        distance: "5.9 مليار كم",
        radius: "1,188.3 كم",
        surfaceArea: "16.7 مليون كم²",
        mass: "1.309 × 10^22 كلغ",
        density: "1.88 غ/سم³",
        age: "4.600 مليار سنة",
        overview:
          "بلوتو كما يُعرف باسم أفلوطن وهو كوكب قزم في حزام كايبر، حلقة من الأجسام الفلكية وراء نبتون وهو أول جرم فلكي يكتشف في حزام كايبر، ولقد اكتشفهُ العالم الفلكي كلايد تومبو في عام 1930 وكان يعتبر في الأصل أصغر كواكب المجموعة الشمسية التسعة. ولهُ خمسة أقمار، أكبرها قمر شارون وحجمه يبلغ ثلثي حجم بلوتو تقريبا.",
      },
    },
  },
];
