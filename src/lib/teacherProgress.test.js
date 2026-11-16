import { describe, expect, it } from 'vitest';
import { buildTeacherActivityProgress } from './teacherProgress.js';

describe('buildTeacherActivityProgress', () => {
  const activities = [
    { id: 'beginning-sounds', title: 'Beginning Sounds' },
    { id: 'rhyming-words', title: 'Rhyming Words' },
  ];

  it('keeps one activity row and uses its most recent attempt', () => {
    const attempts = [
      {
        id: 'older-attempt',
        activity_id: 'beginning-sounds',
        correct_count: 2,
        question_count: 5,
        completed_at: '2026-11-01T10:00:00.000Z',
      },
      {
        id: 'newest-attempt',
        activity_id: 'beginning-sounds',
        correct_count: 4,
        question_count: 5,
        completed_at: '2026-11-03T10:00:00.000Z',
      },
    ];

    const report = buildTeacherActivityProgress(activities, attempts);

    expect(report).toHaveLength(2);
    expect(report.filter((row) => row.activity.id === 'beginning-sounds')).toHaveLength(1);
    expect(report[0]).toMatchObject({
      latestAttempt: {
        id: 'newest-attempt',
        correct_count: 4,
        question_count: 5,
      },
      completed: true,
      completionDate: '2026-11-03T10:00:00.000Z',
      starsEarned: 6,
    });
  });

  it('keeps an unfinished catalog activity with no score or completion date', () => {
    const [unfinished] = buildTeacherActivityProgress(activities, []);

    expect(unfinished).toMatchObject({
      activity: activities[0],
      latestAttempt: null,
      completed: false,
      completionDate: null,
      starsEarned: 0,
    });
  });
});
