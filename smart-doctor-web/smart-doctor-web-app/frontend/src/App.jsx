import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  CalendarCheck,
  Bell,
  Stethoscope,
  ShieldCheck,
  Users,
  Search,
  LogOut,
  PlusCircle,
  CheckCircle2,
  XCircle,
  RefreshCcw,
  Pill
} from "lucide-react";

const API = "http://localhost:5000/api";

function request(path, options = {}) {
  const token = localStorage.getItem("token");

  return fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  }).then(async (res) => {
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  });
}

function formatDate(value) {
  if (!value) return "N/A";
  return String(value).slice(0, 10);
}

function formatTime(value) {
  if (!value) return "N/A";
  return String(value).slice(0, 5);
}

function RoleBadge({ role }) {
  const className =
    role === "ADMIN"
      ? "badge admin"
      : role === "DOCTOR"
      ? "badge doctor"
      : "badge patient";

  return <span className={className}>{role}</span>;
}

function StatusBadge({ status }) {
  const className =
    status === "COMPLETED"
      ? "badge doctor"
      : status === "CANCELLED"
      ? "badge admin"
      : "badge patient";

  return <span className={className}>{status}</span>;
}

function StatCard({ icon, title, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <p>{title}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

function EmptyMessage({ children }) {
  return <div className="notice">{children}</div>;
}

function LoginPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("PATIENT");

  const [form, setForm] = useState({
    name: "",
    email: "patient001@smartcare.com",
    phone: "",
    password: "password123",
    gender: "",
    dateOfBirth: ""
  });

  const [message, setMessage] = useState("");

  function setField(key, value) {
    setForm((old) => ({
      ...old,
      [key]: value
    }));
  }

  function demo(selectedRole) {
    setRole(selectedRole);

    if (selectedRole === "PATIENT") {
      setForm((old) => ({
        ...old,
        email: "patient001@smartcare.com",
        password: "password123"
      }));
    }

    if (selectedRole === "DOCTOR") {
      setForm((old) => ({
        ...old,
        email: "doctor01@smartcare.com",
        password: "password123"
      }));
    }

    if (selectedRole === "ADMIN") {
      setForm((old) => ({
        ...old,
        email: "admin01@smartcare.com",
        password: "password123"
      }));
    }
  }

  async function submit(e) {
    e.preventDefault();
    setMessage("");

    try {
      if (mode === "register") {
        await request("/auth/register", {
          method: "POST",
          body: JSON.stringify(form)
        });

        setMessage("Account created. Now login.");
        setMode("login");
        setRole("PATIENT");
        return;
      }

      const data = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          role
        })
      });

      localStorage.setItem("token", data.token);
      onLogin(data.user);
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <main className="login-page">
      <section className="hero">
        <div className="glass hero-card">
          <div className="logo">
            <Stethoscope /> SmartCare
          </div>

          <h1>Smart Doctor Appointment System</h1>

          <p>
            Book appointments, manage schedules, send notifications, and keep
            digital medical records.
          </p>

          <div className="hero-grid">
            <div>
              <CalendarCheck /> Online booking
            </div>
            <div>
              <Bell /> Reminders
            </div>
            <div>
              <ShieldCheck /> Role security
            </div>
            <div>
              <Activity /> Dashboard
            </div>
          </div>
        </div>

        <form className="glass login-card" onSubmit={submit}>
          <h2>{mode === "login" ? "Login" : "Patient Registration"}</h2>

          {mode === "login" && (
            <div className="role-row">
              {["PATIENT", "DOCTOR", "ADMIN"].map((item) => (
                <button
                  type="button"
                  key={item}
                  className={role === item ? "role active" : "role"}
                  onClick={() => demo(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          )}

          {mode === "register" && (
            <>
              <input
                placeholder="Full name"
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
              />

              <input
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
              />

              <input
                placeholder="Gender"
                value={form.gender}
                onChange={(e) => setField("gender", e.target.value)}
              />

              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => setField("dateOfBirth", e.target.value)}
              />
            </>
          )}

          <input
            placeholder="Email"
            value={form.email}
            onChange={(e) => setField("email", e.target.value)}
          />

          <input
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setField("password", e.target.value)}
          />

          <button className="primary-btn">
            {mode === "login" ? "Enter Dashboard" : "Create Patient Account"}
          </button>

          <button
            type="button"
            className="link-btn"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login" ? "Create patient account" : "Back to login"}
          </button>

          {message && <p className="message">{message}</p>}
        </form>
      </section>
    </main>
  );
}

function Layout({ user, onLogout, children }) {
  return (
    <div className={`app-shell ${user.role.toLowerCase()}`}>
      <aside className="sidebar">
        <div className="logo mini">
          <Stethoscope /> SmartCare
        </div>

        <div className="profile-box">
          <h3>{user.name}</h3>
          <RoleBadge role={user.role} />
          <p>{user.email}</p>
        </div>

        <button className="logout" onClick={onLogout}>
          <LogOut size={18} /> Logout
        </button>
      </aside>

      <section className="dashboard-area">{children}</section>
    </div>
  );
}

function PatientDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [search, setSearch] = useState({
    specialization: "",
    date: ""
  });

  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [selectedDoctorName, setSelectedDoctorName] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [newSlot, setNewSlot] = useState("");
  const [emergency, setEmergency] = useState("Low");
  const [message, setMessage] = useState("");

  async function loadAll() {
    try {
      const query = new URLSearchParams();

      if (search.specialization.trim()) {
        query.append("specialization", search.specialization.trim());
      }

      if (search.date) {
        query.append("date", search.date);
      }

      const doctorData = await request(`/doctors?${query.toString()}`);
      const appointmentData = await request("/patient/appointments");
      const notificationData = await request("/patient/notifications");

      setDoctors(doctorData);
      setAppointments(appointmentData);
      setNotifications(notificationData);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function loadSlots(doctorId, doctorName) {
    try {
      setSelectedDoctor(doctorId);
      setSelectedDoctorName(doctorName);
      setSelectedSlot("");
      setSlots([]);
      setMessage(`Loading slots for ${doctorName}...`);

      const data = await request(`/doctors/${doctorId}/slots`);
      setSlots(data);

      const available = data.filter(
        (slot) => slot.slot_status === "AVAILABLE"
      );

      if (!data.length) {
        setMessage(`No slots found for ${doctorName}.`);
      } else if (!available.length) {
        setMessage(`${doctorName} has slots, but all are already booked.`);
      } else {
        setMessage(
          `${available.length} available slots found for ${doctorName}. Scroll down and select one.`
        );
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function book() {
    try {
      if (!selectedDoctor) {
        setMessage("First click View Slots under a doctor.");
        return;
      }

      if (!selectedSlot) {
        setMessage("Please select an available slot first.");
        return;
      }

      await request("/patient/appointments", {
        method: "POST",
        body: JSON.stringify({
          doctorId: selectedDoctor,
          slotId: selectedSlot,
          emergencyLevel: emergency
        })
      });

      setMessage("Appointment booked successfully.");
      setSelectedSlot("");

      await loadAll();
      await loadSlots(selectedDoctor, selectedDoctorName);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function cancel(id) {
    try {
      await request(`/patient/appointments/${id}/cancel`, {
        method: "PUT"
      });

      setMessage("Appointment cancelled successfully.");
      await loadAll();

      if (selectedDoctor && selectedDoctorName) {
        await loadSlots(selectedDoctor, selectedDoctorName);
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function reschedule(id) {
    try {
      if (!newSlot) {
        setMessage("Write a new available Slot ID first.");
        return;
      }

      await request(`/patient/appointments/${id}/reschedule`, {
        method: "PUT",
        body: JSON.stringify({
          newSlotId: newSlot
        })
      });

      setMessage("Appointment rescheduled successfully.");
      setNewSlot("");

      await loadAll();

      if (selectedDoctor && selectedDoctorName) {
        await loadSlots(selectedDoctor, selectedDoctorName);
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  const availableSlots = slots.filter(
    (slot) => slot.slot_status === "AVAILABLE"
  );

  const bookedSlots = slots.filter((slot) => slot.slot_status === "BOOKED");

  return (
    <>
      <header className="top">
        <div>
          <h1>Patient Dashboard</h1>
          <p>
            Find doctors, view slots, book appointments, cancel or reschedule,
            and view prescriptions.
          </p>
        </div>

        <button className="primary-btn" onClick={loadAll}>
          <RefreshCcw size={18} /> Refresh
        </button>
      </header>

      {message && <div className="toast">{message}</div>}

      <div className="stats-grid">
        <StatCard
          icon={<Stethoscope />}
          title="Doctors Found"
          value={doctors.length}
        />

        <StatCard
          icon={<CalendarCheck />}
          title="My Appointments"
          value={appointments.length}
        />

        <StatCard
          icon={<Bell />}
          title="Notifications"
          value={notifications.length}
        />
      </div>

      <section className="panel">
        <h2>
          <Search /> Search Doctors
        </h2>

        <div className="form-grid">
          <input
            placeholder="Specialization, example: ENT"
            value={search.specialization}
            onChange={(e) =>
              setSearch({
                ...search,
                specialization: e.target.value
              })
            }
          />

          <input
            type="date"
            value={search.date}
            onChange={(e) =>
              setSearch({
                ...search,
                date: e.target.value
              })
            }
          />

          <button className="primary-btn" onClick={loadAll}>
            Search
          </button>
        </div>

        <div className="cards">
          {doctors.map((doctor) => (
            <div className="data-card" key={doctor.doctor_id}>
              <h3>{doctor.name}</h3>
              <p>{doctor.specialization}</p>

              <small>
                {doctor.qualifications} • {doctor.experience_years} years
              </small>

              <button
                onClick={() => loadSlots(doctor.doctor_id, doctor.name)}
              >
                View Slots
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>
          <CalendarCheck /> Selected Doctor Slots
        </h2>

        {!selectedDoctorName && (
          <p style={{ color: "#cbd5e1" }}>
            Click <b>View Slots</b> under any doctor card. Then slots will
            appear here.
          </p>
        )}

        {selectedDoctorName && (
          <>
            <h3>{selectedDoctorName}</h3>

            <p style={{ color: "#67e8f9", fontWeight: "bold" }}>
              Available slots: {availableSlots.length} | Booked slots:{" "}
              {bookedSlots.length}
            </p>

            {slots.length === 0 && (
              <p style={{ color: "#fca5a5" }}>
                No slots found for this doctor.
              </p>
            )}

            <div className="cards">
              {slots.map((slot) => (
                <div className="data-card" key={slot.slot_id}>
                  <h3>Slot ID: {slot.slot_id}</h3>

                  <p>{formatDate(slot.slot_date)}</p>

                  <small>
                    Time: {formatTime(slot.start_time)} -{" "}
                    {formatTime(slot.end_time)}
                  </small>

                  <br />
                  <br />

                  <span
                    className={
                      slot.slot_status === "AVAILABLE"
                        ? "badge patient"
                        : "badge admin"
                    }
                  >
                    {slot.slot_status}
                  </span>

                  {slot.slot_status === "AVAILABLE" && (
                    <button
                      onClick={() => {
                        setSelectedSlot(slot.slot_id);
                        setMessage(
                          `Slot ${slot.slot_id} selected. Now click Book Now.`
                        );
                      }}
                    >
                      Select This Slot
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="panel">
        <h2>
          <CalendarCheck /> Book Appointment
        </h2>

        <div className="form-grid">
          <select
            value={selectedSlot}
            onChange={(e) => setSelectedSlot(e.target.value)}
          >
            <option value="">Select available slot</option>

            {availableSlots.map((slot) => (
              <option value={slot.slot_id} key={slot.slot_id}>
                Slot {slot.slot_id} | {formatDate(slot.slot_date)} |{" "}
                {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
              </option>
            ))}
          </select>

          <select
            value={emergency}
            onChange={(e) => setEmergency(e.target.value)}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <button className="primary-btn" onClick={book}>
            Book Now
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>My Appointments</h2>

        <div className="table">
          {appointments.map((appointment) => (
            <div className="row" key={appointment.appointment_id}>
              <div>
                <b>
                  #{appointment.appointment_id} —{" "}
                  {appointment.doctor_name}
                </b>

                <p>
                  {appointment.specialization} •{" "}
                  {formatDate(appointment.slot_date)} •{" "}
                  {formatTime(appointment.start_time)}-
                  {formatTime(appointment.end_time)}
                </p>

                <small>
                  Status: {appointment.appointment_status} | Notes:{" "}
                  {appointment.consultation_notes}
                </small>

                {appointment.medication_details && (
                  <p className="prescription">
                    <Pill size={16} /> {appointment.medication_details} —{" "}
                    {appointment.instructions}
                  </p>
                )}
              </div>

              <div className="actions">
                {appointment.appointment_status === "BOOKED" && (
                  <button
                    onClick={() => cancel(appointment.appointment_id)}
                  >
                    <XCircle size={16} /> Cancel
                  </button>
                )}

                {appointment.appointment_status === "BOOKED" && (
                  <>
                    <input
                      className="tiny-input"
                      placeholder="New slot ID"
                      value={newSlot}
                      onChange={(e) => setNewSlot(e.target.value)}
                    />

                    <button
                      onClick={() =>
                        reschedule(appointment.appointment_id)
                      }
                    >
                      <RefreshCcw size={16} /> Reschedule
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>
          <Bell /> Notifications
        </h2>

        {notifications.map((notification) => (
          <div className="notice" key={notification.notification_id}>
            {notification.notification_type}: {notification.content}
          </div>
        ))}
      </section>
    </>
  );
}

function DoctorDashboard({ user }) {
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [slot, setSlot] = useState({
    slotDate: "",
    startTime: "",
    endTime: ""
  });

  const [complete, setComplete] = useState({
    id: "",
    consultationNotes: "",
    medicationDetails: "",
    instructions: ""
  });

  const [message, setMessage] = useState("");

  async function load() {
    try {
      const data = await request("/doctor/appointments");
      setAppointments(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addSlot() {
    try {
      if (!slot.slotDate || !slot.startTime || !slot.endTime) {
        setMessage("Please select date, start time, and end time.");
        return;
      }

      await request("/doctor/slots", {
        method: "POST",
        body: JSON.stringify(slot)
      });

      setMessage("Slot added successfully.");
      setSlot({
        slotDate: "",
        startTime: "",
        endTime: ""
      });
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function completeAppointment() {
    try {
      if (!complete.id) {
        setMessage("Write appointment ID first.");
        return;
      }

      await request(`/doctor/appointments/${complete.id}/complete`, {
        method: "PUT",
        body: JSON.stringify(complete)
      });

      setMessage("Appointment completed and prescription saved.");

      setComplete({
        id: "",
        consultationNotes: "",
        medicationDetails: "",
        instructions: ""
      });

      load();
    } catch (error) {
      setMessage(error.message);
    }
  }

  const bookedAppointments = appointments.filter(
    (item) => item.appointment_status === "BOOKED"
  );

  const completedAppointments = appointments.filter(
    (item) => item.appointment_status === "COMPLETED"
  );

  const cancelledAppointments = appointments.filter(
    (item) => item.appointment_status === "CANCELLED"
  );

  const filteredAppointments =
    statusFilter === "ALL"
      ? appointments
      : appointments.filter(
          (item) => item.appointment_status === statusFilter
        );

  return (
    <>
      <header className="top doctor-top">
        <div>
          <h1>Doctor Dashboard</h1>
          <p>
            Manage your schedule, view appointments category wise, and issue
            prescriptions.
          </p>
        </div>

        <button className="primary-btn" onClick={load}>
          <RefreshCcw size={18} /> Refresh
        </button>
      </header>

      {message && <div className="toast">{message}</div>}

      <div className="stats-grid">
        <StatCard
          icon={<CalendarCheck />}
          title="All Appointments"
          value={appointments.length}
        />

        <StatCard
          icon={<CalendarCheck />}
          title="Booked"
          value={bookedAppointments.length}
        />

        <StatCard
          icon={<CheckCircle2 />}
          title="Completed"
          value={completedAppointments.length}
        />

        <StatCard
          icon={<XCircle />}
          title="Cancelled"
          value={cancelledAppointments.length}
        />
      </div>

      <section className="panel">
        <h2>
          <PlusCircle /> Add Availability Slot
        </h2>

        <div className="form-grid">
          <input
            type="date"
            value={slot.slotDate}
            onChange={(e) =>
              setSlot({
                ...slot,
                slotDate: e.target.value
              })
            }
          />

          <input
            type="time"
            value={slot.startTime}
            onChange={(e) =>
              setSlot({
                ...slot,
                startTime: e.target.value
              })
            }
          />

          <input
            type="time"
            value={slot.endTime}
            onChange={(e) =>
              setSlot({
                ...slot,
                endTime: e.target.value
              })
            }
          />

          <button className="primary-btn" onClick={addSlot}>
            Add Slot
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>My Appointments Category Wise</h2>

        <div className="form-grid">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Appointments</option>
            <option value="BOOKED">Booked Appointments</option>
            <option value="COMPLETED">Completed Appointments</option>
            <option value="CANCELLED">Cancelled Appointments</option>
          </select>
        </div>

        <br />

        <div className="table">
          {filteredAppointments.length === 0 && (
            <EmptyMessage>No appointments found in this category.</EmptyMessage>
          )}

          {filteredAppointments.map((appointment) => (
            <div className="row" key={appointment.appointment_id}>
              <div>
                <b>
                  #{appointment.appointment_id} —{" "}
                  {appointment.patient_name}
                </b>

                <p>
                  {formatDate(appointment.slot_date)} •{" "}
                  {formatTime(appointment.start_time)}-
                  {formatTime(appointment.end_time)}
                </p>

                <small>
                  Status: {appointment.appointment_status} | Emergency:{" "}
                  {appointment.emergency_level}
                </small>
              </div>

              <StatusBadge status={appointment.appointment_status} />
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>
          <Pill /> Complete Appointment & Add Prescription
        </h2>

        <div className="form-grid">
          <input
            placeholder="Appointment ID"
            value={complete.id}
            onChange={(e) =>
              setComplete({
                ...complete,
                id: e.target.value
              })
            }
          />

          <input
            placeholder="Consultation notes"
            value={complete.consultationNotes}
            onChange={(e) =>
              setComplete({
                ...complete,
                consultationNotes: e.target.value
              })
            }
          />

          <input
            placeholder="Medicine details"
            value={complete.medicationDetails}
            onChange={(e) =>
              setComplete({
                ...complete,
                medicationDetails: e.target.value
              })
            }
          />

          <input
            placeholder="Instructions"
            value={complete.instructions}
            onChange={(e) =>
              setComplete({
                ...complete,
                instructions: e.target.value
              })
            }
          />

          <button className="primary-btn" onClick={completeAppointment}>
            Complete
          </button>
        </div>
      </section>
    </>
  );
}

function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [userRoleFilter, setUserRoleFilter] = useState("ALL");
  const [appointmentStatusFilter, setAppointmentStatusFilter] = useState("ALL");
  const [notificationTypeFilter, setNotificationTypeFilter] = useState("ALL");

  const [doctor, setDoctor] = useState({
    name: "",
    email: "",
    phone: "",
    password: "password123",
    specialization: "",
    qualifications: "",
    experienceYears: 0,
    duration: 20
  });

  const [message, setMessage] = useState("");

  async function load() {
    try {
      const statData = await request("/admin/stats");
      const userData = await request("/admin/users");
      const appointmentData = await request("/admin/appointments");
      const notificationData = await request("/admin/notifications");

      setStats(statData);
      setUsers(userData);
      setAppointments(appointmentData);
      setNotifications(notificationData);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addDoctor() {
    try {
      await request("/admin/doctors", {
        method: "POST",
        body: JSON.stringify(doctor)
      });

      setMessage("Doctor added successfully.");

      setDoctor({
        name: "",
        email: "",
        phone: "",
        password: "password123",
        specialization: "",
        qualifications: "",
        experienceYears: 0,
        duration: 20
      });

      load();
    } catch (error) {
      setMessage(error.message);
    }
  }

  const patientUsers = users.filter((item) => item.role === "PATIENT");
  const doctorUsers = users.filter((item) => item.role === "DOCTOR");
  const adminUsers = users.filter((item) => item.role === "ADMIN");

  const filteredUsers =
    userRoleFilter === "ALL"
      ? users
      : users.filter((item) => item.role === userRoleFilter);

  const bookedAppointments = appointments.filter(
    (item) => item.appointment_status === "BOOKED"
  );

  const completedAppointments = appointments.filter(
    (item) => item.appointment_status === "COMPLETED"
  );

  const cancelledAppointments = appointments.filter(
    (item) => item.appointment_status === "CANCELLED"
  );

  const filteredAppointments =
    appointmentStatusFilter === "ALL"
      ? appointments
      : appointments.filter(
          (item) => item.appointment_status === appointmentStatusFilter
        );

  const notificationTypes = [
    "ALL",
    ...new Set(notifications.map((item) => item.notification_type))
  ];

  const filteredNotifications =
    notificationTypeFilter === "ALL"
      ? notifications
      : notifications.filter(
          (item) => item.notification_type === notificationTypeFilter
        );

  return (
    <>
      <header className="top admin-top">
        <div>
          <h1>Admin Dashboard</h1>
          <p>
            Control users, doctors, appointments, notifications, and system
            records category wise.
          </p>
        </div>

        <button className="primary-btn" onClick={load}>
          <RefreshCcw size={18} /> Refresh
        </button>
      </header>

      {message && <div className="toast">{message}</div>}

      <div className="stats-grid">
        <StatCard
          icon={<Users />}
          title="Patients"
          value={stats.patients || 0}
        />

        <StatCard
          icon={<Stethoscope />}
          title="Doctors"
          value={stats.doctors || 0}
        />

        <StatCard
          icon={<CalendarCheck />}
          title="Appointments"
          value={stats.appointments || 0}
        />

        <StatCard
          icon={<Bell />}
          title="Notifications"
          value={stats.notifications || 0}
        />
      </div>

      <section className="panel">
        <h2>
          <PlusCircle /> Add Doctor
        </h2>

        <div className="form-grid">
          <input
            placeholder="Doctor name"
            value={doctor.name}
            onChange={(e) =>
              setDoctor({
                ...doctor,
                name: e.target.value
              })
            }
          />

          <input
            placeholder="Doctor email"
            value={doctor.email}
            onChange={(e) =>
              setDoctor({
                ...doctor,
                email: e.target.value
              })
            }
          />

          <input
            placeholder="Phone"
            value={doctor.phone}
            onChange={(e) =>
              setDoctor({
                ...doctor,
                phone: e.target.value
              })
            }
          />

          <input
            placeholder="Password"
            value={doctor.password}
            onChange={(e) =>
              setDoctor({
                ...doctor,
                password: e.target.value
              })
            }
          />

          <input
            placeholder="Specialization"
            value={doctor.specialization}
            onChange={(e) =>
              setDoctor({
                ...doctor,
                specialization: e.target.value
              })
            }
          />

          <input
            placeholder="Qualifications"
            value={doctor.qualifications}
            onChange={(e) =>
              setDoctor({
                ...doctor,
                qualifications: e.target.value
              })
            }
          />

          <input
            type="number"
            placeholder="Experience years"
            value={doctor.experienceYears}
            onChange={(e) =>
              setDoctor({
                ...doctor,
                experienceYears: e.target.value
              })
            }
          />

          <input
            type="number"
            placeholder="Duration"
            value={doctor.duration}
            onChange={(e) =>
              setDoctor({
                ...doctor,
                duration: e.target.value
              })
            }
          />

          <button className="primary-btn" onClick={addDoctor}>
            Add Doctor
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>Users Category Wise</h2>

        <div className="stats-grid">
          <StatCard icon={<Users />} title="All Users" value={users.length} />
          <StatCard
            icon={<Users />}
            title="Patients"
            value={patientUsers.length}
          />
          <StatCard
            icon={<Stethoscope />}
            title="Doctors"
            value={doctorUsers.length}
          />
          <StatCard
            icon={<ShieldCheck />}
            title="Admins"
            value={adminUsers.length}
          />
        </div>

        <div className="form-grid">
          <select
            value={userRoleFilter}
            onChange={(e) => setUserRoleFilter(e.target.value)}
          >
            <option value="ALL">All Users</option>
            <option value="PATIENT">Patients Only</option>
            <option value="DOCTOR">Doctors Only</option>
            <option value="ADMIN">Admins Only</option>
          </select>
        </div>

        <br />

        <div className="table">
          {filteredUsers.length === 0 && (
            <EmptyMessage>No users found in this category.</EmptyMessage>
          )}

          {filteredUsers.map((user) => (
            <div className="row" key={user.user_id}>
              <div>
                <b>{user.name}</b>
                <p>
                  {user.email} • {user.phone}
                </p>
              </div>

              <RoleBadge role={user.role} />
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Appointments Category Wise</h2>

        <div className="stats-grid">
          <StatCard
            icon={<CalendarCheck />}
            title="All"
            value={appointments.length}
          />

          <StatCard
            icon={<CalendarCheck />}
            title="Booked"
            value={bookedAppointments.length}
          />

          <StatCard
            icon={<CheckCircle2 />}
            title="Completed"
            value={completedAppointments.length}
          />

          <StatCard
            icon={<XCircle />}
            title="Cancelled"
            value={cancelledAppointments.length}
          />
        </div>

        <div className="form-grid">
          <select
            value={appointmentStatusFilter}
            onChange={(e) => setAppointmentStatusFilter(e.target.value)}
          >
            <option value="ALL">All Appointments</option>
            <option value="BOOKED">Booked Appointments</option>
            <option value="COMPLETED">Completed Appointments</option>
            <option value="CANCELLED">Cancelled Appointments</option>
          </select>
        </div>

        <br />

        <div className="table">
          {filteredAppointments.length === 0 && (
            <EmptyMessage>
              No appointments found in this category.
            </EmptyMessage>
          )}

          {filteredAppointments.map((appointment) => (
            <div className="row" key={appointment.appointment_id}>
              <div>
                <b>
                  #{appointment.appointment_id}:{" "}
                  {appointment.patient_name} → {appointment.doctor_name}
                </b>

                <p>
                  {formatDate(appointment.slot_date)} •{" "}
                  {formatTime(appointment.start_time)}-
                  {formatTime(appointment.end_time)}
                </p>
              </div>

              <StatusBadge status={appointment.appointment_status} />
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>
          <Bell /> Notifications Category Wise
        </h2>

        <div className="form-grid">
          <select
            value={notificationTypeFilter}
            onChange={(e) => setNotificationTypeFilter(e.target.value)}
          >
            {notificationTypes.map((type) => (
              <option value={type} key={type}>
                {type === "ALL" ? "All Notifications" : type}
              </option>
            ))}
          </select>
        </div>

        <br />

        <div className="table">
          {filteredNotifications.length === 0 && (
            <EmptyMessage>
              No notifications found in this category.
            </EmptyMessage>
          )}

          {filteredNotifications.map((notification) => (
            <div className="row" key={notification.notification_id}>
              <div>
                <b>
                  {notification.notification_type} —{" "}
                  {notification.patient_name}
                </b>

                <p>{notification.content}</p>

                <small>
                  Patient Email: {notification.patient_email} | Phone:{" "}
                  {notification.patient_phone || "N/A"} | Sent:{" "}
                  {formatDate(notification.sent_timestamp)}
                </small>
              </div>

              <span className="badge patient">
                {notification.notification_type}
              </span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const role = user?.role;

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    request("/me")
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      });
  }, []);

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  const dashboard = useMemo(() => {
    if (!user) return null;

    if (role === "PATIENT") {
      return <PatientDashboard />;
    }

    if (role === "DOCTOR") {
      return <DoctorDashboard user={user} />;
    }

    if (role === "ADMIN") {
      return <AdminDashboard />;
    }

    return null;
  }, [user, role]);

  if (!user) {
    return <LoginPage onLogin={setUser} />;
  }

  return (
    <Layout user={user} onLogout={logout}>
      {dashboard}
    </Layout>
  );
}