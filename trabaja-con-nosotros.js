/**
 * Planes — Paso 2 Formspree + Paso 3 Cal.com embed
 */
(function () {
  const FORMSPREE_ENDPOINT = "https://formspree.io/f/xjywdjkj";
  const CAL_LINK = "visual-shift-u3secn/30min";
  /** Puente Notion: api-base.js → local / LAN :8787 / túnel same-origin. */
  const NOTION_WORKER_URL = window.VS_API_BASE || "http://127.0.0.1:8787";
  const CAL_LAYOUT = "month_view";

  const PLAN_DATA = {
    corto: [
      {
        id: "standard",
        tier: "Standard",
        price: "600",
        unit: "USD / mes",
        blurb: "Ideal para arrancar con volumen constante.",
        meta: [
          "Edición Básica – Intermedia",
          "Hasta 1 min de duración",
          "Hasta 30 piezas",
          "2 Tandas de correcciones",
          "Plazos a tu medida",
        ],
        callout: {
          label: "Entregas urgentes",
          value: "+30% por pieza",
        },
      },
      {
        id: "gold",
        tier: "Gold",
        price: "1000",
        unit: "USD / mes",
        popular: true,
        blurb: "El equilibrio más elegido para marcas activas.",
        meta: [
          "Edición Intermedia – Semi avanzada",
          "Hasta 2 min de duración",
          "Hasta 60 piezas",
          "5 Tandas de correcciones",
          "5 Entregas urgentes sin costo adicional",
          "Plazos a tu medida",
        ],
      },
      {
        id: "premium",
        tier: "Premium",
        price: "2000",
        unit: "USD / mes",
        blurb: "Sin límites para equipos con alta demanda.",
        meta: [
          "Edición Avanzada",
          "Duración ilimitada",
          "Piezas ilimitadas",
          "Miniaturas",
          "Tandas de correcciones ilimitadas",
          "Entregas urgentes sin costo adicional",
          "Reuniones con el equipo",
          "Plazos a tu medida",
        ],
      },
    ],
    largo: [
      {
        id: "standard",
        tier: "Standard",
        price: "1200",
        unit: "USD / mes",
        popular: true,
        blurb: "La opción más elegida para contenido largo.",
        meta: [
          "Edición Intermedia – Semi avanzada",
          "Hasta 30 min de duración",
          "Hasta 15 piezas",
          "2 Tandas de correcciones",
          "2 Entregas urgentes sin costo adicional",
          "Plazos a tu medida",
        ],
      },
      {
        id: "premium",
        tier: "Premium",
        price: "2500",
        unit: "USD / mes",
        blurb: "Producción avanzada sin tope de duración.",
        meta: [
          "Edición Avanzada",
          "Duración ilimitada",
          "Piezas ilimitadas",
          "Miniaturas",
          "Tandas de correcciones ilimitadas",
          "Entregas urgentes sin costo adicional",
          "Reuniones con el equipo",
          "Plazos a tu medida",
        ],
      },
    ],
  };

  const PLAN_I18N_EN = {
    corto: {
      standard: {
        blurb: "Ideal to start with steady volume.",
        meta: [
          "Basic – Intermediate editing",
          "Up to 1 min runtime",
          "Up to 30 pieces",
          "2 rounds of revisions",
          "Timelines tailored to you",
        ],
        callout: {
          label: "Rush deliveries",
          value: "+30% per piece",
        },
      },
      gold: {
        blurb: "The most chosen balance for active brands.",
        meta: [
          "Intermediate – Semi-advanced editing",
          "Up to 2 min runtime",
          "Up to 60 pieces",
          "5 rounds of revisions",
          "5 rush deliveries at no extra cost",
          "Timelines tailored to you",
        ],
      },
      premium: {
        blurb: "No limits for high-demand teams.",
        meta: [
          "Advanced editing",
          "Unlimited runtime",
          "Unlimited pieces",
          "Thumbnails",
          "Unlimited revision rounds",
          "Rush deliveries at no extra cost",
          "Meetings with the team",
          "Timelines tailored to you",
        ],
      },
    },
    largo: {
      standard: {
        blurb: "The most chosen option for long-form content.",
        meta: [
          "Intermediate – Semi-advanced editing",
          "Up to 30 min runtime",
          "Up to 15 pieces",
          "2 rounds of revisions",
          "2 rush deliveries at no extra cost",
          "Timelines tailored to you",
        ],
      },
      premium: {
        blurb: "Advanced production with no runtime cap.",
        meta: [
          "Advanced editing",
          "Unlimited runtime",
          "Unlimited pieces",
          "Thumbnails",
          "Unlimited revision rounds",
          "Rush deliveries at no extra cost",
          "Meetings with the team",
          "Timelines tailored to you",
        ],
      },
    },
  };

  function tt(key, fallback) {
    const val = window.VisualShiftI18n?.t?.(key);
    return val || fallback || "";
  }

  function currentLang() {
    return window.VisualShiftI18n?.getLang?.() || "es";
  }

  function getPlans(format) {
    const base = PLAN_DATA[format] || [];
    if (currentLang() !== "en") return base;
    return base.map((plan) => {
      const copy = PLAN_I18N_EN[format]?.[plan.id];
      return copy ? { ...plan, ...copy } : plan;
    });
  }

  /** Todos los códigos telefónicos internacionales (ISO 3166-1) */
  const COUNTRIES = [
    { iso: "AF", name: "Afganistán", dial: "+93", example: "70 123 4567" },
    { iso: "AL", name: "Albania", dial: "+355", example: "69 123 4567" },
    { iso: "DE", name: "Alemania", dial: "+49", example: "151 23456789" },
    { iso: "AD", name: "Andorra", dial: "+376", example: "312 345" },
    { iso: "AO", name: "Angola", dial: "+244", example: "923 456 789" },
    { iso: "AI", name: "Anguila", dial: "+1264", example: "235 1234" },
    { iso: "AQ", name: "Antártida", dial: "+672", example: "1 2345" },
    { iso: "AG", name: "Antigua y Barbuda", dial: "+1268", example: "464 1234" },
    { iso: "SA", name: "Arabia Saudita", dial: "+966", example: "50 123 4567" },
    { iso: "DZ", name: "Argelia", dial: "+213", example: "551 23 45 67" },
    { iso: "AR", name: "Argentina", dial: "+54", example: "11 5475 7854" },
    { iso: "AM", name: "Armenia", dial: "+374", example: "77 123456" },
    { iso: "AW", name: "Aruba", dial: "+297", example: "560 1234" },
    { iso: "AU", name: "Australia", dial: "+61", example: "412 345 678" },
    { iso: "AT", name: "Austria", dial: "+43", example: "664 123456" },
    { iso: "AZ", name: "Azerbaiyán", dial: "+994", example: "40 123 45 67" },
    { iso: "BS", name: "Bahamas", dial: "+1242", example: "359 1234" },
    { iso: "BD", name: "Bangladés", dial: "+880", example: "1812 345678" },
    { iso: "BB", name: "Barbados", dial: "+1246", example: "250 1234" },
    { iso: "BH", name: "Baréin", dial: "+973", example: "3600 1234" },
    { iso: "BE", name: "Bélgica", dial: "+32", example: "470 12 34 56" },
    { iso: "BZ", name: "Belice", dial: "+501", example: "622 1234" },
    { iso: "BJ", name: "Benín", dial: "+229", example: "90 01 12 34" },
    { iso: "BM", name: "Bermudas", dial: "+1441", example: "370 1234" },
    { iso: "BY", name: "Bielorrusia", dial: "+375", example: "29 123 45 67" },
    { iso: "BO", name: "Bolivia", dial: "+591", example: "712 34567" },
    { iso: "BA", name: "Bosnia y Herzegovina", dial: "+387", example: "61 123 456" },
    { iso: "BW", name: "Botsuana", dial: "+267", example: "71 123 456" },
    { iso: "BR", name: "Brasil", dial: "+55", example: "11 91234 5678" },
    { iso: "BN", name: "Brunéi", dial: "+673", example: "712 3456" },
    { iso: "BG", name: "Bulgaria", dial: "+359", example: "87 123 4567" },
    { iso: "BF", name: "Burkina Faso", dial: "+226", example: "70 12 34 56" },
    { iso: "BI", name: "Burundi", dial: "+257", example: "79 12 34 56" },
    { iso: "BT", name: "Bután", dial: "+975", example: "17 12 34 56" },
    { iso: "CV", name: "Cabo Verde", dial: "+238", example: "991 12 34" },
    { iso: "KH", name: "Camboya", dial: "+855", example: "91 234 567" },
    { iso: "CM", name: "Camerún", dial: "+237", example: "6 71 23 45 67" },
    { iso: "CA", name: "Canadá", dial: "+1", example: "416 555 0123" },
    { iso: "QA", name: "Catar", dial: "+974", example: "3312 3456" },
    { iso: "TD", name: "Chad", dial: "+235", example: "63 01 23 45" },
    { iso: "CL", name: "Chile", dial: "+56", example: "9 1234 5678" },
    { iso: "CN", name: "China", dial: "+86", example: "131 2345 6789" },
    { iso: "CY", name: "Chipre", dial: "+357", example: "96 123456" },
    { iso: "VA", name: "Ciudad del Vaticano", dial: "+379", example: "06 6982 1234" },
    { iso: "CO", name: "Colombia", dial: "+57", example: "300 123 4567" },
    { iso: "KM", name: "Comoras", dial: "+269", example: "321 23 45" },
    { iso: "CG", name: "Congo", dial: "+242", example: "06 123 4567" },
    { iso: "CD", name: "Congo (RDC)", dial: "+243", example: "991 234 567" },
    { iso: "KP", name: "Corea del Norte", dial: "+850", example: "191 234 5678" },
    { iso: "KR", name: "Corea del Sur", dial: "+82", example: "10 1234 5678" },
    { iso: "CI", name: "Costa de Marfil", dial: "+225", example: "01 23 45 67 89" },
    { iso: "CR", name: "Costa Rica", dial: "+506", example: "8312 3456" },
    { iso: "HR", name: "Croacia", dial: "+385", example: "91 234 5678" },
    { iso: "CU", name: "Cuba", dial: "+53", example: "5 1234567" },
    { iso: "CW", name: "Curazao", dial: "+599", example: "9 518 1234" },
    { iso: "DK", name: "Dinamarca", dial: "+45", example: "20 12 34 56" },
    { iso: "DM", name: "Dominica", dial: "+1767", example: "225 1234" },
    { iso: "EC", name: "Ecuador", dial: "+593", example: "99 123 4567" },
    { iso: "EG", name: "Egipto", dial: "+20", example: "100 123 4567" },
    { iso: "SV", name: "El Salvador", dial: "+503", example: "7012 3456" },
    { iso: "AE", name: "Emiratos Árabes Unidos", dial: "+971", example: "50 123 4567" },
    { iso: "ER", name: "Eritrea", dial: "+291", example: "7 123 456" },
    { iso: "SK", name: "Eslovaquia", dial: "+421", example: "912 123 456" },
    { iso: "SI", name: "Eslovenia", dial: "+386", example: "31 234 567" },
    { iso: "ES", name: "España", dial: "+34", example: "612 34 56 78" },
    { iso: "US", name: "Estados Unidos", dial: "+1", example: "201 555 0123" },
    { iso: "EE", name: "Estonia", dial: "+372", example: "5123 4567" },
    { iso: "SZ", name: "Esuatini", dial: "+268", example: "7612 3456" },
    { iso: "ET", name: "Etiopía", dial: "+251", example: "91 123 4567" },
    { iso: "PH", name: "Filipinas", dial: "+63", example: "912 345 6789" },
    { iso: "FI", name: "Finlandia", dial: "+358", example: "40 1234567" },
    { iso: "FJ", name: "Fiyi", dial: "+679", example: "701 2345" },
    { iso: "FR", name: "Francia", dial: "+33", example: "6 12 34 56 78" },
    { iso: "GA", name: "Gabón", dial: "+241", example: "06 12 34 56" },
    { iso: "GM", name: "Gambia", dial: "+220", example: "301 2345" },
    { iso: "GE", name: "Georgia", dial: "+995", example: "555 12 34 56" },
    { iso: "GH", name: "Ghana", dial: "+233", example: "24 123 4567" },
    { iso: "GI", name: "Gibraltar", dial: "+350", example: "57123456" },
    { iso: "GD", name: "Granada", dial: "+1473", example: "403 1234" },
    { iso: "GR", name: "Grecia", dial: "+30", example: "691 234 5678" },
    { iso: "GL", name: "Groenlandia", dial: "+299", example: "22 12 34" },
    { iso: "GP", name: "Guadalupe", dial: "+590", example: "690 00 12 34" },
    { iso: "GU", name: "Guam", dial: "+1671", example: "300 1234" },
    { iso: "GT", name: "Guatemala", dial: "+502", example: "5123 4567" },
    { iso: "GF", name: "Guayana Francesa", dial: "+594", example: "694 20 12 34" },
    { iso: "GG", name: "Guernsey", dial: "+44", example: "7781 123456" },
    { iso: "GN", name: "Guinea", dial: "+224", example: "601 12 34 56" },
    { iso: "GQ", name: "Guinea Ecuatorial", dial: "+240", example: "222 123 456" },
    { iso: "GW", name: "Guinea-Bisáu", dial: "+245", example: "955 012 345" },
    { iso: "GY", name: "Guyana", dial: "+592", example: "609 1234" },
    { iso: "HT", name: "Haití", dial: "+509", example: "34 10 1234" },
    { iso: "HN", name: "Honduras", dial: "+504", example: "9123 4567" },
    { iso: "HK", name: "Hong Kong", dial: "+852", example: "5123 4567" },
    { iso: "HU", name: "Hungría", dial: "+36", example: "20 123 4567" },
    { iso: "IN", name: "India", dial: "+91", example: "98765 43210" },
    { iso: "ID", name: "Indonesia", dial: "+62", example: "812 3456 7890" },
    { iso: "IQ", name: "Irak", dial: "+964", example: "790 123 4567" },
    { iso: "IR", name: "Irán", dial: "+98", example: "912 345 6789" },
    { iso: "IE", name: "Irlanda", dial: "+353", example: "85 012 3456" },
    { iso: "IS", name: "Islandia", dial: "+354", example: "611 1234" },
    { iso: "IL", name: "Israel", dial: "+972", example: "50 123 4567" },
    { iso: "IT", name: "Italia", dial: "+39", example: "312 345 6789" },
    { iso: "JM", name: "Jamaica", dial: "+1876", example: "210 1234" },
    { iso: "JP", name: "Japón", dial: "+81", example: "90 1234 5678" },
    { iso: "JE", name: "Jersey", dial: "+44", example: "7797 123456" },
    { iso: "JO", name: "Jordania", dial: "+962", example: "7 9012 3456" },
    { iso: "KZ", name: "Kazajistán", dial: "+7", example: "701 123 4567" },
    { iso: "KE", name: "Kenia", dial: "+254", example: "712 123456" },
    { iso: "KG", name: "Kirguistán", dial: "+996", example: "700 123 456" },
    { iso: "KI", name: "Kiribati", dial: "+686", example: "72012345" },
    { iso: "XK", name: "Kosovo", dial: "+383", example: "44 123 456" },
    { iso: "KW", name: "Kuwait", dial: "+965", example: "5001 2345" },
    { iso: "LA", name: "Laos", dial: "+856", example: "20 23 123 456" },
    { iso: "LS", name: "Lesoto", dial: "+266", example: "5012 3456" },
    { iso: "LV", name: "Letonia", dial: "+371", example: "21 234 567" },
    { iso: "LB", name: "Líbano", dial: "+961", example: "71 123 456" },
    { iso: "LR", name: "Liberia", dial: "+231", example: "77 012 3456" },
    { iso: "LY", name: "Libia", dial: "+218", example: "91 2345678" },
    { iso: "LI", name: "Liechtenstein", dial: "+423", example: "660 1234" },
    { iso: "LT", name: "Lituania", dial: "+370", example: "612 34567" },
    { iso: "LU", name: "Luxemburgo", dial: "+352", example: "621 123 456" },
    { iso: "MO", name: "Macao", dial: "+853", example: "6612 3456" },
    { iso: "MK", name: "Macedonia del Norte", dial: "+389", example: "70 123 456" },
    { iso: "MG", name: "Madagascar", dial: "+261", example: "32 12 345 67" },
    { iso: "MY", name: "Malasia", dial: "+60", example: "12 345 6789" },
    { iso: "MW", name: "Malaui", dial: "+265", example: "991 23 45 67" },
    { iso: "MV", name: "Maldivas", dial: "+960", example: "771 2345" },
    { iso: "ML", name: "Malí", dial: "+223", example: "65 01 23 45" },
    { iso: "MT", name: "Malta", dial: "+356", example: "9696 1234" },
    { iso: "MA", name: "Marruecos", dial: "+212", example: "612 345678" },
    { iso: "MQ", name: "Martinica", dial: "+596", example: "696 12 34 56" },
    { iso: "MU", name: "Mauricio", dial: "+230", example: "5251 2345" },
    { iso: "MR", name: "Mauritania", dial: "+222", example: "22 12 34 56" },
    { iso: "YT", name: "Mayotte", dial: "+262", example: "639 12 34 56" },
    { iso: "MX", name: "México", dial: "+52", example: "55 1234 5678" },
    { iso: "FM", name: "Micronesia", dial: "+691", example: "350 1234" },
    { iso: "MD", name: "Moldavia", dial: "+373", example: "621 12 345" },
    { iso: "MC", name: "Mónaco", dial: "+377", example: "6 12 34 56 78" },
    { iso: "MN", name: "Mongolia", dial: "+976", example: "8812 3456" },
    { iso: "ME", name: "Montenegro", dial: "+382", example: "67 622 901" },
    { iso: "MS", name: "Montserrat", dial: "+1664", example: "492 1234" },
    { iso: "MZ", name: "Mozambique", dial: "+258", example: "82 123 4567" },
    { iso: "MM", name: "Myanmar", dial: "+95", example: "9 212 3456" },
    { iso: "NA", name: "Namibia", dial: "+264", example: "81 123 4567" },
    { iso: "NR", name: "Nauru", dial: "+674", example: "555 1234" },
    { iso: "NP", name: "Nepal", dial: "+977", example: "984 1234567" },
    { iso: "NI", name: "Nicaragua", dial: "+505", example: "8123 4567" },
    { iso: "NE", name: "Níger", dial: "+227", example: "93 12 34 56" },
    { iso: "NG", name: "Nigeria", dial: "+234", example: "802 123 4567" },
    { iso: "NU", name: "Niue", dial: "+683", example: "1234" },
    { iso: "NO", name: "Noruega", dial: "+47", example: "406 12 345" },
    { iso: "NC", name: "Nueva Caledonia", dial: "+687", example: "75 12 34" },
    { iso: "NZ", name: "Nueva Zelanda", dial: "+64", example: "21 123 4567" },
    { iso: "OM", name: "Omán", dial: "+968", example: "9212 3456" },
    { iso: "NL", name: "Países Bajos", dial: "+31", example: "6 12345678" },
    { iso: "PK", name: "Pakistán", dial: "+92", example: "301 2345678" },
    { iso: "PW", name: "Palaos", dial: "+680", example: "620 1234" },
    { iso: "PS", name: "Palestina", dial: "+970", example: "599 123 456" },
    { iso: "PA", name: "Panamá", dial: "+507", example: "6123 4567" },
    { iso: "PG", name: "Papúa Nueva Guinea", dial: "+675", example: "7012 3456" },
    { iso: "PY", name: "Paraguay", dial: "+595", example: "961 123456" },
    { iso: "PE", name: "Perú", dial: "+51", example: "912 345 678" },
    { iso: "PF", name: "Polinesia Francesa", dial: "+689", example: "87 12 34 56" },
    { iso: "PL", name: "Polonia", dial: "+48", example: "512 345 678" },
    { iso: "PT", name: "Portugal", dial: "+351", example: "912 345 678" },
    { iso: "PR", name: "Puerto Rico", dial: "+1", example: "787 555 0123" },
    { iso: "GB", name: "Reino Unido", dial: "+44", example: "7400 123456" },
    { iso: "CF", name: "República Centroafricana", dial: "+236", example: "70 01 23 45" },
    { iso: "CZ", name: "República Checa", dial: "+420", example: "601 123 456" },
    { iso: "DO", name: "República Dominicana", dial: "+1", example: "809 555 0123" },
    { iso: "RE", name: "Reunión", dial: "+262", example: "692 12 34 56" },
    { iso: "RW", name: "Ruanda", dial: "+250", example: "720 123 456" },
    { iso: "RO", name: "Rumanía", dial: "+40", example: "712 345 678" },
    { iso: "RU", name: "Rusia", dial: "+7", example: "912 345 67 89" },
    { iso: "EH", name: "Sáhara Occidental", dial: "+212", example: "612 345678" },
    { iso: "WS", name: "Samoa", dial: "+685", example: "72 12345" },
    { iso: "AS", name: "Samoa Americana", dial: "+1684", example: "733 1234" },
    { iso: "BL", name: "San Bartolomé", dial: "+590", example: "690 00 12 34" },
    { iso: "KN", name: "San Cristóbal y Nieves", dial: "+1869", example: "765 1234" },
    { iso: "SM", name: "San Marino", dial: "+378", example: "66 66 12 12" },
    { iso: "MF", name: "San Martín", dial: "+590", example: "690 00 12 34" },
    { iso: "PM", name: "San Pedro y Miquelón", dial: "+508", example: "55 12 34" },
    { iso: "VC", name: "San Vicente y las Granadinas", dial: "+1784", example: "430 1234" },
    { iso: "SH", name: "Santa Elena", dial: "+290", example: "51234" },
    { iso: "LC", name: "Santa Lucía", dial: "+1758", example: "284 1234" },
    { iso: "ST", name: "Santo Tomé y Príncipe", dial: "+239", example: "981 2345" },
    { iso: "SN", name: "Senegal", dial: "+221", example: "70 123 45 67" },
    { iso: "RS", name: "Serbia", dial: "+381", example: "60 1234567" },
    { iso: "SC", name: "Seychelles", dial: "+248", example: "2 510 123" },
    { iso: "SL", name: "Sierra Leona", dial: "+232", example: "76 123456" },
    { iso: "SG", name: "Singapur", dial: "+65", example: "8123 4567" },
    { iso: "SX", name: "Sint Maarten", dial: "+1721", example: "520 1234" },
    { iso: "SY", name: "Siria", dial: "+963", example: "944 567 890" },
    { iso: "SO", name: "Somalia", dial: "+252", example: "7 1123456" },
    { iso: "LK", name: "Sri Lanka", dial: "+94", example: "71 234 5678" },
    { iso: "ZA", name: "Sudáfrica", dial: "+27", example: "71 123 4567" },
    { iso: "SD", name: "Sudán", dial: "+249", example: "91 123 4567" },
    { iso: "SS", name: "Sudán del Sur", dial: "+211", example: "977 123 456" },
    { iso: "SE", name: "Suecia", dial: "+46", example: "70 123 45 67" },
    { iso: "CH", name: "Suiza", dial: "+41", example: "78 123 45 67" },
    { iso: "SR", name: "Surinam", dial: "+597", example: "741 2345" },
    { iso: "TH", name: "Tailandia", dial: "+66", example: "81 234 5678" },
    { iso: "TW", name: "Taiwán", dial: "+886", example: "912 345 678" },
    { iso: "TZ", name: "Tanzania", dial: "+255", example: "621 234 567" },
    { iso: "TJ", name: "Tayikistán", dial: "+992", example: "917 12 3456" },
    { iso: "IO", name: "Territorio Británico del Océano Índico", dial: "+246", example: "380 1234" },
    { iso: "TL", name: "Timor Oriental", dial: "+670", example: "7721 2345" },
    { iso: "TG", name: "Togo", dial: "+228", example: "90 12 34 56" },
    { iso: "TK", name: "Tokelau", dial: "+690", example: "7290" },
    { iso: "TO", name: "Tonga", dial: "+676", example: "771 5123" },
    { iso: "TT", name: "Trinidad y Tobago", dial: "+1868", example: "291 1234" },
    { iso: "TN", name: "Túnez", dial: "+216", example: "20 123 456" },
    { iso: "TM", name: "Turkmenistán", dial: "+993", example: "66 123456" },
    { iso: "TR", name: "Turquía", dial: "+90", example: "501 234 56 78" },
    { iso: "TV", name: "Tuvalu", dial: "+688", example: "901234" },
    { iso: "UA", name: "Ucrania", dial: "+380", example: "50 123 4567" },
    { iso: "UG", name: "Uganda", dial: "+256", example: "712 345678" },
    { iso: "UY", name: "Uruguay", dial: "+598", example: "94 123 456" },
    { iso: "UZ", name: "Uzbekistán", dial: "+998", example: "90 123 45 67" },
    { iso: "VU", name: "Vanuatu", dial: "+678", example: "591 2345" },
    { iso: "VE", name: "Venezuela", dial: "+58", example: "412 123 4567" },
    { iso: "VN", name: "Vietnam", dial: "+84", example: "91 234 56 78" },
    { iso: "VG", name: "Islas Vírgenes Británicas", dial: "+1284", example: "300 1234" },
    { iso: "VI", name: "Islas Vírgenes de EE. UU.", dial: "+1340", example: "642 1234" },
    { iso: "WF", name: "Wallis y Futuna", dial: "+681", example: "82 12 34" },
    { iso: "YE", name: "Yemen", dial: "+967", example: "712 345 678" },
    { iso: "DJ", name: "Yibuti", dial: "+253", example: "77 12 34 56" },
    { iso: "ZM", name: "Zambia", dial: "+260", example: "95 1234567" },
    { iso: "ZW", name: "Zimbabue", dial: "+263", example: "71 234 5678" },
  ];

  function flagUrl(iso) {
    const code = (iso || "un").toLowerCase();
    // Kosovo: flagcdn usa `xk`
    return `https://flagcdn.com/w40/${code}.png`;
  }

  function flagImgHtml(iso) {
    return `<img class="phone-field__flag" src="${flagUrl(iso)}" width="20" height="15" alt="" loading="lazy" decoding="async">`;
  }

  const modeBtns = document.querySelectorAll(".plans-mode__btn");
  const panelCotizacion = document.getElementById("panel-cotizacion");
  const panelSuscripcion = document.getElementById("panel-suscripcion");
  const formatInputs = document.querySelectorAll("[data-format]");
  const billingInputs = document.querySelectorAll("[data-billing]");
  const grid = document.querySelector("[data-plans-grid]");
  const form = document.getElementById("plans-form");
  const fieldFlow = document.getElementById("field-flow");
  const fieldPlan = document.getElementById("field-plan");
  const fieldFormat = document.getElementById("field-format");
  const fieldBilling = document.getElementById("field-billing");
  const needGroup = document.getElementById("field-group-need");
  const selectionSummary = document.getElementById("form-selection-summary");
  const agenda = document.getElementById("plans-agenda");
  const agendaLock = document.getElementById("agenda-lock");
  const agendaSlot = document.getElementById("agenda-slot");
  const btnSend = document.getElementById("btn-send-form");
  const btnContinue = document.getElementById("btn-continue-agenda");
  const btnOpenForm = document.getElementById("btn-open-form");
  const formError = document.getElementById("form-error");
  const calEmbed = document.getElementById("cal-embed");
  const modal = document.getElementById("plans-modal");
  const modalDialog = modal?.querySelector(".plans-modal__dialog");
  const modalStepForm = modal?.querySelector('[data-modal-step="form"]');
  const modalStepAgenda = modal?.querySelector('[data-modal-step="agenda"]');
  const modalPlan = document.getElementById("plans-modal-plan");
  const planTierEl = modalPlan?.querySelector("[data-plan-tier]");
  const planPriceEl = modalPlan?.querySelector("[data-plan-price]");
  const planDiscountEl = modalPlan?.querySelector("[data-plan-discount]");
  const planBillingEl = modalPlan?.querySelector("[data-plan-billing]");
  const planFormatEl = modalPlan?.querySelector("[data-plan-format]");

  let currentMode = "cotizacion";
  let currentFormat = "corto";
  let currentBilling = "mensual";
  let selectedPlan = "";
  let formSent = false;
  let formSending = false;
  let calLoaded = false;
  let lastLead = { name: "", email: "" };
  let lastCodigo = "";

  function setMode(mode) {
    currentMode = mode;
    // Notion / Formspree: dos categorías → "cotizacion" | "plan"
    if (fieldFlow) fieldFlow.value = mode === "suscripcion" ? "plan" : "cotizacion";

    modeBtns.forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    const isCotizacion = mode === "cotizacion";
    panelCotizacion.hidden = !isCotizacion;
    panelSuscripcion.hidden = isCotizacion;
    panelCotizacion.classList.toggle("is-active", isCotizacion);
    panelSuscripcion.classList.toggle("is-active", !isCotizacion);

    syncNeedField(isCotizacion);

    if (isCotizacion) {
      selectedPlan = "";
      if (fieldPlan) fieldPlan.value = "";
      updateSummary();
      revealIn(panelCotizacion);
    } else {
      renderPlans();
      updateSummary();
      revealIn(panelSuscripcion);
    }
  }

  function syncNeedField(isCotizacion) {
    const showNeed = isCotizacion !== undefined ? isCotizacion : currentMode === "cotizacion";
    if (!needGroup) return;
    needGroup.hidden = !showNeed;
    needGroup.setAttribute("aria-hidden", showNeed ? "false" : "true");
    needGroup.querySelectorAll("input").forEach((input) => {
      input.disabled = !showNeed;
    });
  }

  function setFormat(format) {
    currentFormat = format;
    if (fieldFormat) fieldFormat.value = format;
    formatInputs.forEach((input) => {
      input.checked = input.value === format;
    });
    selectedPlan = "";
    if (fieldPlan) fieldPlan.value = "";
    renderPlans();
    updateSummary();
  }

  function setBilling(billing) {
    currentBilling = billing;
    if (fieldBilling) fieldBilling.value = billing;
    billingInputs.forEach((input) => {
      input.checked = input.value === billing;
    });
    renderPlans();
    updateSummary();
  }

  function formatMoney(value) {
    return String(Math.round(Number(value)));
  }

  function revealEl(el, delayMs) {
    if (!el) return;
    window.setTimeout(() => el.classList.add("is-visible"), delayMs || 0);
  }

  function revealIn(root) {
    if (!root) return;
    root.querySelectorAll(".reveal").forEach((el, i) => {
      el.classList.remove("is-visible");
      // Deja que el browser pinte el estado inicial (blur) antes de entrar
      window.requestAnimationFrame(() => {
        revealEl(el, 40 + i * 140);
      });
    });
  }

  function renderPlans() {
    if (!grid) return;
    const plans = getPlans(currentFormat);
    const perMonth = tt("plans.card.perMonth", "/ mes");
    const discountLabel = tt("plans.card.discount", "% de descuento");
    const ctaLabel = tt("plans.card.cta", "Elegir plan");
    const includesLabel = tt("plans.card.includes", "Incluye");
    const popularLabel = tt("plans.card.popular", "Más popular");
    grid.classList.toggle("plans__grid--two", plans.length === 2);
    grid.classList.toggle("plans__grid--three", plans.length >= 3);

    grid.innerHTML = plans
      .map((plan, index) => {
        const popular = plan.popular ? " is-popular" : "";
        const premium = plan.id === "premium" ? " is-premium" : "";
        const selected = plan.id === selectedPlan ? " is-selected" : "";
        const delay = index === 0 ? "" : ` reveal-delay-${Math.min(index, 3)}`;
        let priceHtml = "—";
        let discountBadge = "";
        if (plan.price) {
          if (currentBilling === "anual") {
            // Anual = 10/12 del mensual → se muestra como precio/mes con descuento
            const monthly = Number(plan.price);
            const discounted = formatMoney((monthly * 10) / 12);
            const pct = Math.round((1 - 10 / 12) * 100);
            priceHtml = `
              <span class="plan-card__price-was">$${plan.price}</span>
              <span class="plan-card__price-main">
                <span class="plan-card__price-now">$${discounted}</span><small> ${perMonth}</small>
              </span>
            `;
            discountBadge = `<span class="plan-card__discount">${pct}${discountLabel}</span>`;
          } else {
            priceHtml = `$${plan.price}<small> ${perMonth}</small>`;
          }
        }
        const blurb = plan.blurb
          ? `<p class="plan-card__blurb">${plan.blurb}</p>`
          : "";
        const popularRibbon = plan.popular
          ? `<div class="plan-card__ribbon">${popularLabel}</div>`
          : "";
        const headingExtra = discountBadge
          ? `<div class="plan-card__badges">${discountBadge}</div>`
          : "";
        const meta = plan.meta
          .map(
            (line) =>
              `<li><span class="plan-card__check" aria-hidden="true"></span><span>${line}</span></li>`
          )
          .join("");
        const callout = plan.callout
          ? `<div class="plan-card__callout" aria-label="${plan.callout.label}">
              <span class="plan-card__callout-label">${plan.callout.label}</span>
              <span class="plan-card__callout-value">${plan.callout.value}</span>
            </div>`
          : "";
        return `
          <button type="button" class="plan-card glass-minimal reveal${delay}${popular}${premium}${selected}" data-plan="${plan.id}">
            ${popularRibbon}
            <div class="plan-card__top">
              <div class="plan-card__heading">
                <p class="plan-card__tier">${plan.tier}</p>
                ${headingExtra}
              </div>
              <p class="plan-card__price">${priceHtml}</p>
              ${blurb}
              <span class="plan-card__cta">${ctaLabel}</span>
            </div>
            <div class="plan-card__features">
              <p class="plan-card__features-label">${includesLabel}</p>
              <ul class="plan-card__meta">${meta}</ul>
              ${callout}
            </div>
          </button>
        `;
      })
      .join("");

    grid.querySelectorAll(".plan-card").forEach((card) => {
      card.addEventListener("click", () => {
        selectedPlan = card.dataset.plan;
        fieldPlan.value = selectedPlan;
        grid.querySelectorAll(".plan-card").forEach((c) => {
          c.classList.toggle("is-selected", c.dataset.plan === selectedPlan);
        });
        updateSummary();
        openModal("form");
      });
    });

    revealIn(grid);
  }

  function fillPlanPanel() {
    if (!modalPlan) return;
    const billingLabel =
      currentBilling === "anual"
        ? tt("plans.billing.yearly", "Anual")
        : tt("plans.billing.monthly", "Mensual");
    const formatLabel =
      currentFormat === "corto"
        ? tt("plans.format.shortShort", "Corto")
        : tt("plans.format.longShort", "Largo");
    const perMonth = tt("plans.card.perMonth", "/ mes");
    const discountLabel = tt("plans.card.discount", "% de descuento");
    const plan = getPlans(currentFormat).find((p) => p.id === selectedPlan);

    if (planTierEl) planTierEl.textContent = plan ? plan.tier : "—";
    if (planBillingEl) planBillingEl.textContent = billingLabel;
    if (planFormatEl) planFormatEl.textContent = formatLabel;

    if (planPriceEl) {
      if (plan?.price) {
        if (currentBilling === "anual") {
          const discounted = formatMoney((Number(plan.price) * 10) / 12);
          planPriceEl.innerHTML = `
            <span class="plans-modal__plan-price-was">$${plan.price}</span>
            <span>$${discounted}<small> ${perMonth}</small></span>
          `;
        } else {
          planPriceEl.innerHTML = `$${plan.price}<small> ${perMonth}</small>`;
        }
      } else {
        planPriceEl.textContent = "—";
      }
    }

    if (planDiscountEl) {
      if (plan?.price && currentBilling === "anual") {
        const pct = Math.round((1 - 10 / 12) * 100);
        planDiscountEl.hidden = false;
        planDiscountEl.textContent = `${pct}${discountLabel}`;
      } else {
        planDiscountEl.hidden = true;
        planDiscountEl.textContent = "";
      }
    }
  }

  function showPlanPanel() {
    if (!modal || !modalPlan) return;
    fillPlanPanel();
    modalPlan.hidden = false;
    modalPlan.setAttribute("aria-hidden", "false");
    modalPlan.classList.remove("is-leaving");
    window.requestAnimationFrame(() => {
      modal.classList.add("is-split");
    });
  }

  function hidePlanPanel(options = {}) {
    if (!modal || !modalPlan) return;
    const animate = options.animate !== false;
    if (!modal.classList.contains("is-split") && modalPlan.hidden) return;

    if (!animate) {
      modal.classList.remove("is-split");
      modalPlan.classList.remove("is-leaving");
      modalPlan.hidden = true;
      modalPlan.setAttribute("aria-hidden", "true");
      return;
    }

    modalPlan.classList.add("is-leaving");
    modal.classList.remove("is-split");
    window.setTimeout(() => {
      modalPlan.hidden = true;
      modalPlan.classList.remove("is-leaving");
      modalPlan.setAttribute("aria-hidden", "true");
    }, 720);
  }

  function updateSummary() {
    if (!selectionSummary) return;
    if (currentMode === "suscripcion") {
      // En suscripción el resumen vive en el panel izquierdo del popup
      selectionSummary.hidden = true;
      fillPlanPanel();
      return;
    }
    if (currentMode === "cotizacion") {
      const need = form?.querySelector('input[name="need"]:checked')?.value || "corto";
      const needLabel =
        need === "largo"
          ? tt("plans.format.long", "Contenido largo")
          : need === "ambos"
            ? tt("plans.format.both", "Ambos")
            : tt("plans.format.short", "Contenido corto");
      selectionSummary.hidden = false;
      selectionSummary.textContent = tt("plans.summary.quote", "Cotización · {need}").replace(
        "{need}",
        needLabel
      );
      return;
    }
    selectionSummary.hidden = true;
  }

  let modalCloseTimer = 0;
  let modalStepTimer = 0;

  function resetReveal(el) {
    if (!el) return;
    el.classList.remove("is-visible");
    el.querySelectorAll(".section-title__eyebrow, .section-title__line").forEach((node) => {
      node.style.transition = "none";
      void node.offsetWidth;
      node.style.transition = "";
    });
  }

  function playStepReveal(stepRoot) {
    if (!stepRoot) return;
    const title = stepRoot.querySelector(".plans-modal__title-block.reveal");
    const body = stepRoot.querySelector(".plans-form, .plans-agenda");
    resetReveal(title);
    if (body) {
      body.classList.remove("is-visible");
      body.classList.add("reveal");
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (title) revealEl(title, 40);
        if (body) revealEl(body, 160);
      });
    });
  }

  function setModalStep(step, options = {}) {
    const animate = Boolean(options.animate);
    const skipReveal = Boolean(options.skipReveal);
    const showForm = step === "form";
    const incoming = showForm ? modalStepForm : modalStepAgenda;
    const outgoing = showForm ? modalStepAgenda : modalStepForm;

    window.clearTimeout(modalStepTimer);

    if (modalDialog) {
      modalDialog.setAttribute(
        "aria-labelledby",
        showForm ? "plans-modal-title" : "plans-modal-agenda-title"
      );
      modalDialog.scrollTop = 0;
    }

    if (!animate || !outgoing || outgoing.hidden || !incoming) {
      if (modalStepForm) {
        modalStepForm.hidden = !showForm;
        modalStepForm.classList.toggle("is-active", showForm);
        modalStepForm.classList.remove("is-leaving");
      }
      if (modalStepAgenda) {
        modalStepAgenda.hidden = showForm;
        modalStepAgenda.classList.toggle("is-active", !showForm);
        modalStepAgenda.classList.remove("is-leaving");
      }
      if (!skipReveal) playStepReveal(incoming);
      return incoming;
    }

    outgoing.classList.remove("is-active");
    outgoing.classList.add("is-leaving");
    incoming.hidden = false;
    incoming.classList.remove("is-leaving", "is-active");
    void incoming.offsetWidth;
    incoming.classList.add("is-active");
    if (!skipReveal) playStepReveal(incoming);

    modalStepTimer = window.setTimeout(() => {
      outgoing.hidden = true;
      outgoing.classList.remove("is-leaving");
    }, 420);

    return incoming;
  }

  function openModal(step) {
    if (!modal) return;
    const nextStep = step || "form";
    const alreadyOpen = modal.classList.contains("is-open") && !modal.hidden;
    const usePlanSplit = nextStep === "form" && currentMode === "suscripcion" && Boolean(selectedPlan);

    window.clearTimeout(modalCloseTimer);
    syncNeedField();
    updateSummary();
    document.body.classList.add("plans-modal-open");
    modal.hidden = false;
    modal.classList.toggle("is-agenda", nextStep === "agenda");
    preloadCal();

    if (nextStep === "agenda") {
      hidePlanPanel({ animate: alreadyOpen });
    } else if (usePlanSplit) {
      showPlanPanel();
    } else {
      hidePlanPanel({ animate: false });
    }

    if (alreadyOpen) {
      setModalStep(nextStep, { animate: true });
    } else {
      modal.classList.remove("is-open");
      const incoming = setModalStep(nextStep, { animate: false, skipReveal: true });
      resetReveal(incoming?.querySelector(".plans-modal__title-block.reveal"));
      const body = incoming?.querySelector(".plans-form, .plans-agenda");
      if (body) {
        body.classList.add("reveal");
        body.classList.remove("is-visible");
      }
      void modal.offsetWidth;
      window.requestAnimationFrame(() => {
        modal.classList.add("is-open");
        playStepReveal(incoming);
      });
    }

    window.setTimeout(() => {
      if (nextStep === "agenda") {
        modalDialog?.focus({ preventScroll: true });
        return;
      }
      const focusable = form?.querySelector(
        "input:not([type='hidden']):not([disabled]), button:not([disabled])"
      );
      focusable?.focus({ preventScroll: true });
    }, 80);
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.classList.remove("is-open");
    modal.classList.remove("is-agenda");
    modal.classList.remove("is-booked");
    calEmbed?.classList.remove("is-booked");
    hidePlanPanel({ animate: true });
    document.body.classList.remove("plans-modal-open");
    window.clearTimeout(modalCloseTimer);
    modalCloseTimer = window.setTimeout(() => {
      modal.hidden = true;
      hidePlanPanel({ animate: false });
      setModalStep("form", { animate: false });
    }, 700);
  }

  function setFormError(message) {
    if (!formError) return;
    if (!message) {
      formError.hidden = true;
      formError.textContent = "";
      return;
    }
    formError.hidden = false;
    formError.textContent = message;
  }

  function setSendingUI(isSending) {
    formSending = isSending;
    btnSend?.classList.toggle("is-sending", isSending);
    btnSend?.toggleAttribute("disabled", isSending);
    btnContinue?.toggleAttribute("disabled", isSending);
    const loading = btnSend?.querySelector(".plans-form__send-loading");
    if (loading) loading.hidden = !isSending;
  }

  function collectPayload() {
    const phoneRoot = form?.querySelector("[data-phone-field]");
    if (phoneRoot) syncPhoneFull(phoneRoot);

    const name = (form?.querySelector('[name="name"]')?.value || "").trim();
    const email = (form?.querySelector('[name="email"]')?.value || "").trim();
    const phone = (form?.querySelector('[name="phone"]')?.value || "").trim();
    const phoneCountry = form?.querySelector('[name="phone_country"]')?.value || "";
    const phoneCode = form?.querySelector('[name="phone_code"]')?.value || "";
    const flow = fieldFlow?.value || (currentMode === "suscripcion" ? "plan" : "cotizacion");

    const payload = {
      name,
      email,
      phone,
      phone_country: phoneCountry,
      phone_code: phoneCode,
      flow,
      origen: "Web Planes",
      _subject:
        flow === "plan"
          ? `Plan Visual Shift — ${selectedPlan || "sin plan"}`
          : "Cotización Visual Shift",
    };

    if (flow === "cotizacion") {
      payload.need = form?.querySelector('input[name="need"]:checked')?.value || "corto";
    } else {
      // Suscripción: Qué busco = corto|largo (misma prop Notion; sin Formato duplicado)
      payload.format = fieldFormat?.value || currentFormat;
      payload.need = payload.format;
      payload.billing = fieldBilling?.value || currentBilling;
      payload.plan = fieldPlan?.value || selectedPlan;
    }

    return payload;
  }

  async function submitToFormspree(payload) {
    const res = await fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      let detail = "";
      let emailInvalid = false;
      try {
        const data = await res.json();
        detail = data?.error || data?.message || "";
        emailInvalid = Array.isArray(data?.errors)
          ? data.errors.some((e) => e?.field === "email" || e?.code === "TYPE_EMAIL")
          : false;
      } catch (_) {
        /* ignore */
      }
      const err = new Error(detail || `Formspree ${res.status}`);
      err.code = emailInvalid ? "EMAIL_INVALID" : "FORMSPREE";
      throw err;
    }
    return res;
  }

  function submitToNotionWorker(payload) {
    if (!NOTION_WORKER_URL) return;
    // Fire-and-forget: no frena el UI ni el paso a agenda
    fetch(NOTION_WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch((err) => console.warn("[planes] Notion worker:", err));
  }

  async function reserveReunionCodigo(email) {
    if (!NOTION_WORKER_URL || !email) return "";
    try {
      const res = await fetch(NOTION_WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ action: "reserve-codigo", email }),
      });
      if (!res.ok) return "";
      const data = await res.json();
      lastCodigo = data?.codigo || "";
      return lastCodigo;
    } catch (err) {
      console.warn("[planes] reserve codigo:", err);
      return "";
    }
  }

  function notifyNotionBooking(data) {
    if (!NOTION_WORKER_URL) return;
    const email = (data?.email || lastLead.email || "").trim();
    if (!email) return;
    fetch(NOTION_WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        action: "booking",
        email,
        name: lastLead.name || undefined,
        attendeeName: lastLead.name || data?.title || undefined,
        startTime: data?.startTime,
        endTime: data?.endTime,
        videoCallUrl: data?.videoCallUrl,
        title: data?.title,
        uid: data?.uid,
        status: data?.status,
        codigo: lastCodigo || undefined,
      }),
      keepalive: true,
    }).catch((err) => console.warn("[planes] Notion booking:", err));
  }

  let bookingHandled = false;

  function onBookingSuccessful(detail) {
    // Cal dispara bookingSuccessful + bookingSuccessfulV2; un solo Schedule/Notion
    if (bookingHandled) return;
    bookingHandled = true;
    const data = detail?.data || detail || {};
    modal?.classList.add("is-booked");
    calEmbed?.classList.add("is-booked");
    // Quitar clip del brand nativo: la confirmación necesita el borde redondo abajo
    const mask = calEmbed?.querySelector(".plans-agenda__brand-mask");
    if (mask) mask.hidden = true;
    const credit =
      document.getElementById("agenda-credit") ||
      document.querySelector(".plans-agenda__credit");
    if (credit) {
      credit.classList.add("is-below");
      // Sacarlo del clip del embed (confirmación booked)
      const slot = document.getElementById("agenda-slot") || calEmbed?.parentElement;
      if (slot && credit.parentElement !== slot) slot.appendChild(credit);
    }
    document.querySelectorAll(".plans-agenda__credit").forEach((el, i) => {
      if (i > 0) el.remove();
    });
    notifyNotionBooking({
      ...data,
      email: lastLead.email,
    });
    window.VisualShiftPixel?.trackSchedule?.({
      content_name: "Reunion Visual Shift",
      content_category: lastLead?.email ? "booking" : "booking_unknown",
    });
  }

  function bindCalBookingEvents() {
    if (!window.Cal || window.Cal.__vsBookingBound) return;
    try {
      window.Cal("on", {
        action: "bookingSuccessfulV2",
        callback: (e) => onBookingSuccessful(e?.detail || {}),
      });
      window.Cal("on", {
        action: "bookingSuccessful",
        callback: (e) => onBookingSuccessful(e?.detail || {}),
      });
      window.Cal.__vsBookingBound = true;
    } catch (err) {
      console.warn("[planes] Cal on booking:", err);
    }
  }

  async function submitLead({ goAgenda }) {
    if (formSending) return false;
    if (formSent) {
      if (goAgenda) unlockAgenda();
      return true;
    }
    if (!validateForm()) return false;

    const payload = collectPayload();
    lastLead = { name: payload.name, email: payload.email };
    setFormError("");
    setSendingUI(true);
    preloadCal();

    try {
      // Formspree + Notion en paralelo; Notion no bloquea el éxito del form
      const formspreePromise = submitToFormspree(payload);
      submitToNotionWorker(payload);
      await formspreePromise;
      markFormSent();
      window.VisualShiftPixel?.trackLead?.({
        content_name: "Trabaja con nosotros",
        content_category: payload.flow === "plan" ? "Plan" : "Cotizacion",
        status: goAgenda ? "agenda" : "solo_form",
      });
      if (goAgenda) unlockAgenda();
      return true;
    } catch (err) {
      console.error("[planes] Formspree:", err);
      if (err?.code === "EMAIL_INVALID") {
        setFormError(
          tt("plans.form.emailInvalid", "Ingresa un email válido (ej. nombre@gmail.com).")
        );
      } else {
        setFormError(tt("plans.form.error", "No se pudo enviar. Inténtalo de nuevo en unos momentos."));
      }
      return false;
    } finally {
      setSendingUI(false);
    }
  }

  function ensureCalBoot() {
    if (typeof window.Cal === "function" && window.Cal.__vsBooted) return;

    (function (C, A, L) {
      let p = function (a, ar) {
        a.q.push(ar);
      };
      let d = C.document;
      C.Cal =
        C.Cal ||
        function () {
          let cal = C.Cal;
          let ar = arguments;
          if (!cal.loaded) {
            cal.ns = {};
            cal.q = cal.q || [];
            d.head.appendChild(d.createElement("script")).src = A;
            cal.loaded = true;
          }
          if (ar[0] === L) {
            const api = function () {
              p(api, arguments);
            };
            const namespace = ar[1];
            api.q = api.q || [];
            if (typeof namespace === "string") {
              cal.ns[namespace] = cal.ns[namespace] || api;
              p(cal.ns[namespace], ar);
              p(cal, ["initNamespace", namespace]);
            } else p(cal, ar);
            return;
          }
          p(cal, ar);
        };
    })(window, "https://app.cal.com/embed/embed.js", "init");

    const script = document.querySelector('script[src="https://app.cal.com/embed/embed.js"]');
    if (script) script.setAttribute("data-cal-embed", "1");
    window.Cal("init", { origin: "https://cal.com" });
    window.Cal.__vsBooted = true;
  }

  function preloadCal() {
    ensureCalBoot();
  }

  function ensureBrandMask() {
    if (!calEmbed) return;
    if (!calEmbed.querySelector(".plans-agenda__brand-mask")) {
      const mask = document.createElement("div");
      mask.className = "plans-agenda__brand-mask";
      mask.setAttribute("aria-hidden", "true");
      calEmbed.appendChild(mask);
    }
    // Un solo crédito, dentro del embed (overlay sobre la máscara — sin hueco)
    let credit = document.getElementById("agenda-credit");
    if (!credit) {
      credit = document.createElement("p");
      credit.id = "agenda-credit";
      credit.className = "plans-agenda__credit";
      credit.innerHTML =
        '<span data-i18n="plans.agenda.credit">' +
        tt("plans.agenda.credit", "Esta agenda se realizó con") +
        '</span> <a class="plans-agenda__credit-brand" href="https://cal.com" target="_blank" rel="noopener noreferrer">Cal.com</a>';
    }
    credit.classList.remove("is-below");
    calEmbed.appendChild(credit);
    document.querySelectorAll(".plans-agenda__credit").forEach((el) => {
      if (el !== credit) el.remove();
    });
  }

  function showCalLoading() {
    if (!calEmbed) return;
    calEmbed.innerHTML =
      '<div class="plans-agenda__loading" role="status">' +
      '<span class="plans-agenda__spinner" aria-hidden="true"></span>' +
      '<span>' +
      tt("plans.agenda.loading", "Cargando agenda…") +
      "</span></div>";
    ensureBrandMask();
  }

  function mountCalInline(name, email, codigo) {
    const mount = document.createElement("div");
    mount.id = "cal-embed-inner";
    mount.className = "plans-agenda__cal-mount";
    calEmbed.innerHTML = "";
    calEmbed.appendChild(mount);
    ensureBrandMask();

    // Prefill "Código de reunión" (slug codigo / codigo-de-reunion)
    window.Cal("inline", {
      elementOrSelector: "#cal-embed-inner",
      calLink: CAL_LINK,
      config: {
        layout: CAL_LAYOUT,
        theme: "dark",
        ...(name ? { name } : {}),
        ...(email ? { email } : {}),
        ...(codigo
          ? {
              codigo: codigo, // slug confirmado en Cal
              notes: codigo,
            }
          : {}),
      },
    });
    window.Cal("ui", {
      theme: "dark",
      layout: CAL_LAYOUT,
      hideEventTypeDetails: false,
      hideBranding: true,
      styles: { branding: { brandColor: "#2e8add" } },
    });
    bindCalBookingEvents();
    calLoaded = true;
  }

  function mountCalIframe(name, email, codigo) {
    const iframe = document.createElement("iframe");
    const params = new URLSearchParams({
      embed: "true",
      theme: "dark",
      layout: CAL_LAYOUT,
    });
    if (name) params.set("name", name);
    if (email) params.set("email", email);
    if (codigo) {
      params.set("codigo", codigo);
      params.set("codigo-de-reunion", codigo);
      params.set("notes", codigo);
    }
    iframe.src = `https://cal.com/${CAL_LINK}?${params.toString()}`;
    iframe.title = "Cal.com";
    iframe.loading = "eager";
    iframe.className = "plans-agenda__iframe";
    calEmbed.innerHTML = "";
    calEmbed.appendChild(iframe);
    ensureBrandMask();
    calLoaded = true;
  }

  async function loadCalEmbed() {
    if (!calEmbed) return;
    const name = lastLead.name || "";
    const email = lastLead.email || "";
    ensureCalBoot();
    showCalLoading();

    const codigo = (await reserveReunionCodigo(email)) || lastCodigo;

    const run = () => {
      try {
        mountCalInline(name, email, codigo);
      } catch (err) {
        console.error("[planes] Cal embed:", err);
        mountCalIframe(name, email, codigo);
      }
    };

    if (window.Cal?.loaded) {
      run();
      return;
    }

    let tries = 0;
    const wait = window.setInterval(() => {
      tries += 1;
      if (window.Cal?.loaded || tries > 25) {
        window.clearInterval(wait);
        run();
      }
    }, 80);
  }

  function unlockAgenda() {
    agenda?.classList.add("is-ready");
    agenda?.removeAttribute("aria-disabled");
    if (agendaLock) agendaLock.hidden = true;
    if (agendaSlot) agendaSlot.hidden = false;
    // Primero ancho agenda (sin animar), después el step — evita el salto de formato
    if (modal) modal.classList.add("is-agenda");
    window.requestAnimationFrame(() => {
      openModal("agenda");
      window.setTimeout(() => loadCalEmbed(), 40);
    });
  }

  function syncPhoneFull(root) {
    const code = root.querySelector("[data-phone-code]")?.value || "";
    const local = (root.querySelector(".phone-field__number")?.value || "").replace(/\s+/g, "");
    const full = root.querySelector("[data-phone-full]");
    if (full) full.value = local ? `${code}${local}` : "";
  }

  function initPhoneField(root) {
    if (!root) return;

    const trigger = root.querySelector(".phone-field__trigger");
    const menu = root.querySelector(".phone-field__menu");
    const list = root.querySelector("[data-phone-list]");
    const search = root.querySelector(".phone-field__search");
    const flagEl = root.querySelector("[data-phone-flag]");
    const dialEl = root.querySelector("[data-phone-dial]");
    const isoInput = root.querySelector("[data-phone-iso]");
    const codeInput = root.querySelector("[data-phone-code]");
    const numberInput = root.querySelector(".phone-field__number");

    let selectedIso = isoInput?.value || "AR";

    function setCountry(country) {
      if (!country) return;
      selectedIso = country.iso;
      if (flagEl) {
        flagEl.src = flagUrl(country.iso);
        flagEl.alt = "";
      }
      if (dialEl) dialEl.textContent = country.dial;
      if (isoInput) isoInput.value = country.iso;
      if (codeInput) codeInput.value = country.dial;
      if (numberInput) numberInput.placeholder = country.example || "";
      syncPhoneFull(root);
      renderList(search?.value || "");
    }

    function renderList(query) {
      if (!list) return;
      const q = (query || "").trim().toLowerCase();
      const filtered = COUNTRIES.filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.dial.includes(q) ||
          c.iso.toLowerCase().includes(q)
        );
      });

      list.innerHTML = filtered
        .map((c) => {
          const active = c.iso === selectedIso ? " is-active" : "";
          return `
            <button type="button" class="phone-field__option${active}" role="option" data-iso="${c.iso}" aria-selected="${c.iso === selectedIso}">
              ${flagImgHtml(c.iso)}
              <span class="phone-field__option-name">${c.name}</span>
              <span class="phone-field__option-dial">${c.dial}</span>
            </button>
          `;
        })
        .join("");

      list.querySelectorAll(".phone-field__option").forEach((btn) => {
        btn.addEventListener("click", () => {
          const country = COUNTRIES.find((c) => c.iso === btn.dataset.iso);
          setCountry(country);
          closeMenu();
          numberInput?.focus();
        });
      });
    }

    function openMenu() {
      if (!menu || !trigger) return;
      menu.hidden = false;
      root.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      renderList(search?.value || "");
      window.setTimeout(() => search?.focus(), 40);
    }

    function closeMenu() {
      if (!menu || !trigger) return;
      menu.hidden = true;
      root.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      if (search) search.value = "";
    }

    trigger?.addEventListener("click", (event) => {
      event.preventDefault();
      if (menu?.hidden) openMenu();
      else closeMenu();
    });

    search?.addEventListener("input", () => renderList(search.value));
    search?.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        trigger?.focus();
      }
    });

    numberInput?.addEventListener("input", () => syncPhoneFull(root));

    document.addEventListener("click", (event) => {
      if (!root.contains(event.target)) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && root.classList.contains("is-open")) {
        closeMenu();
      }
    });

    const initial = COUNTRIES.find((c) => c.iso === selectedIso) || COUNTRIES.find((c) => c.iso === "AR");
    setCountry(initial);
  }

  function isRealEmail(value) {
    // Más estricto que el HTML5: Formspree rechaza cosas tipo x@m.c
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(String(value || "").trim());
  }

  function validateForm() {
    if (!form) return false;

    if (currentMode === "suscripcion" && !selectedPlan) {
      selectionSummary.hidden = false;
      selectionSummary.textContent = tt(
        "plans.summary.pickPlan",
        "Elige un plan Standard, Gold o Premium antes de continuar."
      );
      closeModal();
      panelSuscripcion?.scrollIntoView({ behavior: "smooth", block: "start" });
      return false;
    }

    const required = form.querySelectorAll("input[required]:not([disabled])");
    for (const input of required) {
      if (!input.value.trim()) {
        input.focus();
        input.reportValidity?.();
        return false;
      }
      if (input.type === "email") {
        const email = input.value.trim();
        if ((input.validity && !input.validity.valid) || !isRealEmail(email)) {
          setFormError(
            tt("plans.form.emailInvalid", "Ingresa un email válido (ej. nombre@gmail.com).")
          );
          input.focus();
          input.reportValidity?.();
          return false;
        }
      }
    }

    setFormError("");
    const phoneRoot = form.querySelector("[data-phone-field]");
    if (phoneRoot) syncPhoneFull(phoneRoot);

    return true;
  }

  function markFormSent() {
    formSent = true;
    btnSend?.classList.add("is-sent");
    if (btnSend) {
      btnSend.setAttribute("aria-label", tt("plans.form.sent", "Enviado"));
    }
  }

  function applyPlansLang() {
    if (currentMode === "suscripcion") renderPlans();
    updateSummary();
    fillPlanPanel();
  }

  btnOpenForm?.addEventListener("click", () => openModal("form"));

  modal?.querySelectorAll("[data-modal-close]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.dataset.mode));
  });

  formatInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) setFormat(input.value);
    });
  });

  billingInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) setBilling(input.value);
    });
  });

  form?.querySelectorAll('input[name="need"]').forEach((input) => {
    input.addEventListener("change", updateSummary);
  });

  btnSend?.addEventListener("click", () => {
    submitLead({ goAgenda: false });
  });

  btnContinue?.addEventListener("click", () => {
    submitLead({ goAgenda: true });
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    submitLead({ goAgenda: true });
  });

  document.querySelectorAll("[data-phone-field]").forEach(initPhoneField);

  setMode("cotizacion");
  updateSummary();
  // Prefetch Cal + warm Formspree DNS mientras navegan la página
  preloadCal();
  try {
    const warm = document.createElement("link");
    warm.rel = "preconnect";
    warm.href = "https://formspree.io";
    warm.crossOrigin = "anonymous";
    document.head.appendChild(warm);
  } catch (_) {
    /* ignore */
  }

  const bootReveal = () => {
    const sequence = [
      document.querySelector(".plans > .section-title.reveal"),
      document.querySelector(".plans__lead.reveal"),
      document.querySelector(".plans-mode.reveal"),
      document.querySelector(".quote-block.reveal"),
    ].filter(Boolean);

    sequence.forEach((el, i) => {
      el.classList.remove("is-visible");
      revealEl(el, 120 + i * 140);
    });
  };

  /* FAQ: una abierta a la vez */
  const faqList = document.querySelector("[data-faq-list]");
  if (faqList) {
    faqList.addEventListener("toggle", (e) => {
      const item = e.target;
      if (!(item instanceof HTMLDetailsElement) || !item.open) return;
      faqList.querySelectorAll("details.plans-faq__item[open]").forEach((other) => {
        if (other !== item) other.open = false;
      });
    }, true);
  }

  requestAnimationFrame(() => requestAnimationFrame(bootReveal));
  window.addEventListener("pageshow", bootReveal, { once: true });
  window.addEventListener("vs:lang", applyPlansLang);

  // Meta: landing de conversión (ads → Trabaja con nosotros)
  window.VisualShiftPixel?.trackViewContent?.({
    content_name: "Trabaja con nosotros",
    content_category: "trabaja-con-nosotros",
    content_type: "product",
  });
})();
