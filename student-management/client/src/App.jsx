import { useCallback, useEffect, useState } from "react";

const emptyForm = {
    name: "",
    rollNumber: "",
    course: "",
    age: "",
    email: "",
};

function getErrorMessage(error) {
    return error instanceof Error ? error.message : "Something went wrong.";
}

async function requestStudents(path, options) {
    const response = await fetch(path, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options?.headers,
        },
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
        const message = result.message || result.errors?.join(" ") || "The request could not be completed.";
        throw new Error(message);
    }
    return result;
}

function App() {
    const [students, setStudents] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const loadStudents = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            setStudents(await requestStudents("/students"));
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadStudents();
    }, [loadStudents]);

    function updateField(event) {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    }

    function startEditing(student) {
        setEditingId(student._id);
        setForm({
            name: student.name,
            rollNumber: student.rollNumber,
            course: student.course,
            age: String(student.age),
            email: student.email,
        });
        setError("");
        document.querySelector("#student-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function resetForm() {
        setForm(emptyForm);
        setEditingId(null);
    }

    async function submitForm(event) {
        event.preventDefault();
        setSaving(true);
        setError("");
        try {
            const payload = { ...form, age: Number(form.age) };
            const path = editingId ? `/students/${editingId}` : "/students";
            await requestStudents(path, {
                method: editingId ? "PUT" : "POST",
                body: JSON.stringify(payload),
            });
            resetForm();
            await loadStudents();
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setSaving(false);
        }
    }

    async function deleteStudent(student) {
        if (!window.confirm(`Delete ${student.name}'s record?`)) {
            return;
        }
        setError("");
        try {
            await requestStudents(`/students/${student._id}`, { method: "DELETE" });
            if (editingId === student._id) {
                resetForm();
            }
            await loadStudents();
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        }
    }

    return (
        <main className="page-shell">
            <header className="hero">
                <div className="hero-copy">
                    <span className="eyebrow">WORKSHOP-I · STUDENT RECORDS</span>
                    <h1>Student Management</h1>
                    <p>Add, update, and find your student records in one clear workspace.</p>
                </div>
                <div className="summary-card" aria-label={`${students.length} student records`}>
                    <span className="summary-number">{students.length}</span>
                    <span className="summary-label">Students</span>
                </div>
            </header>

            {error && (
                <div className="notice error-notice" role="alert">
                    <span>{error}</span>
                    <button className="text-button" type="button" onClick={() => setError("")}>Dismiss</button>
                </div>
            )}

            <section className="content-grid">
                <form id="student-form" className="panel form-panel" onSubmit={submitForm}>
                    <div className="panel-heading">
                        <div>
                            <span className="eyebrow">{editingId ? "UPDATE RECORD" : "NEW RECORD"}</span>
                            <h2>{editingId ? "Edit student" : "Add a student"}</h2>
                        </div>
                        {editingId && <button className="text-button" type="button" onClick={resetForm}>Cancel</button>}
                    </div>

                    <label>
                        Full name
                        <input name="name" value={form.name} onChange={updateField} minLength="2" maxLength="80" required />
                    </label>
                    <div className="field-row">
                        <label>
                            Roll number
                            <input name="rollNumber" value={form.rollNumber} onChange={updateField} maxLength="30" required />
                        </label>
                        <label>
                            Course
                            <input name="course" value={form.course} onChange={updateField} maxLength="80" required />
                        </label>
                    </div>
                    <div className="field-row">
                        <label>
                            Age
                            <input name="age" type="number" value={form.age} onChange={updateField} min="1" max="120" step="1" required />
                        </label>
                        <label>
                            Email
                            <input name="email" type="email" value={form.email} onChange={updateField} maxLength="254" required />
                        </label>
                    </div>
                    <button className="primary-button" type="submit" disabled={saving}>
                        {saving ? "Saving..." : editingId ? "Save changes" : "Add student"}
                    </button>
                </form>

                <section className="panel list-panel" aria-labelledby="student-list-title">
                    <div className="panel-heading">
                        <div>
                            <span className="eyebrow">DIRECTORY</span>
                            <h2 id="student-list-title">All students</h2>
                        </div>
                        <button className="text-button" type="button" onClick={loadStudents} disabled={loading}>
                            Refresh
                        </button>
                    </div>

                    {loading ? (
                        <p className="empty-state" role="status">Loading student records...</p>
                    ) : students.length === 0 ? (
                        <p className="empty-state">No students yet. Add the first record using the form.</p>
                    ) : (
                        <div className="student-list">
                            {students.map((student) => (
                                <article className="student-card" key={student._id}>
                                    <div className="student-avatar" aria-hidden="true">
                                        {student.name.slice(0, 1).toUpperCase()}
                                    </div>
                                    <div className="student-details">
                                        <h3>{student.name}</h3>
                                        <p>{student.rollNumber} <span>·</span> {student.course}</p>
                                        <p>{student.age} years <span>·</span> {student.email}</p>
                                    </div>
                                    <div className="student-actions">
                                        <button className="text-button" type="button" onClick={() => startEditing(student)}>Edit</button>
                                        <button className="text-button danger-button" type="button" onClick={() => deleteStudent(student)}>Delete</button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </section>
            <footer>Student records are stored in the <code>studentDB.students</code> collection.</footer>
        </main>
    );
}

export default App;
