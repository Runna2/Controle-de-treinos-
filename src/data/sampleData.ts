import {
  ActivityLog,
  BodyMetricEntry,
  FormaPersistedState,
  WorkoutLog,
  WorkoutTemplate,
} from '../types/forma';
import { addDays, getStartOfWeekMonday, toIsoDateString } from '../utils/date';

export const DEFAULT_WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'tpl-superiores-a',
    title: 'Treino A — Superiores e Postura',
    category: 'superiores',
    estimatedMinutes: 35,
    equipmentSummary: 'Halteres 3–5 kg · Faixa elástica',
    scheduledDays: [1], // Terça-feira
    exercises: [
      {
        id: 'ex-sup-1',
        name: 'Remada curvada com halteres',
        instructions:
          'Incline o tronco levemente à frente com a coluna neutra e puxe os halteres em direção à cintura, aproximando as escápulas.',
        sets: 3,
        reps: '12',
        restSeconds: 60,
        equipment: 'Halteres 3–5 kg',
      },
      {
        id: 'ex-sup-2',
        name: 'Desenvolvimento sentado ou em pé',
        instructions:
          'Com o abdômen firme, eleve os halteres acima da cabeça sem arquear a lombar e desça devagar até a altura dos ombros.',
        sets: 3,
        reps: '10–12',
        restSeconds: 60,
        equipment: 'Halteres 3–4 kg',
      },
      {
        id: 'ex-sup-3',
        name: 'Supino reto no tapete',
        instructions:
          'Deitada de costas com os joelhos flexionados, empurre os halteres para cima e controle a descida até os cotovelos tocarem o chão.',
        sets: 3,
        reps: '12',
        restSeconds: 60,
        equipment: 'Halteres 3–5 kg',
      },
      {
        id: 'ex-sup-4',
        name: 'Puxada aberta com faixa elástica',
        instructions:
          'Segure a faixa na altura do peito com os braços estendidos e abra lateralmente ativando a parte superior das costas.',
        sets: 3,
        reps: '12–15',
        restSeconds: 45,
        equipment: 'Faixa elástica',
      },
      {
        id: 'ex-sup-5',
        name: 'Rosca bíceps com halteres',
        instructions:
          'Mantenha os cotovelos próximos ao corpo e flexione os braços de forma controlada, evitando balançar o tronco.',
        sets: 2,
        reps: '12',
        restSeconds: 45,
        equipment: 'Halteres 3 kg',
      },
    ],
  },
  {
    id: 'tpl-gluteos-b',
    title: 'Treino B — Glúteos e Inferiores',
    category: 'gluteos_inferiores',
    estimatedMinutes: 40,
    equipmentSummary: 'Halteres 3–5 kg · Faixa elástica circular',
    scheduledDays: [4], // Sexta-feira
    exercises: [
      {
        id: 'ex-inf-1',
        name: 'Agachamento goblet com haltere',
        instructions:
          'Segure um haltere próximo ao peito, mantenha os pés na largura dos ombros e desça como se fosse sentar, preservando o alinhamento dos joelhos.',
        sets: 3,
        reps: '10–12',
        restSeconds: 75,
        equipment: 'Haltere 4–5 kg',
      },
      {
        id: 'ex-inf-2',
        name: 'Elevação pélvica com elástico',
        instructions:
          'Com a faixa acima dos joelhos, eleve o quadril contraindo os glúteos no topo por 1 segundo e desça suavemente.',
        sets: 3,
        reps: '12–15',
        restSeconds: 60,
        equipment: 'Faixa elástica · Haltere 5 kg (opcional)',
      },
      {
        id: 'ex-inf-3',
        name: 'Recuo alternado com apoio',
        instructions:
          'Dê um passo controlado para trás mantendo o tronco ereto. Se necessário, use uma cadeira ao lado para equilíbrio.',
        sets: 3,
        reps: '10 por perna',
        restSeconds: 60,
        equipment: 'Peso corporal ou halteres 3 kg',
      },
      {
        id: 'ex-inf-4',
        name: 'Abdução de quadril com elástico',
        instructions:
          'Deitada de lado ou sentada na ponta da cadeira, afaste os joelhos contra a resistência do elástico com movimento lento.',
        sets: 3,
        reps: '15',
        restSeconds: 45,
        equipment: 'Faixa elástica circular',
      },
      {
        id: 'ex-inf-5',
        name: 'Panturrilha em pé controlada',
        instructions:
          'Suba na ponta dos pés em 1 segundo, segure no topo e desça em 2 segundos apoiando as mãos levemente na parede.',
        sets: 3,
        reps: '15',
        restSeconds: 45,
        equipment: 'Peso corporal ou halteres 4 kg',
      },
    ],
  },
  {
    id: 'tpl-corpo-inteiro',
    title: 'Corpo Inteiro — Retomada Leve',
    category: 'corpo_inteiro',
    estimatedMinutes: 30,
    equipmentSummary: 'Halteres 3–4 kg · Faixa elástica',
    scheduledDays: [],
    exercises: [
      {
        id: 'ex-full-1',
        name: 'Agachamento até a cadeira',
        instructions:
          'Toque levemente o assento com o quadril antes de subir, mantendo o peso distribuído em toda a sola dos pés.',
        sets: 3,
        reps: '12',
        restSeconds: 60,
        equipment: 'Peso corporal',
      },
      {
        id: 'ex-full-2',
        name: 'Remada sentada com faixa elástica',
        instructions:
          'Sente-se com as pernas estendidas, passe a faixa pelos pés e puxe em direção ao abdômen com os ombros relaxados.',
        sets: 3,
        reps: '12',
        restSeconds: 45,
        equipment: 'Faixa elástica',
      },
      {
        id: 'ex-full-3',
        name: 'Ponte de glúteos bilateral',
        instructions:
          'Deitada de costas, pressione os calcanhares no chão para elevar o quadril sem forçar a região lombar.',
        sets: 3,
        reps: '12–15',
        restSeconds: 45,
        equipment: 'Peso corporal',
      },
      {
        id: 'ex-full-4',
        name: 'Elevação lateral de ombros',
        instructions:
          'Eleve os halteres lateralmente até a altura dos ombros com os cotovelos levemente flexionados.',
        sets: 2,
        reps: '10–12',
        restSeconds: 45,
        equipment: 'Halteres 3 kg',
      },
    ],
  },
  {
    id: 'tpl-resistido',
    title: 'Treino Resistido — Estabilidade e Força',
    category: 'treino_resistido',
    estimatedMinutes: 30,
    equipmentSummary: 'Faixa elástica · Haltere 3–5 kg',
    scheduledDays: [],
    exercises: [
      {
        id: 'ex-res-1',
        name: 'Stiff romeno com halteres',
        instructions:
          'Com os joelhos levemente destravados, leve o quadril para trás deslizando os halteres próximos às pernas até sentir alongar os posteriores.',
        sets: 3,
        reps: '12',
        restSeconds: 60,
        equipment: 'Halteres 4–5 kg',
      },
      {
        id: 'ex-res-2',
        name: 'Press unilateral com haltere',
        instructions:
          'Em pé com a base firme, empurre um haltere acima da cabeça controlando a estabilidade do core.',
        sets: 3,
        reps: '10 por braço',
        restSeconds: 45,
        equipment: 'Haltere 3–4 kg',
      },
      {
        id: 'ex-res-3',
        name: 'Caminhada lateral com mini band',
        instructions:
          'Com a faixa acima dos tornozelos ou joelhos, dê passos curtos para os lados mantendo leve tensão constante.',
        sets: 3,
        reps: '12 passos por lado',
        restSeconds: 45,
        equipment: 'Faixa elástica circular',
      },
      {
        id: 'ex-res-4',
        name: 'Prancha inclinada na parede ou bancada',
        instructions:
          'Apoie as mãos em uma superfície firme, alinhe cabeça, tronco e quadris e respire de forma contínua.',
        sets: 3,
        reps: '25–30 seg',
        restSeconds: 45,
        equipment: 'Peso corporal',
      },
    ],
  },
];

export function createInitialSampleState(referenceDate: Date = new Date()): FormaPersistedState {
  const thisMonday = getStartOfWeekMonday(referenceDate);
  const lastMonday = addDays(thisMonday, -7);
  const twoWeeksAgoMonday = addDays(thisMonday, -14);
  const threeWeeksAgoMonday = addDays(thisMonday, -21);

  const sampleWorkoutLogs: WorkoutLog[] = [
    {
      id: 'log-sample-1',
      workoutId: 'tpl-superiores-a',
      workoutTitle: 'Treino A — Superiores e Postura',
      category: 'superiores',
      date: toIsoDateString(addDays(thisMonday, 1)), // Terça desta semana
      durationMinutes: 34,
      completedExercises: 5,
      totalExercises: 5,
      notes: 'Exemplo: ritmo confortável com halteres de 3 kg.',
      isSample: true,
    },
    {
      id: 'log-sample-2',
      workoutId: 'tpl-gluteos-b',
      workoutTitle: 'Treino B — Glúteos e Inferiores',
      category: 'gluteos_inferiores',
      date: toIsoDateString(addDays(lastMonday, 4)),
      durationMinutes: 38,
      completedExercises: 5,
      totalExercises: 5,
      notes: 'Exemplo: boa estabilidade no agachamento.',
      isSample: true,
    },
    {
      id: 'log-sample-3',
      workoutId: 'tpl-superiores-a',
      workoutTitle: 'Treino A — Superiores e Postura',
      category: 'superiores',
      date: toIsoDateString(addDays(lastMonday, 1)),
      durationMinutes: 35,
      completedExercises: 5,
      totalExercises: 5,
      isSample: true,
    },
    {
      id: 'log-sample-4',
      workoutId: 'tpl-gluteos-b',
      workoutTitle: 'Treino B — Glúteos e Inferiores',
      category: 'gluteos_inferiores',
      date: toIsoDateString(addDays(twoWeeksAgoMonday, 4)),
      durationMinutes: 40,
      completedExercises: 5,
      totalExercises: 5,
      isSample: true,
    },
    {
      id: 'log-sample-5',
      workoutId: 'tpl-superiores-a',
      workoutTitle: 'Treino A — Superiores e Postura',
      category: 'superiores',
      date: toIsoDateString(addDays(twoWeeksAgoMonday, 1)),
      durationMinutes: 32,
      completedExercises: 4,
      totalExercises: 5,
      isSample: true,
    },
    {
      id: 'log-sample-6',
      workoutId: 'tpl-corpo-inteiro',
      workoutTitle: 'Corpo Inteiro — Retomada Leve',
      category: 'corpo_inteiro',
      date: toIsoDateString(addDays(threeWeeksAgoMonday, 2)),
      durationMinutes: 28,
      completedExercises: 4,
      totalExercises: 4,
      isSample: true,
    },
  ];

  const sampleActivities: ActivityLog[] = [
    {
      id: 'act-sample-1',
      type: 'caminhada',
      date: toIsoDateString(addDays(thisMonday, 0)), // Segunda desta semana
      durationMinutes: 30,
      distanceKm: 2.4,
      notes: 'Exemplo: caminhada leve pela manhã para começar a semana.',
      isSample: true,
    },
    {
      id: 'act-sample-2',
      type: 'ciclismo',
      date: toIsoDateString(addDays(lastMonday, 5)), // Sábado passado
      durationMinutes: 40,
      distanceKm: 9.5,
      notes: 'Exemplo: pedalada tranquila no parque.',
      isSample: true,
    },
    {
      id: 'act-sample-3',
      type: 'caminhada',
      date: toIsoDateString(addDays(lastMonday, 2)),
      durationMinutes: 35,
      distanceKm: 2.8,
      notes: 'Exemplo: ritmo constante.',
      isSample: true,
    },
    {
      id: 'act-sample-4',
      type: 'caminhada',
      date: toIsoDateString(addDays(twoWeeksAgoMonday, 3)),
      durationMinutes: 25,
      distanceKm: 2.0,
      isSample: true,
    },
    {
      id: 'act-sample-5',
      type: 'ciclismo',
      date: toIsoDateString(addDays(threeWeeksAgoMonday, 5)),
      durationMinutes: 30,
      distanceKm: 7.2,
      isSample: true,
    },
  ];

  const sampleMetrics: BodyMetricEntry[] = [
    {
      id: 'met-sample-1',
      date: toIsoDateString(threeWeeksAgoMonday),
      weightKg: 68.4,
      waistCm: 79.0,
      hipCm: 102.0,
      thighCm: 58.5,
      notes: 'Exemplo: registro inicial de referência.',
      isSample: true,
    },
    {
      id: 'met-sample-2',
      date: toIsoDateString(twoWeeksAgoMonday),
      weightKg: 68.1,
      waistCm: 78.5,
      hipCm: 101.5,
      isSample: true,
    },
    {
      id: 'met-sample-3',
      date: toIsoDateString(lastMonday),
      weightKg: 67.8,
      waistCm: 78.0,
      hipCm: 101.2,
      thighCm: 58.3,
      isSample: true,
    },
    {
      id: 'met-sample-4',
      date: toIsoDateString(thisMonday),
      weightKg: 67.6,
      waistCm: 77.6,
      hipCm: 101.0,
      notes: 'Exemplo: mais disposição nos treinos.',
      isSample: true,
    },
  ];

  return {
    version: 1,
    workouts: DEFAULT_WORKOUT_TEMPLATES,
    workoutLogs: sampleWorkoutLogs,
    activities: sampleActivities,
    bodyMetrics: sampleMetrics,
    preferences: {
      userName: '',
      weeklyWorkoutGoal: 2,
      sampleDataCleared: false,
    },
  };
}
