import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';

function App() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) loadTasks();
    else setTasks([]);
  }, [session]);

  async function signUp(e) {
    e.preventDefault();
    setLoading(true); setMessage('');
    const { error } = await supabase.auth.signUp({ email, password });
    setMessage(error ? error.message : 'Sign-up request successful. Check your email if confirmation is enabled, then sign in.');
    setLoading(false);
  }

  async function signIn(e) {
    e.preventDefault();
    setLoading(true); setMessage('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setMessage(error ? error.message : 'Signed in successfully.');
    setLoading(false);
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    setMessage(error ? error.message : 'Signed out.');
  }

  async function loadTasks() {
    const { data, error } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
    if (error) setMessage(error.message);
    else setTasks(data || []);
  }

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const { error } = await supabase.from('tasks').insert({ title: title.trim(), user_id: session.user.id });
    if (error) setMessage(error.message);
    else { setTitle(''); await loadTasks(); }
  }

  async function toggleTask(task) {
    const { error } = await supabase.from('tasks').update({ completed: !task.completed }).eq('id', task.id);
    if (error) setMessage(error.message);
    else await loadTasks();
  }

  async function deleteTask(id) {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) setMessage(error.message);
    else await loadTasks();
  }

  if (!session) return (
    <main className="auth-shell">
      <section className="panel">
        <p className="eyebrow">REACT + SUPABASE</p>
        <h1>Welcome</h1>
        <p className="muted">Create an account or sign in to manage your cloud tasks.</p>
        <form onSubmit={signIn}>
          <label>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" minLength="6" value={password} onChange={e => setPassword(e.target.value)} required />
          <button disabled={loading}>Sign in</button>
        </form>
        <button className="secondary full" disabled={loading} onClick={signUp}>Create account</button>
        {message && <p className="message">{message}</p>}
      </section>
    </main>
  );

  return (
    <main className="container">
      <header className="topbar">
        <div><p className="eyebrow">SUPABASE TASKS</p><h1>Your cloud task list</h1><p className="muted">Signed in as {session.user.email}</p></div>
        <button className="secondary" onClick={signOut}>Sign out</button>
      </header>
      <form className="add-form" onSubmit={addTask}>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="What do you need to do?" required />
        <button>Add task</button>
      </form>
      {message && <p className="message">{message}</p>}
      <section className="task-list">
        {tasks.length === 0 ? <p className="muted">No tasks yet. Add your first one.</p> : tasks.map(task => (
          <article className="task" key={task.id}>
            <label className={task.completed ? 'completed' : ''}>
              <input type="checkbox" checked={task.completed} onChange={() => toggleTask(task)} />
              {task.title}
            </label>
            <button className="danger" onClick={() => deleteTask(task.id)}>Delete</button>
          </article>
        ))}
      </section>
    </main>
  );
}
export default App;