function completionTime(attempt) {
  if (!attempt?.completed_at) return Number.NEGATIVE_INFINITY;
  const timestamp = Date.parse(attempt.completed_at);
  return Number.isFinite(timestamp) ? timestamp : Number.NEGATIVE_INFINITY;
}

/** Build one Teacher report row per catalog activity from saved attempts. */
export function buildTeacherActivityProgress(activities = [], attempts = []) {
  const activityIds = new Set(activities.map((activity) => activity.id));
  const latestByActivity = new Map();
  const starsByActivity = new Map();

  for (const attempt of attempts) {
    if (!activityIds.has(attempt.activity_id)) continue;

    starsByActivity.set(
      attempt.activity_id,
      (starsByActivity.get(attempt.activity_id) ?? 0) + attempt.correct_count,
    );

    const latest = latestByActivity.get(attempt.activity_id);
    if (!latest || completionTime(attempt) > completionTime(latest)) {
      latestByActivity.set(attempt.activity_id, attempt);
    }
  }

  return activities.map((activity) => {
    const latestAttempt = latestByActivity.get(activity.id) ?? null;
    return {
      activity,
      latestAttempt,
      completed: latestAttempt !== null,
      completionDate: latestAttempt?.completed_at ?? null,
      starsEarned: starsByActivity.get(activity.id) ?? 0,
    };
  });
}
