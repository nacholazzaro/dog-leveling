export const PASSING_SCORE = 70;

function validRatings(ratings = []) {
  return ratings
    .map(Number)
    .filter((rating) => Number.isFinite(rating) && rating >= 1 && rating <= 5);
}

export function scoreFromRatings(ratings = []) {
  const values = validRatings(ratings);
  if (!values.length) return 0;
  const sum = values.reduce((acc, value) => acc + value, 0);
  return Math.round((sum / (values.length * 5)) * 100);
}

export function starsAverage(ratings = []) {
  const values = validRatings(ratings);
  if (!values.length) return 0;
  const sum = values.reduce((acc, value) => acc + value, 0);
  return Number((sum / values.length).toFixed(1));
}

export function getLessonSessions(sessions, lessonId) {
  return sessions.filter((session) => session.lessonId === lessonId);
}

export function getBestLessonScore(sessions, lessonId) {
  const lessonSessions = getLessonSessions(sessions, lessonId);
  if (!lessonSessions.length) return 0;
  return Math.max(...lessonSessions.map((session) => session.score || 0));
}

export function getLessonStats(sessions, lessonId) {
  const lessonSessions = getLessonSessions(sessions, lessonId);
  if (!lessonSessions.length) {
    return {
      sessionCount: 0,
      totalRepetitions: 0,
      bestScore: 0,
      averageScore: 0,
      averageStars: 0,
      lastScore: 0
    };
  }

  const scores = lessonSessions.map((session) => Number(session.score) || 0);
  const ratings = lessonSessions.flatMap((session) => session.ratings || []);

  return {
    sessionCount: lessonSessions.length,
    totalRepetitions: ratings.length,
    bestScore: Math.max(...scores),
    averageScore: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length),
    averageStars: starsAverage(ratings),
    lastScore: scores[0]
  };
}

export function getWorldScore(world, sessions) {
  if (!world.lessons.length) return 0;
  const scores = world.lessons.map((lesson) => getBestLessonScore(sessions, lesson.id));
  const completedScores = scores.filter((score) => score > 0);
  if (!completedScores.length) return 0;
  return Math.round(completedScores.reduce((acc, score) => acc + score, 0) / world.lessons.length);
}

export function isWorldCompleted(world, sessions) {
  if (!world.lessons.length) return false;
  return world.lessons.every((lesson) => getBestLessonScore(sessions, lesson.id) > 0);
}

export function canUnlockWorld(worlds, worldIndex, sessions) {
  if (worldIndex === 0) return true;
  const previous = worlds[worldIndex - 1];
  const previousScore = getWorldScore(previous, sessions);
  return isWorldCompleted(previous, sessions) && previousScore >= previous.minScoreToUnlockNext;
}

export function getTrainingDays(sessions) {
  const unique = new Set(sessions.map((session) => new Date(session.createdAt).toDateString()));
  return unique.size;
}

export function getCurrentStreak(sessions) {
  if (!sessions.length) return 0;
  const daySet = new Set(sessions.map((session) => new Date(session.createdAt).toDateString()));
  let streak = 0;
  const cursor = new Date();
  while (daySet.has(cursor.toDateString())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getOverallAverage(sessions) {
  if (!sessions.length) return 0;
  return Math.round(sessions.reduce((acc, session) => acc + (session.score || 0), 0) / sessions.length);
}
