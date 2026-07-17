import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  Vibration,
  View
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';

import { AGE_GROUPS, REPETITIONS_PER_SESSION, SIZE_OPTIONS, starLabels, trainingWorlds } from './src/data/trainingPlan';
import { createTheme } from './src/theme';
import {
  canUnlockWorld,
  getBestLessonScore,
  getCurrentStreak,
  getLessonStats,
  getOverallAverage,
  getTrainingDays,
  getWorldScore,
  PASSING_SCORE,
  scoreFromRatings,
  starsAverage
} from './src/utils/scoring';

const STORAGE_KEY = 'dog-leveling-state-v1';
const LESSON_IMAGES = {
  'w1-kit': require('./assets/lesson-w1-kit.png'),
  'w1-clicker-load': require('./assets/lesson-w1-clicker-load.png'),
  'w1-attention-1': require('./assets/lesson-w1-attention-1.png'),
  'w1-attention-2': require('./assets/lesson-w1-attention-2.png'),
  'w1-attention-3': require('./assets/lesson-w1-attention-3.png'),
  'w1-attention-4-6': require('./assets/lesson-w1-attention-4-6.png'),
  'w1-attention-7': require('./assets/lesson-w1-attention-7.png'),
  'w1-boss-focus': require('./assets/lesson-w1-boss-focus.png'),
  'w2-sit-1': require('./assets/lesson-w2-sit-1.png'),
  'w2-down-1': require('./assets/lesson-w2-down-1.png'),
};
const WORLD_IMAGES = {
  'world-1': require('./assets/world-1-cover.png'),
  'world-2': require('./assets/world-2-cover.png'),
  'world-3': require('./assets/world-3-cover.png'),
  'world-4': require('./assets/world-4-cover.png'),
};
const LESSON_SEQUENCES = {
  'w1-kit': require('./assets/sequence-w1-kit.png'),
  'w1-clicker-load': require('./assets/sequence-w1-clicker-load.png'),
  'w1-attention-1': require('./assets/sequence-w1-attention-1.png'),
  'w1-attention-2': require('./assets/sequence-w1-attention-2.png'),
  'w1-attention-3': require('./assets/sequence-w1-attention-3.png'),
  'w1-attention-4-6': require('./assets/sequence-w1-attention-4-6.png'),
  'w1-attention-7': require('./assets/sequence-w1-attention-7.png'),
  'w1-boss-focus': require('./assets/sequence-w1-boss-focus.png'),
  'w2-sit-1': require('./assets/sequence-w2-sit-1.png'),
  'w2-down-1': require('./assets/sequence-w2-down-1.png'),
};
const GUIDE_PANEL_WIDTH = Dimensions.get('window').width - 48;
const GUIDE_PANEL_HEIGHT = Math.min(Dimensions.get('window').height * 0.58, GUIDE_PANEL_WIDTH * 2.15);
const MOTIVATION_OPTIONS = ['Comida', 'Juego', 'Pelota', 'Elogios'];
const MARKER_OPTIONS = ['Clicker real', 'Clicker de la app', 'Palabra “sí”', 'Palabra “ok”'];

const defaultState = {
  dog: null,
  sessions: [],
  darkMode: false,
  selectedMarker: 'clicker',
};

function getMarkerLabel(appState) {
  const marker = appState.dog?.marker || appState.selectedMarker;
  if (!marker || marker === 'clicker') return 'Clicker de la app';
  return marker;
}

function isAppClickerMarker(marker) {
  return marker === 'Clicker de la app' || marker === 'clicker';
}

function getVerbalMarkerCue(marker) {
  if (!marker || !marker.startsWith('Palabra')) return null;
  return marker.toLowerCase().includes('ok') ? 'OK' : 'SI';
}

export default function App() {
  const [appState, setAppState] = useState(defaultState);
  const [isReady, setIsReady] = useState(false);
  const [route, setRoute] = useState({ name: 'home' });

  const theme = useMemo(() => createTheme(appState.darkMode), [appState.darkMode]);

  useEffect(() => {
    loadState();
  }, []);

  useEffect(() => {
    if (isReady) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(appState)).catch(() => null);
    }
  }, [appState, isReady]);

  async function loadState() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        setAppState({ ...defaultState, ...JSON.parse(raw) });
      }
    } catch (error) {
      Alert.alert('Error', 'No pude cargar los datos guardados. Arranco limpio.');
    } finally {
      setIsReady(true);
    }
  }

  function updateDog(dog) {
    setAppState((prev) => ({ ...prev, dog }));
    setRoute({ name: 'home' });
  }

  function addSession(session) {
    setAppState((prev) => ({
      ...prev,
      sessions: [session, ...prev.sessions]
    }));
  }

  function updateSessionVideo(sessionId, videoUri) {
    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((session) => session.id === sessionId ? { ...session, videoUri } : session)
    }));
  }

  function toggleDarkMode() {
    setAppState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }

  function resetAll() {
    Alert.alert('Resetear progreso', 'Esto borra perro, sesiones y estadísticas. ¿Seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem(STORAGE_KEY);
          setAppState(defaultState);
          setRoute({ name: 'home' });
        }
      }
    ]);
  }

  if (!isReady) {
    return <Shell theme={theme}><CenterText theme={theme}>Cargando grimorio perruno...</CenterText></Shell>;
  }

  if (!appState.dog) {
    return (
      <Shell theme={theme}>
        <OnboardingScreen theme={theme} onSave={updateDog} darkMode={appState.darkMode} toggleDarkMode={toggleDarkMode} />
      </Shell>
    );
  }

  return (
    <Shell theme={theme}>
      {route.name === 'home' && (
        <HomeScreen
          theme={theme}
          appState={appState}
          setRoute={setRoute}
          toggleDarkMode={toggleDarkMode}
        />
      )}
      {route.name === 'world' && (
        <WorldScreen
          theme={theme}
          appState={appState}
          worldIndex={route.worldIndex}
          setRoute={setRoute}
        />
      )}
      {route.name === 'lesson' && (
        <LessonScreen
          theme={theme}
          appState={appState}
          world={route.world}
          lesson={route.lesson}
          setRoute={setRoute}
        />
      )}
      {route.name === 'session' && (
        <TrainingSessionScreen
          theme={theme}
          appState={appState}
          world={route.world}
          lesson={route.lesson}
          addSession={addSession}
          updateSessionVideo={updateSessionVideo}
          setRoute={setRoute}
        />
      )}
      {route.name === 'stats' && (
        <StatsScreen
          theme={theme}
          appState={appState}
          setRoute={setRoute}
          resetAll={resetAll}
        />
      )}
      {route.name === 'profile' && (
        <ProfileScreen
          theme={theme}
          appState={appState}
          setRoute={setRoute}
          updateDog={updateDog}
          toggleDarkMode={toggleDarkMode}
        />
      )}
    </Shell>
  );
}

function Shell({ children, theme }) {
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}> 
      <StatusBar
        barStyle={theme.darkMode ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
        translucent={false}
      />
      {children}
    </SafeAreaView>
  );
}

function CenterText({ children, theme }) {
  return (
    <View style={styles.center}>
      <Text style={[styles.title, { color: theme.text }]}>{children}</Text>
    </View>
  );
}

function OnboardingScreen({ theme, onSave, darkMode, toggleDarkMode }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    ageGroup: AGE_GROUPS[0].id,
    ageDetail: '',
    breed: '',
    size: SIZE_OPTIONS[2],
    motivation: 'Comida',
    favoriteRewards: '',
    knownSkills: '',
    healthNotes: '',
    marker: 'Clicker real',
    photoUri: null,
  });

  async function pickDogImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso necesario', 'Necesito acceso a fotos para cargar la imagen de tu perro.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.75,
      allowsEditing: true,
      aspect: [1, 1]
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      setForm((prev) => ({ ...prev, photoUri: result.assets[0].uri }));
    }
  }

  function save() {
    if (!form.name.trim()) {
      Alert.alert('Falta el nombre', 'Poné cómo se llama tu perro para empezar su aventura.');
      return;
    }
    onSave({
      ...form,
      name: form.name.trim(),
      ageDetail: form.ageDetail.trim(),
      breed: form.breed.trim(),
      favoriteRewards: form.favoriteRewards.trim(),
      knownSkills: form.knownSkills.trim(),
      healthNotes: form.healthNotes.trim(),
      createdAt: new Date().toISOString()
    });
  }

  function nextStep() {
    if (step === 0 && !form.name.trim()) {
      Alert.alert('Falta el nombre', 'Poné cómo se llama tu perro para continuar.');
      return;
    }
    setStep((current) => Math.min(current + 1, 2));
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.kicker, { color: theme.primary2 }]}>DOG LEVELING</Text>
            <Text style={[styles.heroTitle, { color: theme.text }]}>Creá tu compañero de party</Text>
          </View>
          <Pressable onPress={toggleDarkMode} style={[styles.roundButton, { backgroundColor: theme.card, borderColor: theme.border }]}> 
            <Text style={{ fontSize: 20 }}>{darkMode ? '☀️' : '🌙'}</Text>
          </Pressable>
        </View>

        <View style={styles.onboardingProgress}>
          {[0, 1, 2].map((item) => (
            <View
              key={item}
              style={[
                styles.onboardingProgressItem,
                { backgroundColor: item <= step ? theme.primary : theme.border }
              ]}
            />
          ))}
        </View>
        <Text style={[styles.helperText, { color: theme.muted, textAlign: 'center', marginBottom: 12 }]}>Paso {step + 1} de 3</Text>

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}> 
          {step === 0 && (
            <>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Datos de tu perro</Text>
              <Text style={[styles.body, { color: theme.muted }]}>Lo básico para adaptar las sesiones y mostrar su perfil.</Text>
              <Pressable onPress={pickDogImage} style={[styles.avatarPicker, { backgroundColor: theme.card2, borderColor: theme.border }]}> 
                {form.photoUri ? <Image source={{ uri: form.photoUri }} style={styles.avatarImage} /> : <Text style={styles.avatarEmoji}>🐶</Text>}
              </Pressable>
              <Text style={[styles.helperText, { color: theme.muted, textAlign: 'center' }]}>Foto opcional · tocá para elegir</Text>

              <LabeledInput theme={theme} label="Nombre *" value={form.name} placeholder="Ej: Rocco, Uma, Loki" onChangeText={(name) => setForm((prev) => ({ ...prev, name }))} />
              <LabeledInput theme={theme} label="Edad exacta o aproximada" value={form.ageDetail} placeholder="Ej: 5 meses, 2 años" onChangeText={(ageDetail) => setForm((prev) => ({ ...prev, ageDetail }))} />

              <Text style={[styles.label, { color: theme.text }]}>Etapa</Text>
              <View style={styles.chipWrap}>
                {AGE_GROUPS.map((group) => (
                  <Chip key={group.id} theme={theme} active={form.ageGroup === group.id} onPress={() => setForm((prev) => ({ ...prev, ageGroup: group.id }))}>
                    {group.label}
                  </Chip>
                ))}
              </View>
              <Text style={[styles.helperText, { color: theme.muted }]}>{AGE_GROUPS.find((item) => item.id === form.ageGroup)?.hint}</Text>

              <LabeledInput theme={theme} label="Raza / mestizo" value={form.breed} placeholder="Ej: Mestizo, Labrador, salchicha" onChangeText={(breed) => setForm((prev) => ({ ...prev, breed }))} />
              <Text style={[styles.label, { color: theme.text }]}>Tamaño</Text>
              <View style={styles.chipWrap}>
                {SIZE_OPTIONS.map((size) => (
                  <Chip key={size} theme={theme} active={form.size === size} onPress={() => setForm((prev) => ({ ...prev, size }))}>
                    {size}
                  </Chip>
                ))}
              </View>
            </>
          )}

          {step === 1 && (
            <>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Cómo aprende mejor</Text>
              <Text style={[styles.body, { color: theme.muted }]}>Elegí la recompensa principal y la señal que vas a usar siempre.</Text>
              <Text style={[styles.label, { color: theme.text }]}>Motivación principal</Text>
              <View style={styles.chipWrap}>
                {MOTIVATION_OPTIONS.map((motivation) => (
                  <Chip key={motivation} theme={theme} active={form.motivation === motivation} onPress={() => setForm((prev) => ({ ...prev, motivation }))}>
                    {motivation}
                  </Chip>
                ))}
              </View>
              <LabeledInput theme={theme} label="Premios favoritos" value={form.favoriteRewards} placeholder="Pollo, balanceado, juguete..." onChangeText={(favoriteRewards) => setForm((prev) => ({ ...prev, favoriteRewards }))} />

              <Text style={[styles.label, { color: theme.text }]}>Marcador</Text>
              <View style={styles.chipWrap}>
                {MARKER_OPTIONS.map((marker) => (
                  <Chip key={marker} theme={theme} active={form.marker === marker} onPress={() => setForm((prev) => ({ ...prev, marker }))}>
                    {marker}
                  </Chip>
                ))}
              </View>
              <Text style={[styles.helperText, { color: theme.muted }]}>Usá una sola señal, corta y consistente, para marcar la conducta correcta.</Text>
            </>
          )}

          {step === 2 && (
            <>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Punto de partida</Text>
              <Text style={[styles.body, { color: theme.muted }]}>Esta información no cambia el puntaje; sirve para entrenar con contexto y seguridad.</Text>
              <LabeledInput theme={theme} label="Cosas que ya sabe" value={form.knownSkills} placeholder="Sentado, vení, suelta..." onChangeText={(knownSkills) => setForm((prev) => ({ ...prev, knownSkills }))} multiline />
              <LabeledInput theme={theme} label="Salud / conducta a considerar" value={form.healthNotes} placeholder="Dolor, miedo, ansiedad, sensibilidad..." onChangeText={(healthNotes) => setForm((prev) => ({ ...prev, healthNotes }))} multiline />
              <View style={[styles.profileSummary, { backgroundColor: theme.card2, borderColor: theme.border }]}> 
                <Text style={[styles.cardTitle, { color: theme.text }]}>{form.name || 'Tu perro'}</Text>
                <Text style={[styles.body, { color: theme.muted }]}>{form.breed || 'Mestizo / raza no indicada'} · {form.ageDetail || AGE_GROUPS.find((item) => item.id === form.ageGroup)?.label} · {form.size}</Text>
                <Text style={[styles.body, { color: theme.muted }]}>Motivación: {form.motivation} · Marcador: {form.marker}</Text>
              </View>
            </>
          )}
        </View>

        <View style={styles.buttonRow}>
          {step > 0 && <SecondaryButton theme={theme} onPress={() => setStep((current) => current - 1)}>Atrás</SecondaryButton>}
          <PrimaryButton theme={theme} onPress={step === 2 ? save : nextStep}>{step === 2 ? 'Empezar aventura ⚔️' : 'Continuar'}</PrimaryButton>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function HomeScreen({ theme, appState, setRoute, toggleDarkMode }) {
  const { dog, sessions } = appState;
  const overallAverage = getOverallAverage(sessions);
  const streak = getCurrentStreak(sessions);
  const trainingDays = getTrainingDays(sessions);
  const nextLesson = findNextLesson(sessions);
  const totalXp = sessions.reduce((sum, session) => sum + Math.max(10, Math.round(session.score || 0)), 0);
  const level = Math.floor(totalXp / 500) + 1;
  const levelXp = totalXp % 500;

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.kicker, { color: theme.primary2 }]}>DOG LEVELING</Text>
          <Text style={[styles.heroTitle, { color: theme.text }]}>Hola, {dog.name} Sensei</Text>
        </View>
        <View style={styles.headerButtons}>
          <Pressable onPress={toggleDarkMode} style={[styles.roundButton, { backgroundColor: theme.card, borderColor: theme.border }]}> 
            <Text style={{ fontSize: 20 }}>{theme.darkMode ? '☀️' : '🌙'}</Text>
          </Pressable>
          <Pressable onPress={() => setRoute({ name: 'profile' })} style={[styles.roundButton, { backgroundColor: theme.card, borderColor: theme.border }]}> 
            <Text style={{ fontSize: 20 }}>⚙️</Text>
          </Pressable>
        </View>
      </View>

      <View style={[styles.profileHero, { backgroundColor: theme.card, borderColor: theme.border }]}> 
        {dog.photoUri ? <Image source={{ uri: dog.photoUri }} style={styles.profileImage} /> : <View style={[styles.profileImageFallback, { backgroundColor: theme.card2 }]}><Text style={styles.avatarEmoji}>🐕</Text></View>}
        <View style={styles.flex}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>{dog.name}</Text>
          <Text style={[styles.body, { color: theme.muted }]}>{dog.breed || 'Mestizo / sin raza definida'} · {dog.ageDetail || 'Edad no indicada'} · {dog.size}</Text>
          <View style={styles.statRowMini}>
            <MiniStat theme={theme} label="Racha" value={`${streak}🔥`} />
            <MiniStat theme={theme} label="Promedio" value={`${overallAverage}%`} />
            <MiniStat theme={theme} label="Días" value={`${trainingDays}`} />
          </View>
        </View>
      </View>

      <View style={[styles.levelCard, { backgroundColor: theme.primary }]}> 
        <View style={styles.levelTopRow}>
          <View>
            <Text style={styles.levelEyebrow}>NIVEL DE AVENTURA</Text>
            <Text style={styles.levelTitle}>Nivel {level} · {getRankName(level)}</Text>
          </View>
          <View style={styles.xpPill}><Text style={styles.xpPillText}>{totalXp} XP</Text></View>
        </View>
        <ProgressBar theme={theme} value={(levelXp / 500) * 100} color="#FDE68A" tall />
        <Text style={styles.levelCaption}>{500 - levelXp} XP para el próximo nivel · recompensa: insignia nueva</Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.card2, borderColor: theme.border }]}> 
        <Text style={[styles.cardTitle, { color: theme.text }]}>Misiones diarias 🎯</Text>
        <Mission theme={theme} done={sessions.some((session) => session.ratings?.length === REPETITIONS_PER_SESSION)}>Hacé 1 sesión corta de 10 repeticiones</Mission>
        <Mission theme={theme} done={sessions.some((session) => session.score >= PASSING_SCORE)}>Lográ 70% o más en una lección</Mission>
        <Mission theme={theme} done={sessions.some((session) => Boolean(session.videoUri))}>Grabá un video de una sesión para revisar técnica</Mission>
        {nextLesson && (
          <Pressable
            onPress={() => setRoute({ name: 'lesson', world: nextLesson.world, lesson: nextLesson.lesson })}
            style={[styles.inlineCta, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.inlineCtaText}>Continuar: {nextLesson.lesson.shortTitle} →</Text>
          </Pressable>
        )}
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Mapa de mundos</Text>
      {trainingWorlds.map((world, index) => {
        const unlocked = canUnlockWorld(trainingWorlds, index, sessions);
        const score = getWorldScore(world, sessions);
        return (
          <Pressable
            key={world.id}
            onPress={() => unlocked ? setRoute({ name: 'world', worldIndex: index }) : Alert.alert('Mundo bloqueado', 'Completá el mundo anterior con 70% o más para desbloquearlo.')}
            style={[styles.worldCard, { backgroundColor: theme.card, borderColor: unlocked ? world.color : theme.border, opacity: unlocked ? 1 : 0.6 }]}
          >
            <View style={[styles.worldBadge, { backgroundColor: unlocked ? world.color : theme.muted }]}> 
              <Image source={WORLD_IMAGES[world.id]} style={styles.worldBadgeImage} />
              {!unlocked && <View style={styles.worldBadgeLocked}><Text style={styles.worldBadgeText}>🔒</Text></View>}
            </View>
            <View style={styles.flex}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>{world.title}</Text>
              <Text style={[styles.body, { color: theme.muted }]}>{world.subtitle}</Text>
              <Text style={[styles.smallCaps, { color: world.color }]}>{world.animeRank}</Text>
              <ProgressBar theme={theme} value={score} color={world.color} />
            </View>
            <View style={styles.worldStatus}>
              <Text style={[styles.lockText, { color: score >= PASSING_SCORE ? theme.success : theme.muted }]}>{score >= PASSING_SCORE && world.lessons.length ? '✓' : unlocked ? `${score}%` : '🔒'}</Text>
              <Text style={[styles.statusLabel, { color: theme.muted }]}>{score >= PASSING_SCORE && world.lessons.length ? 'SUPERADO' : unlocked ? 'DISPONIBLE' : 'BLOQUEADO'}</Text>
            </View>
          </Pressable>
        );
      })}

      <PrimaryButton theme={theme} onPress={() => setRoute({ name: 'stats' })}>Ver estadísticas 📈</PrimaryButton>
    </ScrollView>
  );
}

function WorldScreen({ theme, appState, worldIndex, setRoute }) {
  const world = trainingWorlds[worldIndex];
  const score = getWorldScore(world, appState.sessions);
  const completedAllLessons = world.lessons.every((lesson) => getBestLessonScore(appState.sessions, lesson.id) > 0);
  const unlockedNext = completedAllLessons && score >= world.minScoreToUnlockNext;

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <TopBack theme={theme} onPress={() => setRoute({ name: 'home' })} title="Mapa" />
      <View style={[styles.arcHeader, { backgroundColor: world.color }]}> 
        <Image source={WORLD_IMAGES[world.id]} style={styles.worldCoverImage} />
        <Text style={styles.arcEmoji}>{world.emoji}</Text>
        <Text style={styles.arcTitle}>{world.title}</Text>
        <Text style={styles.arcSubtitle}>{world.subtitle}</Text>
        <Text style={styles.arcSubtitle}>{world.animeRank}</Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}> 
        <Text style={[styles.cardTitle, { color: theme.text }]}>Progreso del mundo</Text>
        <ProgressBar theme={theme} value={score} color={world.color} tall />
        <Text style={[styles.body, { color: theme.muted }]}>Para desbloquear el siguiente arco necesitás promedio de 70% y haber intentado todas las lecciones. El manual original usa 80% como guía ideal; acá dejamos 70% como desbloqueo jugable y 80% como dominio pro.</Text>
        <Text style={[styles.helperText, { color: unlockedNext ? theme.success : theme.warning }]}>{unlockedNext ? '¡Arco listo para ascender!' : 'Todavía estás farmeando XP.'}</Text>
      </View>

      {world.lessons.length === 0 ? (
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}> 
          <Text style={[styles.cardTitle, { color: theme.text }]}>Próximamente</Text>
          <Text style={[styles.body, { color: theme.muted }]}>Este arco está definido como mapa, pero todavía no tiene lecciones cargadas en el MVP.</Text>
        </View>
      ) : world.lessons.map((lesson, index) => {
        const best = getBestLessonScore(appState.sessions, lesson.id);
        const previousLesson = world.lessons[index - 1];
        const lessonUnlocked = index === 0 || getBestLessonScore(appState.sessions, previousLesson.id) >= PASSING_SCORE;
        return (
          <Pressable
            key={lesson.id}
            onPress={() => lessonUnlocked ? setRoute({ name: 'lesson', world, lesson }) : Alert.alert('Lección bloqueada', 'Primero superá la lección anterior con 70% o más.')}
            style={[styles.lessonCard, { backgroundColor: theme.card, borderColor: lessonUnlocked ? world.color : theme.border, opacity: lessonUnlocked ? 1 : 0.55 }]}
          >
            <View style={[styles.lessonNumber, { backgroundColor: lessonUnlocked ? world.color : theme.muted }]}> 
              <Text style={styles.lessonNumberText}>{index + 1}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>{lesson.title}</Text>
              <Text style={[styles.body, { color: theme.muted }]}>{lesson.goal}</Text>
              <Text style={[styles.smallCaps, { color: world.color }]}>{lesson.difficulty.toUpperCase()} · {lesson.repetitions} reps</Text>
            </View>
            <Text style={[styles.lockText, { color: best >= PASSING_SCORE ? theme.success : theme.muted }]}>{lessonUnlocked ? `${best}%` : '🔒'}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function LessonScreen({ theme, appState, world, lesson, setRoute }) {
  const best = getBestLessonScore(appState.sessions, lesson.id);

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <TopBack theme={theme} onPress={() => setRoute({ name: 'world', worldIndex: trainingWorlds.findIndex((item) => item.id === world.id) })} title={world.title} />

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: world.color }]}> 
        <Text style={[styles.kicker, { color: world.color }]}>{lesson.shortTitle} · {lesson.difficulty}</Text>
        <Text style={[styles.heroTitle, { color: theme.text }]}>{lesson.title}</Text>
        <Text style={[styles.body, { color: theme.muted }]}>{lesson.goal}</Text>
        <ProgressBar theme={theme} value={best} color={world.color} />
        <Text style={[styles.helperText, { color: theme.muted }]}>Mejor score: {best}%</Text>
      </View>

      <LessonVisual theme={theme} world={world} lesson={lesson} />

      <InfoBlock theme={theme} title="Lugar y preparación" emoji="🏠" items={[lesson.setup]} />
      <InfoBlock theme={theme} title="Equipo" emoji="🎒" items={lesson.equipment} />
      <InfoBlock theme={theme} title="Pasos" emoji="📜" items={lesson.steps} numbered />
      <InfoBlock theme={theme} title="Errores comunes" emoji="⚠️" items={lesson.commonMistakes} />

      <View style={[styles.card, { backgroundColor: theme.card2, borderColor: theme.border }]}> 
        <Text style={[styles.cardTitle, { color: theme.text }]}>Tip del Sensei 🐾</Text>
        <Text style={[styles.body, { color: theme.muted }]}>{lesson.coachTip}</Text>
      </View>

      <View style={styles.buttonRow}>
        <SecondaryButton theme={theme} onPress={() => setRoute({ name: 'world', worldIndex: trainingWorlds.findIndex((item) => item.id === world.id) })}>Volver</SecondaryButton>
        <PrimaryButton theme={theme} onPress={() => setRoute({ name: 'session', world, lesson })}>Empezar sesión ⭐</PrimaryButton>
      </View>
    </ScrollView>
  );
}

function TrainingSessionScreen({ theme, appState, world, lesson, addSession, updateSessionVideo, setRoute }) {
  const [ratings, setRatings] = useState([]);
  const [savedSession, setSavedSession] = useState(null);
  const markerSoundRef = useRef(null);
  const currentRep = ratings.length + 1;
  const completed = ratings.length >= REPETITIONS_PER_SESSION;
  const score = scoreFromRatings(ratings);
  const avgStars = starsAverage(ratings);
  const markerLabel = getMarkerLabel(appState);
  const usesAppClicker = isAppClickerMarker(markerLabel);
  const verbalMarkerCue = getVerbalMarkerCue(markerLabel);

  useEffect(() => {
    let isMounted = true;

    async function prepareMarkerSound() {
      if (!usesAppClicker) return;
      try {
        await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
        const { sound } = await Audio.Sound.createAsync(
          require('./assets/click.wav'),
          { shouldPlay: false, volume: 1.0 }
        );
        if (!isMounted) {
          await sound.unloadAsync();
          return;
        }
        markerSoundRef.current = sound;
      } catch (error) {
        markerSoundRef.current = null;
      }
    }

    prepareMarkerSound();

    return () => {
      isMounted = false;
      const sound = markerSoundRef.current;
      markerSoundRef.current = null;
      if (sound) {
        sound.unloadAsync().catch(() => null);
      }
    };
  }, [usesAppClicker]);

  async function clickMarker() {
    if (!usesAppClicker) return;
    Vibration.vibrate(12);
    try {
      if (markerSoundRef.current) {
        await markerSoundRef.current.replayAsync();
      }
    } catch (error) {
      // If audio fails on a device, keep tactile feedback instead of interrupting training.
    }
  }

  function rate(star) {
    if (completed) return;
    const nextRatings = [...ratings, star];
    setRatings(nextRatings);
    if (nextRatings.length >= REPETITIONS_PER_SESSION) {
      const finalScore = scoreFromRatings(nextRatings);
      const session = {
        id: `${Date.now()}-${lesson.id}`,
        worldId: world.id,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        ratings: nextRatings,
        repetitionCount: REPETITIONS_PER_SESSION,
        avgStars: starsAverage(nextRatings),
        score: finalScore,
        createdAt: new Date().toISOString(),
        videoUri: null
      };
      addSession(session);
      setSavedSession(session);
    }
  }

  async function recordVideo() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permiso necesario', 'Necesito cámara para grabar sesiones.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      videoMaxDuration: 60,
      quality: 0.8
    });
    if (!result.canceled && result.assets?.[0]?.uri && savedSession) {
      updateSessionVideo(savedSession.id, result.assets[0].uri);
      setSavedSession((prev) => ({ ...prev, videoUri: result.assets[0].uri }));
      Alert.alert('Video guardado', 'Quedó asociado a esta sesión.');
    }
  }

  function restart() {
    setRatings([]);
    setSavedSession(null);
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <TopBack theme={theme} onPress={() => setRoute({ name: 'lesson', world, lesson })} title="Lección" />

      <View style={[styles.sessionHero, { backgroundColor: world.color }]}> 
        <Text style={styles.arcEmoji}>⭐</Text>
        <Text style={styles.arcTitle}>{lesson.shortTitle}</Text>
        <Text style={styles.arcSubtitle}>{completed ? 'Sesión completada' : `Repetición ${currentRep} de ${REPETITIONS_PER_SESSION}`}</Text>
      </View>

      {!completed ? (
        <>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}> 
            <Text style={[styles.cardTitle, { color: theme.text }]}>Objetivo actual</Text>
            <Text style={[styles.body, { color: theme.muted }]}>{lesson.goal}</Text>
            <Text style={[styles.helperText, { color: theme.muted }]}>Después de cada intento, tocá de 1 a 5 estrellas.</Text>
            <Text style={[styles.helperText, { color: theme.muted }]}>Marcador activo: {markerLabel}</Text>
            <ProgressBar theme={theme} value={Math.round((ratings.length / REPETITIONS_PER_SESSION) * 100)} color={world.color} tall />
          </View>

          {usesAppClicker ? (
            <>
              <Pressable onPress={clickMarker} style={[styles.clickerButton, { backgroundColor: theme.primary2 }]}>
                <Text style={styles.clickerText}>CLICK!</Text>
                <Text style={styles.clickerSub}>sonido corto y siempre igual</Text>
              </Pressable>
              <Text style={[styles.helperText, { color: theme.muted, textAlign: 'center', marginBottom: 14 }]}>
                Tocalo justo en el instante en que pasa la conducta correcta.
              </Text>
            </>
          ) : (
            <View style={[styles.card, { backgroundColor: theme.card2, borderColor: theme.border }]}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Marcador elegido</Text>
              <Text style={[styles.body, { color: theme.muted }]}>
                {verbalMarkerCue
                  ? `En esta sesion no tiene que sonar el celular: el marcador es "${verbalMarkerCue}" dicho por vos, siempre con el mismo tono y timing.`
                  : 'En esta sesion no hace falta tocar el telefono para marcar: usa tu clicker real y mantenelo siempre igual.'}
              </Text>
            </View>
          )}

          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}> 
            <Text style={[styles.cardTitle, { color: theme.text }]}>¿Cómo salió la repetición?</Text>
            <View style={styles.starGrid}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable key={star} onPress={() => rate(star)} style={[styles.starButton, { backgroundColor: theme.card2, borderColor: theme.border }]}> 
                  <Text style={styles.starIcon}>{'⭐'.repeat(star)}</Text>
                  <Text style={[styles.starLabel, { color: theme.muted }]}>{starLabels[star]}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </>
      ) : (
        <>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: score >= PASSING_SCORE ? theme.success : theme.warning }]}> 
            <Text style={[styles.heroTitle, { color: theme.text }]}>{score >= PASSING_SCORE ? '¡Nivel superado!' : 'A farmear un poco más'}</Text>
            <Text style={[styles.bigScore, { color: score >= PASSING_SCORE ? theme.success : theme.warning }]}>{score}%</Text>
            <Text style={[styles.body, { color: theme.muted }]}>Promedio: {avgStars} / 5 estrellas</Text>
            <Text style={[styles.body, { color: theme.muted }]}>{score >= 80 ? 'Dominio pro: podés subir criterio con confianza.' : score >= PASSING_SCORE ? 'Aprobado jugable: podés avanzar, pero conviene repasar.' : 'Recomendación: repetí esta lección o bajá un criterio.'}</Text>
          </View>

          <View style={[styles.card, { backgroundColor: theme.card2, borderColor: theme.border }]}> 
            <Text style={[styles.cardTitle, { color: theme.text }]}>Video e IA Sensei 🎥</Text>
            <Text style={[styles.body, { color: theme.muted }]}>Ya podés grabar un video de hasta 60 segundos para revisar la técnica. La evaluación automática con IA queda preparada como próxima fase.</Text>
            {savedSession?.videoUri ? <Text style={[styles.helperText, { color: theme.success }]}>Video asociado ✅</Text> : null}
            <PrimaryButton theme={theme} onPress={recordVideo}>Grabar video</PrimaryButton>
          </View>

          <View style={styles.buttonRow}>
            <SecondaryButton theme={theme} onPress={restart}>Repetir</SecondaryButton>
            <PrimaryButton theme={theme} onPress={() => setRoute({ name: 'world', worldIndex: trainingWorlds.findIndex((item) => item.id === world.id) })}>Volver al mundo</PrimaryButton>
          </View>
        </>
      )}
    </ScrollView>
  );
}

function StatsScreen({ theme, appState, setRoute, resetAll }) {
  const sessions = appState.sessions;
  const overallAverage = getOverallAverage(sessions);
  const trainingDays = getTrainingDays(sessions);
  const streak = getCurrentStreak(sessions);

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <TopBack theme={theme} onPress={() => setRoute({ name: 'home' })} title="Inicio" />
      <Text style={[styles.heroTitle, { color: theme.text }]}>Estadísticas de {appState.dog.name}</Text>

      <View style={styles.statsGrid}>
        <StatCard theme={theme} label="Sesiones" value={sessions.length} />
        <StatCard theme={theme} label="Promedio" value={`${overallAverage}%`} />
        <StatCard theme={theme} label="Días" value={trainingDays} />
        <StatCard theme={theme} label="Racha" value={`${streak}🔥`} />
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Por ejercicio</Text>
      {trainingWorlds.flatMap((world) => world.lessons.map((lesson) => ({ world, lesson }))).map(({ world, lesson }) => {
        const stats = getLessonStats(sessions, lesson.id);
        return (
          <View key={lesson.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}> 
            <View style={styles.headerRowCompact}>
              <Text style={[styles.cardTitle, { color: theme.text, flex: 1 }]}>{lesson.shortTitle}</Text>
              <Text style={[styles.smallCaps, { color: world.color }]}>{stats.bestScore}% mejor</Text>
            </View>
            <ProgressBar theme={theme} value={stats.averageScore} color={world.color} />
            <Text style={[styles.body, { color: theme.muted }]}>{stats.sessionCount} sesiones · {stats.totalRepetitions} repeticiones</Text>
            <Text style={[styles.body, { color: theme.muted }]}>Promedio {stats.averageScore}% · {stats.averageStars}/5 ⭐ · último {stats.lastScore}%</Text>
          </View>
        );
      })}

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Últimas sesiones</Text>
      {sessions.slice(0, 10).map((session) => (
        <View key={session.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}> 
          <Text style={[styles.cardTitle, { color: theme.text }]}>{session.lessonTitle}</Text>
          <Text style={[styles.body, { color: theme.muted }]}>{new Date(session.createdAt).toLocaleString()} · {session.score}% · {session.avgStars}/5 ⭐</Text>
          {session.videoUri ? <Text style={[styles.helperText, { color: theme.success }]}>Con video 🎥</Text> : null}
        </View>
      ))}

      <SecondaryButton theme={theme} onPress={resetAll}>Resetear app</SecondaryButton>
    </ScrollView>
  );
}

function ProfileScreen({ theme, appState, setRoute, updateDog, toggleDarkMode }) {
  const [dog, setDog] = useState(appState.dog);

  async function pickDogImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.75, allowsEditing: true, aspect: [1, 1] });
    if (!result.canceled && result.assets?.[0]?.uri) setDog((prev) => ({ ...prev, photoUri: result.assets[0].uri }));
  }

  function saveProfile() {
    if (!dog.name?.trim()) {
      Alert.alert('Falta el nombre', 'El perfil necesita un nombre para guardarse.');
      return;
    }
    updateDog({ ...dog, name: dog.name.trim() });
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <TopBack theme={theme} onPress={() => setRoute({ name: 'home' })} title="Inicio" />
      <View style={styles.headerRow}>
        <Text style={[styles.heroTitle, { color: theme.text }]}>Perfil</Text>
        <Pressable onPress={toggleDarkMode} style={[styles.roundButton, { backgroundColor: theme.card, borderColor: theme.border }]}> 
          <Text style={{ fontSize: 20 }}>{theme.darkMode ? '☀️' : '🌙'}</Text>
        </Pressable>
      </View>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}> 
        <Pressable onPress={pickDogImage} style={[styles.avatarPicker, { backgroundColor: theme.card2, borderColor: theme.border }]}> 
          {dog.photoUri ? <Image source={{ uri: dog.photoUri }} style={styles.avatarImage} /> : <Text style={styles.avatarEmoji}>🐶</Text>}
        </Pressable>
        <LabeledInput theme={theme} label="Nombre" value={dog.name} onChangeText={(name) => setDog((prev) => ({ ...prev, name }))} />
        <LabeledInput theme={theme} label="Edad" value={dog.ageDetail} onChangeText={(ageDetail) => setDog((prev) => ({ ...prev, ageDetail }))} />
        <Text style={[styles.label, { color: theme.text }]}>Etapa</Text>
        <View style={styles.chipWrap}>
          {AGE_GROUPS.map((group) => (
            <Chip key={group.id} theme={theme} active={dog.ageGroup === group.id} onPress={() => setDog((prev) => ({ ...prev, ageGroup: group.id }))}>
              {group.label}
            </Chip>
          ))}
        </View>
        <LabeledInput theme={theme} label="Raza" value={dog.breed} onChangeText={(breed) => setDog((prev) => ({ ...prev, breed }))} />
        <Text style={[styles.label, { color: theme.text }]}>Tamaño</Text>
        <View style={styles.chipWrap}>
          {SIZE_OPTIONS.map((size) => (
            <Chip key={size} theme={theme} active={dog.size === size} onPress={() => setDog((prev) => ({ ...prev, size }))}>
              {size}
            </Chip>
          ))}
        </View>
        <Text style={[styles.label, { color: theme.text }]}>Motivación principal</Text>
        <View style={styles.chipWrap}>
          {MOTIVATION_OPTIONS.map((motivation) => (
            <Chip key={motivation} theme={theme} active={dog.motivation === motivation} onPress={() => setDog((prev) => ({ ...prev, motivation }))}>
              {motivation}
            </Chip>
          ))}
        </View>
        <LabeledInput theme={theme} label="Premios favoritos" value={dog.favoriteRewards} onChangeText={(favoriteRewards) => setDog((prev) => ({ ...prev, favoriteRewards }))} />
        <LabeledInput theme={theme} label="Cosas que ya sabe" value={dog.knownSkills} onChangeText={(knownSkills) => setDog((prev) => ({ ...prev, knownSkills }))} multiline />
        <LabeledInput theme={theme} label="Notas de salud / conducta" value={dog.healthNotes} onChangeText={(healthNotes) => setDog((prev) => ({ ...prev, healthNotes }))} multiline />
        <Text style={[styles.label, { color: theme.text }]}>Marcador</Text>
        <View style={styles.chipWrap}>
          {MARKER_OPTIONS.map((marker) => (
            <Chip key={marker} theme={theme} active={dog.marker === marker} onPress={() => setDog((prev) => ({ ...prev, marker }))}>
              {marker}
            </Chip>
          ))}
        </View>
      </View>
      <PrimaryButton theme={theme} onPress={saveProfile}>Guardar perfil</PrimaryButton>
    </ScrollView>
  );
}

function findNextLesson(sessions) {
  for (let worldIndex = 0; worldIndex < trainingWorlds.length; worldIndex += 1) {
    const world = trainingWorlds[worldIndex];
    if (!canUnlockWorld(trainingWorlds, worldIndex, sessions)) continue;
    for (const lesson of world.lessons) {
      if (getBestLessonScore(sessions, lesson.id) < PASSING_SCORE) return { world, lesson };
    }
  }
  return null;
}

function getRankName(level) {
  if (level >= 10) return 'Leyenda canina';
  if (level >= 7) return 'Maestro del vínculo';
  if (level >= 4) return 'Entrenador avanzado';
  return 'Aprendiz perruno';
}

function LessonVisual({ theme, world, lesson }) {
  const [isOpen, setIsOpen] = useState(false);
  const [visualStep, setVisualStep] = useState(0);
  const visualHints = {
    'w1-kit': 'Prepará todo antes de empezar: premios chicos, marcador, agua y un lugar tranquilo.',
    'w1-clicker-load': 'Marcá una sola vez y entregá el premio inmediatamente, sin pedir ninguna conducta.',
    'w1-attention-1': 'Extendé el brazo y esperá que deje de mirar la comida; no lo ayudes moviendo la mano.',
    'w1-attention-2': 'Ahora el criterio es mirar tu cara, aunque todavía no llegue a tus ojos.',
    'w1-attention-3': 'Capturá ese instante breve de contacto visual y marcá justo en ese momento.',
    'w1-attention-4-6': 'La mano baja al costado, pero la mirada del perro sigue arriba, conectada con vos.',
    'w1-attention-7': 'Decí la señal una sola vez antes de la mirada; después marcá y premiá.',
    'w1-boss-focus': 'Usá una distracción leve y distante. El objetivo es que pueda volver a elegirte.',
    'w2-sit-1': 'Mové el premio arriba y apenas hacia atrás para que se siente de forma natural.',
    'w2-down-1': 'Llevá el premio al piso y luego hacia adelante, sin empujar ni forzar el cuerpo.',
  };
  function openGuide() {
    setVisualStep(0);
    setIsOpen(true);
  }

  return (
    <>
    <Pressable onPress={openGuide} style={[styles.visualCard, { backgroundColor: theme.card, borderColor: world.color }]}> 
      <View style={styles.visualHeader}>
        <View style={[styles.visualIcon, { backgroundColor: world.color }]}><Text style={styles.visualIconText}>▶</Text></View>
        <View style={styles.flex}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Guía visual · 4 pasos</Text>
          <Text style={[styles.body, { color: theme.muted }]}>{visualHints[lesson.id]}</Text>
        </View>
      </View>
      <View>
        <Image source={LESSON_IMAGES[lesson.id]} style={styles.lessonGuideImage} resizeMode="cover" />
        <View style={[styles.openGuidePill, { backgroundColor: world.color }]}><Text style={styles.openGuideText}>TOCÁ PARA ABRIR</Text></View>
      </View>
    </Pressable>

    <Modal visible={isOpen} animationType="slide" onRequestClose={() => setIsOpen(false)} statusBarTranslucent>
      <SafeAreaView style={[styles.guideModal, { backgroundColor: theme.bg }]}> 
        <View style={styles.guideModalHeader}>
          <View style={styles.flex}>
            <Text style={[styles.kicker, { color: world.color }]}>TUTORIAL VISUAL</Text>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{lesson.shortTitle}</Text>
          </View>
          <Pressable onPress={() => setIsOpen(false)} style={[styles.guideCloseButton, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.guideCloseText, { color: theme.text }]}>×</Text>
          </Pressable>
        </View>

        <View style={[styles.guideFrame, { width: GUIDE_PANEL_WIDTH, height: GUIDE_PANEL_HEIGHT, borderColor: world.color }]}> 
          <Image
            source={LESSON_SEQUENCES[lesson.id]}
            resizeMode="stretch"
            style={{ position: 'absolute', width: GUIDE_PANEL_WIDTH * 4, height: GUIDE_PANEL_HEIGHT, left: -visualStep * GUIDE_PANEL_WIDTH, top: 0 }}
          />
          <View style={[styles.guideStepBadge, { backgroundColor: world.color }]}><Text style={styles.guideStepBadgeText}>{visualStep + 1} / 4</Text></View>
        </View>

        <View style={[styles.guideExplanation, { backgroundColor: theme.card, borderColor: theme.border }]}> 
          <Text style={[styles.cardTitle, { color: theme.text }]}>Paso {visualStep + 1}</Text>
          <Text style={[styles.body, { color: theme.muted }]}>{lesson.steps[Math.min(visualStep, lesson.steps.length - 1)]}</Text>
          <View style={styles.guideDots}>
            {[0, 1, 2, 3].map((item) => <View key={item} style={[styles.guideDot, { backgroundColor: item === visualStep ? world.color : theme.border }]} />)}
          </View>
        </View>

        <View style={styles.guideNav}>
          <Pressable disabled={visualStep === 0} onPress={() => setVisualStep((step) => step - 1)} style={[styles.guideNavButton, { backgroundColor: theme.card, borderColor: theme.border, opacity: visualStep === 0 ? 0.4 : 1 }]}>
            <Text style={[styles.guideNavText, { color: theme.text }]}>← Anterior</Text>
          </Pressable>
          {visualStep < 3 ? (
            <Pressable onPress={() => setVisualStep((step) => step + 1)} style={[styles.guideNavButton, { backgroundColor: world.color, borderColor: world.color }]}>
              <Text style={[styles.guideNavText, { color: '#FFFFFF' }]}>Siguiente →</Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => setIsOpen(false)} style={[styles.guideNavButton, { backgroundColor: theme.success, borderColor: theme.success }]}>
              <Text style={[styles.guideNavText, { color: '#FFFFFF' }]}>¡Entendido! ✓</Text>
            </Pressable>
          )}
        </View>
      </SafeAreaView>
    </Modal>
    </>
  );
}

function LabeledInput({ theme, label, value, onChangeText, placeholder, multiline }) {
  return (
    <View style={styles.inputGroup}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <TextInput
        style={[styles.input, { backgroundColor: theme.card2, borderColor: theme.border, color: theme.text, minHeight: multiline ? 84 : 48, textAlignVertical: multiline ? 'top' : 'center' }]}
        value={value ?? ''}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.muted}
        multiline={multiline}
      />
    </View>
  );
}

function Chip({ theme, active, onPress, children }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, { backgroundColor: active ? theme.primary : theme.chip, borderColor: active ? theme.primary : theme.border }]}> 
      <Text style={[styles.chipText, { color: active ? '#FFFFFF' : theme.text }]}>{children}</Text>
    </Pressable>
  );
}

function Mission({ theme, done, children }) {
  return (
    <View style={styles.missionRow}>
      <Text style={{ fontSize: 18 }}>{done ? '✅' : '⬜'}</Text>
      <Text style={[styles.body, { color: theme.text, flex: 1 }]}>{children}</Text>
    </View>
  );
}

function MiniStat({ theme, label, value }) {
  return (
    <View style={[styles.miniStat, { backgroundColor: theme.card2 }]}> 
      <Text style={[styles.miniStatValue, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.miniStatLabel, { color: theme.muted }]}>{label}</Text>
    </View>
  );
}

function StatCard({ theme, label, value }) {
  return (
    <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}> 
      <Text style={[styles.bigStat, { color: theme.primary }]}>{value}</Text>
      <Text style={[styles.body, { color: theme.muted }]}>{label}</Text>
    </View>
  );
}

function ProgressBar({ theme, value, color, tall }) {
  const safeValue = Math.max(0, Math.min(100, value || 0));
  return (
    <View style={[styles.progressOuter, { backgroundColor: theme.darkMode ? '#263047' : '#FFE4E6', height: tall ? 14 : 10 }]}> 
      <View style={[styles.progressInner, { width: `${safeValue}%`, backgroundColor: color || theme.primary }]} />
    </View>
  );
}

function InfoBlock({ theme, title, emoji, items, numbered }) {
  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}> 
      <Text style={[styles.cardTitle, { color: theme.text }]}>{emoji} {title}</Text>
      {items.map((item, index) => (
        <View key={`${title}-${index}`} style={styles.listRow}>
          <Text style={[styles.body, { color: theme.primary }]}>{numbered ? `${index + 1}.` : '•'}</Text>
          <Text style={[styles.body, { color: theme.muted, flex: 1 }]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function TopBack({ theme, onPress, title }) {
  return (
    <View style={styles.topBackRow}>
      <Pressable onPress={onPress} style={[styles.backButton, { backgroundColor: theme.card, borderColor: theme.border }]}> 
        <Text style={[styles.backButtonText, { color: theme.text }]}>← {title}</Text>
      </Pressable>
    </View>
  );
}

function PrimaryButton({ theme, onPress, children }) {
  return (
    <Pressable onPress={onPress} style={[styles.primaryButton, { backgroundColor: theme.primary }]}> 
      <Text style={styles.primaryButtonText}>{children}</Text>
    </Pressable>
  );
}

function SecondaryButton({ theme, onPress, children }) {
  return (
    <Pressable onPress={onPress} style={[styles.secondaryButton, { backgroundColor: theme.card, borderColor: theme.border }]}> 
      <Text style={[styles.secondaryButtonText, { color: theme.text }]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  scrollContent: { padding: 18, paddingBottom: 36 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16 },
  headerRowCompact: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  headerButtons: { flexDirection: 'row', gap: 10 },
  kicker: { fontSize: 12, fontWeight: '900', letterSpacing: 1.5, marginBottom: 4 },
  heroTitle: { fontSize: 30, fontWeight: '900', lineHeight: 36 },
  title: { fontSize: 24, fontWeight: '800' },
  sectionTitle: { fontSize: 22, fontWeight: '900', marginTop: 16, marginBottom: 10 },
  card: { borderWidth: 1, borderRadius: 24, padding: 16, marginBottom: 14, shadowOpacity: 0.08, shadowRadius: 12, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: '900', marginBottom: 6 },
  body: { fontSize: 14, lineHeight: 20 },
  helperText: { fontSize: 12, marginTop: 6, lineHeight: 18 },
  smallCaps: { fontSize: 11, fontWeight: '900', letterSpacing: 1, marginTop: 6 },
  roundButton: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  avatarPicker: { width: 112, height: 112, borderRadius: 56, borderWidth: 2, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', overflow: 'hidden', marginBottom: 8 },
  avatarImage: { width: '100%', height: '100%' },
  avatarEmoji: { fontSize: 52 },
  onboardingProgress: { flexDirection: 'row', gap: 8, paddingHorizontal: 24 },
  onboardingProgressItem: { flex: 1, height: 6, borderRadius: 999 },
  profileSummary: { borderWidth: 1, borderRadius: 18, padding: 14, marginTop: 16 },
  inputGroup: { marginTop: 12 },
  label: { fontSize: 14, fontWeight: '800', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  chip: { borderWidth: 1, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 12 },
  chipText: { fontSize: 13, fontWeight: '800' },
  primaryButton: { borderRadius: 18, paddingVertical: 15, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', marginVertical: 8, flex: 1 },
  primaryButtonText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15 },
  secondaryButton: { borderRadius: 18, paddingVertical: 15, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', marginVertical: 8, borderWidth: 1, flex: 1 },
  secondaryButtonText: { fontWeight: '900', fontSize: 15 },
  buttonRow: { flexDirection: 'row', gap: 10 },
  profileHero: { flexDirection: 'row', gap: 14, borderWidth: 1, borderRadius: 26, padding: 14, marginBottom: 14, alignItems: 'center' },
  levelCard: { borderRadius: 26, padding: 18, marginBottom: 14, shadowColor: '#6D28D9', shadowOpacity: 0.25, shadowRadius: 14, elevation: 5 },
  levelTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  levelEyebrow: { color: '#EDE9FE', fontSize: 10, fontWeight: '900', letterSpacing: 1.4 },
  levelTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginTop: 3 },
  levelCaption: { color: '#EDE9FE', fontSize: 12, fontWeight: '700', marginTop: 9 },
  xpPill: { backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  xpPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
  profileImage: { width: 86, height: 86, borderRadius: 24 },
  profileImageFallback: { width: 86, height: 86, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  statRowMini: { flexDirection: 'row', gap: 8, marginTop: 10 },
  miniStat: { borderRadius: 14, paddingVertical: 8, paddingHorizontal: 10, minWidth: 66, alignItems: 'center' },
  miniStatValue: { fontSize: 15, fontWeight: '900' },
  miniStatLabel: { fontSize: 10, fontWeight: '800' },
  missionRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 10 },
  inlineCta: { borderRadius: 16, padding: 12, alignItems: 'center', marginTop: 14 },
  inlineCtaText: { color: '#FFFFFF', fontWeight: '900' },
  worldCard: { flexDirection: 'row', gap: 14, borderWidth: 2, borderRadius: 26, padding: 14, alignItems: 'center', marginBottom: 12 },
  worldBadge: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  worldBadgeText: { fontSize: 24 },
  worldBadgeImage: { width: '100%', height: '100%', borderRadius: 18 },
  worldBadgeLocked: { ...StyleSheet.absoluteFillObject, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(15,23,42,0.58)' },
  lockText: { fontWeight: '900', fontSize: 16 },
  worldStatus: { minWidth: 66, alignItems: 'center' },
  statusLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 0.5, marginTop: 4 },
  progressOuter: { width: '100%', borderRadius: 999, overflow: 'hidden', marginTop: 10 },
  progressInner: { height: '100%', borderRadius: 999 },
  arcHeader: { borderRadius: 28, padding: 22, marginBottom: 14, alignItems: 'center' },
  worldCoverImage: { width: '100%', height: 170, borderRadius: 20, marginBottom: 14 },
  arcEmoji: { fontSize: 42, marginBottom: 4 },
  arcTitle: { color: '#FFFFFF', fontSize: 26, fontWeight: '900', textAlign: 'center' },
  arcSubtitle: { color: '#F8FAFC', fontSize: 14, fontWeight: '700', textAlign: 'center', marginTop: 4 },
  lessonCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderRadius: 22, padding: 14, marginBottom: 12 },
  lessonNumber: { width: 38, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  lessonNumberText: { color: '#FFFFFF', fontWeight: '900' },
  topBackRow: { flexDirection: 'row', marginBottom: 12 },
  backButton: { borderWidth: 1, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 14 },
  backButtonText: { fontWeight: '900' },
  listRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  visualCard: { borderWidth: 2, borderRadius: 24, padding: 12, marginBottom: 14, overflow: 'hidden' },
  visualHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 4, marginBottom: 10 },
  visualIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  visualIconText: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  lessonGuideImage: { width: '100%', height: 190, borderRadius: 16, backgroundColor: '#FFF7ED' },
  openGuidePill: { position: 'absolute', right: 10, bottom: 10, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  openGuideText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900', letterSpacing: 0.7 },
  guideModal: { flex: 1, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 18 },
  guideModalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  guideCloseButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  guideCloseText: { fontSize: 30, fontWeight: '500', lineHeight: 32 },
  guideFrame: { alignSelf: 'center', borderWidth: 3, borderRadius: 24, overflow: 'hidden', backgroundColor: '#FFF7ED' },
  guideStepBadge: { position: 'absolute', top: 12, right: 12, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7 },
  guideStepBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
  guideExplanation: { borderWidth: 1, borderRadius: 20, padding: 14, marginTop: 10 },
  guideDots: { flexDirection: 'row', justifyContent: 'center', gap: 7, marginTop: 12 },
  guideDot: { width: 8, height: 8, borderRadius: 4 },
  guideNav: { flexDirection: 'row', gap: 10, marginTop: 10 },
  guideNavButton: { flex: 1, minHeight: 48, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  guideNavText: { fontSize: 14, fontWeight: '900' },
  sessionHero: { borderRadius: 28, padding: 22, marginBottom: 14, alignItems: 'center' },
  clickerButton: { height: 150, borderRadius: 80, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  clickerText: { color: '#FFFFFF', fontWeight: '900', fontSize: 42, letterSpacing: 2 },
  clickerSub: { color: '#FCE7F3', fontWeight: '900', marginTop: 4 },
  starGrid: { gap: 10, marginTop: 8 },
  starButton: { borderWidth: 1, borderRadius: 18, padding: 12 },
  starIcon: { fontSize: 18, marginBottom: 4 },
  starLabel: { fontSize: 12, fontWeight: '700' },
  bigScore: { fontSize: 54, fontWeight: '900', textAlign: 'center', marginVertical: 8 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 14 },
  statCard: { width: '47.8%', borderWidth: 1, borderRadius: 22, padding: 16, alignItems: 'center' },
  bigStat: { fontSize: 30, fontWeight: '900' }
});
