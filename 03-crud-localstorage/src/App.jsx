import { useEffect, useState } from 'react';

const STORAGE_KEY = 'internship-crud-tasks';

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingId !== null) {
      setTasks(current => current.map(task =>
        task.id === editingId ? { ...task, title: title.trim(), description: description.trim() } : task
      ));
      setEditingId(null);
    } else {
      setTasks(current => [
        { id: crypto.randomUUID(), title: title.trim(), description: description.trim(), completed: false },
        ...current
      ]);
    }
    setTitle('');
    setDescription('');
  }

  function startEdit(task) {
    setTitle(task.title);
    setDescription(task.description);
    setEditingId(task.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteTask(id) {
    setTasks(current => current.filter(task => task.id !== id));
    if (editingId === id) cancelEdit();
  }

  function toggleComplete(id) {
    setTasks(current => current.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  }

  function cancelEdit() {
    setEditingId(null);
    setTitle('');
    setDescription('');
  }

  return (
    <main className="container">
      <header>
        <p className="eyebrow">REACT + LOCALSTORAGE</p>
        <h1>My Task Manager</h1>
        <p className="subtitle">Create, update, complete and delete your tasks.</p>
      </header>

      <form className="task-form" onSubmit={handleSubmit}>
        <h2>{editingId ? 'Update task' : 'Add a new task'}</h2>
        <label htmlFor="title">Task title</label>
        <input id="title" value={title} onChange={e => setTitle(e.target.value)}
          placeholder="e.g. Complete React assignment" required />
        <label htmlFor="description">Description</label>
        <textarea id="description" value={description}
          onChange={e => setDescription(e.target.value)} placeholder="Add a few details..." rows="3" />
        <div className="form-actions">
          <button type="submit">{editingId ? 'Save changes' : 'Add task'}</button>
          {editingId && <button type="button" className="secondary" onClick={cancelEdit}>Cancel</button>}
        </div>
      </form>

      <section className="tasks">
        <div className="section-heading">
          <h2>Your tasks</h2><span>{tasks.length} total</span>
        </div>
        {tasks.length === 0 ? <p className="empty">No tasks yet. Add your first task above.</p> :
          tasks.map(task => (
            <article className={`task ${task.completed ? 'done' : ''}`} key={task.id}>
              <div className="task-content">
                <h3>{task.title}</h3>
                {task.description && <p>{task.description}</p>}
                <small>{task.completed ? 'Completed' : 'In progress'}</small>
              </div>
              <div className="task-actions">
                <button className="secondary" onClick={() => toggleComplete(task.id)}>
                  {task.completed ? 'Undo' : 'Complete'}
                </button>
                <button className="secondary" onClick={() => startEdit(task)}>Edit</button>
                <button className="danger" onClick={() => deleteTask(task.id)}>Delete</button>
              </div>
            </article>
          ))
        }
      </section>
      <footer>Tasks are saved in this browser using localStorage.</footer>
    </main>
  );
}

export default App;