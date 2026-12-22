import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000';

function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState('');
  const [age, setAge] = useState('');
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState(null);

  // Load students from MySQL through Backend
  async function fetchStudents() {
    try {
      const response = await fetch(`${API_URL}/students`);
      if (!response.ok) throw new Error('Failed to load students');

      const data = await response.json();
      setStudents(data);
    } catch (error) {
      alert('Cannot connect to Backend. Check server!');
      console.error(error);
    }
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  // Add or Update Student
  async function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !course || !age) {
      alert('Please fill all fields');
      return;
    }

    const studentData = {
      name,
      email,
      course,
      age: Number(age)
    };

    try {
      const url = editId
        ? `${API_URL}/students/${editId}`
        : `${API_URL}/students`;

      const method = editId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(studentData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || result.error || 'Operation failed');
      }

      alert(result.message);
      clearForm();
      fetchStudents();

    } catch (error) {
      alert(error.message);
    }
  }

  // Clear Form
  function clearForm() {
    setName('');
    setEmail('');
    setCourse('');
    setAge('');
    setEditId(null);
  }

  // Edit Student
  function editStudent(student) {
    setName(student.name);
    setEmail(student.email);
    setCourse(student.course);
    setAge(String(student.age));
    setEditId(student.id);
  }

  // Delete Student
  async function deleteStudent(id) {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        const response = await fetch(`${API_URL}/students/${id}`, {
          method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Delete failed');
        }

        alert(result.message);
        fetchStudents();

      } catch (error) {
        alert(error.message);
      }
    }
  }

  // Search Student
  async function handleSearch(value) {
    setSearch(value);

    if (!value.trim()) {
      fetchStudents();
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/students/search/${encodeURIComponent(value)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error('Search failed');
      }

      setStudents(data);

    } catch (error) {
      console.error(error);
      alert('Search failed');
    }
  }

  return (
    <div className="container">
      <h1>Student Management System</h1>
      <p>Register and manage student details</p>

      <form onSubmit={handleSubmit} className="student-form">
        <h2>{editId ? 'Edit Student' : 'Add New Student'}</h2>

        <input
          placeholder="Student Name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <select
          value={course}
          onChange={e => setCourse(e.target.value)}
          required
        >
          <option value="">Select Course</option>
          <option value="B.Tech IT">B.Tech IT</option>
          <option value="B.E CSE">B.E CSE</option>
          <option value="B.E ECE">B.E ECE</option>
          <option value="B.Sc CS">B.Sc CS</option>
        </select>

        <input
          type="number"
          placeholder="Student Age"
          value={age}
          onChange={e => setAge(e.target.value)}
          min="1"
          required
        />

        <button type="submit">
          {editId ? 'Update Student' : 'Register Student'}
        </button>

        {editId && (
          <button type="button" onClick={clearForm}>
            Cancel Edit
          </button>
        )}
      </form>

      <section className="student-list">
        <h2>Student List ({students.length})</h2>

        <input
          placeholder="Search students..."
          value={search}
          onChange={e => handleSearch(e.target.value)}
        />

        {students.map(student => (
          <div className="student-card" key={student.id}>
            <div>
              <h3>{student.name}</h3>
              <p>{student.email}</p>
              <p>{student.course}</p>
              <p>Age: {student.age}</p>
            </div>

            <button onClick={() => editStudent(student)}>
              Edit
            </button>

            <button
              className="delete"
              onClick={() => deleteStudent(student.id)}
            >
              Delete
            </button>
          </div>
        ))}

        {students.length === 0 && <p>No students found.</p>}
      </section>
    </div>
  );
}

export default App;