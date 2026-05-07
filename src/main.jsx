import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Check,
  Circle,
  ClipboardList,
  Edit3,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import "./styles.css";

const STORAGE_KEY = "codex.todo-app.items";

const seedTodos = [
  {
    id: crypto.randomUUID(),
    title: "Create your first task",
    notes: "Use the form above to add anything you want to remember.",
    done: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Mark a task complete",
    notes: "Click the circle beside a task to update its status.",
    done: true,
    createdAt: new Date().toISOString(),
  },
];

function readStoredTodos() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value ? JSON.parse(value) : seedTodos;
  } catch {
    return seedTodos;
  }
}

function App() {
  const [todos, setTodos] = useState(readStoredTodos);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftNotes, setDraftNotes] = useState("");

  function persist(nextTodos) {
    setTodos(nextTodos);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTodos));
  }

  function createTodo(event) {
    event.preventDefault();
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      return;
    }

    persist([
      {
        id: crypto.randomUUID(),
        title: cleanTitle,
        notes: notes.trim(),
        done: false,
        createdAt: new Date().toISOString(),
      },
      ...todos,
    ]);

    setTitle("");
    setNotes("");
  }

  function toggleTodo(id) {
    persist(
      todos.map((todo) =>
        todo.id === id ? { ...todo, done: !todo.done } : todo,
      ),
    );
  }

  function deleteTodo(id) {
    if (editingId === id) {
      cancelEditing();
    }

    persist(todos.filter((todo) => todo.id !== id));
  }

  function startEditing(todo) {
    setEditingId(todo.id);
    setDraftTitle(todo.title);
    setDraftNotes(todo.notes);
  }

  function saveEditing(id) {
    const cleanTitle = draftTitle.trim();

    if (!cleanTitle) {
      return;
    }

    persist(
      todos.map((todo) =>
        todo.id === id
          ? { ...todo, title: cleanTitle, notes: draftNotes.trim() }
          : todo,
      ),
    );
    cancelEditing();
  }

  function cancelEditing() {
    setEditingId(null);
    setDraftTitle("");
    setDraftNotes("");
  }

  const filteredTodos = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return todos.filter((todo) => {
      const matchesFilter =
        filter === "all" || (filter === "active" ? !todo.done : todo.done);
      const matchesQuery =
        !normalizedQuery ||
        todo.title.toLowerCase().includes(normalizedQuery) ||
        todo.notes.toLowerCase().includes(normalizedQuery);

      return matchesFilter && matchesQuery;
    });
  }, [todos, query, filter]);

  const completedCount = todos.filter((todo) => todo.done).length;
  const activeCount = todos.length - completedCount;

  return (
    <main className="app-shell">
      <section className="workspace" aria-labelledby="app-title">
        <header className="app-header">
          <div>
            <p className="eyebrow">React Todo</p>
            <h1 id="app-title">Task Board</h1>
          </div>
          <div className="summary" aria-label="Task summary">
            <span>{activeCount} active</span>
            <span>{completedCount} done</span>
          </div>
        </header>

        <form className="todo-form" onSubmit={createTodo}>
          <label htmlFor="todo-title">Task</label>
          <div className="form-row">
            <input
              id="todo-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Add a task"
              maxLength={90}
            />
            <button type="submit" className="primary-action" aria-label="Add task">
              <Plus size={20} aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Optional notes"
            rows="3"
            maxLength={220}
          />
        </form>

        <div className="toolbar">
          <div className="search-box">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search tasks"
              aria-label="Search tasks"
            />
          </div>
          <div className="filter-tabs" aria-label="Filter tasks">
            {["all", "active", "done"].map((item) => (
              <button
                key={item}
                type="button"
                className={filter === item ? "active" : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <section className="todo-list" aria-live="polite">
          {filteredTodos.length ? (
            filteredTodos.map((todo) => (
              <article className={todo.done ? "todo-card done" : "todo-card"} key={todo.id}>
                <button
                  type="button"
                  className="status-button"
                  onClick={() => toggleTodo(todo.id)}
                  aria-label={todo.done ? "Mark active" : "Mark complete"}
                  title={todo.done ? "Mark active" : "Mark complete"}
                >
                  {todo.done ? (
                    <Check size={20} aria-hidden="true" />
                  ) : (
                    <Circle size={20} aria-hidden="true" />
                  )}
                </button>

                {editingId === todo.id ? (
                  <div className="edit-fields">
                    <input
                      value={draftTitle}
                      onChange={(event) => setDraftTitle(event.target.value)}
                      maxLength={90}
                      aria-label="Edit task title"
                    />
                    <textarea
                      value={draftNotes}
                      onChange={(event) => setDraftNotes(event.target.value)}
                      rows="3"
                      maxLength={220}
                      aria-label="Edit task notes"
                    />
                  </div>
                ) : (
                  <div className="todo-content">
                    <h2>{todo.title}</h2>
                    {todo.notes ? <p>{todo.notes}</p> : null}
                    <time dateTime={todo.createdAt}>
                      {new Intl.DateTimeFormat(undefined, {
                        month: "short",
                        day: "numeric",
                      }).format(new Date(todo.createdAt))}
                    </time>
                  </div>
                )}

                <div className="item-actions">
                  {editingId === todo.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => saveEditing(todo.id)}
                        aria-label="Save task"
                        title="Save"
                      >
                        <Save size={18} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelEditing}
                        aria-label="Cancel editing"
                        title="Cancel"
                      >
                        <X size={18} aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEditing(todo)}
                        aria-label="Edit task"
                        title="Edit"
                      >
                        <Edit3 size={18} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTodo(todo.id)}
                        aria-label="Delete task"
                        title="Delete"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">
              <ClipboardList size={36} aria-hidden="true" />
              <h2>No tasks found</h2>
              <p>Try another filter or add something new.</p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
