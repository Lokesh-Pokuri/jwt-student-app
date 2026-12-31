
import React, { useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://jwt-student-backend-new.onrender.com/api";

function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );

    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");

    const [popup, setPopup] = useState({
        show: false,
        title: "",
        message: "",
        type: "success",
        action: null
    });

    // Custom popup
    const showPopup = (title, message, type = "success", action = null) => {
        setPopup({
            show: true,
            title,
            message,
            type,
            action
        });
    };

    const closePopup = () => {
        setPopup({
            show: false,
            title: "",
            message: "",
            type: "success",
            action: null
        });
    };

    // Login
    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API}/login`,
                { username, password }
            );

            const receivedToken = response.data.token;

            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);
            setMessage("Login successful!");

            showPopup(
                "Login Successful",
                "Welcome to Secure Student Management!",
                "success"
            );

            await fetchStudents(receivedToken);

        } catch (error) {
            const errorMessage =
                error.response?.data?.message || "Login failed";

            setMessage(errorMessage);

            showPopup("Login Failed", errorMessage, "error");
        }
    };

    // Fetch students
    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(
                `${API}/students`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`
                    }
                }
            );

            setStudents(response.data.students);

        } catch (error) {
            const errorMessage =
                error.response?.data?.message ||
                "Unable to fetch students";

            setMessage(errorMessage);

            showPopup("Error", errorMessage, "error");
        }
    };

    // Add student
    const addStudent = async (e) => {
        e.preventDefault();

        try {
            await axios.post(
                `${API}/students`,
                { name, course },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setName("");
            setCourse("");

            setMessage("Student added successfully!");

            showPopup(
                "Success!",
                "Student added successfully!",
                "success"
            );

            await fetchStudents();

        } catch (error) {
            const errorMessage =
                error.response?.data?.message ||
                "Unable to add student";

            setMessage(errorMessage);

            showPopup(
                "Duplicate Entry!",
                errorMessage,
                "error"
            );
        }
    };

    // Delete student - custom confirmation popup
    const deleteStudent = (id) => {
        showPopup(
            "Confirm Delete",
            "Are you sure you want to delete this student?",
            "warning",
            async () => {
                try {
                    await axios.delete(
                        `${API}/students/${id}`,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    closePopup();

                    await fetchStudents();

                    setMessage("Student deleted successfully!");

                    showPopup(
                        "Success!",
                        "Student deleted successfully!",
                        "success"
                    );

                } catch (error) {
                    const errorMessage =
                        error.response?.data?.message ||
                        "Delete failed";

                    showPopup("Error", errorMessage, "error");
                }
            }
        );
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");

        setToken("");
        setStudents([]);

        setMessage("Logged out successfully!");

        showPopup(
            "Logged Out",
            "You have successfully logged out.",
            "success"
        );
    };

    return (
        <div className="container">

            <h1>Secure Student Management</h1>

            <p className="message">{message}</p>

            {!token ? (

                <form onSubmit={handleLogin} className="login">

                    <h2>User Login</h2>

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Login</button>

                </form>

            ) : (

                <div>

                    <h2>Student Dashboard</h2>

                    <p>JWT Authentication Successful!</p>

                    <button onClick={logout}>Logout</button>

                    <button onClick={() => fetchStudents()}>
                        Get Students
                    </button>

                    <form onSubmit={addStudent} className="add-form">

                        <h3>Add New Student</h3>

                        <input
                            placeholder="Student Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <input
                            placeholder="Course"
                            value={course}
                            onChange={(e) => setCourse(e.target.value)}
                            required
                        />

                        <button type="submit">Add Student</button>

                    </form>

                    <h3>Student List</h3>

                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {students.map((student) => (
                                <tr key={student.id}>
                                    <td>{student.id}</td>
                                    <td>{student.name}</td>
                                    <td>{student.course}</td>
                                    <td>
                                        <button
                                            onClick={() => deleteStudent(student.id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                </div>

            )}

            {/* CUSTOM CENTER POPUP */}
            {popup.show && (
                <div className="modal-overlay">
                    <div className={`modal-box ${popup.type}`}>

                        <div className="modal-icon">
                            {popup.type === "error" ? "!" :
                             popup.type === "warning" ? "?" : "✓"}
                        </div>

                        <h2>{popup.title}</h2>

                        <p>{popup.message}</p>

                        {popup.action ? (
                            <div className="modal-actions">
                                <button
                                    className="cancel-button"
                                    onClick={closePopup}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="confirm-button"
                                    onClick={popup.action}
                                >
                                    Yes, Delete
                                </button>
                            </div>
                        ) : (
                            <button
                                className="modal-button"
                                onClick={closePopup}
                            >
                                OK
                            </button>
                        )}

                    </div>
                </div>
            )}

        </div>
    );
}

export default App;
