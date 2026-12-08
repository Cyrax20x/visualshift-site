/**
 * Visual Shift — ES / EN
 * Persistencia: localStorage key "vs-lang"
 */
(function () {
  const STORAGE_KEY = "vs-lang";

  const dict = {
    es: {
      "meta.title.index": "Visual Shift | Agencia de Edición de Video",
      "meta.desc.index":
        "Agencia de delegación y edición de video. Con los mejores editores para no complicarte la postproducción.",
      "meta.title.cortos": "Videos Cortos | Visual Shift",
      "meta.desc.cortos":
        "Reels y videos verticales editados por Visual Shift. Estilo profesional para redes sociales.",
      "meta.title.largos": "Videos Largos | Visual Shift",
      "meta.desc.largos":
        "Videos horizontales, YouTube, VSL y decks editados por Visual Shift.",
      "meta.title.contacto": "Contacto | Visual Shift",
      "meta.desc.contacto":
        "Contactá a Visual Shift por WhatsApp. Agencia de edición de video.",
      "meta.title.privacidad": "Políticas de privacidad | Visual Shift",
      "meta.desc.privacidad":
        "Política de privacidad de Visual Shift: sitio web, formularios, agenda y herramienta canal-yt.",
      "meta.title.cookies": "Política de cookies | Visual Shift",
      "meta.desc.cookies":
        "Cómo Visual Shift usa cookies: necesarias, marketing (Meta) y embed de Cal.com.",
      "meta.title.terminos": "Términos y condiciones | Visual Shift",
      "meta.desc.terminos":
        "Términos y condiciones de Visual Shift: planes, cotizaciones, correcciones y urgencias.",
      "meta.title.legal": "Legal | Visual Shift",
      "meta.desc.legal":
        "Privacidad, cookies y términos de Visual Shift.",
      "meta.title.planes": "Trabaja con nosotros | Visual Shift",
      "meta.desc.planes":
        "Cotización o suscripción de edición de video con Visual Shift. Completa el formulario y agenda una reunión.",

      "nav.home": "Inicio",
      "nav.shorts": "Videos cortos",
      "nav.shortsShort": "Cortos",
      "nav.longs": "Videos largos",
      "nav.longsShort": "Largos",
      "nav.contact": "Trabaja con nosotros",
      "nav.menu": "Abrir menú",
      "nav.lang": "Idioma",
      "nav.lang.es": "Español",
      "nav.lang.en": "English",

      "hero.badge": "Agencia audiovisual",
      "hero.lead":
        'Agencia de <strong>delegación y edición de video</strong>. Con los <strong>mejores editores</strong> para no complicarte la postproducción.',
      "hero.cta": "Iniciar proyecto",
      "hero.work": "Ver trabajos",
      "hero.scroll": "Seguir scrolleando",
      "hero.who": "Quiénes somos",
      "hero.whoLine": "Agencia de editores para",
      "hero.fast": "Entregas rápidas",
      "hero.cine": "Resultados de cine",
      "hero.delegate": "Delegá y listo",
      "hero.delegateLine": "<span>Vos creás.</span><span>Nosotros editamos.</span>",

      "exp.eyebrow": "Experiencia",
      "exp.line1": "Años llevando el contenido",
      "exp.line2": "al siguiente nivel.",
      "exp.views": "Vistas generadas",
      "exp.years": "5 años",
      "exp.yearsLabel": "De experiencia",
      "exp.brands": "Marcas satisfechas",
      "exp.videos": "Videos realizados",
      "exp.editors": "Editores a disposición",

      "process.eyebrow": "Cómo lo hacemos",
      "process.line1": "Un sistema ágil pensado para",
      "process.line2": "creadores exigentes.",
      "process.sequence": "Secuencia de trabajo",
      "process.clip.edit": "Montaje",
      "process.clip.cine": "Cinematográfico",
      "process.clip.color": "Colorización",
      "process.clip.audio": "Audio · SFX",
      "process.styles": "Estos son los estilos que manejamos",
      "process.pill.edit": "Montaje",
      "process.pill.cine": "Cinematográfico",
      "process.pill.color": "Colorización",
      "process.pill.vlogs": "Vlogs",
      "process.pill.multicam": "Multi cámara",
      "process.pill.doc": "Documental",
      "process.pill.volume": "Volumen",
      "process.pill.thumbs": "Miniaturas",
      "process.pill.events": "Eventos",
      "process.pill.captions": "Subtítulos",
      "process.project": "Proyecto",

      "folder.1.title": "01 · Envíanos el material",
      "folder.1.sub": "Dropbox · Drive · WeTransfer",
      "folder.2.title": "02 · Asignación de editores",
      "folder.2.sub": "Match por estilo y carga",
      "folder.3.title": "03 · Edición",
      "folder.3.sub": "Premiere · AE · DaVinci",
      "folder.4.title": "04 · Feedback",
      "folder.4.sub": "Revisiones claras y rápidas",
      "folder.5.title": "05 · Entrega",
      "folder.5.sub": "Archivos listos para publicar",

      "step.1.title": "Envíanos el material",
      "step.1.copy":
        "Subí tus clips por Drive, Dropbox o WeTransfer. Nosotros organizamos todo y arrancamos sin fricción.",
      "step.2.title": "Asignación de editores",
      "step.2.copy":
        "Matcheamos tu proyecto con editores según estilo, formato y carga de trabajo para maximizar calidad.",
      "step.3.title": "Edición",
      "step.3.copy":
        "Montaje, color, motion y audio con herramientas pro. Ritmo de plataforma y look cinematográfico.",
      "step.4.title": "Feedback",
      "step.4.copy":
        "Comentarios claros, revisiones ágiles y versiones ordenadas. Sin idas y vueltas eternas.",
      "step.5.title": "Entrega",
      "step.5.copy":
        "Exportes listos para publicar en cada red, con naming limpio y archivos master si los necesitás.",
      "step.4.chip1": "Revisión",
      "step.4.chip2": "Notas",
      "step.4.chip3": "Ajustes",
      "step.5.chip1": "Export",
      "step.5.chip2": "Master",
      "step.5.chip3": "Publicar",

      "test.eyebrow": "Testimonios",
      "test.line1": "Lo que dicen",
      "test.line2": "nuestros clientes.",
      "video.play": "Reproducir",
      "video.pause": "Pausar",
      "video.mute": "Silenciar audio",
      "video.unmute": "Activar audio",
      "video.volume": "Volumen",

      "cta.eyebrow": "Trabaja con nosotros",
      "cta.line1": "Tu proyecto,",
      "cta.line2": "en manos",
      "cta.line3": "profesionales.",
      "cta.f1": "Respuesta en menos de 24h",
      "cta.f2": "Editores especializados",
      "cta.f3": "Cotizaciones a medida",
      "cta.btn": "Trabaja con nosotros",

      "footer.social": "Redes sociales",
      "footer.privacy": "Políticas de privacidad",
      "footer.cookies": "Política de cookies",
      "footer.terms": "Términos y condiciones",
      "footer.legal": "Legal",

      "legal.eyebrow": "Legal",
      "legal.title": "Legal",
      "legal.updated": "Última actualización: 3 de diciembre de 2026",
      "legal.toc.privacy": "Privacidad",
      "legal.toc.cookies": "Cookies",
      "legal.toc.terms": "Términos",

      "terms.eyebrow": "Legal",
      "terms.title": "Términos y condiciones",
      "terms.updated": "Última actualización: 3 de diciembre de 2026",
      "terms.accept.title": "Aceptación",
      "terms.accept.body":
        "Al usar visualshift.site, enviar el formulario “Trabaja con nosotros” o contratar servicios de Visual Shift, aceptas estos términos. Si no estás de acuerdo, no uses el sitio ni solicites trabajo.",
      "terms.who.title": "Quiénes somos y qué ofrecemos",
      "terms.who.body":
        "Visual Shift es una agencia de edición y postproducción de video (contenido corto, largo o ambos). Los servicios concretos, plazos y alcance se confirman por cotización o por el plan de suscripción acordado. También operamos herramientas internas para publicar y gestionar contenido en cuentas propias o de clientes en plataformas como TikTok, Instagram, Facebook y YouTube, siempre con la autorización correspondiente.",
      "terms.modes.title": "Cotización y suscripción",
      "terms.modes.li1":
        "Cotización: proyectos puntuales o volumen variable. El precio y el alcance se cierran por escrito (reunión, email o propuesta).",
      "terms.modes.li2":
        "Suscripción (Standard, Gold, Premium): cupo mensual o anual de piezas, nivel de edición y rondas de corrección según el plan publicado y lo acordado al contratar.",
      "terms.modes.li3":
        "Completar el formulario o agendar una reunión no obliga a contratar. El contrato nace cuando ambas partes confirman el alcance y las condiciones comerciales.",
      "terms.prices.title": "Precios",
      "terms.prices.body":
        "Los precios del sitio son una base publicada. El valor final puede ajustarse por volumen, urgencia, combinación de corto y largo u otros requerimientos. La facturación (mensual o anual) se confirma al cerrar el acuerdo.",
      "terms.revisions.title": "Correcciones",
      "terms.revisions.body":
        "Cada plan o cotización incluye un número de rondas de corrección. Las rondas adicionales se cotizan aparte o se resuelven subiendo de plan. Las correcciones deben referirse al brief y al material acordado; cambios de alcance (nuevo guion, nuevo metraje sustancial, nuevo formato) pueden facturarse como trabajo extra.",
      "terms.rush.title": "Urgencias",
      "terms.rush.body":
        "Las entregas urgentes dependen de la capacidad del equipo. Cuando se aceptan, aplicamos un recargo del +30% sobre el valor de la pieza, salvo que el plan contratado incluya un cupo o piezas urgentes ilimitadas. Los plazos urgentes se confirman por escrito antes de empezar.",
      "terms.materials.title": "Material del cliente",
      "terms.materials.li1":
        "Debes enviar el material necesario (brutos, guiones, referencias, accesos a carpetas o Drive) en tiempo y forma. Retrasos en el material pueden mover las fechas de entrega.",
      "terms.materials.li2":
        "Garantizas que tienes derecho a usar y encargar la edición de ese material, y que no infringe derechos de terceros.",
      "terms.materials.li3":
        "Conservas la propiedad de tu contenido. Visual Shift obtiene licencia para editarlo y entregarte el resultado. Herramientas, plantillas y métodos de trabajo de Visual Shift siguen siendo propios de la agencia.",
      "terms.meetings.title": "Reuniones",
      "terms.meetings.body":
        "Las reuniones de diagnóstico se agendan con Cal.com y se realizan por Google Meet. La disponibilidad del equipo está en horario de Argentina (America/Argentina/Buenos_Aires). Puedes cancelar o reprogramar desde el correo o enlace de Cal.com; pedimos aviso con anticipación cuando sea posible. La reunión no es obligatoria para dejar registrada una solicitud.",
      "terms.delivery.title": "Entregas y capacidad",
      "terms.delivery.body":
        "Los plazos se acuerdan según cupo del plan, complejidad y carga del equipo. Visual Shift puede rechazar o reprogramar encargos urgentes o fuera de alcance si no hay capacidad, y lo comunicará con la mayor anticipación posible.",
      "terms.payment.title": "Pago",
      "terms.payment.body":
        "La forma, moneda y calendario de pago se definen en la cotización o en el alta del plan. El trabajo puede pausarse si hay facturas vencidas, previo aviso.",
      "terms.liability.title": "Limitación",
      "terms.liability.body":
        "Visual Shift presta el servicio con diligencia profesional. No responde por demoras causadas por material incompleto, terceros (plataformas, hosting, Cal.com, Meet) o fuerza mayor. En la medida permitida por la ley, la responsabilidad total frente a un encargo se limita al monto efectivamente pagado por ese servicio.",
      "terms.privacy.title": "Datos personales",
      "terms.privacy.body":
        'El tratamiento de datos se describe en <a href="#privacidad">Privacidad</a> y en <a href="#cookies">Cookies</a>.',
      "terms.law.title": "Ley aplicable",
      "terms.law.body":
        "Estos términos se interpretan conforme a la legislación de la República Argentina, sin perjuicio de derechos imperativos que te correspondan en tu país de residencia.",
      "terms.changes.title": "Cambios",
      "terms.changes.body":
        "Podemos actualizar estos términos. La fecha de “Última actualización” en esta página indica la versión vigente. Los encargos ya confirmados se rigen por lo acordado al contratar, salvo que ambas partes acepten un cambio.",
      "terms.contact.title": "Contacto",
      "terms.contact.body": '<a href="contacto.html">visualshift.site/contacto</a>',

      "privacy.eyebrow": "Legal",
      "privacy.title": "Políticas de privacidad",
      "privacy.updated": "Última actualización: 3 de diciembre de 2026",
      "privacy.who.title": "Quiénes somos",
      "privacy.who.body":
        "Visual Shift es una agencia de edición de video. Esta política explica cómo tratamos datos personales cuando usas visualshift.site, envías una solicitud o agendas una reunión, cuando un propietario de canal autoriza la herramienta interna canal-yt, y cuando usamos APIs de plataformas sociales (TikTok, Meta) para publicar o gestionar contenido autorizado.",
      "privacy.scope.title": "Ámbito",
      "privacy.scope.body":
        "Aplica al sitio público, al formulario “Trabaja con nosotros”, a la agenda de reunión, a canal-yt y a las herramientas internas de publicación en redes (TikTok Content Posting API y Meta Business Suite / Graph cuando corresponda). No cubre sitios de terceros a los que enlazamos; cada uno tiene su propia política.",
      "privacy.leads.title": "Solicitudes y reuniones",
      "privacy.leads.intro":
        "Si completas el formulario o reservas una reunión, podemos tratar:",
      "privacy.leads.li1": "Nombre y apellido, email y teléfono / WhatsApp.",
      "privacy.leads.li2":
        "Plan o formato elegido, tipo de necesidad y datos técnicos del envío (por ejemplo, fecha y origen del formulario).",
      "privacy.leads.li3":
        "Datos de la reserva: fecha, zona horaria, enlace de Google Meet y código interno de reunión.",
      "privacy.leads.purpose":
        "Los usamos para responderte, cotizar, coordinar el trabajo y preparar la reunión. No los vendemos ni los usamos para publicidad de terceros.",
      "privacy.leads.providersIntro":
        "Para operar el flujo colaboramos con proveedores que tratan datos solo para ese fin:",
      "privacy.leads.p1": "<strong>Formspree</strong> — recibe el envío del formulario.",
      "privacy.leads.p2":
        "<strong>Notion</strong> — guarda la ficha interna del lead (pipeline y seguimiento).",
      "privacy.leads.p3":
        "<strong>Resend</strong> — envía el aviso interno al equipo cuando llega un lead.",
      "privacy.leads.p4": "<strong>Cal.com</strong> — agenda la reunión (embed en la web).",
      "privacy.leads.p5":
        "<strong>Google Meet / Google</strong> — videollamada asociada a la reserva.",
      "privacy.leads.retention":
        "Conservamos la solicitud mientras dure la relación comercial o la gestión del lead y, después, el tiempo razonable para obligaciones legales o disputas. Puedes pedir acceso, corrección o borrado escribiendo a contacto.",
      "privacy.cookies.title": "Cookies",
      "privacy.cookies.body":
        'Usamos cookies necesarias (idioma y tu elección de consentimiento) y, solo si aceptas, cookies de marketing de Meta. El embed de Cal.com puede fijar cookies propias de ese servicio. El detalle está en <a href="#cookies">Cookies</a>.',
      "privacy.canal.title": "canal-yt (YouTube)",
      "privacy.canal.body":
        "canal-yt es una herramienta interna de Visual Shift. Con el permiso del propietario de cada canal, sube videos y lee las estadísticas de los canales de YouTube que administra Visual Shift. No es una aplicación pública ni se ofrece a terceros.",
      "privacy.canal.dataIntro":
        "Solo a través de los Servicios de API de YouTube, y solo del canal que dio el permiso:",
      "privacy.canal.li1":
        "Datos del canal: nombre, identificador, videos, listas de reproducción, títulos, descripciones y miniaturas.",
      "privacy.canal.li2":
        "Estadísticas de YouTube Analytics: vistas, tiempo de reproducción, retención, suscriptores, impresiones y, si el canal está monetizado, ingresos estimados.",
      "privacy.canal.note":
        "canal-yt no accede al correo, a los contactos ni a ningún otro servicio de la cuenta de Google.",
      "privacy.canal.use":
        "Los usa para subir y editar videos del canal, cargar información del canal y armar informes internos de rendimiento. Para nada más.",
      "privacy.canal.store1":
        "El permiso y las estadísticas se guardan en el equipo de trabajo de Visual Shift. No se suben a servidores de terceros con fines ajenos a esa gestión.",
      "privacy.canal.store2":
        "No se venden, no se comparten con fines publicitarios y los informes se comparten solo con el propietario del canal.",
      "privacy.canal.store3":
        "Se conservan mientras el permiso esté vigente. Si el propietario lo quita, los datos guardados se borran dentro de los 30 días, o antes si lo pide.",
      "privacy.canal.revoke":
        'El propietario puede quitar el acceso en cualquier momento desde la configuración de seguridad de Google: <a href="https://security.google.com/settings/security/permissions" target="_blank" rel="noopener noreferrer">security.google.com/settings/security/permissions</a>.',
      "privacy.canal.yt1":
        'canal-yt usa los Servicios de API de YouTube. Al autorizarlo, el propietario acepta las <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">Condiciones del Servicio de YouTube</a>.',
      "privacy.canal.yt2":
        'El uso que hace Google de los datos se rige por la <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Política de Privacidad de Google</a>.',
      "privacy.canal.yt3":
        'El uso de la información recibida de las APIs de Google cumple con la <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">Política de Datos del Usuario de los Servicios de las APIs de Google</a>, incluidos los requisitos de Uso Limitado.',
      "privacy.social.title": "Publicación en redes (TikTok y Meta)",
      "privacy.social.body":
        "Visual Shift usa herramientas internas (no apps públicas para terceros) para publicar y gestionar contenido en cuentas propias o de clientes en TikTok, Instagram y Facebook, solo con autorización del titular de cada cuenta.",
      "privacy.social.dataIntro": "Según la plataforma y los permisos concedidos, podemos tratar:",
      "privacy.social.li1":
        "Identificadores de cuenta o página, nombre público y tokens de acceso necesarios para publicar.",
      "privacy.social.li2":
        "Metadatos de publicación (título, descripción, hashtags, estado de carga) y el archivo de video o imagen que se envía a la plataforma.",
      "privacy.social.li3":
        "Respuestas de la API sobre el resultado de la publicación (éxito, error o ID del contenido).",
      "privacy.social.use":
        "Esos datos se usan únicamente para subir, programar o corregir publicaciones encargadas o de la propia agencia, y para diagnóstico técnico. No se venden ni se usan para publicidad de terceros.",
      "privacy.social.store":
        "Los tokens y registros técnicos se guardan en el entorno de trabajo de Visual Shift mientras la autorización esté vigente. Si se revoca el acceso o termina el encargo, se dejan de usar y se eliminan en un plazo razonable (como máximo 30 días), o antes si lo pedís.",
      "privacy.social.tiktok":
        'Para TikTok, el uso de la Content Posting API se rige además por los <a href="https://www.tiktok.com/legal/page/eea/terms-of-service/en" target="_blank" rel="noopener noreferrer">Términos de Servicio de TikTok</a> y la <a href="https://www.tiktok.com/legal/page/eea/privacy-policy/en" target="_blank" rel="noopener noreferrer">Política de Privacidad de TikTok</a>.',
      "privacy.social.meta":
        "Para Instagram y Facebook, la publicación operativa se hace principalmente con Meta Business Suite; si en el futuro se usan APIs de Meta, el tratamiento seguirá los términos y políticas de Meta vigentes y los permisos que el titular conceda.",
      "privacy.social.revoke":
        "El titular puede revocar el acceso desde la configuración de la app o cuenta en TikTok / Meta, o pidiendo a Visual Shift que desconecte la integración.",
      "privacy.rights.title": "Tus derechos y contacto",
      "privacy.rights.body":
        'Puedes pedir información, corrección o eliminación de tus datos, o retirar el consentimiento de cookies de marketing, desde Preferencias de cookies en el pie o escribiendo a <a href="contacto.html">visualshift.site/contacto</a>.',
      "privacy.changes.title": "Cambios",
      "privacy.changes.body":
        "Si actualizamos esta política, cambiamos la fecha de “Última actualización” en esta página.",

      "cookiedoc.eyebrow": "Legal",
      "cookiedoc.title": "Política de cookies",
      "cookiedoc.updated": "Última actualización: 3 de diciembre de 2026",
      "cookiedoc.what.title": "Qué son las cookies",
      "cookiedoc.what.body":
        "Son pequeños archivos o tecnologías similares que el sitio (o un servicio embebido) guarda en tu navegador para recordar preferencias, mantener una sesión o medir visitas.",
      "cookiedoc.how.title": "Cómo las usamos",
      "cookiedoc.how.body":
        "En Visual Shift combinamos cookies propias y de terceros. Las de marketing solo se activan si las aceptas. Puedes cambiar tu elección en cualquier momento desde Preferencias de cookies en el pie.",
      "cookiedoc.essential.title": "Necesarias",
      "cookiedoc.essential.intro":
        "Siempre activas: sin ellas el sitio no puede recordar idioma ni tu decisión de consentimiento.",
      "cookiedoc.essential.li1": "Idioma del sitio (almacenado en el navegador).",
      "cookiedoc.essential.li2":
        "Cookie/registro de consentimiento (`vs_consent`) para no volver a preguntar en cada visita.",
      "cookiedoc.marketing.title": "Marketing (Meta)",
      "cookiedoc.marketing.body":
        "Solo si aceptas. Usamos el píxel de Meta para medir visitas y conversiones de Trabaja con nosotros (envío del formulario y reserva de reunión). Si rechazas, no cargamos ese píxel con fines de marketing.",
      "cookiedoc.cal.title": "Agenda (Cal.com) y Meet",
      "cookiedoc.cal.body":
        "En “Trabaja con nosotros” el calendario se carga con un embed de Cal.com. Ese servicio puede fijar cookies propias para mostrar horarios, recordar zona horaria o completar la reserva. La videollamada corre en Google Meet, sujeto a las políticas de Google. Visual Shift no controla esas cookies de terceros.",
      "cookiedoc.internal.title": "Herramientas internas del equipo",
      "cookiedoc.internal.body":
        "Las pantallas internas de leads (acceso solo para el equipo) pueden usar cookies de sesión para mantener el inicio de sesión. No forman parte de la experiencia pública del visitante.",
      "cookiedoc.manage.title": "Cómo gestionarlas",
      "cookiedoc.manage.li1": "Botón Preferencias de cookies en el pie de cualquier página.",
      "cookiedoc.manage.li2": "Ajustes del navegador para bloquear o borrar cookies.",
      "cookiedoc.manage.li3":
        'Más sobre datos personales en <a href="#privacidad">Privacidad</a>.',
      "cookiedoc.contact.title": "Contacto",
      "cookiedoc.contact.body": '<a href="contacto.html">visualshift.site/contacto</a>',

      "cookies.open": "Preferencias de cookies",
      "cookies.title": "Consentimiento de cookies",
      "cookies.lead":
        "Usamos cookies necesarias para el sitio y, si aceptas, cookies de marketing de Meta para medir anuncios. En la agenda, Cal.com puede usar cookies propias del embed. Puedes cambiarlo cuando quieras desde Preferencias de cookies en el pie.",
      "cookies.prefsTitle": "Preferencias de cookies",
      "cookies.prefsLead":
        "Elige qué cookies quieres permitir. Las necesarias siempre están activas.",
      "cookies.essential.title": "Necesarias",
      "cookies.essential.desc":
        "Idioma, recordar tu elección de privacidad y el funcionamiento básico del sitio.",
      "cookies.marketing.title": "Marketing (Meta)",
      "cookies.marketing.desc":
        "Píxel de Meta para medir visitas y conversiones de Trabaja con nosotros (formulario y agenda).",
      "cookies.reject": "Rechazar",
      "cookies.accept": "Aceptar",
      "cookies.save": "Guardar mis cambios",
      "lightbox.close": "Cerrar",

      "port.eyebrow": "Portfolio",
      "port.shorts.title": "Videos cortos",
      "port.shorts.lead":
        "Reels y contenido vertical pensado para captar atención en segundos.",
      "port.longs.title": "Videos largos",
      "port.longs.lead":
        "YouTube, VSL y contenido horizontal con narrativa y ritmo profesional.",
      "label.ads": "Anuncios",
      "label.clinic": "Clínica",
      "label.realty": "Inmobiliaria",
      "label.ad": "Publicitario",
      "label.travel": "Viajes",
      "label.docPodcast": "Documental · Podcast",
      "label.personalBrand": "Marca personal",
      "label.realEstate": "Real Estate",
      "label.fitness": "Fitness",
      "label.finance": "Finanzas",

      "contact.eyebrow": "WhatsApp",
      "contact.lead":
        "Escribinos y empecemos a crear algo cinematográfico juntos.",
      "contact.btn": "Hablá con nosotros",

      "plans.eyebrow": "Trabaja con nosotros",
      "plans.title.1": "Elige cómo",
      "plans.title.2": "quieres trabajar.",
      "plans.lead":
        "Cotización para un proyecto puntual, o suscripción mensual para delegar la postproducción.",
      "plans.mode": "Tipo de servicio",
      "plans.mode.quote": "Cotización",
      "plans.mode.subs": "Suscripciones",
      "plans.quote.eyebrow": "Proyecto puntual",
      "plans.quote.title": "Cuéntanos qué necesitas y agendamos una reunión.",
      "plans.quote.copy":
        "Ideal si estás comenzando o tienes un volumen puntual. Completas el formulario y, si lo deseas, reservas un horario con nosotros.",
      "plans.quote.tag.volume": "Volumen",
      "plans.quote.tag.ecom": "E-commerce",
      "plans.quote.tag.personal": "Marca personal",
      "plans.quote.cta": "Ir al formulario",
      "plans.sub.recommended": "Recomendado para",
      "plans.sub.tag.agencies": "Agencias",
      "plans.sub.tag.delegate": "Delegación de trabajo",
      "plans.sub.tag.brands": "Marcas / empresas",
      "plans.billing": "Facturación",
      "plans.billing.monthly": "Mensual",
      "plans.billing.yearly": "Anual",
      "plans.need": "Qué busco",
      "plans.format.short": "Contenido corto",
      "plans.format.long": "Contenido largo",
      "plans.format.both": "Ambos",
      "plans.format.shortShort": "Corto",
      "plans.format.longShort": "Largo",
      "plans.card.popular": "Más popular",
      "plans.card.cta": "Elegir plan",
      "plans.card.includes": "Incluye",
      "plans.card.perMonth": "/ mes",
      "plans.card.discount": "% de descuento",
      "plans.card.urgent": "Entregas urgentes",
      "plans.modal.stepA": "Paso A",
      "plans.modal.form": "Formulario",
      "plans.modal.stepB": "Paso B",
      "plans.modal.agenda": "Agendar reunión",
      "plans.modal.close": "Cerrar",
      "plans.modal.yourPlan": "Tu plan",
      "plans.modal.billing": "Facturación",
      "plans.modal.content": "Contenido",
      "plans.form.name": "Nombre y apellido",
      "plans.form.namePh": "Tu nombre y apellido",
      "plans.form.email": "Email",
      "plans.form.emailPh": "hola@email.com",
      "plans.form.phone": "Teléfono / WhatsApp",
      "plans.form.country": "Código de país",
      "plans.form.countries": "Países",
      "plans.form.searchCountry": "Buscar país…",
      "plans.form.send": "Enviar formulario",
      "plans.form.sending": "Enviando…",
      "plans.form.sent": "Enviado",
      "plans.form.continue": "Continuar a la agenda",
      "plans.form.error": "No se pudo enviar. Inténtalo de nuevo en unos momentos.",
      "plans.form.emailInvalid": "Ingresa un email válido (ej. nombre@gmail.com).",
      "plans.agenda.loading": "Cargando agenda…",
      "plans.agenda.credit": "Esta agenda se realizó con",
      "plans.agenda.lock": "Completa el formulario para elegir tu horario.",
      "plans.agenda.availability": "Disponibilidad",
      "plans.agenda.note":
        "Elige el día y la hora que mejor te convengan. Te enviamos la confirmación con el enlace de la reunión.",
      "plans.summary.quote": "Cotización · {need}",
      "plans.summary.pickPlan": "Elige un plan Standard, Gold o Premium antes de continuar.",
      "plans.faq.eyebrow": "Preguntas frecuentes",
      "plans.faq.title.1": "Antes de",
      "plans.faq.title.2": "escribirnos.",
      "plans.faq.lead":
        "Respuestas claras antes de cotizar o suscribirte. Si falta algo, lo resolvemos en la reunión.",
      "plans.faq.q1": "¿Cotización o suscripción: cuál me conviene?",
      "plans.faq.a1":
        "La cotización es ideal para un proyecto puntual o un volumen variable. La suscripción conviene si necesitas postproducción continua cada mes, con cupo y ritmo definidos.",
      "plans.faq.q2": "¿Cómo es el proceso desde que completo el formulario?",
      "plans.faq.a2":
        "Completas el formulario completo con nombre, email, teléfono y lo que necesitas. Luego puedes agendar una reunión de 30 minutos por Google Meet. Si no agendas, tu solicitud queda registrada y te contactamos de todas formas.",
      "plans.faq.q3": "¿Qué diferencia hay entre contenido corto y largo?",
      "plans.faq.a3":
        "Corto: piezas de hasta ~1 min (Reels, TikTok, anuncios). Largo: piezas más extensas (YouTube, cápsulas, etc.). En cotización también puedes marcar “Ambos”.",
      "plans.faq.q4": "¿Qué incluyen los planes Standard, Gold y Premium?",
      "plans.faq.a4":
        "Varían el cupo de piezas, el nivel de edición y las rondas de correcciones. En cada plan verás el detalle; en la reunión lo ajustamos a tu flujo real.",
      "plans.faq.q5": "¿Mensual o anual: cómo funciona el descuento?",
      "plans.faq.a5":
        "El plan anual muestra el equivalente mensual con descuento frente al pago mes a mes. La facturación definitiva se confirma en la reunión.",
      "plans.faq.q6": "¿Cuántas correcciones están incluidas?",
      "plans.faq.a6":
        "Depende del plan: en los planes figura el número de rondas. Las correcciones adicionales se cotizan por separado o se incluyen en un plan superior.",
      "plans.faq.q7": "¿Hacen entregas urgentes?",
      "plans.faq.a7":
        "Sí, según capacidad. Aplicamos un +30% sobre el valor de la pieza. Con los planes puedes optar por una cantidad determinada o por piezas urgentes ilimitadas.",
      "plans.faq.q8": "¿La reunión es obligatoria?",
      "plans.faq.a8":
        "No. El formulario completo es suficiente para que te contactemos. La reunión acelera el diagnóstico y deja confirmados el Meet y el horario.",
      "plans.faq.q9": "¿En qué zona horaria trabajan / se agenda?",
      "plans.faq.a9":
        "La disponibilidad del equipo está configurada en horario de Argentina (America/Argentina/Buenos_Aires), las 24 horas. En el calendario puedes ver y cambiar tu zona horaria local; los horarios se convierten automáticamente.",
      "plans.faq.q10": "¿Puedo cancelar o reprogramar la reunión?",
      "plans.faq.a10":
        "Sí, desde el correo de confirmación de Cal.com o el enlace de la reserva. Te pedimos avisar con anticipación cuando sea posible.",
      "plans.faq.q11": "¿Con qué material trabajan / qué tengo que enviar?",
      "plans.faq.a11":
        "Material en bruto, guiones, referencias de estilo y acceso a carpetas o Drive. En la reunión armamos el checklist exacto según contenido corto, largo o ambos.",
      "plans.faq.q12": "¿Trabajan con marcas de cualquier país?",
      "plans.faq.a12":
        "Sí. El formulario admite teléfono internacional y la reunión es por Google Meet. El sitio está disponible en español e inglés.",
      "plans.faq.q13": "¿Los precios de los planes son finales?",
      "plans.faq.a13":
        "Son la base publicada. El valor final puede ajustarse por volumen, urgencia o combinación de corto y largo; por eso cerramos los números en la reunión o mediante cotización.",
      "plans.faq.q14": "¿Qué pasa con mis datos?",
      "plans.faq.a14":
        'Los usamos para contactarte y coordinar el trabajo. Detalle en la página <a href="../legal.html">Legal</a> (privacidad, cookies y términos).',
    },

    en: {
      "meta.title.index": "Visual Shift | Video Editing Agency",
      "meta.desc.index":
        "Video delegation and editing agency. With the best editors so post-production is never a hassle.",
      "meta.title.cortos": "Short Videos | Visual Shift",
      "meta.desc.cortos":
        "Reels and vertical videos edited by Visual Shift. Pro style for social media.",
      "meta.title.largos": "Long-form Videos | Visual Shift",
      "meta.desc.largos":
        "Horizontal videos, YouTube, VSL and decks edited by Visual Shift.",
      "meta.title.contacto": "Contact | Visual Shift",
      "meta.desc.contacto":
        "Reach Visual Shift on WhatsApp. Video editing agency.",
      "meta.title.privacidad": "Privacy policy | Visual Shift",
      "meta.desc.privacidad":
        "Visual Shift privacy policy: website, forms, scheduling, and the canal-yt tool.",
      "meta.title.cookies": "Cookie policy | Visual Shift",
      "meta.desc.cookies":
        "How Visual Shift uses cookies: essential, marketing (Meta), and the Cal.com embed.",
      "meta.title.terminos": "Terms and conditions | Visual Shift",
      "meta.desc.terminos":
        "Visual Shift terms and conditions: plans, quotes, revisions, and rush delivery.",
      "meta.title.legal": "Legal | Visual Shift",
      "meta.desc.legal":
        "Visual Shift privacy, cookies, and terms.",
      "meta.title.planes": "Work with us | Visual Shift",
      "meta.desc.planes":
        "One-off quote or video editing subscription with Visual Shift. Fill the form and book a meeting.",

      "nav.home": "Home",
      "nav.shorts": "Short videos",
      "nav.shortsShort": "Shorts",
      "nav.longs": "Long videos",
      "nav.longsShort": "Long",
      "nav.contact": "Work with us",
      "nav.menu": "Open menu",
      "nav.lang": "Language",
      "nav.lang.es": "Español",
      "nav.lang.en": "English",

      "hero.badge": "Audiovisual agency",
      "hero.lead":
        'Video <strong>delegation and editing agency</strong>. With the <strong>best editors</strong> so post-production is never a hassle.',
      "hero.cta": "Start a project",
      "hero.work": "View work",
      "hero.scroll": "Keep scrolling",
      "hero.who": "Who we are",
      "hero.whoLine": "Editors agency for",
      "hero.fast": "Fast delivery",
      "hero.cine": "Cinematic results",
      "hero.delegate": "Hand it off",
      "hero.delegateLine": "<span>You create.</span><span>We edit.</span>",

      "exp.eyebrow": "Experience",
      "exp.line1": "Years taking content",
      "exp.line2": "to the next level.",
      "exp.views": "Views generated",
      "exp.years": "5 years",
      "exp.yearsLabel": "Of experience",
      "exp.brands": "Happy brands",
      "exp.videos": "Videos delivered",
      "exp.editors": "Editors available",

      "process.eyebrow": "How we work",
      "process.line1": "An agile system built for",
      "process.line2": "demanding creators.",
      "process.sequence": "Work sequence",
      "process.clip.edit": "Assembly",
      "process.clip.cine": "Cinematic",
      "process.clip.color": "Color grade",
      "process.clip.audio": "Audio · SFX",
      "process.styles": "These are the styles we handle",
      "process.pill.edit": "Assembly",
      "process.pill.cine": "Cinematic",
      "process.pill.color": "Color grade",
      "process.pill.vlogs": "Vlogs",
      "process.pill.multicam": "Multi-cam",
      "process.pill.doc": "Documentary",
      "process.pill.volume": "Volume",
      "process.pill.thumbs": "Thumbnails",
      "process.pill.events": "Events",
      "process.pill.captions": "Captions",
      "process.project": "Project",

      "folder.1.title": "01 · Send us the footage",
      "folder.1.sub": "Dropbox · Drive · WeTransfer",
      "folder.2.title": "02 · Editor matching",
      "folder.2.sub": "Match by style and workload",
      "folder.3.title": "03 · Editing",
      "folder.3.sub": "Premiere · AE · DaVinci",
      "folder.4.title": "04 · Feedback",
      "folder.4.sub": "Clear, fast revisions",
      "folder.5.title": "05 · Delivery",
      "folder.5.sub": "Files ready to publish",

      "step.1.title": "Send us the footage",
      "step.1.copy":
        "Upload your clips via Drive, Dropbox or WeTransfer. We organize everything and get started with zero friction.",
      "step.2.title": "Editor matching",
      "step.2.copy":
        "We match your project with editors by style, format and workload to maximize quality.",
      "step.3.title": "Editing",
      "step.3.copy":
        "Cut, color, motion and audio with pro tools. Platform pacing and a cinematic look.",
      "step.4.title": "Feedback",
      "step.4.copy":
        "Clear notes, fast revisions and tidy versions. No endless back-and-forth.",
      "step.5.title": "Delivery",
      "step.5.copy":
        "Exports ready to post on every platform, clean naming and master files if you need them.",
      "step.4.chip1": "Review",
      "step.4.chip2": "Notes",
      "step.4.chip3": "Tweaks",
      "step.5.chip1": "Export",
      "step.5.chip2": "Master",
      "step.5.chip3": "Publish",

      "test.eyebrow": "Testimonials",
      "test.line1": "What our",
      "test.line2": "clients say.",
      "video.play": "Play",
      "video.pause": "Pause",
      "video.mute": "Mute audio",
      "video.unmute": "Unmute audio",
      "video.volume": "Volume",

      "cta.eyebrow": "Work with us",
      "cta.line1": "Your project,",
      "cta.line2": "in professional",
      "cta.line3": "hands.",
      "cta.f1": "Reply within 24h",
      "cta.f2": "Specialized editors",
      "cta.f3": "Custom quotes",
      "cta.btn": "Work with us",

      "footer.social": "Social networks",
      "footer.privacy": "Privacy policy",
      "footer.cookies": "Cookie policy",
      "footer.terms": "Terms and conditions",
      "footer.legal": "Legal",

      "legal.eyebrow": "Legal",
      "legal.title": "Legal",
      "legal.updated": "Last updated: December 3, 2026",
      "legal.toc.privacy": "Privacy",
      "legal.toc.cookies": "Cookies",
      "legal.toc.terms": "Terms",

      "terms.eyebrow": "Legal",
      "terms.title": "Terms and conditions",
      "terms.updated": "Last updated: December 3, 2026",
      "terms.accept.title": "Acceptance",
      "terms.accept.body":
        "By using visualshift.site, submitting the “Work with us” form, or hiring Visual Shift, you accept these terms. If you disagree, do not use the site or request work.",
      "terms.who.title": "Who we are and what we offer",
      "terms.who.body":
        "Visual Shift is a video editing and post-production agency (short-form, long-form, or both). Specific services, timelines, and scope are confirmed by quote or by the agreed subscription plan. We also operate internal tools to publish and manage content on our own or client accounts on platforms such as TikTok, Instagram, Facebook, and YouTube, always with the corresponding authorization.",
      "terms.modes.title": "Quote and subscription",
      "terms.modes.li1":
        "Quote: one-off projects or variable volume. Price and scope are closed in writing (meeting, email, or proposal).",
      "terms.modes.li2":
        "Subscription (Standard, Gold, Premium): monthly or yearly piece quota, editing level, and revision rounds as published and as agreed at signup.",
      "terms.modes.li3":
        "Submitting the form or booking a meeting does not create an obligation to hire. The agreement starts when both sides confirm scope and commercial terms.",
      "terms.prices.title": "Pricing",
      "terms.prices.body":
        "Site prices are a published base. The final amount may change with volume, rush work, short/long mix, or other requirements. Billing (monthly or yearly) is confirmed when the deal closes.",
      "terms.revisions.title": "Revisions",
      "terms.revisions.body":
        "Each plan or quote includes a set number of revision rounds. Extra rounds are quoted separately or covered by upgrading. Revisions should match the agreed brief and assets; scope changes (new script, substantial new footage, new format) may be billed as extra work.",
      "terms.rush.title": "Rush delivery",
      "terms.rush.body":
        "Rush delivery depends on team capacity. When accepted, we apply a +30% surcharge on the piece value, unless the contracted plan includes a rush quota or unlimited rush pieces. Rush deadlines are confirmed in writing before work starts.",
      "terms.materials.title": "Client materials",
      "terms.materials.li1":
        "You must send the required materials (raw footage, scripts, references, folder or Drive access) on time. Delays in materials may push delivery dates.",
      "terms.materials.li2":
        "You warrant that you have the right to use and commission editing of that material and that it does not infringe third-party rights.",
      "terms.materials.li3":
        "You keep ownership of your content. Visual Shift receives a license to edit it and deliver the result. Visual Shift tools, templates, and methods remain the agency's.",
      "terms.meetings.title": "Meetings",
      "terms.meetings.body":
        "Discovery meetings are booked with Cal.com and held on Google Meet. Team availability uses Argentina time (America/Argentina/Buenos_Aires). You can cancel or reschedule from the Cal.com email or link; please give advance notice when possible. A meeting is not required to leave a request on file.",
      "terms.delivery.title": "Delivery and capacity",
      "terms.delivery.body":
        "Timelines follow plan quota, complexity, and team load. Visual Shift may decline or reschedule rush or out-of-scope work when capacity is lacking, and will communicate as early as possible.",
      "terms.payment.title": "Payment",
      "terms.payment.body":
        "Payment method, currency, and schedule are set in the quote or plan onboarding. Work may be paused if invoices are overdue, after notice.",
      "terms.liability.title": "Limitation",
      "terms.liability.body":
        "Visual Shift provides the service with professional care. It is not liable for delays caused by incomplete materials, third parties (platforms, hosting, Cal.com, Meet), or force majeure. To the extent allowed by law, total liability for an engagement is limited to the amount actually paid for that service.",
      "terms.privacy.title": "Personal data",
      "terms.privacy.body":
        'Data handling is described under <a href="#privacidad">Privacy</a> and <a href="#cookies">Cookies</a>.',
      "terms.law.title": "Governing law",
      "terms.law.body":
        "These terms are interpreted under the laws of the Republic of Argentina, without limiting mandatory rights you may have in your country of residence.",
      "terms.changes.title": "Changes",
      "terms.changes.body":
        "We may update these terms. The “Last updated” date on this page shows the current version. Already confirmed work follows what was agreed at contracting unless both sides accept a change.",
      "terms.contact.title": "Contact",
      "terms.contact.body": '<a href="contacto.html">visualshift.site/contacto</a>',

      "privacy.eyebrow": "Legal",
      "privacy.title": "Privacy policy",
      "privacy.updated": "Last updated: December 3, 2026",
      "privacy.who.title": "Who we are",
      "privacy.who.body":
        "Visual Shift is a video editing agency. This policy explains how we handle personal data when you use visualshift.site, submit a request or book a meeting, when a channel owner authorizes the internal canal-yt tool, and when we use social platform APIs (TikTok, Meta) to publish or manage authorized content.",
      "privacy.scope.title": "Scope",
      "privacy.scope.body":
        "It covers the public site, the “Work with us” form, meeting scheduling, canal-yt, and internal social publishing tools (TikTok Content Posting API and Meta Business Suite / Graph where applicable). It does not cover third-party sites we link to; each has its own policy.",
      "privacy.leads.title": "Requests and meetings",
      "privacy.leads.intro":
        "If you fill out the form or book a meeting, we may process:",
      "privacy.leads.li1": "Full name, email, and phone / WhatsApp.",
      "privacy.leads.li2":
        "Selected plan or format, type of need, and technical submission details (for example, date and form source).",
      "privacy.leads.li3":
        "Booking details: date, time zone, Google Meet link, and internal meeting code.",
      "privacy.leads.purpose":
        "We use them to reply, quote, coordinate the work, and prepare the meeting. We do not sell them or use them for third-party advertising.",
      "privacy.leads.providersIntro":
        "To run this flow we work with providers that process data only for that purpose:",
      "privacy.leads.p1": "<strong>Formspree</strong> — receives the form submission.",
      "privacy.leads.p2":
        "<strong>Notion</strong> — stores the internal lead record (pipeline and follow-up).",
      "privacy.leads.p3":
        "<strong>Resend</strong> — sends the internal alert to the team when a lead arrives.",
      "privacy.leads.p4": "<strong>Cal.com</strong> — schedules the meeting (site embed).",
      "privacy.leads.p5":
        "<strong>Google Meet / Google</strong> — video call linked to the booking.",
      "privacy.leads.retention":
        "We keep the request while the commercial relationship or lead handling lasts and, afterward, for a reasonable time for legal duties or disputes. You can request access, correction, or deletion via contact.",
      "privacy.cookies.title": "Cookies",
      "privacy.cookies.body":
        'We use essential cookies (language and your consent choice) and, only if you accept, Meta marketing cookies. The Cal.com embed may set its own cookies. Details are under <a href="#cookies">Cookies</a>.',
      "privacy.canal.title": "canal-yt (YouTube)",
      "privacy.canal.body":
        "canal-yt is an internal Visual Shift tool. With each channel owner's permission, it uploads videos and reads statistics for the YouTube channels Visual Shift manages. It is not a public application and is not offered to third parties.",
      "privacy.canal.dataIntro":
        "Only through the YouTube API Services, and only for the channel that granted permission:",
      "privacy.canal.li1":
        "Channel data: name, ID, videos, playlists, titles, descriptions and thumbnails.",
      "privacy.canal.li2":
        "YouTube Analytics statistics: views, watch time, retention, subscribers, impressions and, if the channel is monetized, estimated revenue.",
      "privacy.canal.note":
        "canal-yt does not access email, contacts or any other Google account services.",
      "privacy.canal.use":
        "It uses them to upload and edit the channel's videos, set up channel information and prepare internal performance reports. Nothing else.",
      "privacy.canal.store1":
        "The authorization and statistics are stored on Visual Shift's work computer. They are not uploaded to third-party servers for unrelated purposes.",
      "privacy.canal.store2":
        "They are not sold, not shared for advertising, and reports are shared only with the channel owner.",
      "privacy.canal.store3":
        "They are kept while the authorization remains active. If the owner revokes permission, stored data is deleted within 30 days, or sooner on request.",
      "privacy.canal.revoke":
        'The owner can revoke access at any time from Google account security settings: <a href="https://security.google.com/settings/security/permissions" target="_blank" rel="noopener noreferrer">security.google.com/settings/security/permissions</a>.',
      "privacy.canal.yt1":
        'canal-yt uses the YouTube API Services. By authorizing it, the owner agrees to the <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener noreferrer">YouTube Terms of Service</a>.',
      "privacy.canal.yt2":
        'Google\'s use of data is governed by the <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google Privacy Policy</a>.',
      "privacy.canal.yt3":
        'Use of information received from Google APIs adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">Google API Services User Data Policy</a>, including the Limited Use requirements.',
      "privacy.social.title": "Social publishing (TikTok and Meta)",
      "privacy.social.body":
        "Visual Shift uses internal tools (not public apps for third parties) to publish and manage content on our own or client accounts on TikTok, Instagram, and Facebook, only with authorization from each account holder.",
      "privacy.social.dataIntro": "Depending on the platform and granted permissions, we may process:",
      "privacy.social.li1":
        "Account or page identifiers, public name, and access tokens needed to publish.",
      "privacy.social.li2":
        "Publication metadata (title, description, hashtags, upload status) and the video or image file sent to the platform.",
      "privacy.social.li3":
        "API responses about the publication result (success, error, or content ID).",
      "privacy.social.use":
        "That data is used only to upload, schedule, or correct commissioned or agency publications, and for technical diagnostics. It is not sold or used for third-party advertising.",
      "privacy.social.store":
        "Tokens and technical logs are kept in Visual Shift's work environment while authorization remains active. If access is revoked or the engagement ends, they stop being used and are deleted within a reasonable time (at most 30 days), or sooner on request.",
      "privacy.social.tiktok":
        'For TikTok, use of the Content Posting API is also governed by the <a href="https://www.tiktok.com/legal/page/eea/terms-of-service/en" target="_blank" rel="noopener noreferrer">TikTok Terms of Service</a> and the <a href="https://www.tiktok.com/legal/page/eea/privacy-policy/en" target="_blank" rel="noopener noreferrer">TikTok Privacy Policy</a>.',
      "privacy.social.meta":
        "For Instagram and Facebook, day-to-day publishing is mainly done with Meta Business Suite; if Meta APIs are used later, processing will follow Meta's then-current terms and policies and the permissions the account holder grants.",
      "privacy.social.revoke":
        "The account holder can revoke access from the app or account settings in TikTok / Meta, or by asking Visual Shift to disconnect the integration.",
      "privacy.rights.title": "Your rights and contact",
      "privacy.rights.body":
        'You can request information, correction, or deletion of your data, or withdraw marketing cookie consent, from Cookie preferences in the footer or by writing to <a href="contacto.html">visualshift.site/contacto</a>.',
      "privacy.changes.title": "Changes",
      "privacy.changes.body":
        "If we update this policy, we change the “Last updated” date on this page.",

      "cookiedoc.eyebrow": "Legal",
      "cookiedoc.title": "Cookie policy",
      "cookiedoc.updated": "Last updated: December 3, 2026",
      "cookiedoc.what.title": "What cookies are",
      "cookiedoc.what.body":
        "They are small files or similar technologies that the site (or an embedded service) stores in your browser to remember preferences, keep a session, or measure visits.",
      "cookiedoc.how.title": "How we use them",
      "cookiedoc.how.body":
        "At Visual Shift we use first-party and third-party cookies. Marketing cookies only run if you accept them. You can change your choice anytime from Cookie preferences in the footer.",
      "cookiedoc.essential.title": "Essential",
      "cookiedoc.essential.intro":
        "Always on: without them the site cannot remember language or your consent decision.",
      "cookiedoc.essential.li1": "Site language (stored in the browser).",
      "cookiedoc.essential.li2":
        "Consent cookie/record (`vs_consent`) so we do not ask again on every visit.",
      "cookiedoc.marketing.title": "Marketing (Meta)",
      "cookiedoc.marketing.body":
        "Only if you accept. We use the Meta pixel to measure visits and Work with us conversions (form submit and meeting booking). If you decline, we do not load that pixel for marketing.",
      "cookiedoc.cal.title": "Scheduling (Cal.com) and Meet",
      "cookiedoc.cal.body":
        "On “Work with us” the calendar loads via a Cal.com embed. That service may set its own cookies to show availability, remember time zone, or complete the booking. The video call runs on Google Meet under Google's policies. Visual Shift does not control those third-party cookies.",
      "cookiedoc.internal.title": "Internal team tools",
      "cookiedoc.internal.body":
        "Internal lead screens (team-only access) may use session cookies to keep you signed in. They are not part of the public visitor experience.",
      "cookiedoc.manage.title": "How to manage them",
      "cookiedoc.manage.li1": "Cookie preferences button in the footer of any page.",
      "cookiedoc.manage.li2": "Browser settings to block or delete cookies.",
      "cookiedoc.manage.li3":
        'More about personal data under <a href="#privacidad">Privacy</a>.',
      "cookiedoc.contact.title": "Contact",
      "cookiedoc.contact.body": '<a href="contacto.html">visualshift.site/contacto</a>',

      "cookies.open": "Cookie preferences",
      "cookies.title": "Cookie consent",
      "cookies.lead":
        "We use essential cookies for the site and, if you accept, Meta marketing cookies to measure ads. On the scheduling page, Cal.com may use its own embed cookies. You can change this anytime from Cookie preferences in the footer.",
      "cookies.prefsTitle": "Cookie preferences",
      "cookies.prefsLead":
        "Choose which cookies you want to allow. Essential cookies stay on.",
      "cookies.essential.title": "Essential",
      "cookies.essential.desc":
        "Language, remembering your privacy choice, and basic site function.",
      "cookies.marketing.title": "Marketing (Meta)",
      "cookies.marketing.desc":
        "Meta pixel to measure visits and Work with us conversions (form and booking).",
      "cookies.reject": "Decline",
      "cookies.accept": "Accept",
      "cookies.save": "Save my changes",
      "lightbox.close": "Close",

      "port.eyebrow": "Portfolio",
      "port.shorts.title": "Short videos",
      "port.shorts.lead":
        "Reels and vertical content built to grab attention in seconds.",
      "port.longs.title": "Long-form videos",
      "port.longs.lead":
        "YouTube, VSL and horizontal content with pro narrative and pacing.",
      "label.ads": "Ads / Performance",
      "label.clinic": "Clinic",
      "label.realty": "Real Estate",
      "label.ad": "Commercial",
      "label.travel": "Travel",
      "label.docPodcast": "Documentary · Podcast",
      "label.personalBrand": "Personal brand",
      "label.realEstate": "Real Estate",
      "label.fitness": "Fitness",
      "label.finance": "Finance",

      "contact.eyebrow": "WhatsApp",
      "contact.lead":
        "Message us and let's create something cinematic together.",
      "contact.btn": "Talk to us",

      "plans.eyebrow": "Work with us",
      "plans.title.1": "Choose how",
      "plans.title.2": "you want to work.",
      "plans.lead":
        "A quote for a one-off project, or a monthly subscription to hand off post-production.",
      "plans.mode": "Service type",
      "plans.mode.quote": "Quote",
      "plans.mode.subs": "Subscriptions",
      "plans.quote.eyebrow": "One-off project",
      "plans.quote.title": "Tell us what you need and we'll book a meeting.",
      "plans.quote.copy":
        "Ideal if you're just getting started or have a one-time volume. Fill out the form and, if you want, book a time with us.",
      "plans.quote.tag.volume": "Volume",
      "plans.quote.tag.ecom": "E-commerce",
      "plans.quote.tag.personal": "Personal brand",
      "plans.quote.cta": "Go to form",
      "plans.sub.recommended": "Recommended for",
      "plans.sub.tag.agencies": "Agencies",
      "plans.sub.tag.delegate": "Work delegation",
      "plans.sub.tag.brands": "Brands / companies",
      "plans.billing": "Billing",
      "plans.billing.monthly": "Monthly",
      "plans.billing.yearly": "Yearly",
      "plans.need": "What I need",
      "plans.format.short": "Short-form content",
      "plans.format.long": "Long-form content",
      "plans.format.both": "Both",
      "plans.format.shortShort": "Short",
      "plans.format.longShort": "Long",
      "plans.card.popular": "Most popular",
      "plans.card.cta": "Choose plan",
      "plans.card.includes": "Includes",
      "plans.card.perMonth": "/ mo",
      "plans.card.discount": "% off",
      "plans.card.urgent": "Rush deliveries",
      "plans.modal.stepA": "Step A",
      "plans.modal.form": "Form",
      "plans.modal.stepB": "Step B",
      "plans.modal.agenda": "Book a meeting",
      "plans.modal.close": "Close",
      "plans.modal.yourPlan": "Your plan",
      "plans.modal.billing": "Billing",
      "plans.modal.content": "Content",
      "plans.form.name": "Full name",
      "plans.form.namePh": "Your full name",
      "plans.form.email": "Email",
      "plans.form.emailPh": "hello@email.com",
      "plans.form.phone": "Phone / WhatsApp",
      "plans.form.country": "Country code",
      "plans.form.countries": "Countries",
      "plans.form.searchCountry": "Search country…",
      "plans.form.send": "Submit form",
      "plans.form.sending": "Sending…",
      "plans.form.sent": "Sent",
      "plans.form.continue": "Continue to calendar",
      "plans.form.error": "Couldn’t send. Please try again in a moment.",
      "plans.form.emailInvalid": "Enter a valid email (e.g. name@gmail.com).",
      "plans.agenda.loading": "Loading calendar…",
      "plans.agenda.credit": "This booking is powered by",
      "plans.agenda.lock": "Complete the form to pick your time slot.",
      "plans.agenda.availability": "Availability",
      "plans.agenda.note":
        "Pick the day and time that works best. We'll send confirmation with the meeting link.",
      "plans.summary.quote": "Quote · {need}",
      "plans.summary.pickPlan": "Choose a Standard, Gold, or Premium plan before continuing.",
      "plans.faq.eyebrow": "FAQ",
      "plans.faq.title.1": "Before you",
      "plans.faq.title.2": "reach out.",
      "plans.faq.lead":
        "Everything that usually comes up before a quote or subscription. If something’s missing, we’ll cover it on the call.",
      "plans.faq.q1": "Quote or subscription — which fits me?",
      "plans.faq.a1":
        "A quote is for a one-off project or loose volume. A subscription is for ongoing monthly post-production with a defined quota and pace.",
      "plans.faq.q2": "What happens after I submit the form?",
      "plans.faq.a2":
        "You send name, email, phone and what you need. You can book a 30‑min Google Meet. If you skip booking, we still get your lead and follow up.",
      "plans.faq.q3": "What’s the difference between short and long content?",
      "plans.faq.a3":
        "Short: pieces up to ~1 min (Reels, TikTok, ads). Long: longer cuts (YouTube, capsules, etc.). On quotes you can also pick “Both”.",
      "plans.faq.q4": "What do Standard, Gold and Premium include?",
      "plans.faq.a4":
        "They differ in piece quota, edit level and revision rounds. Each plan has the details; on the call we match it to your real workflow.",
      "plans.faq.q5": "Monthly vs yearly — how does the discount work?",
      "plans.faq.a5":
        "Yearly shows the per‑month equivalent with a discount vs month‑to‑month. Final billing is confirmed on the call.",
      "plans.faq.q6": "How many revisions are included?",
      "plans.faq.a6":
        "It depends on the plan: each plan lists how many revision rounds are included. Extra rounds are quoted separately or covered by a higher tier.",
      "plans.faq.q7": "Do you offer rush delivery?",
      "plans.faq.a7":
        "Yes, subject to capacity. We apply a +30% surcharge on the piece value. With plans, you can choose a set number of rush pieces or unlimited rush pieces.",
      "plans.faq.q8": "Is the meeting required?",
      "plans.faq.a8":
        "No. Completing the form is enough for us to reach you. The meeting speeds up scoping and confirms Meet + a time slot.",
      "plans.faq.q9": "What timezone do you use for booking?",
      "plans.faq.a9":
        "Our availability runs on Argentina time, 24/7. On the calendar you’ll see (and can change) your local timezone — slots convert automatically.",
      "plans.faq.q10": "Can I cancel or reschedule the meeting?",
      "plans.faq.a10":
        "Yes — from the Cal.com confirmation email (or the booking link). Please give us notice when you can.",
      "plans.faq.q11": "What footage / assets should I send?",
      "plans.faq.a11":
        "Raws, scripts, style refs and Drive/folder access. On the call we build the exact checklist for short, long, or both.",
      "plans.faq.q12": "Do you work with brands in any country?",
      "plans.faq.a12":
        "Yes. The form supports international phone codes and meetings are on Meet. The site is available in Spanish or English.",
      "plans.faq.q13": "Are the plan prices final?",
      "plans.faq.a13":
        "They’re the published base. Final numbers can shift with volume, rush, or short/long mix — we close that on the call or quote.",
      "plans.faq.q14": "What happens to my data?",
      "plans.faq.a14":
        'We use it to contact you and coordinate the work. See the <a href="../legal.html">Legal</a> page (privacy, cookies, and terms).',
    },
  };

  function detectBrowserLang() {
    const candidates = [];
    if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
    if (navigator.language) candidates.push(navigator.language);
    for (const raw of candidates) {
      const code = String(raw || "").toLowerCase().split("-")[0];
      if (code === "en") return "en";
      if (code === "es") return "es";
    }
    return "es";
  }

  function getLang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "es") return saved;
    return detectBrowserLang();
  }

  function t(key, lang) {
    const L = lang || getLang();
    return (dict[L] && dict[L][key]) || (dict.es && dict.es[key]) || "";
  }

  function applyMeta(lang) {
    const page = document.body?.dataset?.page || "index";
    const map = {
      index: "index",
      cortos: "cortos",
      largos: "largos",
      contacto: "contacto",
      privacidad: "privacidad",
      cookies: "cookies",
      terminos: "terminos",
      legal: "legal",
      planes: "planes",
    };
    const id = map[page] || "index";
    const title = t(`meta.title.${id}`, lang);
    const desc = t(`meta.desc.${id}`, lang);
    if (title) document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && desc) meta.setAttribute("content", desc);
    document
      .querySelectorAll('meta[property="og:description"], meta[name="twitter:description"]')
      .forEach((el) => {
        if (desc) el.setAttribute("content", desc);
      });
    document
      .querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]')
      .forEach((el) => {
        if (title) el.setAttribute("content", title);
      });
    document.documentElement.lang = lang;
  }

  function applyDom(lang) {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key, lang);
      if (val) el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      const val = t(key, lang);
      if (val) el.innerHTML = val;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      const val = t(key, lang);
      if (val) el.setAttribute("aria-label", val);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      const val = t(key, lang);
      if (val) el.setAttribute("placeholder", val);
    });

    document.querySelectorAll(".nav__lang-btn").forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function setLang(lang) {
    if (lang !== "es" && lang !== "en") return;
    localStorage.setItem(STORAGE_KEY, lang);
    applyMeta(lang);
    applyDom(lang);
    window.dispatchEvent(new CustomEvent("vs:lang", { detail: { lang } }));
  }

  function initSwitcher() {
    document.querySelectorAll(".nav__lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lang = btn.dataset.lang;
        if (lang) setLang(lang);
      });
    });
  }

  window.VisualShiftI18n = {
    t,
    getLang,
    setLang,
    apply: () => {
      const lang = getLang();
      applyMeta(lang);
      applyDom(lang);
    },
    dict,
  };

  document.addEventListener("DOMContentLoaded", () => {
    initSwitcher();
    window.VisualShiftI18n.apply();
  });
})();
