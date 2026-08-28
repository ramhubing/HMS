import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

/* =========================================================
   DJANGO API
========================================================= */

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";


/* =========================================================
   MAIN APP
========================================================= */

export default function App() {

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("hmsUser")) || null;
    } catch {
      return null;
    }
  });

  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  /* =======================================================
     LOAD STUDENTS FROM MONGODB
  ======================================================= */

  const loadStudents = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/students/`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load students"
        );
      }

      const mongoStudents =
        data.students || [];

      setStudents(
        mongoStudents.map((student) => ({
          id:
            student.id ||
            student._id,

          name:
            student.name || "",

          rollNo:
            student.rollNo ||
            student.roll_no ||
            "",

          department:
            student.department || "",

          year:
            student.year || "",

          phone:
            student.phone || "",

          block:
            student.block || "",

          room:
            student.room || "",

          status:
            student.status ||
            "Present",

          total_fees:
            student.total_fees || 0,

          pending_fees:
            student.pending_fees || 0,

          hostel_status:
            student.hostel_status ||
            "Active",
        }))
      );

    } catch (err) {

      console.error(err);

      setError(
        "Cannot connect to Django server."
      );

    } finally {

      setLoading(false);

    }
  };


  /* LOAD FROM MONGODB WHEN APP STARTS */

  useEffect(() => {
    loadStudents();
  }, []);


  /* =======================================================
     SAVE USER
  ======================================================= */

  useEffect(() => {

    if (user) {

      localStorage.setItem(
        "hmsUser",
        JSON.stringify(user)
      );

    } else {

      localStorage.removeItem(
        "hmsUser"
      );

    }

  }, [user]);


  /* =======================================================
     LOGIN
  ======================================================= */

  const login = (role, username) => {

    if (!username.trim()) {
      return false;
    }


    if (role === "admin") {

      setUser({
        role: "admin",
        name: "Hostel Administrator",
      });

    } else {

      const student =
        students.find(
          (s) =>
            s.rollNo &&
            s.rollNo.toLowerCase() ===
            username.toLowerCase()
        );

      if (!student) {

        alert(
          "Student not found in MongoDB."
        );

        return false;
      }


      setUser({

        role: "student",

        name: student.name,

        studentId: student.id,

      });

    }

    return true;
  };


  /* =======================================================
     LOGOUT
  ======================================================= */

  const logout = () => {
    setUser(null);
  };


  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {

    return (
      <div className="loading-screen">

        <h2>
          HMS
        </h2>

        <p>
          Loading students from MongoDB...
        </p>

      </div>
    );
  }


  /* =======================================================
     LOGIN
  ======================================================= */

  if (!user) {

    return (
      <LoginPage
        onLogin={login}
      />
    );
  }


  /* =======================================================
     ADMIN
  ======================================================= */

  if (user.role === "admin") {

    return (
      <AdminDashboard

        students={students}

        setStudents={setStudents}

        loadStudents={loadStudents}

        logout={logout}

      />
    );
  }


  /* =======================================================
     STUDENT
  ======================================================= */

  const currentStudent =
    students.find(
      (student) =>
        String(student.id) ===
        String(user.studentId)
    );


  if (!currentStudent) {

    return (
      <div className="loading-screen">

        <h2>
          Student not found
        </h2>

        <button
          onClick={logout}
        >
          Logout
        </button>

      </div>
    );
  }


  return (
    <StudentDashboard

      student={currentStudent}

      students={students}

      setStudents={setStudents}

      loadStudents={loadStudents}

      logout={logout}

    />
  );
}


/* =========================================================
   LOGIN PAGE
========================================================= */

function LoginPage({ onLogin }) {

  const [role, setRole] =
    useState("student");

  const [username, setUsername] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] =
    useState("");


  const handleLogin = (e) => {

    e.preventDefault();


    if (!username.trim()) {

      setError(
        role === "student"
          ? "Please enter your Roll Number."
          : "Please enter Admin Username."
      );

      return;
    }


    if (!password.trim()) {

      setError(
        "Please enter your password."
      );

      return;
    }


    const success =
      onLogin(
        role,
        username
      );


    if (success) {
      setError("");
    }

  };


  return (
    <div className="login-page">

      <div className="login-left">

        <div className="brand">

          <div className="brand-logo">
            H
          </div>

          <div>

            <h2>
              HMS
            </h2>

            <span>
              Hostel Management System
            </span>

          </div>

        </div>


        <div className="hero-content">

          <div className="small-title">
            SMART HOSTEL MANAGEMENT
          </div>

          <h1>
            Manage your hostel
            <br />
            <span>smarter.</span>
          </h1>

          <p className="hero-description">

            A centralized hostel management
            platform for students and hostel
            administrators.

          </p>


          <div className="features">

            <Feature
              icon="R"
              title="Room Management"
              text="Quickly find rooms and student allocations."
            />

            <Feature
              icon="A"
              title="Attendance Tracking"
              text="Track daily student attendance easily."
            />

            <Feature
              icon="S"
              title="Student Management"
              text="Manage student information from one place."
            />

          </div>

        </div>


        <div className="left-footer">

          © 2026 Hostel Management System

        </div>

      </div>


      <div className="login-right">

        <div className="login-card">

          <div className="mobile-logo">
            H
          </div>


          <div className="login-heading">

            <h1>
              Welcome back
            </h1>

            <p>
              Sign in to continue to HMS
            </p>

          </div>


          <div className="role-selector">

            <button

              className={
                role === "student"
                  ? "active"
                  : ""
              }

              onClick={() => {

                setRole("student");
                setError("");

              }}

            >
              Student Login
            </button>


            <button

              className={
                role === "admin"
                  ? "active"
                  : ""
              }

              onClick={() => {

                setRole("admin");
                setError("");

              }}

            >
              Admin Login
            </button>

          </div>


          <form
            onSubmit={handleLogin}
          >

            <div className="input-group">

              <label>

                {role === "student"
                  ? "Roll Number"
                  : "Admin Username"}

              </label>


              <div className="input-wrapper">

                <span>
                  •
                </span>

                <input

                  type="text"

                  placeholder={
                    role === "student"
                      ? "Example: IT202601"
                      : "Enter admin username"
                  }

                  value={username}

                  onChange={(e) =>
                    setUsername(
                      e.target.value
                    )
                  }

                />

              </div>

            </div>


            <div className="input-group">

              <label>
                Password
              </label>


              <div className="input-wrapper">

                <span>
                  •
                </span>


                <input

                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }

                  placeholder="Enter password"

                  value={password}

                  onChange={(e) =>
                    setPassword(
                      e.target.value
                    )
                  }

                />


                <button

                  type="button"

                  className="password-toggle"

                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }

                >

                  {showPassword
                    ? "Hide"
                    : "Show"}

                </button>

              </div>

            </div>


            <div className="login-options">

              <label className="remember">

                <input
                  type="checkbox"
                />

                Remember me

              </label>


              <button

                type="button"

                className="forgot-password"

                onClick={() =>
                  alert(
                    "Please contact the hostel administrator."
                  )
                }

              >
                Forgot password?
              </button>

            </div>


            {error && (

              <div className="login-error">

                {error}

              </div>

            )}


            <button

              type="submit"

              className="login-button"

            >

              Sign In

              <span>
                →
              </span>

            </button>

          </form>


          <div className="security-note">

            Secure access for authorized hostel users

          </div>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   FEATURE
========================================================= */

function Feature({
  icon,
  title,
  text,
}) {

  return (
    <div className="feature">

      <div className="feature-icon">
        {icon}
      </div>

      <div>

        <h4>
          {title}
        </h4>

        <p>
          {text}
        </p>

      </div>

    </div>
  );
}


/* =========================================================
   STUDENT DASHBOARD
========================================================= */

function StudentDashboard({
  student,
  students,
  setStudents,
  loadStudents,
  logout,
}) {

  const [activePage, setActivePage] =
    useState("dashboard");


  const attendanceMarked =
    student.status === "Present";


  const markAttendance = async () => {

    if (attendanceMarked) {

      alert(
        "Your attendance has already been marked."
      );

      return;
    }


    try {

      const response = await fetch(

        `${API}/update-student/${student.id}/`,

        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({

            ...student,

            status: "Present",

          }),

        }

      );


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.message ||
          "Attendance update failed"
        );

      }


      await loadStudents();


      alert(
        "Attendance marked successfully!"
      );

    } catch (error) {

      console.error(error);

      alert(
        "Failed to update attendance."
      );

    }

  };


  const renderContent = () => {

    switch (activePage) {

      case "profile":

        return (
          <StudentProfile
            student={student}
          />
        );


      case "room":

        return (
          <StudentRoom
            student={student}
          />
        );


      case "attendance":

        return (
          <StudentAttendance

            attendanceMarked={
              attendanceMarked
            }

            markAttendance={
              markAttendance
            }

          />
        );


      default:

        return (
          <StudentHome

            student={student}

            attendanceMarked={
              attendanceMarked
            }

            markAttendance={
              markAttendance
            }

          />
        );
    }
  };


  return (
    <div className="dashboard-layout">

      <Sidebar

        role="student"

        activePage={
          activePage
        }

        setActivePage={
          setActivePage
        }

        logout={logout}

      />


      <main className="dashboard-main">

        <DashboardTopbar

          title={
            activePage === "dashboard"
              ? "Student Dashboard"
              : activePage === "profile"
              ? "My Profile"
              : activePage === "room"
              ? "Room Details"
              : "Attendance"
          }

          user={student}

          role="student"

        />


        {renderContent()}

      </main>

    </div>
  );
}


/* =========================================================
   STUDENT HOME
========================================================= */

function StudentHome({
  student,
  attendanceMarked,
  markAttendance,
}) {

  return (
    <>

      <div className="stats">

        <StatCard

          title="Room"

          value={
            student.room || "-"
          }

          subtitle={
            student.block || "-"
          }

          icon="R"

        />


        <StatCard

          title="Department"

          value={
            student.department || "-"
          }

          subtitle={
            student.year || "-"
          }

          icon="D"

        />


        <StatCard

          title="Attendance"

          value={
            attendanceMarked
              ? "Present"
              : "Not Marked"
          }

          subtitle="Today"

          icon="A"

          type={
            attendanceMarked
              ? "green"
              : "orange"
          }

        />

      </div>


      <div className="content-grid">

        <div className="card">

          <div className="card-title">

            <div>

              <span>
                STUDENT INFORMATION
              </span>

              <h2>
                My Profile
              </h2>

            </div>

          </div>


          <div className="profile-grid">

            <ProfileItem
              label="Full Name"
              value={student.name}
            />

            <ProfileItem
              label="Roll Number"
              value={student.rollNo || "-"}
            />

            <ProfileItem
              label="Department"
              value={student.department}
            />

            <ProfileItem
              label="Year"
              value={student.year}
            />

            <ProfileItem
              label="Phone Number"
              value={student.phone || "-"}
            />

            <ProfileItem
              label="Hostel Status"
              value={
                student.hostel_status ||
                "Active"
              }
              status
            />

          </div>

        </div>


        <RoomCard
          student={student}
        />

      </div>


      <AttendanceCard

        attendanceMarked={
          attendanceMarked
        }

        markAttendance={
          markAttendance
        }

      />

    </>
  );
}


/* =========================================================
   STUDENT PROFILE
========================================================= */

function StudentProfile({
  student,
}) {

  const initials =
    student.name
      .split(" ")
      .map(
        (word) => word[0]
      )
      .join("")
      .slice(0, 2)
      .toUpperCase();


  return (
    <div className="student-profile-page">

      <div className="student-profile-hero">

        <div className="student-profile-avatar">
          {initials}
        </div>


        <div className="student-profile-heading">

          <span className="profile-label">
            STUDENT PROFILE
          </span>

          <h1>
            {student.name}
          </h1>

          <p>

            {student.rollNo || "-"}

            {" • "}

            {student.department}

          </p>


          <div className="student-tags">

            <span>
              {student.year}
            </span>

            <span>
              {student.block || "-"}
            </span>

            <span className="active-tag">
              {student.hostel_status ||
                "Active Student"}
            </span>

          </div>

        </div>

      </div>


      <div className="student-info-grid">

        <StudentInfoCard
          icon="R"
          title="ROOM NUMBER"
          value={student.room || "-"}
        />

        <StudentInfoCard
          icon="B"
          title="HOSTEL BLOCK"
          value={student.block || "-"}
        />

        <StudentInfoCard
          icon="Y"
          title="ACADEMIC YEAR"
          value={student.year || "-"}
        />

        <StudentInfoCard
          icon="P"
          title="PHONE NUMBER"
          value={student.phone || "-"}
        />

      </div>


      <div className="student-profile-columns">

        <div className="student-detail-card">

          <div className="student-card-header">

            <div>

              <span>
                PERSONAL DETAILS
              </span>

              <h2>
                Student Information
              </h2>

            </div>

            <div className="header-symbol">
              +
            </div>

          </div>


          <div className="detail-list">

            <DetailRow
              label="Full Name"
              value={student.name}
            />

            <DetailRow
              label="Roll Number"
              value={
                student.rollNo || "-"
              }
            />

            <DetailRow
              label="Department"
              value={student.department}
            />

            <DetailRow
              label="Academic Year"
              value={student.year}
            />

            <DetailRow
              label="Phone Number"
              value={
                student.phone || "-"
              }
            />

            <div className="detail-row">

              <span>
                Hostel Status
              </span>

              <strong className="profile-status">

                ●{" "}

                {student.hostel_status ||
                  "Active"}

              </strong>

            </div>

          </div>

        </div>


        <div className="student-detail-card">

          <div className="student-card-header">

            <div>

              <span>
                HOSTEL DETAILS
              </span>

              <h2>
                Accommodation
              </h2>

            </div>

            <div className="header-symbol">
              H
            </div>

          </div>


          <div className="accommodation-box">

            <div className="big-room">

              {student.room || "-"}

            </div>

            <div>

              <span>
                ROOM ALLOCATION
              </span>

              <h3>
                {student.block || "-"}
              </h3>

              <p>
                4 bed accommodation
              </p>

            </div>

          </div>


          <div className="room-mini-grid">

            <MiniRoom
              label="BLOCK"
              value={student.block || "-"}
            />

            <MiniRoom
              label="ROOM"
              value={student.room || "-"}
            />

            <MiniRoom
              label="FLOOR"
              value="1st Floor"
            />

            <MiniRoom
              label="STATUS"
              value={
                student.hostel_status ||
                "Active"
              }
              status
            />

          </div>

        </div>

      </div>


      <div className="student-attendance-profile">

        <div>

          <span>
            ATTENDANCE OVERVIEW
          </span>

          <h2>
            Monthly Attendance
          </h2>

          <p>
            Your current attendance performance
          </p>

        </div>


        <div className="attendance-progress">

          <div className="attendance-number">
            92%
          </div>

          <div className="progress-container">

            <div className="progress-bar">

              <div

                className="progress-fill"

                style={{
                  width: "92%",
                }}

              />

            </div>


            <div className="progress-labels">

              <span>
                Present: 23 Days
              </span>

              <span>
                Absent: 2 Days
              </span>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   STUDENT INFO CARD
========================================================= */

function StudentInfoCard({
  icon,
  title,
  value,
}) {

  return (
    <div className="student-info-card">

      <div className="info-card-icon">
        {icon}
      </div>

      <div>

        <span>
          {title}
        </span>

        <strong>
          {value}
        </strong>

      </div>

    </div>
  );
}


/* =========================================================
   DETAIL ROW
========================================================= */

function DetailRow({
  label,
  value,
}) {

  return (
    <div className="detail-row">

      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>

    </div>
  );
}


/* =========================================================
   MINI ROOM
========================================================= */

function MiniRoom({
  label,
  value,
  status = false,
}) {

  return (
    <div>

      <span>
        {label}
      </span>

      <strong
        className={
          status
            ? "profile-status"
            : ""
        }
      >

        {status && "● "}

        {value}

      </strong>

    </div>
  );
}


/* =========================================================
   PROFILE ITEM
========================================================= */

function ProfileItem({
  label,
  value,
  status = false,
}) {

  return (
    <div>

      <label>
        {label}
      </label>

      <strong
        className={
          status
            ? "status"
            : ""
        }
      >
        {value}
      </strong>

    </div>
  );
}


/* =========================================================
   STUDENT ROOM
========================================================= */

function StudentRoom({
  student,
}) {

  return (
    <div className="card">

      <div className="card-title">

        <div>

          <span>
            HOSTEL ACCOMMODATION
          </span>

          <h2>
            My Room
          </h2>

        </div>

        <span className="room-badge">
          {student.room || "-"}
        </span>

      </div>


      <RoomCard
        student={student}
      />

    </div>
  );
}


/* =========================================================
   STUDENT ATTENDANCE
========================================================= */

function StudentAttendance({
  attendanceMarked,
  markAttendance,
}) {

  return (
    <AttendanceCard

      attendanceMarked={
        attendanceMarked
      }

      markAttendance={
        markAttendance
      }

    />
  );
}


/* =========================================================
   ROOM CARD
========================================================= */

function RoomCard({
  student,
}) {

  return (
    <div className="card">

      <div className="card-title">

        <div>

          <span>
            ACCOMMODATION
          </span>

          <h2>
            Room Details
          </h2>

        </div>

        <span className="room-badge">

          {student.room || "-"}

        </span>

      </div>


      <div className="room">

        <div className="beds">

          <div className="bed">
            B1
            <small>
              Occupied
            </small>
          </div>

          <div className="bed">
            B2
            <small>
              Occupied
            </small>
          </div>

          <div className="bed occupied">
            B3
            <small>
              Available
            </small>
          </div>

          <div className="bed occupied">
            B4
            <small>
              Available
            </small>
          </div>

        </div>


        <div className="room-details">

          <p>

            <span>
              Block
            </span>

            <b>
              {student.block || "-"}
            </b>

          </p>


          <p>

            <span>
              Room
            </span>

            <b>
              {student.room || "-"}
            </b>

          </p>


          <p>

            <span>
              Capacity
            </span>

            <b>
              4 Students
            </b>

          </p>


          <p>

            <span>
              Floor
            </span>

            <b>
              1st Floor
            </b>

          </p>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   ATTENDANCE CARD
========================================================= */

function AttendanceCard({
  attendanceMarked,
  markAttendance,
}) {

  return (
    <div className="card attendance-card">

      <div className="card-title">

        <div>

          <span>
            DAILY ATTENDANCE
          </span>

          <h2>
            Attendance
          </h2>

        </div>

        <span className="not-marked">

          {attendanceMarked
            ? "Marked"
            : "Not Marked"}

        </span>

      </div>


      <div className="attendance">

        <div className="circle">

          <strong>

            {attendanceMarked
              ? "92%"
              : "0%"}

          </strong>

          <span>
            Monthly
          </span>

        </div>


        <div>

          <h2>

            {attendanceMarked
              ? "Attendance marked"
              : "Mark today's attendance"}

          </h2>


          <p>

            {attendanceMarked

              ? "Your attendance has been recorded successfully for today."

              : "Click the button below to mark your attendance."}

          </p>


          <button

            className="attendance-btn"

            onClick={
              markAttendance
            }

          >

            {attendanceMarked
              ? "Attendance Marked"
              : "Mark Attendance"}

          </button>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   ADMIN DASHBOARD
========================================================= */

function AdminDashboard({
  students,
  setStudents,
  loadStudents,
  logout,
}) {

  const [activePage, setActivePage] =
    useState("dashboard");

  const [search, setSearch] =
    useState("");

  const [blockFilter, setBlockFilter] =
    useState("All");

  const [showModal, setShowModal] =
    useState(false);

  const [editingStudent, setEditingStudent] =
    useState(null);


  /* FILTER */

  const filteredStudents =
    useMemo(() => {

      return students.filter(
        (student) => {

          const text =
            `${student.name}
            ${student.rollNo}
            ${student.department}
            ${student.room}`
              .toLowerCase();


          const searchMatch =
            text.includes(
              search.toLowerCase()
            );


          const blockMatch =
            blockFilter === "All" ||
            student.block ===
              blockFilter;


          return (
            searchMatch &&
            blockMatch
          );

        }
      );

    }, [
      students,
      search,
      blockFilter,
    ]);


  /* STATS */

  const totalStudents =
    students.length;


  const presentStudents =
    students.filter(
      (s) =>
        s.status === "Present"
    ).length;


  const absentStudents =
    students.filter(
      (s) =>
        s.status === "Absent"
    ).length;


  /* ADD */

  const openAdd = () => {

    setEditingStudent(null);

    setShowModal(true);

  };


  /* EDIT */

  const openEdit = (student) => {

    setEditingStudent(student);

    setShowModal(true);

  };


  /* =======================================================
     SAVE STUDENT TO MONGODB
  ======================================================= */

  const saveStudent = async (student) => {

    try {

      let response;


      /* ================================================
         EDIT EXISTING STUDENT
      ================================================ */

      if (editingStudent) {

        response = await fetch(

          `${API}/update-student/${editingStudent.id}/`,

          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({

              name: student.name,

              rollNo:
                student.rollNo,

              department:
                student.department,

              year:
                student.year,

              phone:
                student.phone,

              block:
                student.block,

              room:
                student.room,

              status:
                student.status,

              total_fees:
                Number(
                  student.total_fees || 0
                ),

              pending_fees:
                Number(
                  student.pending_fees || 0
                ),

              hostel_status:
                student.hostel_status ||
                "Active",

            }),

          }

        );

      }

      /* ================================================
         ADD NEW STUDENT
      ================================================ */

      else {

        response = await fetch(

          `${API}/add-student/`,

          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({

              name:
                student.name,

              rollNo:
                student.rollNo,

              department:
                student.department,

              year:
                student.year,

              phone:
                student.phone,

              block:
                student.block,

              room:
                student.room,

              status:
                student.status,

              total_fees:
                Number(
                  student.total_fees || 0
                ),

              pending_fees:
                Number(
                  student.pending_fees || 0
                ),

              hostel_status:
                student.hostel_status ||
                "Active",

            }),

          }

        );

      }


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.message ||
          "Failed to save student"
        );

      }


      /* GET FRESH DATA FROM MONGODB */

      await loadStudents();


      setShowModal(false);

      setEditingStudent(null);


      alert(
        editingStudent
          ? "Student updated successfully!"
          : "Student added successfully!"
      );


    } catch (error) {

      console.error(
        "MongoDB save error:",
        error
      );


      alert(
        "Failed to save student. Check Django server."
      );

    }

  };


  /* =======================================================
     DELETE STUDENT FROM MONGODB
  ======================================================= */

  const deleteStudent = async (id) => {

    const student =
      students.find(
        (s) =>
          String(s.id) ===
          String(id)
      );


    if (!student) {
      return;
    }


    if (
      !window.confirm(
        `Delete ${student.name}?`
      )
    ) {
      return;
    }


    try {

      const response =
        await fetch(

          `${API}/delete-student/${id}/`,

          {
            method: "DELETE",
          }

        );


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.message ||
          "Delete failed"
        );

      }


      await loadStudents();


      alert(
        "Student deleted successfully!"
      );


    } catch (error) {

      console.error(error);

      alert(
        "Failed to delete student."
      );

    }

  };


  /* =======================================================
     CONTENT
  ======================================================= */

  const renderContent = () => {

    if (
      activePage ===
      "students"
    ) {

      return (
        <StudentManagement

          students={
            filteredStudents
          }

          search={search}

          setSearch={
            setSearch
          }

          blockFilter={
            blockFilter
          }

          setBlockFilter={
            setBlockFilter
          }

          openAdd={
            openAdd
          }

          openEdit={
            openEdit
          }

          deleteStudent={
            deleteStudent
          }

        />
      );
    }


    if (
      activePage ===
      "blocks"
    ) {

      return (
        <BlockManagement

          students={
            students
          }

          setBlockFilter={
            setBlockFilter
          }

          setActivePage={
            setActivePage
          }

        />
      );
    }


    if (
      activePage ===
      "attendance"
    ) {

      return (
        <AdminAttendance
          students={
            students
          }
        />
      );
    }


    return (
      <AdminHome

        totalStudents={
          totalStudents
        }

        presentStudents={
          presentStudents
        }

        absentStudents={
          absentStudents
        }

        students={
          students
        }

        openAdd={
          openAdd
        }

        openEdit={
          openEdit
        }

        deleteStudent={
          deleteStudent
        }

        setActivePage={
          setActivePage
        }

      />
    );

  };


  return (
    <div className="dashboard-layout">

      <Sidebar

        role="admin"

        activePage={
          activePage
        }

        setActivePage={
          setActivePage
        }

        logout={logout}

      />


      <main className="dashboard-main">

        <DashboardTopbar

          title={
            activePage === "dashboard"
              ? "Admin Dashboard"
              : activePage === "students"
              ? "Student Management"
              : activePage === "blocks"
              ? "Block Management"
              : "Attendance Management"
          }

          user={{
            name:
              "Hostel Administrator",
          }}

          role="admin"

        />


        {renderContent()}

      </main>


      {showModal && (

        <StudentModal

          student={
            editingStudent
          }

          onClose={() => {

            setShowModal(false);

            setEditingStudent(null);

          }}

          onSave={
            saveStudent
          }

        />

      )}

    </div>
  );
}


/* =========================================================
   ADMIN HOME
========================================================= */

function AdminHome({
  totalStudents,
  presentStudents,
  absentStudents,
  students,
  openAdd,
  openEdit,
  deleteStudent,
  setActivePage,
}) {

  return (
    <>

      <div className="stats">

        <StatCard
          title="Total Students"
          value={totalStudents}
          subtitle="Registered"
          icon="T"
        />

        <StatCard
          title="Present"
          value={presentStudents}
          subtitle="Today"
          icon="P"
          type="green"
        />

        <StatCard
          title="Absent"
          value={absentStudents}
          subtitle="Today"
          icon="A"
          type="red"
        />

        <StatCard
          title="Blocks"
          value="3"
          subtitle="Active Blocks"
          icon="B"
          type="orange"
        />

      </div>


      <div className="card">

        <div className="card-title">

          <div>

            <span>
              RECENT STUDENTS
            </span>

            <h2>
              Student Overview
            </h2>

          </div>


          <button

            className="add-btn"

            onClick={
              openAdd
            }

          >
            + Add Student
          </button>

        </div>


        <StudentTable

          students={
            students.slice(0, 5)
          }

          openEdit={
            openEdit
          }

          deleteStudent={
            deleteStudent
          }

        />


        <button

          className="view-all-btn"

          onClick={() =>
            setActivePage(
              "students"
            )
          }

        >
          View all students →
        </button>

      </div>

    </>
  );
}


/* =========================================================
   STUDENT MANAGEMENT
========================================================= */

function StudentManagement({
  students,
  search,
  setSearch,
  blockFilter,
  setBlockFilter,
  openAdd,
  openEdit,
  deleteStudent,
}) {

  return (
    <>

      <div className="card search-card">

        <div>

          <span>
            STUDENT DATABASE
          </span>

          <h2>
            Search Students
          </h2>

        </div>


        <div className="search-box">

          <span>
            /
          </span>

          <input

            type="text"

            placeholder="Search by name, roll number, department or room..."

            value={search}

            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }

          />

        </div>


        <button

          className="add-btn"

          onClick={
            openAdd
          }

        >
          + Add
        </button>

      </div>


      <div className="card">

        <div className="filter-buttons">

          {[
            "All",
            "A Block",
            "B Block",
            "C Block",
          ].map(
            (block) => (

              <button

                key={block}

                className={
                  blockFilter ===
                  block
                    ? "filter-active"
                    : ""
                }

                onClick={() =>
                  setBlockFilter(
                    block
                  )
                }

              >
                {block}
              </button>

            )
          )}

        </div>


        <StudentTable

          students={
            students
          }

          openEdit={
            openEdit
          }

          deleteStudent={
            deleteStudent
          }

        />

      </div>

    </>
  );
}


/* =========================================================
   BLOCK MANAGEMENT
========================================================= */

function BlockManagement({
  students,
  setBlockFilter,
  setActivePage,
}) {

  const blocks = [
    "A Block",
    "B Block",
    "C Block",
  ];


  return (
    <div className="stats">

      {blocks.map(
        (block) => {

          const count =
            students.filter(
              (s) =>
                s.block ===
                block
            ).length;


          return (
            <div

              className="stat-card"

              key={block}

              onClick={() => {

                setBlockFilter(
                  block
                );

                setActivePage(
                  "students"
                );

              }}

            >

              <div className="stat-icon">
                B
              </div>

              <div>

                <p>
                  {block}
                </p>

                <h2>
                  {count}
                </h2>

                <small>
                  Students
                </small>

              </div>

            </div>
          );

        }
      )}

    </div>
  );
}


/* =========================================================
   ADMIN ATTENDANCE
========================================================= */

function AdminAttendance({
  students,
}) {

  const present =
    students.filter(
      (s) =>
        s.status ===
        "Present"
    ).length;


  const absent =
    students.filter(
      (s) =>
        s.status ===
        "Absent"
    ).length;


  return (
    <>

      <div className="stats">

        <StatCard
          title="Total"
          value={
            students.length
          }
          subtitle="Students"
          icon="T"
        />

        <StatCard
          title="Present"
          value={present}
          subtitle="Today"
          icon="P"
          type="green"
        />

        <StatCard
          title="Absent"
          value={absent}
          subtitle="Today"
          icon="A"
          type="red"
        />

      </div>


      <div className="card">

        <div className="card-title">

          <div>

            <span>
              TODAY'S ATTENDANCE
            </span>

            <h2>
              Attendance Report
            </h2>

          </div>

        </div>


        <StudentTable

          students={
            students
          }

          showActions={
            false
          }

        />

      </div>

    </>
  );
}


/* =========================================================
   STUDENT TABLE
========================================================= */

function StudentTable({
  students,
  openEdit,
  deleteStudent,
  showActions = true,
}) {

  return (
    <div className="table-container">

      <table>

        <thead>

          <tr>

            <th>
              STUDENT
            </th>

            <th>
              DEPARTMENT
            </th>

            <th>
              YEAR
            </th>

            <th>
              BLOCK
            </th>

            <th>
              ROOM
            </th>

            <th>
              STATUS
            </th>

            {showActions && (
              <th>
                ACTIONS
              </th>
            )}

          </tr>

        </thead>


        <tbody>

          {students.length === 0 ? (

            <tr>

              <td

                colSpan={
                  showActions
                    ? 7
                    : 6
                }

                className="empty-table"

              >

                No students found.

              </td>

            </tr>

          ) : (

            students.map(
              (student) => (

                <tr
                  key={student.id}
                >

                  <td>

                    <b>
                      {student.name}
                    </b>

                    <small>
                      {student.rollNo ||
                        "-"}
                    </small>

                  </td>


                  <td>
                    {student.department}
                  </td>


                  <td>
                    {student.year}
                  </td>


                  <td>
                    {student.block ||
                      "-"}
                  </td>


                  <td>
                    {student.room ||
                      "-"}
                  </td>


                  <td>

                    <span

                      className={

                        student.status ===
                        "Absent"

                          ? "table-status absent"

                          : "table-status"

                      }

                    >

                      {student.status ||
                        "Present"}

                    </span>

                  </td>


                  {showActions && (

                    <td>

                      <button

                        className="edit-table-btn"

                        onClick={() =>
                          openEdit(
                            student
                          )
                        }

                      >
                        Edit
                      </button>


                      <button

                        className="delete-table-btn"

                        onClick={() =>
                          deleteStudent(
                            student.id
                          )
                        }

                      >
                        Delete
                      </button>

                    </td>

                  )}

                </tr>

              )
            )

          )}

        </tbody>

      </table>

    </div>
  );
}


/* =========================================================
   STUDENT MODAL
========================================================= */

function StudentModal({
  student,
  onClose,
  onSave,
}) {

  const [form, setForm] =
    useState(

      student || {

        name: "",

        rollNo: "",

        department: "",

        year: "1st Year",

        phone: "",

        block: "A Block",

        room: "",

        status: "Present",

        total_fees: "",

        pending_fees: "",

        hostel_status: "Active",

      }

    );


  const update = (
    field,
    value
  ) => {

    setForm({
      ...form,
      [field]: value,
    });

  };


  const submit = (e) => {

    e.preventDefault();


    if (

      !form.name ||

      !form.rollNo ||

      !form.department ||

      !form.room

    ) {

      alert(
        "Please fill all required fields."
      );

      return;

    }


    onSave(form);

  };


  return (
    <div className="modal-overlay">

      <div className="modal-box">

        <div className="modal-header">

          <div>

            <span>
              STUDENT
            </span>

            <h2>

              {student
                ? "Edit Student"
                : "Add Student"}

            </h2>

          </div>


          <button

            className="modal-close"

            onClick={
              onClose
            }

          >
            ×
          </button>

        </div>


        <form
          onSubmit={submit}
        >

          <ModalInput

            label="Student Name"

            value={
              form.name
            }

            onChange={(value) =>
              update(
                "name",
                value
              )
            }

            placeholder="Enter student name"

          />


          <ModalInput

            label="Roll Number"

            value={
              form.rollNo
            }

            onChange={(value) =>
              update(
                "rollNo",
                value
              )
            }

            placeholder="Example: IT202601"

          />


          <ModalInput

            label="Department"

            value={
              form.department
            }

            onChange={(value) =>
              update(
                "department",
                value
              )
            }

            placeholder="Enter department"

          />


          <div className="modal-two-columns">

            <ModalSelect

              label="Year"

              value={
                form.year
              }

              onChange={(value) =>
                update(
                  "year",
                  value
                )
              }

              options={[
                "1st Year",
                "2nd Year",
                "3rd Year",
                "4th Year",
              ]}

            />


            <ModalSelect

              label="Block"

              value={
                form.block
              }

              onChange={(value) =>
                update(
                  "block",
                  value
                )
              }

              options={[
                "A Block",
                "B Block",
                "C Block",
              ]}

            />

          </div>


          <ModalInput

            label="Room Number"

            value={
              form.room
            }

            onChange={(value) =>
              update(
                "room",
                value
              )
            }

            placeholder="Example: A-101"

          />


          <ModalInput

            label="Phone Number"

            value={
              form.phone
            }

            onChange={(value) =>
              update(
                "phone",
                value
              )
            }

            placeholder="Enter phone number"

          />


          <div className="modal-two-columns">

            <ModalInput

              label="Total Fees"

              type="number"

              value={
                form.total_fees
              }

              onChange={(value) =>
                update(
                  "total_fees",
                  value
                )
              }

              placeholder="50000"

            />


            <ModalInput

              label="Pending Fees"

              type="number"

              value={
                form.pending_fees
              }

              onChange={(value) =>
                update(
                  "pending_fees",
                  value
                )
              }

              placeholder="10000"

            />

          </div>


          <ModalSelect

            label="Hostel Status"

            value={
              form.hostel_status
            }

            onChange={(value) =>
              update(
                "hostel_status",
                value
              )
            }

            options={[
              "Active",
              "Inactive",
            ]}

          />


          <ModalSelect

            label="Attendance"

            value={
              form.status
            }

            onChange={(value) =>
              update(
                "status",
                value
              )
            }

            options={[
              "Present",
              "Absent",
            ]}

          />


          <div className="modal-actions">

            <button

              type="button"

              className="cancel-btn"

              onClick={
                onClose
              }

            >
              Cancel
            </button>


            <button

              type="submit"

              className="add-btn"

            >

              {student
                ? "Save Changes"
                : "Add Student"}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}


/* =========================================================
   MODAL INPUT
========================================================= */

function ModalInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}) {

  return (
    <div className="modal-input">

      <label>
        {label}
      </label>

      <input

        type={type}

        value={
          value ?? ""
        }

        onChange={(e) =>
          onChange(
            e.target.value
          )
        }

        placeholder={
          placeholder
        }

      />

    </div>
  );
}


/* =========================================================
   MODAL SELECT
========================================================= */

function ModalSelect({
  label,
  value,
  onChange,
  options,
}) {

  return (
    <div className="modal-input">

      <label>
        {label}
      </label>

      <select

        value={
          value ?? ""
        }

        onChange={(e) =>
          onChange(
            e.target.value
          )
        }

      >

        {options.map(
          (option) => (

            <option
              key={option}
              value={option}
            >
              {option}
            </option>

          )
        )}

      </select>

    </div>
  );
}


/* =========================================================
   SIDEBAR
========================================================= */

function Sidebar({
  role,
  activePage,
  setActivePage,
  logout,
}) {

  const studentMenus = [

    {
      id: "dashboard",
      label: "Dashboard",
      icon: "D",
    },

    {
      id: "profile",
      label: "My Profile",
      icon: "P",
    },

    {
      id: "room",
      label: "Room Details",
      icon: "R",
    },

    {
      id: "attendance",
      label: "Attendance",
      icon: "A",
    },

  ];


  const adminMenus = [

    {
      id: "dashboard",
      label: "Dashboard",
      icon: "D",
    },

    {
      id: "students",
      label: "Students",
      icon: "S",
    },

    {
      id: "blocks",
      label: "Blocks",
      icon: "B",
    },

    {
      id: "attendance",
      label: "Attendance",
      icon: "A",
    },

  ];


  const menus =
    role === "admin"
      ? adminMenus
      : studentMenus;


  return (
    <aside className="sidebar">

      <div className="sidebar-brand">

        <div className="sidebar-logo">
          H
        </div>

        <div>

          <h2>
            HMS
          </h2>

          <span>
            HOSTEL MANAGEMENT
          </span>

        </div>

      </div>


      <div className="menu-title">
        MAIN MENU
      </div>


      {menus.map(
        (menu) => (

          <button

            key={menu.id}

            className={
              activePage ===
              menu.id
                ? "menu active"
                : "menu"
            }

            onClick={() =>
              setActivePage(
                menu.id
              )
            }

          >

            <span>
              {menu.icon}
            </span>

            {menu.label}

          </button>

        )
      )}


      <button

        className="logout"

        onClick={
          logout
        }

      >
        Logout
      </button>

    </aside>
  );
}


/* =========================================================
   TOPBAR
========================================================= */

function DashboardTopbar({
  title,
  user,
  role,
}) {

  const initials =
    user.name
      .split(" ")
      .map(
        (word) =>
          word[0]
      )
      .join("")
      .slice(0, 2)
      .toUpperCase();


  return (
    <div className="topbar">

      <div>

        <p>
          HOSTEL MANAGEMENT SYSTEM
        </p>

        <h1>
          {title}
        </h1>

      </div>


      <div className="profile">

        <div

          className={
            role === "admin"
              ? "avatar admin-avatar"
              : "avatar"
          }

        >

          {initials}

        </div>


        <div>

          <strong>
            {user.name}
          </strong>

          <small>

            {role === "admin"
              ? "Administrator"
              : "Student"}

          </small>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  title,
  value,
  subtitle,
  icon,
  type = "",
}) {

  return (
    <div className="stat-card">

      <div

        className={
          type
            ? `stat-icon ${type}`
            : "stat-icon"
        }

      >
        {icon}
      </div>


      <div>

        <p>
          {title}
        </p>

        <h2>
          {value}
        </h2>

        <small>
          {subtitle}
        </small>

      </div>

    </div>
  );
}