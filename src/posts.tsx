import type { Language } from '@/i18n/translations';

/**
 * A blog entry, in both languages.
 *
 * Her site is the original and LinkedIn is the megaphone: she writes the long
 * version here and posts a short, linked version there. Syncing the other way
 * round is not possible without scraping LinkedIn, which would put her account
 * at risk, so nothing here is ever fetched from anywhere.
 *
 * Both languages are required fields, not optional ones, so `tsc` fails on an
 * entry that only exists in Spanish. Each version is written, never machine
 * translated: her voice in Spanish is not her voice in English, and a reflective
 * piece run through a translator loses exactly the human note the blog is for.
 */
export interface Post {
  slug: string;
  /**
   * `YYYY-MM-DD`, the day it was first published. Drives the ordering of the
   * whole section, so nothing has to be reordered by hand.
   */
  date: string;
  title: string;
  titleEn: string;
  /** One or two sentences. Feeds the listing card and the meta description. */
  excerpt: string;
  excerptEn: string;
  /**
   * The body, one string per paragraph. The first one renders as the lead.
   * A link inside a paragraph is written `[text](https://…)` and opens in a new tab.
   */
  paragraphs: string[];
  paragraphsEn: string[];
  /** Optional kicker above the title, e.g. "Marca" / "Brand". */
  topic?: string;
  topicEn?: string;
  /** The LinkedIn post this started life as, credited at the foot of the entry. */
  linkedinUrl?: string;
  /** Optional OG image. Without one the entry falls back to the site default. */
  coverImage?: string;
  /** The same cover with its headline written in English (`<slug>-hero-en.webp`). Read through `postCover()`. */
  coverImageEn?: string;
}

/**
 * Her LinkedIn posts, republished here as the first entries so the section did
 * not launch empty. Spanish is her own text, transcribed from the posts as
 * written. The only edit is the years-of-experience figure, which said 20 in
 * one post and "more than 15" in another: both now say 17+, matching her CV,
 * her site and her LinkedIn, because that number is the one thing a reader can
 * check in two clicks.
 *
 * Only `disenar-no-siempre-es-crear-desde-cero` carries her own English; she
 * wrote both versions that day. The rest are drafts she reviewed before they
 * shipped.
 */
const disenarNoEsCrearDesdeCero: Post = {
  slug: 'a-veces-disenar-es-escuchar',
  coverImage: '/img/blog/a-veces-disenar-es-escuchar-hero.webp',
  coverImageEn: '/img/blog/a-veces-disenar-es-escuchar-hero-en.webp',
  date: '2025-07-14',
  topic: 'Oficio',
  topicEn: 'Craft',
  title: 'A veces diseñar es escuchar',
  titleEn: "Sometimes design is listening",
  excerpt:
    'Por mucho tiempo creí que diseñar era inventar. Mientras más diseño, más me doy cuenta de que el verdadero trabajo muchas veces no está en crear, sino en escuchar.',
  excerptEn:
    'For a long time I thought design was about inventing. The more I design, the more I realize the real work often lies in listening.',
  paragraphs: [
    'Diseñar no siempre es "crear desde cero", a veces es escuchar lo que ya está ahí.',
    'Por mucho tiempo creí que diseñar era sinónimo de "inventar". De traer algo completamente nuevo al mundo. De crear desde cero.',
    'Pero mientras más diseño, más me doy cuenta de que el verdadero trabajo muchas veces no está en crear, sino en escuchar:',
    `• Escuchar lo que la marca ya está diciendo pero no sabe cómo.
• Escuchar lo que el cliente piensa que necesita, pero aún no ha podido articular.
• Escuchar lo que las formas, los espacios, los colores y los silencios están comunicando.`,
    'Diseñar es tener la sensibilidad para leer lo invisible. Es traducir intenciones en formas. Es conectar puntos entre lo estratégico y lo emocional.',
    'No siempre se trata de tener la idea más original del mundo. A veces, se trata de encontrar la forma más honesta de decir algo.',
    'Y eso, para mí, sigue siendo un acto creativo profundamente poderoso.',
  ],
  paragraphsEn: [
    'Design isn’t always about "creating from scratch." Sometimes, it’s about listening to what’s already there.',
    'For a long time, I thought design was about inventing. About bringing something entirely new into the world. About starting from zero.',
    'But the more I design, the more I realize that the real work often lies in listening:',
    `• Listening to what the brand is already saying, but doesn’t know how to express it.
• Listening to what the client thinks they need, but hasn’t quite figured out yet.
• Listening to what shapes, spaces, colors, and even silences are already communicating.`,
    'Designing means being sensitive enough to read the invisible. It’s translating intentions into form. It’s connecting the strategic with the emotional.',
    'It’s not always about having the most original idea. Sometimes, it’s about finding the most honest way to say something.',
    'And to me, that’s still one of the most powerful creative acts there is.',
  ],
};

const loQueNoSeVeEnUnaFoto: Post = {
  slug: 'la-parte-invisible-del-trabajo',
  coverImage: '/img/blog/la-parte-invisible-del-trabajo-hero.webp',
  coverImageEn: '/img/blog/la-parte-invisible-del-trabajo-hero-en.webp',
  date: '2025-08-08',
  topic: 'Proceso',
  topicEn: 'Process',
  title: 'La parte invisible del trabajo',
  titleEn: "The invisible part of the work",
  excerpt:
    'Una foto no muestra los años de trabajo para llegar a un estilo propio, ni los conceptos que cambiaron en el último minuto. Pero todo eso está ahí.',
  excerptEn: "A photo doesn't show the years of work behind a style of your own, or the concepts that changed at the last minute. But all of it is in there.",
  paragraphs: [
    'Lo que no se ve en una foto, también cuenta una historia.',
    'En esta imagen:',
    `1. No se ven los años de trabajo para llegar a un estilo propio.
2. No se ven las veces que un concepto cambió en el último minuto y me obligó a replantear todo.
3. No se ven los proyectos que salieron al mundo y los que nunca vieron la luz.
4. No se ve la mezcla de organización obsesiva y caos creativo que me acompaña en cada entrega.`,
    'Pero todo eso está ahí.',
    'Esta vez, fue el ojo y la sensibilidad de Simón Vélez, amigo y fotógrafo, lo que hizo que esa parte invisible quedara plasmada. No solo tomó una foto, capturó una versión de mí que pocas veces veo desde fuera.',
    'Hoy sigo abierta a proyectos que desafíen mi creatividad y me permitan aportar lo que sé: crear marcas que no solo se vean bien, sino que cuenten quiénes son de verdad.',
    'Si estás buscando elevar tu identidad visual con propósito y autenticidad, me encantaría escucharte.',
  ],
  paragraphsEn: [
    "What you don't see in a photo also tells a story.",
    "In this image:",
    "1. You don't see the years of work it took to arrive at a style of my own.\n2. You don't see the times a concept changed at the last minute and forced me to rethink everything.\n3. You don't see the projects that made it into the world, and the ones that never saw the light.\n4. You don't see the mix of obsessive organization and creative chaos that comes with me on every delivery.",
    "But all of it is there.",
    "This time it was the eye and the sensibility of Simón Vélez, a friend and photographer, that brought the invisible part out. He didn't just take a photo, he captured a version of me I rarely get to see from the outside.",
    "I'm still open to projects that challenge my creativity and let me bring what I know: building brands that don't only look good, but that say who they really are.",
    "If you're looking to raise your visual identity with purpose and authenticity, I'd love to hear from you.",
  ],
};

const cuandoDigoQueHagoNfts: Post = {
  slug: 'la-conversacion-sobre-nfts',
  coverImage: '/img/blog/la-conversacion-sobre-nfts-hero.webp',
  coverImageEn: '/img/blog/la-conversacion-sobre-nfts-hero-en.webp',
  date: '2026-07-08',
  topic: 'Arte digital',
  topicEn: 'Digital art',
  title: 'La conversación sobre NFTs que no estamos teniendo',
  titleEn: "The NFT conversation we're not having",
  excerpt:
    'Un silencio incómodo y un cambio de tema. Estar en el mundo creativo tradicional y en el digital a la vez me da un punto de vista que casi nadie tiene.',
  excerptEn: "An uncomfortable silence and a change of subject. Standing in both the traditional creative world and the digital one gives me a point of view almost nobody has.",
  paragraphs: [
    'Cuando digo que hago NFTs, ya sé lo que va a pasar...',
    'Un silencio incómodo. Una mirada de "what?". Un cambio de tema sutil.',
    'Trabajé años en agencias de distintos tamaños. Ayudé a formar profesionales más junior que yo. Tengo cierto nivel de credibilidad en el "mundo creativo tradicional". Y también hago colecciones NFT en Solana; construí mi propia plataforma para lanzarlas y venderlas. Y ya puedo decir que vivo con parte de eso.',
    'Estar en ambos mundos me da un punto de vista que casi nadie tiene: la conversación sobre NFTs que necesitamos tener, no la estamos teniendo.',
    'Sí, hay problemas reales en el espacio. Scams. Slop generativo. Especulación pura. He visto colegas perder dinero, colecciones que eran estafas disfrazadas, mercados que colapsaron.',
    'Pero ayer, en pleno 2026, me clonaron una tarjeta de un banco tradicional de aquí. Un scam que les pasa a millones cada día. Y a nadie se le ocurre decirme: "cierra la cuenta, deja de usar tarjetas, todo el sistema es una estafa."',
    'Descartar el ecosistema entero de arte digital por sus peores actores es como descartar toda la música por un género que consideres "malo". No es un argumento honesto.',
    'Lo que casi nadie de ese "mundo creativo tradicional" escucha o quiere escuchar:',
    'Soy diseñadora y artista dominicana. Sin galería en New York o París. Sin escuela de arte fancy. Sin red de coleccionistas heredada. Durante años, el arte tradicional me decía que si quería distribución, audiencia, vivir de esto, tenía que pedir permiso a estructuras que nunca fueron diseñadas para alguien como yo.',
    'Cuando saqué mi primera colección NFT, se vendió a coleccionistas en países a los que nunca he ido. Sin galería intermediando. Sin curador validando. Sin nadie diciéndome que mi trabajo no es "digerible" o "lo suficientemente comercial". Solo yo, mi trabajo y una infraestructura que por primera vez me permite, como artista independiente, llegar a una audiencia global desde el Caribe.',
    'Cuatro colecciones después, tengo control total. Decido qué creo, cuándo, a qué precio. Construyo una comunidad real. Todo en un espacio que el "mundo creativo mainstream" decidió descartar por completo.',
    'Y hay algo que no vieron: el espacio cambió. Los días de las colecciones de 10,000 imágenes generadas se acabaron. Ya casi ni las de 2,000 funcionan. Lo que funciona son colecciones pequeñas. Con concepto. Con historia. Con algo real detrás. Hechas por una persona, no por un script, un prompt y ai.',
    'No estoy aquí para endiosar el espacio. Tuvo su boom; puede volver a caer. Puede que dentro de un año esto ya no me sirva. No lo sé. Pero ahora mismo me está funcionando. Me deja ilustrar libremente lo que yo quiera, sin filtros ni permisos.',
    'Aunque sea temporal, para artistas como yo, es la primera infraestructura de distribución que no requiere pedir permiso, sino amor por lo que haces.',
    'Y esa es la conversación que me gustaría tener.',
  ],
  paragraphsEn: [
    "When I say I make NFTs, I already know what's coming...",
    "An uncomfortable silence. A “what?” look. A subtle change of subject.",
    "I worked for years in agencies of different sizes. I helped train professionals more junior than me. I have a certain level of credibility in the “traditional creative world”. And I also make NFT collections on Solana; I built my own platform to launch and sell them. And I can now say part of my living comes from that.",
    "Standing in both worlds gives me a point of view almost nobody has: the conversation we need to be having about NFTs isn't the one we're having.",
    "Yes, there are real problems in the space. Scams. Generative slop. Pure speculation. I've watched colleagues lose money, collections that were scams in disguise, markets that collapsed.",
    "But yesterday, in 2026, someone cloned a card of mine from a traditional bank here. A scam that happens to millions of people every day. And it occurs to nobody to tell me: “close the account, stop using cards, the whole system is a fraud.”",
    "Writing off the entire digital art ecosystem because of its worst actors is like writing off all music because of one genre you think is “bad”. It isn't an honest argument.",
    "What almost nobody in that “traditional creative world” hears, or wants to hear:",
    "I'm a Dominican designer and artist. No gallery in New York or Paris. No fancy art school. No inherited network of collectors. For years, traditional art told me that if I wanted distribution, an audience, a living out of this, I had to ask permission from structures that were never designed for someone like me.",
    "When I released my first NFT collection, it sold to collectors in countries I've never been to. No gallery in the middle. No curator validating it. Nobody telling me my work isn't “digestible” or “commercial enough”. Just me, my work, and an infrastructure that for the first time lets me reach a global audience from the Caribbean as an independent artist.",
    "Four collections later, I have full control. I decide what I make, when, and at what price. I'm building a real community. All of it in a space the “mainstream creative world” decided to write off completely.",
    "And there's something they didn't see: the space changed. The days of collections of 10,000 generated images are over. Even the 2,000-piece ones barely work now. What works are small collections. With a concept. With a story. With something real behind them. Made by a person, not by a script, a prompt and ai.",
    "I'm not here to put the space on a pedestal. It had its boom; it can fall again. A year from now this may no longer work for me. I don't know. But right now it's working for me. It lets me illustrate freely whatever I want, with no filters and no permissions.",
    "Even if it's temporary, for artists like me it's the first distribution infrastructure that doesn't require asking permission, only love for what you do.",
    "And that's the conversation I'd like to have.",
  ],
};

const elTiempoYLaEnergia: Post = {
  slug: 'el-tiempo-no-es-la-variable-es-la-energia',
  coverImage: '/img/blog/el-tiempo-no-es-la-variable-es-la-energia-hero.webp',
  coverImageEn: '/img/blog/el-tiempo-no-es-la-variable-es-la-energia-hero-en.webp',
  date: '2026-07-22',
  topic: 'Trabajo',
  topicEn: 'Work',
  title: 'El tiempo no es la variable, es la energía',
  titleEn: "Time isn't the variable, energy is",
  excerpt:
    'Un día resolví en una hora algo con lo que llevaba semanas estancada. Eso me hace pensar que la variable real detrás del valor no es el tiempo.',
  excerptEn: "One day I solved in an hour something I'd been stuck on for weeks. That makes me think the real variable behind value isn't time.",
  paragraphs: [
    '"El tiempo es dinero..."',
    'Es una premisa que no se cuestiona mucho. Rige cómo cobramos, cómo trabajamos, cómo medimos si un día fue "productivo." La manifestación más obvia es cobrar por horas. Es la forma más común de convertir tiempo en dinero. Y funciona, al menos como sistema práctico. Cobrar por energía sería complicado porque... ¿Cómo se mide eso?',
    'Pero, para mí, hay algo raro con esa ecuación. El tiempo no es lineal cuando se trata de valor en sí.',
    'Un día, sentada frente a mi compu, resolví en una hora algo con lo que llevaba semanas estancada... Semanas... Y esa hora no fue una hora más "trabajada", fue una hora donde algo se alineó dentro de mí. Presencia, atención, ganas, algo hizo clic. Ese día sentí que fui más productiva que en las tres semanas anteriores completas.',
    'Y me ha pasado al revés también: otras veces, sentada frente a la misma pantalla, algo que pensé que me tomaría unas horas terminó tomándome semanas.',
    'Eso me hace pensar que quizás la variable real detrás del valor no es el tiempo. Es la energía.',
    'Atención. Presencia. Estado mental. Flow. Ganas.',
    'Eso es lo que produce el resultado. El tiempo es apenas el contenedor donde esa energía pasa (o no pasa).',
    'Y otra cosa: la energía no es infinita. No la produces trabajando más horas. Solo se puede redistribuir. Cuando estás estresadx, preocupadx, ansiosx por algo, tu cuerpo reasigna toda esa energía a "sobrevivir la situación." Y no queda casi nada para crear, pensar bien, estar aquí y ahora.',
    'No es el estrés lo que te agota. Es la respuesta al estrés.',
    'Un día tranquilo con 3 horas de foco puede producir más que un día estresado con 12 horas de esfuerzo.',
    'Si eso es cierto, entonces:',
    'Cuando me evalúo, medir "cuánto trabajé hoy" en horas es medir el envase, no el contenido. Puedo haber trabajado 10 horas y hecho poco. Puedo haber trabajado 2 horas con energía y haber movido algo real.',
    'Cuando evalúo a alguien más, exigir "más horas" no es exigir más resultados. Es exigir más del "envase". Y una que otra vez, el envase puede estar vacío.',
    'Y cuando pienso en el éxito, quizá no es la cantidad de esfuerzo. Es la calidad de la energía sostenida en el tiempo.',
    'No estoy diciendo que "el tiempo es dinero" sea mentira. En la práctica sigue funcionando. Pero es una simplificación. Y a veces vale la pena verla como lo que es: un medidor útil que no captura lo que realmente pasa por dentro.',
    'La próxima vez que sientas que "no fue un día productivo" porque no trabajaste "suficientes horas", pregúntate mejor: "¿Le puse energía a lo que hice?" Si la respuesta es sí, quizá el día sí valió, aunque la ecuación tradicional diga lo contrario. 😉',
  ],
  paragraphsEn: [
    "“Time is money...”",
    "It's a premise we rarely question. It governs how we charge, how we work, how we measure whether a day was “productive.” The most obvious expression of it is charging by the hour. It's the most common way to turn time into money. And it works, at least as a practical system. Charging for energy would be complicated because... how do you even measure that?",
    "But for me there's something odd about that equation. Time isn't linear when it comes to value itself.",
    "One day, sitting at my computer, I solved in an hour something I'd been stuck on for weeks... Weeks... And that hour wasn't one more hour “worked”, it was an hour where something lined up inside me. Presence, attention, drive, something clicked. That day I felt more productive than in the three previous weeks put together.",
    "And it's happened the other way round too: other times, sitting at the same screen, something I thought would take a few hours ended up taking weeks.",
    "That makes me think the real variable behind value may not be time. It's energy.",
    "Attention. Presence. State of mind. Flow. Drive.",
    "That's what produces the result. Time is only the container that energy passes through, or doesn't.",
    "And another thing: energy isn't infinite. You don't produce more of it by working more hours. It can only be redistributed. When you're stressed, worried, anxious about something, your body reassigns all of that energy to surviving the situation. And there's almost nothing left to create, to think clearly, to be here and now.",
    "It isn't stress that drains you. It's the response to stress.",
    "A calm day with 3 hours of focus can produce more than a stressed day with 12 hours of effort.",
    "If that's true, then:",
    "When I assess myself, measuring “how much did I work today” in hours is measuring the container, not the contents. I can work 10 hours and do very little. I can work 2 hours with energy and move something real.",
    "When I assess someone else, demanding “more hours” isn't demanding more results. It's demanding more “container”. And every so often, the container can be empty.",
    "And when I think about success, maybe it isn't the amount of effort. It's the quality of the energy sustained over time.",
    "I'm not saying “time is money” is a lie. In practice it still works. But it's a simplification. And sometimes it's worth seeing it for what it is: a useful gauge that doesn't capture what's really going on inside.",
    "The next time you feel it “wasn't a productive day” because you didn't work “enough hours”, ask yourself something better: “Did I put energy into what I did?” If the answer is yes, maybe the day did count, even if the traditional equation says otherwise. 😉",
  ],
};

const desdeElCaribeParaElMundo: Post = {
  slug: 'desde-el-caribe-para-el-mundo',
  coverImage: '/img/blog/desde-el-caribe-para-el-mundo-hero.webp',
  coverImageEn: '/img/blog/desde-el-caribe-para-el-mundo-hero-en.webp',
  date: '2026-09-07',
  topic: 'Remoto',
  topicEn: 'Remote',
  title: 'Desde el Caribe, para el mundo',
  titleEn: "From the Caribbean to the World",
  excerpt:
    'Hace unos años, para trabajar con equipos de afuera desde el Caribe, había que hacer maletas. Yo me quedé, y el mundo se volvió remoto antes de que yo tuviera que irme.',
  excerptEn: "A few years ago, working with teams abroad from the Caribbean meant packing your bags. I stayed, and the world went remote before I ever had to leave.",
  paragraphs: [
    'Hace unos años, para trabajar con equipos de afuera desde el Caribe, había que hacer maletas... Yo me quedé. Y resulta que el mundo se volvió remoto antes de que yo tuviera que irme.',
    'Diseño y construyo desde Santo Domingo. La marca, el producto, y la web donde ese producto vive: el mismo cerebro que piensa la identidad la lleva hasta el front-end funcionando. No es teoría: llevo años trabajando con equipos y clientes dentro y fuera del país, en remoto, y mi propio ecosistema digital, se vendió casi completo a personas en países que ni conozco.',
    'Durante mucho tiempo creí que para "jugar en grande" tenía que estar en otro lado. Que el techo era geográfico. Y sí, hay una parte incómoda en esto... Crear desde aquí muchas veces significa que el mercado local no siempre puede pagar lo que vale el trabajo. Pero eso no me hace más pequeña. Me hace clara sobre dónde quiero llegar.',
    'Lo remoto no es mi plan B. Es la forma en que ya trabajo. Y lo que traigo a la mesa no es "hago diseño"; es pensar la marca, el producto y su presencia digital de punta a punta, con criterio senior y manos que también saben ejecutar en código.',
    'Así que lo digo sin rodeos y sin drama: estoy abriendo espacio para colaborar con equipos de afuera, en remoto. Si estás construyendo algo y quieres a alguien que lo diseñe y también lo lleve a un producto real, desde la idea hasta la pantalla, mi inbox está abierto.',
    '¿La próxima generación de talento del Caribe se va... O construye desde aquí para el mundo? Yo ya escogí.',
  ],
  paragraphsEn: [
    "A few years ago, if you wanted to work with teams abroad from the Caribbean, you had to pack your bags... I stayed. And it turns out the world went remote before I ever had to leave.",
    "I design and build from Santo Domingo. The brand, the product, and the site where that product lives: the same brain that thinks through the identity carries it all the way to a working front end. This isn't theory. I've spent years working with teams and clients inside and outside the country, remotely, and my own digital ecosystem sold almost entirely to people in countries I've never been to.",
    "For a long time I believed that to play in the big leagues I had to be somewhere else. That the ceiling was geographic. And yes, there's an uncomfortable part to this... Building from here often means the local market can't always pay what the work is worth. But that doesn't make me smaller. It makes me clear about where I want to get to.",
    "Remote isn't my plan B. It's the way I already work. And what I bring to the table isn't “I do design”; it's thinking through the brand, the product and its digital presence end to end, with senior judgment and hands that can also build it in code.",
    "So I'll say it plainly and without drama: I'm opening space to collaborate with teams abroad, remotely. If you're building something and you want someone who'll design it and also carry it into a real product, from the idea to the screen, my inbox is open.",
    "Does the next generation of Caribbean talent leave... or build from here to the world? I already chose.",
  ],
};

const laConsistenciaNoEsSexy: Post = {
  slug: 'la-disciplina-invisible',
  coverImage: '/img/blog/la-disciplina-invisible-hero.webp',
  coverImageEn: '/img/blog/la-disciplina-invisible-hero-en.webp',
  date: '2026-07-02',
  topic: 'Oficio',
  topicEn: 'Craft',
  title: 'La disciplina invisible',
  titleEn: "Invisible discipline",
  excerpt:
    'Veo a mucha gente hacerse viral una vez y desaparecer a los seis meses. Mientras tanto hay algo que casi nadie muestra: la disciplina invisible.',
  excerptEn: "I see a lot of people go viral once and vanish six months later. Meanwhile there's something almost nobody shows: invisible discipline.",
  paragraphs: [
    'La consistencia no es sexy... Pero te lleva lejos. Más lejos de lo que cualquier viral te va a llevar.',
    'Últimamente veo a mucha gente hacerse viral una vez. Un post explota. Aparecen en tres podcasts. Publican un curso. Y a los seis meses, silencio.',
    'Y mientras eso pasa, Instagram y TikTok se llenaron de gente enseñando a otros a hacerse virales. "El hook para agarrarlos en los primeros 3 segundos." "Los 5 tips que nadie te va a decir." "El consejo que cambió mi vida." Todo con la misma estructura. El mismo tono. La misma promesa.',
    'Ya nada suena natural. Nada suena real. Nada suena honesto.',
    'Llevo más de 17 años haciendo esto: diseños, marcas, artes digitales. Y he visto pasar más ciclos de "hacks para crecer rápido" de los que puedo contar. A cada rato aparece una nueva promesa: el shortcut definitivo, el "growth hack" que va a cambiar tu carrera, el post que te va a hacer famoso y cobrar por eso. A cada rato, la misma historia... Subida rápida, caída rápida, nombre olvidado.',
    'Mientras tanto, hay algo que casi nadie muestra: la disciplina invisible.',
    'Los cuatro años que llevo aprendiendo a trabajar con código, un poco cada día, mientras trabajo, mientras diseño, mientras vivo mi vida. Sin bootcamp intensivo. Sin momento "wow" que compartir...',
    'Las cuatro colecciones NFT que hice en tres años, sin una viral, sin acompañamiento mediático, publicándolas mientras el resto del mundo creativo decía (y todavía dice) que los NFTs habían muerto.',
    'Mollyverse, que empezó como una idea que le conté a un amigo, y que fui construyendo en silencio durante meses antes de que estuviera lista para mostrarse.',
    'La consistencia no te hace viral. No te hace famoso de la noche a la mañana. No te da likes explosivos.',
    'Te construye un cuerpo de trabajo, no un momento. Te da credibilidad real, no atención prestada. Te forma como profesional, no como personaje.',
    'Y cuando el ciclo del hype termine (siempre termina), lo que queda es lo que construiste en silencio, mientras nadie miraba.',
    'En un mundo que romantiza los overnight successes, dedicarse a algo por décadas empieza a sonar contracultural...',
    'Y yo prefiero eso.',
    '💜',
  ],
  paragraphsEn: [
    "Consistency isn't sexy... But it takes you far. Further than any viral moment will take you.",
    "Lately I see a lot of people go viral once. A post explodes. They show up on three podcasts. They launch a course. And six months later, silence.",
    "And while that happens, Instagram and TikTok filled up with people teaching others how to go viral. “The hook that grabs them in the first 3 seconds.” “The 5 tips nobody will tell you.” “The advice that changed my life.” All with the same structure. The same tone. The same promise.",
    "Nothing sounds natural anymore. Nothing sounds real. Nothing sounds honest.",
    "I've been doing this for more than 17 years: design, brands, digital art. And I've watched more cycles of “hacks to grow fast” than I can count. Every so often a new promise shows up: the definitive shortcut, the “growth hack” that will change your career, the post that will make you famous and paid for it. Every so often, the same story... Fast rise, fast fall, forgotten name.",
    "Meanwhile, there's something almost nobody shows: invisible discipline.",
    "The four years I've spent learning to work with code, a little every day, while I work, while I design, while I live my life. No intensive bootcamp. No “wow” moment to share...",
    "The four NFT collections I made in three years, without a single viral, without any press behind them, publishing them while the rest of the creative world said, and still says, that NFTs were dead.",
    "Mollyverse, which started as an idea I told a friend about, and that I built quietly for months before it was ready to be shown.",
    "Consistency doesn't make you viral. It doesn't make you famous overnight. It doesn't give you explosive likes.",
    "It builds you a body of work, not a moment. It gives you real credibility, not borrowed attention. It shapes you as a professional, not as a character.",
    "And when the hype cycle ends, and it always ends, what's left is what you built quietly, while nobody was looking.",
    "In a world that romanticizes overnight successes, devoting yourself to something for decades starts to sound countercultural...",
    "And I prefer that.",
    "💜",
  ],
};

const iaParaHacernosMasCapaces: Post = {
  slug: 'ia-para-hacernos-mas-capaces',
  coverImage: '/img/blog/ia-para-hacernos-mas-capaces-hero.webp',
  coverImageEn: '/img/blog/ia-para-hacernos-mas-capaces-hero-en.webp',
  date: '2026-06-26',
  topic: 'IA',
  topicEn: 'AI',
  title: '¿Estamos construyendo IA para hacernos más capaces?',
  titleEn: "Are we building AI to make us more capable?",
  excerpt:
    'Por primera vez estoy del otro lado, ayudando a diseñar y construir productos con inteligencia artificial. Y eso me ha llevado a una pregunta incómoda.',
  excerptEn: "For the first time I'm on the other side, helping design and build products powered by artificial intelligence. And it's led me to an uncomfortable question.",
  paragraphs: [
    'Mientras más me adentro en el mundo de los modelos de lenguaje (LLMs), hay una idea que no deja de darme vueltas en la cabeza.',
    'Llevo más de 17 años trabajando como diseñadora.',
    'Y como muchos creativos, me ha tocado reinventarme una y otra vez, aprender nuevas herramientas, adaptarme a nuevas tecnologías y abrirme camino en una industria que cambia constantemente.',
    'Desde inicios de este año, por primera vez en mi vida, estoy del otro lado. Estoy ayudando a diseñar y construir productos digitales impulsados por inteligencia artificial.',
    'Y eso me ha llevado a hacerme una pregunta incómoda:',
    '¿Estamos construyendo tecnología para hacer a las personas más capaces... O simplemente para necesitar menos personas?',
    'Últimamente escucho mucho una frase, o alguna variación de ella:',
    '"La IA no reemplazará a las personas. Las reemplazarán las personas que sepan usar IA."',
    'Entiendo la intención... Y de hecho, hasta hace poco yo también pensaba algo parecido.',
    'Pero mientras más trabajo en este mundo, más siento que seguimos optimizando exactamente lo mismo:',
    `- Más velocidad.
- Más productividad.
- Menos personas.`,
    'Solo cambiamos quién sobrevive.',
    'Seguimos hablando de eficiencia, pero muy poco de desarrollo humano.',
    'Y no estoy segura de que ese deba ser nuestro objetivo.',
    'Me emociona profundamente el potencial de la inteligencia artificial.',
    'La uso todos los días.',
    'No quiero un mundo sin IA.',
    'Lo que quiero es un mundo donde la IA no solo nos haga más eficientes, sino también mejores seres humanos.',
    'Que nos ayude a pensar mejor. A aprender más rápido. A desarrollar nuevas habilidades. A mejorar nuestra salud. A crear más. A resolver problemas que antes parecían imposibles.',
    'No solo a producir más con menos personas.',
    'Tal vez la pregunta no sea: "¿Qué trabajos puede reemplazar la IA?"',
    'Sino: "¿Qué capacidades humanas debería ayudarnos a desarrollar?"',
    'No tengo la respuesta... Y, honestamente, tampoco sé cómo será el futuro.',
    'Lo que sí sé es que quiero dedicar los próximos años de mi vida a construir cosas que ayuden a las personas a crecer, no solo a producir más.',
    'Quiero ser parte de un futuro donde la inteligencia artificial no haga menos necesaria a la humanidad, sino más capaz.',
    'Porque, al final, creo que el verdadero avance no será construir la IA más inteligente.',
    'Será construir herramientas que nos ayuden a ser personas más inteligentes, más libres, más creativas y más humanas.',
    'Y si puedo aportar, aunque sea un pequeño granito de arena para construir ese futuro, creo que habrá valido la pena.',
  ],
  paragraphsEn: [
    "The deeper I go into the world of language models (LLMs), the more one idea keeps going around in my head.",
    "I've been working as a designer for more than 17 years.",
    "And like many creatives, I've had to reinvent myself over and over, learn new tools, adapt to new technologies and make my way in an industry that changes constantly.",
    "Since the beginning of this year, for the first time in my life, I'm on the other side. I'm helping to design and build digital products powered by artificial intelligence.",
    "And that has led me to an uncomfortable question:",
    "Are we building technology to make people more capable... or simply to need fewer people?",
    "Lately I hear one phrase a lot, or some variation of it:",
    "“AI won't replace people. People who know how to use AI will replace them.”",
    "I understand the intention... And in fact, until recently I thought something similar.",
    "But the more I work in this world, the more I feel we keep optimizing for exactly the same things:",
    "- More speed.\n- More productivity.\n- Fewer people.",
    "We only change who survives.",
    "We keep talking about efficiency, and very little about human development.",
    "And I'm not sure that should be our goal.",
    "The potential of artificial intelligence excites me deeply.",
    "I use it every day.",
    "I don't want a world without AI.",
    "What I want is a world where AI doesn't only make us more efficient, but also better human beings.",
    "That helps us think better. Learn faster. Develop new skills. Improve our health. Create more. Solve problems that used to look impossible.",
    "Not only produce more with fewer people.",
    "Maybe the question isn't “what jobs can AI replace?”",
    "But “what human capabilities should it help us develop?”",
    "I don't have the answer... And honestly, I don't know what the future will look like either.",
    "What I do know is that I want to spend the coming years of my life building things that help people grow, not only produce more.",
    "I want to be part of a future where artificial intelligence doesn't make humanity less necessary, but more capable.",
    "Because in the end, I believe the real advance won't be building the most intelligent AI.",
    "It will be building tools that help us become more intelligent, freer, more creative and more human.",
    "And if I can contribute even a small part to building that future, I think it will have been worth it.",
  ],
};

/**
 * Every entry. Order does not matter here: `activePosts` sorts by date, so a
 * new entry can be appended wherever it is convenient to write it.
 */
const casaDeHerrero: Post = {
  slug: 'casa-de-herrero',
  date: '2026-09-30',
  topic: 'Marca',
  topicEn: 'Brand',
  title: `En casa de herrero, cuchillo de palo`,
  titleEn: `The cobbler's children go barefoot`,
  excerpt: `Me dedico a ayudar a marcas a decir con claridad quiénes son. Un día abrí mi propio perfil y me di cuenta de que llevaba años haciendo lo contrario conmigo misma.`,
  excerptEn: `I help brands say clearly who they are. One day I opened my own profile and realized I'd spent years doing the exact opposite with myself.`,
  coverImage: '/img/blog/casa-de-herrero-hero.webp',
  coverImageEn: '/img/blog/casa-de-herrero-hero-en.webp',
  paragraphs: [
    `Hay un refrán que me estaba acechando y yo me hacía la loca: "En casa de herrero, cuchillo de palo."`,
    `Me dedico a esto. A ayudar a marcas a decir con claridad quiénes son. Reestructuro identidades, ordeno mensajes, decido qué va primero, qué va después y qué sobra. Cuando un cliente llega perdido entre mil cosas que quiere comunicar, mi trabajo es sentarme con ese enredo y salir con algo que se entienda rápido y que conecte. Es lo que hago, y se puede decir que lo hago bien.`,
    `Hace unos días me senté a actualizar mi propio perfil. "Algo simple", pensé... Media hora... Y lo que encontré me dio una vergüenza sana: llevaba años haciendo, conmigo misma, exactamente lo opuesto a lo que le aconsejo a los demás.`,
    `Mi headline era "Art Director and Graphic Designer". Correcto, técnicamente. No es mentira. Pero es plano. Sin intención. La clase de descripción que podría ser de cualquiera y que, justo por eso, no es de nadie...`,
    `Nada de lo que había construido en los últimos años vivía ahí. Nada del producto. Nada de que hoy no solo diseño la marca, también la llevo hasta el código y la dejo funcionando en pantalla. Nada del ecosistema digital que armé con mis propias manos y que terminó en manos de gente en países que ni conozco. Mi propia marca estaba en piloto automático, mientras yo cobraba, literalmente, por sacar a otras del piloto automático.`,
    `Me quedé un rato mirando la pantalla. Porque no era descuido. Yo sé hacer esto. Entonces, ¿por qué?`,
    `Creo que la respuesta es incómoda, pero simple.`,
    `Cuando diseñas para un cliente, tienes distancia. Ves la marca desde afuera, con criterio, sin el ego de por medio. Puedes decir "esto no te representa", "esto sobra", "esto hay que decirlo más fuerte", y la mano no te tiembla, porque no estás hablando de ti. Es fácil ser valiente con la historia de otro.`,
    `Pero cuando el cliente eres tú, eres juez y parte. Cada palabra sobre ti misma se siente distinta. "Senior." "Directora." "Builder." Todas ciertas, y aun así todas suenan, en tu mente, a que te estás echando demasiadas flores. Así que le bajas al volumen. Escoges la versión tibia, la que no incomoda a nadie, empezando por ti.`,
    `Le llaman síndrome del impostor, y algo de eso hay. Pero en los que ya llevamos tiempo en esto, muchas veces es casi al revés. No es que sienta que no puedo. Es que me da "cosita" reclamar en voz alta lo que sí puedo. Como si nombrar lo que soy fuera de mala educación.`,
    `Y hay algo cultural ahí también. A muchos nos criaron con el "que hablen tus resultados", "no te des tanto bombo". Buen consejo para la humildad. Malo para una bio que tiene tres segundos para decir quién eres antes de que la persona siga haciendo scroll.`,
    `Lo irónico, y esto es lo que me dio la "vergüenza sana", es que quedarse en lo tibio es exactamente el error que le cobro a un cliente por corregir.`,
    `Se lo digo a las marcas todo el tiempo: una marca que no se nombra bien, no la encuentran. Una que, por miedo a sonar de más, se queda en lo genérico, desaparece entre mil iguales. La claridad no es arrogancia; es un servicio que le haces a la persona del otro lado, para que entienda rápido si eres lo que busca. Lo digo con toda la convicción del mundo... Cuando el proyecto no es el mío.`,
    `Conmigo, no lo estaba haciendo.`,
    `Así que hice lo único honesto que se me ocurrió: me traté como cliente.`,
    `Me senté con mi propia marca como si me hubiera contratado a mí misma. Me hice las mismas preguntas que les hago a ellos, esas que a veces incomodan: ¿qué construiste de verdad, no solo lo que se ve? ¿qué haces tú que no hace cualquiera con tu mismo título? ¿qué quieres que piense la persona que llega a tu perfil en los primeros cinco segundos, antes de leer una sola línea más?`,
    `Y ahí, obligándome a mirarme desde afuera, apareció lo que el piloto automático llevaba años tapando. Que ya no soy solo "la que diseña bonito". Que pienso la marca, el producto y su presencia digital de punta a punta. Que el mismo cerebro que decide la identidad la lleva hasta la pantalla, funcionando, en código. Que construí cosas propias y las puse en el mundo, no en teoría, en real.`,
    `Nada de eso era nuevo. Todo estaba ahí, hecho, con fecha. Lo único que faltaba era el permiso, el mío, de decirlo sin pedir disculpas.`,
    `No te cuento esto como uno de esos "antes y después" de coach de LinkedIn, con flechita y todo. Lo cuento porque me sorprendió lo difícil que fue.`,
    `Ordenar la marca de un cliente me toma horas. Ordenar la mía me tomó años de evitarlo y una tarde de por fin sentarme a hacerlo. La distancia que le regalo a cualquiera que me paga, me costó un mundo dármela a mí misma.`,
    `Y creo que no me pasa solo a mí. El contador que no lleva sus propias cuentas al día. El fotógrafo sin un retrato decente suyo. El que escribe para media internet menos para su propia página. En casa de herrero, cuchillo de palo, el refrán existe porque le pasa a demasiada gente buena en lo suyo.`,
    `Si te dedicas a algo y hace rato no te aplicas tu propia medicina (tu portafolio, tu bio, tu forma de presentarte) quizás no es que no sepas. Es que te da "cosa". Lo entiendo. Pero esa mirada limpia y sin miedo que le das a un cliente, también te la puedes dar a ti. Trátate como si te hubieras contratado. Cóbrate la misma honestidad.`,
    `Casa de herrero no tiene por qué ser cuchillo de palo. A veces solo hay que sentarse a forjar el propio. 🤍`,
  ],
  paragraphsEn: [
    `There's a saying that was stalking me while I played dumb: "The cobbler's children go barefoot."`,
    `This is what I do. I help brands say clearly who they are. I restructure identities, order the message, decide what comes first, what comes next, and what has to go. When a client shows up lost in a thousand things they want to communicate, my job is to sit with that tangle and come out with something you understand fast, and that connects. It's what I do, and I can say I do it well.`,
    `A few days ago I sat down to update my own profile. "Something simple", I thought... Half an hour... And what I found gave me a healthy kind of embarrassment: for years I'd been doing the exact opposite, with myself, of what I advise everyone else to do.`,
    `My headline was "Art Director and Graphic Designer". Technically correct. Not a lie. But flat. Without intention. The kind of description that could belong to anyone and, for that very reason, belongs to no one...`,
    `None of what I'd built over the last few years lived there. Nothing about product. Nothing about the fact that today I don't just design the brand, I take it all the way to the code and leave it running on the screen. Nothing about the digital ecosystem I built with my own hands, that ended up with people in countries I've never been to. My own brand was on autopilot, while I charged, literally, to pull other brands out of autopilot.`,
    `I sat there looking at the screen for a while. Because it wasn't carelessness. I know how to do this. So, why?`,
    `I think the answer is uncomfortable, but simple.`,
    `When you design for a client, you have distance. You see the brand from the outside, with judgment, without your ego in the way. You can say "this doesn't represent you", "this is too much", "this needs to be said louder", and your hand doesn't shake, because you're not talking about yourself. It's easy to be brave with someone else's story.`,
    `But when the client is you, you're both judge and party. Every word about yourself feels different. "Senior." "Director." "Builder." All of them true, and still they all sound, in your head, like you're showing off a little too much. So you dial the volume down. You pick the lukewarm version, the one that makes no one uncomfortable, starting with you.`,
    `They call it impostor syndrome, and there's some of that. But for those of us who have been at this a while, it's often almost the reverse. It's not that I feel I can't. It's that claiming out loud what I clearly can makes me a little sheepish. As if naming what I am were bad manners.`,
    `And there's something cultural in there too. A lot of us were raised on "let your results speak", "don't toot your own horn". Good advice for humility. Bad for a bio that has three seconds to say who you are before the person keeps scrolling.`,
    `The ironic part, and this is what gave me the "healthy embarrassment", is that staying lukewarm is exactly the mistake I charge a client to fix.`,
    `I tell brands all the time: a brand that doesn't name itself well doesn't get found. One that stays generic out of fear of sounding like too much disappears among a thousand others. Clarity isn't arrogance; it's a service you do for the person on the other side, so they quickly understand whether you're what they're looking for. I say it with total conviction... When the project isn't mine.`,
    `With myself, I wasn't doing it.`,
    `So I did the only honest thing I could think of: I treated myself like a client.`,
    `I sat down with my own brand as if I had hired myself. I asked myself the same questions I ask them, the ones that sometimes sting: what did you actually build, not just what shows? what do you do that anyone with your same title doesn't? what do you want the person landing on your profile to think in the first five seconds, before reading a single line more?`,
    `And there, forcing myself to look from the outside, what autopilot had been covering for years showed up. That I'm not just "the one who makes things look pretty" anymore. That I think through the brand, the product and its digital presence end to end. That the same brain that decides the identity carries it all the way to the screen, working, in code. That I built things of my own and put them out into the world, not in theory, for real.`,
    `None of it was new. It was all there, done, with dates on it. The only thing missing was the permission, mine, to say it without apologizing.`,
    `I'm not telling you this as one of those LinkedIn-coach "before and after" posts, with the little arrow and all. I'm telling you because it surprised me how hard it was.`,
    `Sorting out a client's brand takes me hours. Sorting out mine took me years of avoiding it and one afternoon of finally sitting down to do it. The distance I hand to anyone who pays me was so hard to give myself.`,
    `And I don't think it's just me. The accountant who never keeps their own books up to date. The photographer without a single decent portrait of themselves. The one who writes for half the internet but not for their own page. The cobbler's children go barefoot: the saying exists because it happens to too many people who are good at what they do.`,
    `If you do something for a living and you haven't taken your own medicine in a while (your portfolio, your bio, the way you introduce yourself), maybe it's not that you don't know how. It's that it makes you uneasy. I get it. But that clean, fearless gaze you give a client, you can give it to yourself too. Treat yourself like you hired yourself. Charge yourself the same honesty.`,
    `The cobbler's children don't have to go barefoot. Sometimes you just have to sit down and make your own shoes. 🤍`,
  ],
};


const loraLaCapaEncima: Post = {
  slug: 'lora-la-capa-encima',
  date: '2026-10-14',
  topic: 'IA',
  topicEn: 'AI',
  title: `LoRA es un brand book para la IA`,
  titleEn: `LoRA is a brand book for AI`,
  excerpt: `Un amigo me dijo que yo era "dura" en LoRA. Me lo leí completo y lo entendí más rápido de lo que pensaba, porque desde el diseño se parece muchísimo a un brand book.`,
  excerptEn: `A friend told me I was "a beast" at LoRA. I read the whole thing and got it faster than I expected, because from the design side it looks a lot like a brand book.`,
  coverImage: '/img/blog/lora-la-capa-encima-hero.webp',
  coverImageEn: '/img/blog/lora-la-capa-encima-hero-en.webp',
  paragraphs: [
    `Un amigo me mandó un artículo de IBM sobre LoRA y me dijo que yo era "dura" en eso. Me dio risa, porque pensé "¿Qué es eso? Si no sé ni qué es, dura, dura... No me puedo considerar dura en eso"... Pero me puse a leerlo completo y, para mi sorpresa, lo entendí más rápido de lo que pensaba. Y creo que fue porque es algo que estoy viviendo ahora mismo con una campaña.`,
    `Así que te lo voy a explicar como lo entiendo yo, desde el diseño, sin tanta matemática. Tal vez tú también eres "durx" en eso y no lo sabes.`,
    `Los modelos grandes de IA, los que escriben y los que hacen imágenes, se entrenan una sola vez con una cantidad grandísima de información. Salen sabiendo un poco de todo, pero de lo tuyo, realmente no saben nada: ni de tu marca, ni de tu personaje, ni de cómo trabajas.`,
    `Antes, para enseñarle algo así, había que volver a entrenar el modelo completo, y eso es caro, lento, y prácticamente inalcanzable. Para que tengas una idea, GPT-3 tiene 175 mil millones de parámetros, que son como los ajustes internos que el modelo va moviendo cuando aprende. "Re-entrenarlo" es mover todos esos ajustes... TODOS.`,
    `En cambio LoRA (Low-Rank Adaptation) hace otra cosa. Deja el modelo original quieto, sin tocarlo, y le pone encima una capa que es la única que se entrena. Esa capa aprende solamente lo que le falta al modelo para hacer lo que tú necesitas. El artículo menciona que, con GPT-3, lo que había que entrenar bajó unas 10,000 veces y la memoria que se necesitaba quedó en un tercio.`,
    `Lo de "low-rank" es la parte técnica, y en pocas palabras quiere decir que ese ajuste cabe en muy poquita información, porque estos modelos tienen muchísimo de sobra. Si te interesa la parte de las matrices, [el artículo de IBM](https://www.ibm.com/think/topics/lora) lo explica.`,
    `Cuando lo leí, lo primero que pensé fue: "Pero esto es un brand book."`,
    `Cuando una agencia contrata a un buen diseñador no lo pone a estudiar de nuevo. Ese diseñador ya sabe de composición, de tipografía, de color... Lo que le das es el manual de la marca y unas cuantas piezas de referencia, y con eso él adapta lo que ya sabe a esa marca. El diseñador es el mismo, lo único nuevo es la "capa" que le pusiste encima.`,
    `Otra cosa que me gustó es que, como el modelo base no se toca, puedes tener varias capas y cambiarlas según el trabajo, una para cada cliente. Igualito que el freelance que tiene una carpeta por cliente con su manual, sus fuentes y sus colores, y abre la que le toca según quién le escriba. (Ajá, esa soy yo.)`,
    `Estas semanas he estado trabajando en una campaña de Aerosol con imágenes hechas con IA. Todo está en bocetos todavía, no se ha publicado nada... Y ahí me di cuenta de que lo que llevo tiempo haciendo se parece bastante a lo que LoRA intenta resolver.`,
    `Esto no empezó ahora. Llevo casi cinco años experimentando con IA, alimentando y puliendo los agentes. Y hace un año y pico hice un workshop con el equipo de Aerosol para definir la marca: la estrategia, cómo se comunica, la dirección de arte, la línea gráfica, el estilo de los logos, la paleta... Todo eso también se lo fui dando. Por eso hoy lo que sale ya parte de nuestra marca. Igual hay cambios y hay rondas, pero sobre algo que se ha ido construyendo. Si le pides a un modelo genérico "una persona con un celular en la mano", te devuelve una foto de banco de imágenes que podría ser de cualquiera. Y algunos detalles simplemente se los inventa.`,
    `Lo que me funcionó fue armar un proceso completo con herramientas, de principio a fin. Se genera la foto con la pantalla del celular en verde, se le pone encima la captura real de la app en perspectiva, se recorta a la persona para que la tipografía pueda ir detrás, y se arma la composición con nuestra fuente y nuestro sistema. Todo eso lo hacen las herramientas que fui montando. Yo no recorto ni monto nada a mano, lo que hago es dirigir: veo el resultado, mando a cambiar esto o aquello, y así hasta que la pieza queda como la quiero.`,
    `Ahora, siendo sincera, todavía no hemos entrenado ningún LoRA. Las herramientas que usamos trabajan con los documentos y las imágenes de referencia que les damos, y hasta ahora eso ha bastado. Pero ya tenemos la base: la marca clara, el material, y un proceso preparado para dar ese paso. Mi plan es seguir aprendiendo y, en un futuro cercano, empezar a experimentar entrenando uno, por ejemplo para que un personaje salga igualito en cincuenta piezas sin que yo tenga que estar pidiendo cambios pieza por pieza. Cuando lo haga, se los cuento.`,
    `LoRA tiene su costo, y el artículo lo menciona: al reducir tanto, algo se pierde, y hay que ir probando cuánto. Yo, desde el diseño, le agregaría otro: un LoRA aprende de lo que tú le das. Si lo entrenas con material mediocre, te va a devolver material mediocre, más rápido y en cantidad. Y si le das un sistema bien pensado, eso es lo que te va a multiplicar.`,
    `O sea, lo difícil sigue siendo lo mismo de siempre: tener la marca clara. Saber qué es, qué no es y qué le sobra. Esa capita que se le pone encima al modelo solo sirve si alguien sabe qué ponerle adentro.`,
    `Sé que hay mucha crítica a la IA, y también a quienes la usamos. Una parte la entiendo, porque el contenido genérico existe, y se nota muchísimo cuando el modelo no tiene una marca detrás. Pero, para bien o para mal, hacia allá se está moviendo el mundo, y el profesional que se queda atrás... Así mismo se queda: atrás.`,
    `En mi "empresa" la única persona soy yo. Y usar la IA de esta manera me ha ahorrado muchísimo tiempo, me ha agilizado los procesos y me da un soporte que sola no tendría. Para mí ha sido una bendición, de verdad. Y mientras más aprendo a usarla, mejor es lo que les puedo ofrecer a mis clientes. Me mantiene actualizada, preparada, y siento que me pone diez pasos adelante.`,
    `Y no solo en el diseño. Hasta me ayudó a empezar a entender los impuestos y a llevar mis cuentas yo misma, con la IA como asistente. En el proceso me di cuenta de que la persona a quien le pagaba para eso no lo estaba haciendo de la mejor manera. Ahora lo puedo hacer yo, con menos margen de error y un gasto menos cada mes.`,
    `Y otra cosa que casi nunca sale en esa conversación. Hay equipos que no pueden pagar una gran producción, con fotógrafo, colorista, estudio, talentos y todo lo que eso conlleva. Para muchos de ellos, la opción real no es entre esa producción y la IA, es entre la IA y no hacer la campaña. Ahí es donde entramos personas como yo, que sabemos manejar estas herramientas, para ayudarles a lograr sus metas con lo que tienen.`,
    `Y lo que yo veo, por lo menos por ahora, es que la IA necesita justamente lo que hacemos nosotros para no salir genérica. Por eso, para mí, esto da más curiosidad que miedo.`,
    `¿Dura? Todavía no. Pero ya entiendo dónde va la capa y qué lleva adentro. Lo demás es práctica.`,
  ],
  paragraphsEn: [
    `A friend sent me an IBM article about LoRA and told me I was "a beast" at it. It made me laugh, because my first thought was "What even is that? I don't even know what it is, a beast... I can't call myself a beast at that"... But I read the whole thing and, to my surprise, I got it faster than I expected. And I think that's because it's something I'm living right now with a campaign.`,
    `So I'm going to explain it the way I understand it, from design, without so much math. Maybe you're a beast at it too and you don't know it yet.`,
    `The big AI models, the ones that write and the ones that make images, get trained once on a huge amount of information. They come out knowing a little about everything, but about your stuff, they really know nothing: not your brand, not your character, not how you work.`,
    `Before, to teach a model something like that, you had to retrain the whole thing, and that's expensive, slow, and pretty much out of reach. To give you an idea, GPT-3 has 175 billion parameters, which are like the internal settings the model moves around when it learns. "Retraining" it means moving all of those settings... ALL of them.`,
    `LoRA (Low-Rank Adaptation) does something different. It leaves the original model alone, untouched, and puts a layer on top of it, and that layer is the only thing that gets trained. It learns only what the model is missing to do what you need. The article mentions that with GPT-3, what had to be trained went down about 10,000 times, and the memory it needed dropped to a third.`,
    `The "low-rank" part is the technical bit, and in a few words it means that adjustment fits in very little information, because these models have a lot to spare. If you're curious about the matrices, [the IBM article](https://www.ibm.com/think/topics/lora) explains it.`,
    `When I read it, the first thing I thought was: "Wait, this is a brand book."`,
    `When an agency hires a good designer, they don't send them back to school. That designer already knows composition, type, color... What you give them is the brand guidelines and a few reference pieces, and with that they adapt what they already know to that brand. The designer is the same, the only new thing is the "layer" you put on top.`,
    `Something else I liked: since the base model doesn't change, you can have several layers and switch them depending on the job, one for each client. Just like the freelancer who has a folder for every client with their guidelines, their fonts and their colors, and opens whichever one fits whoever just emailed. (Yep, that's me.)`,
    `These past few weeks I've been working on a campaign for Aerosol with AI-made images. It's all still in drafts, nothing has been published yet... And that's when I realized that what I've been doing for a while now looks a lot like what LoRA is trying to solve.`,
    `This didn't start now. I've spent almost five years experimenting with AI, feeding and refining the agents. And a little over a year ago I ran a workshop with the Aerosol team to define the brand: the strategy, how it talks, the art direction, the visual language, the logo style, the palette... I've been giving them all of that too. That's why what comes out today already starts from our brand. There are still changes and rounds, but on top of something that's been built over time. If you ask a generic model for "a person holding a phone", you get a stock photo that could belong to anyone. And some details it just makes up.`,
    `What worked for me was building a full process with tools, from start to finish. The photo gets generated with the phone screen in green, the real app screenshot goes on top in perspective, the person gets cut out so the type can sit behind them, and the composition gets put together with our font and our system. The tools I've been setting up do all of that. I don't cut out or assemble anything by hand, what I do is direct: I look at the result, ask for this or that to change, and keep going until the piece looks the way I want it.`,
    `Now, to be honest, we haven't trained a LoRA yet. The tools we use work with the documents and reference images we give them, and so far that's been enough. But we already have the foundation: a clear brand, the material, and a process that's ready for that step. My plan is to keep learning and, in the near future, start experimenting with training one, for example so a character comes out exactly the same across fifty pieces without me having to ask for changes piece by piece. When I do, I'll tell you about it.`,
    `LoRA has a cost, and the article mentions it: when you shrink things that much, something gets lost, and you have to test how much. From the design side, I'd add another one: a LoRA learns from what you give it. If you train it on mediocre material, it'll give you back mediocre material, faster and in bulk. And if you give it a well-thought-out system, that's what it'll multiply.`,
    `So the hard part is the same as always: having a clear brand. Knowing what it is, what it isn't, and what it doesn't need. That little layer you put on top of the model only works if someone knows what goes inside it.`,
    `I know there's a lot of criticism of AI, and of those of us who use it. I get part of it, because generic content exists, and you can really tell when there's no brand behind the model. But, for better or worse, that's where the world is going, and the professional who stays behind... That's exactly where they stay: behind.`,
    `In my "company", I'm the only person. And using AI this way has saved me a ton of time, sped up my processes and given me support I wouldn't have on my own. For me it's been a blessing, truly. And the more I learn to use it, the better what I can offer my clients. It keeps me up to date, prepared, and I feel like it puts me ten steps ahead.`,
    `And not just in design. It even helped me start understanding taxes and doing my own books, with AI as my assistant. Along the way I realized the person I was paying to do it wasn't doing it the best way. Now I can do it myself, with less room for error and one less monthly expense.`,
    `And one more thing that almost never comes up in that conversation. There are teams that can't pay for a big production, with a photographer, a colorist, a studio, talent and everything that comes with it. For a lot of them, the real choice isn't between that production and AI, it's between AI and not doing the campaign at all. That's where people like me come in, people who know how to handle these tools, to help them reach their goals with what they have.`,
    `And what I see, at least for now, is that AI needs exactly what we do so it doesn't come out generic. That's why, for me, this brings more curiosity than fear.`,
    `A beast? Not yet. But I already understand where the layer goes and what goes inside it. The rest is practice.`,
  ],
};

const posts: Post[] = [
  loraLaCapaEncima,
  casaDeHerrero,
  desdeElCaribeParaElMundo,
  elTiempoYLaEnergia,
  cuandoDigoQueHagoNfts,
  laConsistenciaNoEsSexy,
  iaParaHacernosMasCapaces,
  loQueNoSeVeEnUnaFoto,
  disenarNoEsCrearDesdeCero,
];

/** Newest first, everywhere: the listing, the sitemap and the prev/next links. */
export const activePosts: Post[] = [...posts].sort((a, b) => b.date.localeCompare(a.date));

export const postsBySlug: Record<string, Post> = Object.fromEntries(
  activePosts.map((post) => [post.slug, post])
);

/**
 * The date as a reader sees it. Parsed and formatted in UTC so the server and
 * the browser always agree, which a local-timezone parse would not guarantee.
 */
export function formatPostDate(date: string, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-DO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

const WORDS_PER_MINUTE = 200;

/** Rounded reading time in minutes, never less than one. */
export function readingMinutes(paragraphs: string[]): number {
  // Count a link's text, not its URL.
  const words = paragraphs.join(' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** The cover in the reader's language: the English one on /en when it exists. */
export function postCover(post: Post, lang: Language): string | undefined {
  return (lang === 'en' ? post.coverImageEn : undefined) ?? post.coverImage;
}
