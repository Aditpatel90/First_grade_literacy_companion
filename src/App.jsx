import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase.js';

function AppHeader({ session, role, onSignOut, signingOut }) {
  return (
    <header className="topbar">
      <a className="brand" href="#home" aria-label="First Grade Literacy Companion home">
        <span className="brand-icon" aria-hidden="true">📚</span>
        <span>Little Book Club</span>
      </a>
      {session ? (
        <div className="account-actions">
          {role && <span className="welcome-pill">{role === 'admin' ? 'School admin' : 'Teacher'}</span>}
          <button className="sign-out-button" type="button" onClick={onSignOut} disabled={signingOut}>
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      ) : (
        <span className="welcome-pill">A happy place to learn</span>
      )}
    </header>
  );
}

function LoginPanel({ onSubmit, onSignUp, loading, error, notice }) {
  const [mode, setMode] = useState('login');
  const isSignUp = mode === 'signup';

  function submit(event) {
    if (isSignUp) onSignUp(event);
    else onSubmit(event);
  }

  return (
    <section className="login-layout" aria-labelledby="login-heading">
      <div className="login-intro">
        <p className="eyebrow">READ · PLAY · GROW</p>
        <h1 id="login-heading">Every word is an adventure!</h1>
        <p className="hero-description">
          Sign in to your classroom and celebrate every step in a student’s reading journey.
        </p>
        <div className="login-illustration" aria-hidden="true">📚 <span>✦</span></div>
      </div>
      <form className="login-card" onSubmit={submit}>
        <span className="form-icon" aria-hidden="true">👋</span>
        <p className="eyebrow">{isSignUp ? 'TEACHER ACCOUNT' : 'STAFF SIGN IN'}</p>
        <h2>{isSignUp ? 'Join your classroom!' : 'Welcome back!'}</h2>
        <label className="field-label" htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
        <label className="field-label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete={isSignUp ? 'new-password' : 'current-password'} minLength="6" required />
        {error && <p className="form-message error-message" role="alert">{error}</p>}
        {notice && <p className="form-message success-message" role="status">{notice}</p>}
        <button className="start-button full-width" type="submit" disabled={loading}>
          {loading ? (isSignUp ? 'Creating account…' : 'Signing in…') : (isSignUp ? 'Create teacher account' : 'Sign in')}
        </button>
        <p className="form-hint">
          {isSignUp
            ? 'New accounts are created with the teacher role at the demo school.'
            : 'School admin accounts are created by a school administrator.'}
        </p>
        <button
          className="text-button"
          type="button"
          onClick={() => setMode(isSignUp ? 'login' : 'signup')}
          disabled={loading}
        >
          {isSignUp ? 'Already have an account? Sign in' : 'Need an account? Create account'}
        </button>
      </form>
    </section>
  );
}

function SiteAssistant() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function askAssistant(event) {
    event.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage || loading) return;

    setQuestion(trimmedMessage);
    setMessage('');
    setAnswer('');
    setError('');
    setLoading(true);

    try {
      const { data, error: functionError } = await supabase.functions.invoke('site-assistant', {
        body: { message: trimmedMessage },
      });
      if (functionError || typeof data?.answer !== 'string') {
        throw new Error('Assistant request failed');
      }
      setAnswer(data.answer);
    } catch {
      setError('I couldn’t get an answer just now. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        className="assistant-launcher"
        type="button"
        aria-expanded={open}
        aria-controls="site-assistant-panel"
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <span aria-hidden="true">💬</span> Need help?
      </button>
      {open && (
        <section className="assistant-panel" id="site-assistant-panel" aria-label="Site Assistant">
          <header className="assistant-header">
            <div>
              <p className="eyebrow">LITTLE BOOK CLUB</p>
              <h2>Site Assistant</h2>
            </div>
            <button className="assistant-close" type="button" aria-label="Close assistant" onClick={() => setOpen(false)}>
              ×
            </button>
          </header>
          <div className="assistant-content" aria-live="polite" aria-busy={loading}>
            <p className="assistant-welcome">Ask me how to use the First Grade Literacy Companion.</p>
            {question && <p className="assistant-question"><strong>You asked</strong><br />{question}</p>}
            {loading && <p className="assistant-loading" role="status">Thinking…</p>}
            {answer && <p className="assistant-answer"><strong>Site Assistant</strong><br />{answer}</p>}
            {error && <p className="form-message error-message" role="alert">{error}</p>}
          </div>
          <form className="assistant-form" onSubmit={askAssistant}>
            <label className="sr-only" htmlFor="assistant-message">Your question</label>
            <textarea
              id="assistant-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={500}
              placeholder="Type a question…"
              rows={2}
              required
              disabled={loading}
            />
            <button className="small-button" type="submit" disabled={loading || !message.trim()}>
              {loading ? 'Asking…' : 'Ask'}
            </button>
          </form>
        </section>
      )}
    </>
  );
}

function EmptyState({ children }) {
  return <p className="empty-state">{children}</p>;
}

function StudentCard({ student, className, latestAttempt, onSaveScore, saving }) {
  const [score, setScore] = useState('');
  const latestScore = latestAttempt
    ? Math.round((latestAttempt.correct_count / latestAttempt.question_count) * 100)
    : null;

  function submitScore(event) {
    event.preventDefault();
    const numericScore = Number(score);
    if (Number.isInteger(numericScore) && numericScore >= 0 && numericScore <= 100) {
      onSaveScore(student.id, numericScore);
      setScore('');
    }
  }

  return (
    <article className="student-card">
      <div className="student-card-heading">
        <span className="student-avatar" aria-hidden="true">🧒</span>
        <div>
          <h3>{student.display_name}</h3>
          <p>{className || 'Class'}</p>
        </div>
      </div>
      <div className="score-summary">
        <span>Latest literacy score</span>
        <strong>{latestScore === null ? '—' : `${latestScore}%`}</strong>
      </div>
      {latestAttempt && (
        <p className="score-date">Recorded {new Date(latestAttempt.completed_at).toLocaleDateString()}</p>
      )}
      {onSaveScore && (
        <form className="score-form" onSubmit={submitScore}>
          <label className="field-label" htmlFor={`score-${student.id}`}>Add score (0–100)</label>
          <div className="inline-form-row">
            <input
              id={`score-${student.id}`}
              type="number"
              min="0"
              max="100"
              step="1"
              inputMode="numeric"
              required
              value={score}
              onChange={(event) => setScore(event.target.value)}
            />
            <button className="small-button" type="submit" disabled={saving || score === ''}>
              {saving ? 'Saving…' : 'Save score'}
            </button>
          </div>
        </form>
      )}
    </article>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [booting, setBooting] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [loginError, setLoginError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [dashboardError, setDashboardError] = useState('');
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardVersion, setDashboardVersion] = useState(0);
  const [dashboard, setDashboard] = useState({ classes: [], students: [], attempts: [], teachers: [] });
  const [savingClass, setSavingClass] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);
  const [savingScoreFor, setSavingScoreFor] = useState('');

  useEffect(() => {
    if (!supabase) {
      setBooting(false);
      return undefined;
    }

    let active = true;

    async function loadProfile(userId) {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, school_id, display_name, role')
        .eq('id', userId)
        .maybeSingle();

      if (!active) return;
      if (error) {
        setProfileError('We could not load your school profile. Please try signing in again.');
        setProfile(null);
      } else if (!data) {
        setProfileError('This account is not assigned a teacher or school admin role yet. Ask your administrator to finish setup.');
        setProfile(null);
      } else {
        setProfileError('');
        setProfile(data);
      }
      setBooting(false);
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setProfile(null);
      setProfileError('');
      setActionError('');
      setActionNotice('');
      if (!nextSession) {
        setBooting(false);
        return;
      }
      setBooting(true);
      window.setTimeout(() => {
        if (active) void loadProfile(nextSession.user.id);
      }, 0);
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setProfileError('We could not restore your session. Please sign in again.');
        setBooting(false);
        return;
      }
      setSession(data.session);
      if (data.session) void loadProfile(data.session.user.id);
      else setBooting(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !profile || !session) return undefined;
    let active = true;

    async function loadDashboard() {
      setDashboardLoading(true);
      setDashboardError('');
      const classesQuery = supabase
        .from('classes')
        .select('id, name, teacher_id')
        .order('name');
      const studentsQuery = supabase
        .from('students')
        .select('id, display_name, class_id')
        .order('display_name');
      const attemptsQuery = supabase
        .from('activity_attempts')
        .select('id, student_id, correct_count, question_count, completed_at')
        .order('completed_at', { ascending: false });

      if (profile.role === 'teacher') classesQuery.eq('teacher_id', session.user.id);
      if (profile.role === 'admin') {
        classesQuery.eq('school_id', profile.school_id);
        studentsQuery.eq('school_id', profile.school_id);
        attemptsQuery.eq('school_id', profile.school_id);
      }

      const requests = [classesQuery, studentsQuery, attemptsQuery];
      if (profile.role === 'admin') {
        requests.push(
          supabase.from('profiles')
            .select('id, display_name')
            .eq('school_id', profile.school_id)
            .eq('role', 'teacher')
            .order('display_name'),
        );
      }

      const results = await Promise.all(requests);
      if (!active) return;
      const failedRequest = results.find((result) => result.error);
      if (failedRequest) {
        setDashboardError('We could not load the school data. Check that the Supabase setup SQL has been run.');
        setDashboardLoading(false);
        return;
      }
      setDashboard({
        classes: results[0].data ?? [],
        students: results[1].data ?? [],
        attempts: results[2].data ?? [],
        teachers: profile.role === 'admin' ? results[3].data ?? [] : [],
      });
      setDashboardLoading(false);
    }

    void loadDashboard();
    return () => { active = false; };
  }, [profile, session, dashboardVersion]);

  const classById = useMemo(
    () => new Map(dashboard.classes.map((classroom) => [classroom.id, classroom])),
    [dashboard.classes],
  );

  const latestAttemptByStudent = useMemo(() => {
    const attempts = new Map();
    for (const attempt of dashboard.attempts) {
      if (!attempts.has(attempt.student_id)) attempts.set(attempt.student_id, attempt);
    }
    return attempts;
  }, [dashboard.attempts]);

  const reloadDashboard = useCallback(() => setDashboardVersion((version) => version + 1), []);

  async function handleLogin(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoginLoading(true);
    setLoginError('');
    setAuthNotice('');
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get('email')).trim(),
      password: String(form.get('password')),
    });
    if (error) setLoginError('Sign-in failed. Check your email and password, then try again.');
    setLoginLoading(false);
  }

  async function handleSignUp(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoginLoading(true);
    setLoginError('');
    setAuthNotice('');
    const { data, error } = await supabase.auth.signUp({
      email: String(form.get('email')).trim(),
      password: String(form.get('password')),
    });
    if (error) {
      setLoginError(error.message || 'We could not create your account. Please try again.');
    } else if (data.session) {
      setAuthNotice('Your teacher account was created. You are now signed in.');
    } else {
      setAuthNotice('Your teacher account was created. Check your email for a confirmation link, then sign in.');
      event.currentTarget.reset();
    }
    setLoginLoading(false);
  }

  async function handleSignOut() {
    setSigningOut(true);
    const { error } = await supabase.auth.signOut();
    if (error) setActionError('We could not sign out. Please try again.');
    setSigningOut(false);
  }

  async function handleCreateClass(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get('className')).trim();
    if (!name || !profile || !session) return;
    setSavingClass(true);
    setActionError('');
    setActionNotice('');
    const { error } = await supabase.from('classes').insert({
      name,
      school_id: profile.school_id,
      teacher_id: session.user.id,
    });
    setSavingClass(false);
    if (error) setActionError('We could not save the class. Check your database setup and try again.');
    else {
      formElement.reset();
      setActionNotice('Your demo class was added.');
      reloadDashboard();
    }
  }

  async function handleCreateStudent(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const displayName = String(form.get('displayName')).trim();
    const classId = String(form.get('classId'));
    if (!displayName || !classId || !profile) return;
    setSavingStudent(true);
    setActionError('');
    setActionNotice('');
    const { error } = await supabase.from('students').insert({
      display_name: displayName,
      class_id: classId,
      school_id: profile.school_id,
    });
    setSavingStudent(false);
    if (error) setActionError('We could not save the demo student. Check your database setup and try again.');
    else {
      formElement.reset();
      setActionNotice('Your demo student was added.');
      reloadDashboard();
    }
  }

  async function handleSaveScore(studentId, score) {
    if (!profile || !session) return;
    setSavingScoreFor(studentId);
    setActionError('');
    setActionNotice('');
    const { error } = await supabase.from('activity_attempts').insert({
      school_id: profile.school_id,
      student_id: studentId,
      recorded_by: session.user.id,
      correct_count: score,
      question_count: 100,
    });
    setSavingScoreFor('');
    if (error) setActionError('We could not save the score. Check your database setup and try again.');
    else {
      setActionNotice('Literacy score saved.');
      reloadDashboard();
    }
  }

  if (!supabase) {
    return (
      <main className="page-shell">
        <AppHeader />
        <section className="notice-panel" role="alert">
          <h1>Supabase setup needed</h1>
          <p>Add the project URL and anon key to your local environment file, then restart Vite.</p>
        </section>
      </main>
    );
  }

  if (booting) {
    return <main className="page-shell"><AppHeader session={session} /><p className="loading-state">Opening your reading space…</p></main>;
  }

  if (!session) {
    return (
      <main className="page-shell">
        <AppHeader />
        <LoginPanel onSubmit={handleLogin} onSignUp={handleSignUp} loading={loginLoading} error={loginError || profileError} notice={authNotice} />
        <footer className="footer-note"><span aria-hidden="true">🌱</span> Small steps make strong readers.</footer>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="page-shell">
        <AppHeader session={session} onSignOut={handleSignOut} signingOut={signingOut} />
        <section className="notice-panel" role="status">
          <span className="form-icon" aria-hidden="true">🪴</span>
          <h1>One more setup step</h1>
          <p>{profileError || 'This account needs a school role before it can open a dashboard.'}</p>
          <p className="form-hint">A trusted administrator must assign the teacher or admin role in Supabase.</p>
        </section>
        <SiteAssistant />
      </main>
    );
  }

  const isAdmin = profile.role === 'admin';
  const classAverages = dashboard.classes.map((classroom) => {
    const classStudents = dashboard.students.filter((student) => student.class_id === classroom.id);
    const scores = classStudents
      .map((student) => latestAttemptByStudent.get(student.id))
      .filter(Boolean)
      .map((attempt) => (attempt.correct_count / attempt.question_count) * 100);
    return {
      ...classroom,
      studentCount: classStudents.length,
      average: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null,
    };
  });
  const schoolScores = [...latestAttemptByStudent.values()]
    .map((attempt) => (attempt.correct_count / attempt.question_count) * 100);
  const schoolAverage = schoolScores.length
    ? Math.round(schoolScores.reduce((sum, score) => sum + score, 0) / schoolScores.length)
    : null;

  return (
    <main className="page-shell">
      <AppHeader session={session} role={profile.role} onSignOut={handleSignOut} signingOut={signingOut} />
      <section className="dashboard-hero" aria-labelledby="dashboard-heading">
        <div>
          <p className="eyebrow">{isAdmin ? 'SCHOOL OVERVIEW' : 'YOUR READING ROOM'}</p>
          <h1 id="dashboard-heading">{isAdmin ? 'A school full of readers!' : `Welcome, ${profile.display_name}!`}</h1>
          <p className="hero-description">
            {isAdmin
              ? 'See how students and classrooms across your school are growing.'
              : 'Every practice moment helps your students grow into confident readers.'}
          </p>
        </div>
        <div className="dashboard-hero-art" aria-hidden="true">{isAdmin ? '🏫' : '📕'}<span>✦</span></div>
      </section>

      {actionError && <p className="form-message error-message" role="alert">{actionError}</p>}
      {actionNotice && <p className="form-message success-message" role="status">{actionNotice}</p>}
      {dashboardError && <p className="form-message error-message" role="alert">{dashboardError}</p>}

      {isAdmin ? (
        <section className="dashboard-content" aria-labelledby="school-data-heading">
          <div className="section-heading">
            <div><p className="eyebrow">SCHOOL SNAPSHOT</p><h2 id="school-data-heading">Classroom progress</h2></div>
            <span className="sticker-count">🏫 {dashboard.classes.length} classes</span>
          </div>
          {dashboardLoading ? <p className="loading-state">Loading school progress…</p> : (
            <>
              <div className="stats-grid">
                <article className="stat-card"><span>Teachers</span><strong>{dashboard.teachers.length}</strong></article>
                <article className="stat-card"><span>Classes</span><strong>{dashboard.classes.length}</strong></article>
                <article className="stat-card"><span>Demo students</span><strong>{dashboard.students.length}</strong></article>
                <article className="stat-card"><span>School average</span><strong>{schoolAverage === null ? '—' : `${schoolAverage}%`}</strong></article>
              </div>

              <div className="panel-block">
                <h2>Class comparison</h2>
                {classAverages.length ? (
                  <div className="class-summary-grid">
                    {classAverages.map((classroom) => (
                      <article className="class-summary-card" key={classroom.id}>
                        <span className="activity-icon blue" aria-hidden="true">📚</span>
                        <h3>{classroom.name}</h3>
                        <p>{classroom.studentCount} demo student{classroom.studentCount === 1 ? '' : 's'}</p>
                        <strong>{classroom.average === null ? 'No scores yet' : `${classroom.average}% average`}</strong>
                      </article>
                    ))}
                  </div>
                ) : <EmptyState>No classes have been added to this school yet.</EmptyState>}
              </div>

              <div className="panel-block">
                <h2>Students and latest scores</h2>
                {dashboard.students.length ? (
                  <div className="student-grid">
                    {dashboard.students.map((student) => (
                      <StudentCard
                        key={student.id}
                        student={student}
                        className={classById.get(student.class_id)?.name}
                        latestAttempt={latestAttemptByStudent.get(student.id)}
                      />
                    ))}
                  </div>
                ) : <EmptyState>Demo students will appear here after teachers add them to their classes.</EmptyState>}
              </div>
            </>
          )}
        </section>
      ) : (
        <section className="dashboard-content" aria-labelledby="teacher-data-heading">
          <div className="section-heading">
            <div><p className="eyebrow">YOUR CLASSROOM</p><h2 id="teacher-data-heading">Students and reading progress</h2></div>
            <span className="sticker-count">🌟 {dashboard.students.length} readers</span>
          </div>

          <div className="teacher-tools-grid">
            <form className="panel form-panel" onSubmit={handleCreateClass}>
              <p className="eyebrow">GET STARTED</p>
              <h2>Add a demo class</h2>
              <label className="field-label" htmlFor="class-name">Class name</label>
              <div className="inline-form-row">
                <input id="class-name" name="className" type="text" maxLength="80" placeholder="Room 1" required />
                <button className="small-button" type="submit" disabled={savingClass}>
                  {savingClass ? 'Adding…' : 'Add class'}
                </button>
              </div>
            </form>

            <form className="panel form-panel" onSubmit={handleCreateStudent}>
              <p className="eyebrow">FICTIONAL DATA ONLY</p>
              <h2>Add a demo student</h2>
              <label className="field-label" htmlFor="student-name">Student display name</label>
              <input id="student-name" name="displayName" type="text" maxLength="60" placeholder="Reader One" required />
              <label className="field-label" htmlFor="student-class">Class</label>
              <select id="student-class" name="classId" required disabled={!dashboard.classes.length} defaultValue="">
                <option value="" disabled>{dashboard.classes.length ? 'Choose a class' : 'Add a class first'}</option>
                {dashboard.classes.map((classroom) => <option key={classroom.id} value={classroom.id}>{classroom.name}</option>)}
              </select>
              <button className="small-button" type="submit" disabled={savingStudent || !dashboard.classes.length}>
                {savingStudent ? 'Adding…' : 'Add student'}
              </button>
            </form>
          </div>

          {dashboardLoading ? <p className="loading-state">Loading your class…</p> : (
            <div className="panel-block">
              <h2>Your demo students</h2>
              {dashboard.students.length ? (
                <div className="student-grid">
                  {dashboard.students.map((student) => (
                    <StudentCard
                      key={student.id}
                      student={student}
                      className={classById.get(student.class_id)?.name}
                      latestAttempt={latestAttemptByStudent.get(student.id)}
                      onSaveScore={handleSaveScore}
                      saving={savingScoreFor === student.id}
                    />
                  ))}
                </div>
              ) : <EmptyState>Add a demo class and student to begin tracking reading progress.</EmptyState>}
            </div>
          )}
        </section>
      )}

      <footer className="footer-note"><span aria-hidden="true">🌱</span> Small steps make strong readers.</footer>
      <SiteAssistant />
    </main>
  );
}

export default App;
