export const AGE_GROUPS = [
  { id: 'puppy-small', label: 'Cachorro chico', hint: '2 a 6 meses. Sesiones ultra cortas, cero perfeccionismo.' },
  { id: 'puppy-teen', label: 'Cachorro/adolescente', hint: '7 a 18 meses. Mucha energía, mucha repetición amable.' },
  { id: 'adult', label: 'Adulto', hint: 'Más de 18 meses. Progreso estable y criterios claros.' },
  { id: 'senior', label: 'Senior', hint: 'Mayor. Cuidar articulaciones, fatiga y comodidad.' },
];

export const SIZE_OPTIONS = ['Mini', 'Chico', 'Mediano', 'Grande', 'Gigante'];
export const REPETITIONS_PER_SESSION = 10;

export const trainingWorlds = [
  {
    id: 'world-1',
    title: 'Arco 1: Despertar del Clicker',
    subtitle: 'Fundamentos, foco y primeros criterios',
    emoji: '⚡🐶',
    color: '#8B5CF6',
    minScoreToUnlockNext: 70,
    animeRank: 'Rango E → D',
    lessons: [
      {
        id: 'w1-kit',
        title: 'Inventario del Héroe Perruno',
        shortTitle: 'Kit inicial',
        type: 'session',
        difficulty: 'tutorial',
        repetitions: REPETITIONS_PER_SESSION,
        goal: 'Preparar lugar, premios y señal marcadora antes de entrenar.',
        setup: 'Lugar tranquilo y familiar, sin perros, personas ni ruidos fuertes. Ideal: cocina, cuarto, terraza o patio tranquilo.',
        equipment: ['Premios pequeños tipo arveja', 'Bolsa o riñonera', 'Clicker real o palabra corta', 'Agua cerca', 'Collar normal si necesitás controlarlo'],
        steps: [
          'Elegí una señal marcadora: clicker, click con la lengua, “sí” u “ok”.',
          'Prepará premios muy chicos, blandos y fáciles de tragar.',
          'Guardá premios fuera de la vista cuando no estés guiando.',
          'Entrená antes de comer o varias horas después.',
          'Terminá mientras todavía tiene ganas: la app prefiere poco y bueno.'
        ],
        commonMistakes: [
          'Entrenar en la calle el primer día.',
          'Usar premios enormes y cortar el ritmo.',
          'Repetir órdenes muchas veces cuando todavía no entiende.',
          'Seguir entrenando si está cansado, enfermo o con mucho calor.'
        ],
        coachTip: 'Modo anime: antes de farmear XP, prepará el inventario. Sin premios chicos no hay combo.'
      },
      {
        id: 'w1-clicker-load',
        title: 'Cargar el Clicker',
        shortTitle: 'Clicker',
        type: 'session',
        difficulty: 'fácil',
        repetitions: REPETITIONS_PER_SESSION,
        goal: 'Que tu perro asocie la señal “click/sí/ok” con algo agradable.',
        setup: 'Lugar tranquilo. El perro no tiene que hacer nada especial: solo escuchar la señal y recibir premio.',
        equipment: ['Clicker o palabra marcadora', '10 a 15 premios chicos'],
        steps: [
          'Hacé click o decí tu palabra marcadora una sola vez.',
          'Dale un premio inmediatamente.',
          'Esperá a que lo trague.',
          'Repetí el ciclo 10 veces en esta sesión.',
          'No uses la señal fuera de sesiones por ahora.'
        ],
        commonMistakes: [
          'Hacer click varias veces por un solo premio.',
          'Tardar mucho entre click y premio.',
          'Hacer sonar el clicker cerca del oído.',
          'Pedir sentado, quieto o cualquier conducta: esta misión es solo asociación.'
        ],
        coachTip: 'El clicker es como la cámara de un anime: congela el momento exacto en que hizo algo bien.'
      },
      {
        id: 'w1-attention-1',
        title: 'Prestar Atención I: Ignorar la Recompensa',
        shortTitle: 'Atención I',
        type: 'session',
        difficulty: 'fácil',
        repetitions: REPETITIONS_PER_SESSION,
        goal: 'Que deje de mirar la mano con comida y te mire a vos.',
        setup: 'Frente a tu perro, con un premio en la mano. Todavía no uses orden verbal.',
        equipment: ['Premios chicos', 'Clicker o palabra marcadora'],
        steps: [
          'Acercá el premio a su nariz para captar atención, sin dejar que lo tome.',
          'Extendé el brazo y esperá. Puede saltar, mirar la mano o insistir.',
          'Ignorá esos intentos sin retarlo.',
          'Apenas mire cualquier parte de tu cuerpo que no sea la mano del premio, marcá con click/sí.',
          'Dale el premio y repetí hasta completar 10 repeticiones.'
        ],
        commonMistakes: [
          'Decir “mírame” demasiado pronto.',
          'Premiar cuando sigue mirando la comida.',
          'Mover la mano para ayudarlo todo el tiempo.',
          'Retarlo por saltar o ladrar; en este criterio simplemente se ignora.'
        ],
        coachTip: 'Primer duelo: comida vs vínculo. Ganás cuando descubre que mirarte desbloquea recompensa.'
      },
      {
        id: 'w1-attention-2',
        title: 'Prestar Atención II: Mirarte a la Cara',
        shortTitle: 'Atención II',
        type: 'session',
        difficulty: 'fácil',
        repetitions: REPETITIONS_PER_SESSION,
        goal: 'Subir el criterio: ahora solo cuenta si mira tu cara.',
        setup: 'Mismo ejercicio anterior, pero el click llega solo cuando mira tu cara.',
        equipment: ['Premios chicos', 'Clicker o palabra marcadora'],
        steps: [
          'Presentá el premio y extendé el brazo.',
          'Esperá sin repetir órdenes.',
          'Marcá solamente cuando mire tu cara.',
          'Premiá rápido después del marcador.',
          'Registrá cada repetición con 1 a 5 estrellas.'
        ],
        commonMistakes: [
          'Aceptar miradas al pecho o al brazo cuando ya estás en este criterio.',
          'Avanzar si todavía no llega a 7/10 aprox.',
          'Hacer sesiones eternas.'
        ],
        coachTip: 'El perro está subiendo de rango: ya no alcanza con mirar al trainer, ahora apunta al rostro.'
      },
      {
        id: 'w1-attention-3',
        title: 'Prestar Atención III: Contacto Visual',
        shortTitle: 'Atención III',
        type: 'session',
        difficulty: 'media',
        repetitions: REPETITIONS_PER_SESSION,
        goal: 'Que mire tus ojos por un instante antes del click.',
        setup: 'Sin orden verbal todavía. La dificultad es precisión, no duración.',
        equipment: ['Premios chicos', 'Clicker o palabra marcadora'],
        steps: [
          'Repetí la mecánica del brazo extendido.',
          'Esperá contacto visual aunque sea muy breve.',
          'Marcá justo cuando cruza mirada con vos.',
          'Premiá sin exigir que mantenga la mirada después del click.',
          'Si se frustra, bajá al criterio anterior.'
        ],
        commonMistakes: [
          'Exigir varios segundos de mirada en esta etapa.',
          'Marcar tarde, cuando ya dejó de mirarte.',
          'Confundir contacto visual con obediencia perfecta.'
        ],
        coachTip: 'Ataque especial desbloqueado: mirada ninja. Un microsegundo bien marcado vale oro.'
      },
      {
        id: 'w1-attention-4-6',
        title: 'Prestar Atención IV: Bajar la Recompensa',
        shortTitle: 'Atención IV',
        type: 'session',
        difficulty: 'media',
        repetitions: REPETITIONS_PER_SESSION,
        goal: 'Que mantenga contacto visual aunque la mano con premio baje gradualmente.',
        setup: 'Empezá con la mano algo más baja que antes. En próximas sesiones bajala hasta el costado del cuerpo.',
        equipment: ['Premios chicos', 'Clicker o palabra marcadora'],
        steps: [
          'Bajá un poco la mano con el premio.',
          'Esperá que mire tus ojos, no la mano.',
          'Marcá y premiá.',
          'Si logra buen puntaje, la próxima sesión bajá un poco más.',
          'El objetivo final es que te mire con la mano en posición normal al costado.'
        ],
        commonMistakes: [
          'Bajar la mano de golpe.',
          'Premiar cuando alterna mirada mano-cara sin llegar a ojos.',
          'Hacer demasiados cambios de criterio en una sola sesión.'
        ],
        coachTip: 'Esta es la saga del autocontrol. La comida baja, el foco sube.'
      },
      {
        id: 'w1-attention-7',
        title: 'Prestar Atención V: Orden “Mírame”',
        shortTitle: 'Mírame',
        type: 'session',
        difficulty: 'media',
        repetitions: REPETITIONS_PER_SESSION,
        goal: 'Introducir la orden verbal antes de que mire.',
        setup: 'Usá la palabra “mírame” o la que elijas, siempre antes de la conducta.',
        equipment: ['Premios chicos', 'Clicker o palabra marcadora'],
        steps: [
          'Decí “mírame” una sola vez antes de que te mire.',
          'Esperá el contacto visual.',
          'Marcá con click/sí justo al mirar.',
          'Premiá rápido.',
          'Si no responde, no repitas en loop: facilitá bajando el criterio.'
        ],
        commonMistakes: [
          'Decir la orden después de que ya miró.',
          'Repetir “mírame, mírame, mírame”.',
          'Premiar si mira la comida en vez de los ojos.'
        ],
        coachTip: 'Nombre del hechizo: MÍRAME. Se lanza antes de la conducta, no después.'
      },
      {
        id: 'w1-boss-focus',
        title: 'Boss Fight: Foco en Modo Vida Real',
        shortTitle: 'Boss Foco',
        type: 'session',
        difficulty: 'boss',
        repetitions: REPETITIONS_PER_SESSION,
        goal: 'Probar el foco con una distracción mínima y controlada.',
        setup: 'Mismo lugar tranquilo, pero con una distracción leve: un juguete quieto lejos o una persona sentada sin interactuar.',
        equipment: ['Premios de mayor valor', 'Clicker o palabra marcadora', 'Distracción suave'],
        steps: [
          'Prepará una distracción muy fácil, no un caos.',
          'Pedí “mírame” una vez.',
          'Marcá el contacto visual.',
          'Premiá con algo muy valioso.',
          'Si baja de 70%, volvé al criterio anterior sin distracción.'
        ],
        commonMistakes: [
          'Ir directo a la calle o al parque.',
          'Usar una distracción demasiado fuerte.',
          'Enojarse si falla: el boss se farmea, no se gana a los golpes.'
        ],
        coachTip: 'Boss de tutorial. No hace falta oneshotearlo: con 70% pasa de arco, con 80% queda modo pro.'
      }
    ]
  },
  {
    id: 'world-2',
    title: 'Arco 2: Posiciones Básicas',
    subtitle: 'Sienta, échate, descanso y en pie',
    emoji: '🪑🐕',
    color: '#10B981',
    minScoreToUnlockNext: 70,
    animeRank: 'Rango D → C',
    lessons: [
      {
        id: 'w2-sit-1',
        title: 'Sienta I: Guiado con recompensa',
        shortTitle: 'Sienta I',
        type: 'session',
        difficulty: 'fácil',
        repetitions: REPETITIONS_PER_SESSION,
        goal: 'Que se siente siguiendo la recompensa.',
        setup: 'Vista previa para el próximo arco.',
        equipment: ['Premios chicos'],
        steps: ['Atraer atención con premio.', 'Retroceder uno o dos pasos.', 'Llevar premio hacia tu hombro.', 'Marcar cuando se siente.', 'Premiar.'],
        commonMistakes: ['Decir la orden antes de que entienda.', 'Empujar la cola o forzar físicamente.'],
        coachTip: 'Próximo arco desbloqueable al superar Fundamentos.'
      },
      {
        id: 'w2-down-1',
        title: 'Échate I: Guiado al suelo',
        shortTitle: 'Échate I',
        type: 'session',
        difficulty: 'media',
        repetitions: REPETITIONS_PER_SESSION,
        goal: 'Que se eche siguiendo la recompensa hacia abajo.',
        setup: 'Vista previa para el próximo arco.',
        equipment: ['Premios chicos'],
        steps: ['Acercar premio a nariz.', 'Mover lentamente hacia abajo.', 'Si hace falta, mover un poco hacia adelante.', 'Marcar al echarse.', 'Premiar.'],
        commonMistakes: ['Ir demasiado rápido.', 'Premiar solo la cabeza baja si el criterio es echarse.'],
        coachTip: 'El suelo es lava, salvo cuando hay premio.'
      }
    ]
  },
  {
    id: 'world-3',
    title: 'Arco 3: Paseo y Calle',
    subtitle: 'Correa, llamado, deja, saludo y cruce seguro',
    emoji: '🦮🌆',
    color: '#F59E0B',
    minScoreToUnlockNext: 70,
    animeRank: 'Rango C → B',
    lessons: []
  },
  {
    id: 'world-4',
    title: 'Arco 4: Generalización Suprema',
    subtitle: 'Duración, distracciones, órdenes y distancia',
    emoji: '🌪️🏆',
    color: '#EF4444',
    minScoreToUnlockNext: 70,
    animeRank: 'Rango B → S',
    lessons: []
  }
];

export const starLabels = {
  1: 'Ni bola / no salió',
  2: 'Salió apenas con mucha ayuda',
  3: 'Salió con ayuda moderada',
  4: 'Salió con poca ayuda',
  5: 'Perfecto, sin ayuda'
};
