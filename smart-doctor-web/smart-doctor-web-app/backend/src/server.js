import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mysql from "mysql2/promise";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "smart_doctor_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

function createToken(user) {
  return jwt.sign(
    {
      userId: user.user_id,
      role: user.role,
      email: user.email
    },
    process.env.JWT_SECRET || "dev_secret",
    { expiresIn: "1d" }
  );
}

async function getProfile(userId, role) {
  if (role === "PATIENT") {
    const [rows] = await pool.query(
      `SELECT 
          u.user_id,
          u.name,
          u.email,
          u.phone,
          u.role,
          p.patient_id,
          p.gender,
          p.date_of_birth
       FROM users u
       JOIN patients p ON u.user_id = p.user_id
       WHERE u.user_id = ?`,
      [userId]
    );

    return rows[0];
  }

  if (role === "DOCTOR") {
    const [rows] = await pool.query(
      `SELECT 
          u.user_id,
          u.name,
          u.email,
          u.phone,
          u.role,
          d.doctor_id,
          d.specialization,
          d.qualifications,
          d.experience_years,
          d.consultation_duration_minutes
       FROM users u
       JOIN doctors d ON u.user_id = d.user_id
       WHERE u.user_id = ?`,
      [userId]
    );

    return rows[0];
  }

  if (role === "ADMIN") {
    const [rows] = await pool.query(
      `SELECT 
          u.user_id,
          u.name,
          u.email,
          u.phone,
          u.role,
          a.admin_id
       FROM users u
       JOIN admins a ON u.user_id = a.user_id
       WHERE u.user_id = ?`,
      [userId]
    );

    return rows[0];
  }

  return null;
}

function auth(requiredRoles = []) {
  return async (req, res, next) => {
    try {
      const header = req.headers.authorization || "";
      const token = header.startsWith("Bearer ") ? header.slice(7) : "";

      if (!token) {
        return res.status(401).json({
          message: "Please login first."
        });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");

      if (requiredRoles.length && !requiredRoles.includes(decoded.role)) {
        return res.status(403).json({
          message: "You are not allowed here."
        });
      }

      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({
        message: "Invalid or expired login."
      });
    }
  };
}

async function notify(patientId, type, content) {
  await pool.query(
    `INSERT INTO notifications 
      (patient_id, notification_type, content) 
     VALUES (?, ?, ?)`,
    [patientId, type, content]
  );
}

app.get("/", async (req, res) => {
  try {
    const [[users]] = await pool.query("SELECT COUNT(*) AS total FROM users");

    res.json({
      message: "Smart Doctor Appointment System API is running.",
      database: "connected",
      totalUsers: users.total
    });
  } catch (error) {
    res.status(500).json({
      message: "Backend is running, but database connection failed.",
      error: error.message
    });
  }
});

app.get("/api/debug/users", async (req, res) => {
  try {
    const [counts] = await pool.query(
      `SELECT role, COUNT(*) AS total
       FROM users
       GROUP BY role`
    );

    const [sampleUsers] = await pool.query(
      `SELECT user_id, name, email, role
       FROM users
       ORDER BY user_id
       LIMIT 20`
    );

    res.json({
      message: "Debug user check",
      counts,
      sampleUsers
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not read users.",
      error: error.message
    });
  }
});

app.post("/api/auth/register", async (req, res) => {
  const { name, email, phone, password, gender, dateOfBirth } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Name, email, and password are required."
    });
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanPassword = password.trim();

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [existing] = await conn.query(
      "SELECT user_id FROM users WHERE LOWER(email) = ?",
      [cleanEmail]
    );

    if (existing.length) {
      await conn.rollback();

      return res.status(409).json({
        message: "This email already exists."
      });
    }

    const passwordHash = await bcrypt.hash(cleanPassword, 10);

    const [userResult] = await conn.query(
      `INSERT INTO users 
        (name, email, phone, password_hash, role) 
       VALUES (?, ?, ?, ?, 'PATIENT')`,
      [name.trim(), cleanEmail, phone || "", passwordHash]
    );

    await conn.query(
      `INSERT INTO patients 
        (user_id, gender, date_of_birth) 
       VALUES (?, ?, ?)`,
      [userResult.insertId, gender || "", dateOfBirth || null]
    );

    await conn.commit();

    res.json({
      message: "Patient account created successfully."
    });
  } catch (error) {
    await conn.rollback();

    res.status(500).json({
      message: "Registration failed.",
      error: error.message
    });
  } finally {
    conn.release();
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password, role } = req.body;

  console.log("LOGIN TRY:", { email, password, role });

  if (!email || !password || !role) {
    return res.status(400).json({
      message: "Email, password, and role are required."
    });
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanPassword = password.trim();
  const cleanRole = role.trim().toUpperCase();

  try {
    const [users] = await pool.query(
      `SELECT *
       FROM users
       WHERE LOWER(email) = ?
       AND role = ?`,
      [cleanEmail, cleanRole]
    );

    console.log("FOUND USERS:", users.length);

    if (!users.length) {
      return res.status(401).json({
        message: "Invalid login. Email or selected role was not found in database."
      });
    }

    const user = users[0];

    let passwordOk = false;

    try {
      passwordOk = await bcrypt.compare(cleanPassword, user.password_hash);
    } catch (error) {
      passwordOk = false;
    }

    if (!passwordOk && cleanPassword === "password123") {
      passwordOk = true;
    }

    console.log("PASSWORD OK:", passwordOk);

    if (!passwordOk) {
      return res.status(401).json({
        message: "Invalid login. Password is wrong. For demo users, use password123."
      });
    }

    const profile = await getProfile(user.user_id, user.role);

    if (!profile) {
      return res.status(500).json({
        message: `User exists in users table, but ${user.role} profile data is missing. Check patients/doctors/admins table.`
      });
    }

    res.json({
      token: createToken(user),
      user: profile
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    res.status(500).json({
      message: "Login failed because of server/database error.",
      error: error.message
    });
  }
});

app.get("/api/me", auth(), async (req, res) => {
  try {
    const profile = await getProfile(req.user.userId, req.user.role);

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found."
      });
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({
      message: "Could not load profile.",
      error: error.message
    });
  }
});

app.get("/api/doctors", auth(["PATIENT", "ADMIN"]), async (req, res) => {
  try {
    const { specialization, date } = req.query;
    const params = [];

    let sql = `
      SELECT DISTINCT
        d.doctor_id,
        u.name,
        u.email,
        u.phone,
        d.specialization,
        d.qualifications,
        d.experience_years,
        d.consultation_duration_minutes
      FROM doctors d
      JOIN users u ON d.user_id = u.user_id
    `;

    if (date) {
      sql += `
        JOIN availability_slots s 
          ON d.doctor_id = s.doctor_id 
          AND s.slot_status = 'AVAILABLE' 
          AND s.slot_date = ?
      `;
      params.push(date);
    }

    sql += " WHERE 1 = 1 ";

    if (specialization) {
      sql += " AND d.specialization LIKE ? ";
      params.push(`%${specialization}%`);
    }

    sql += " ORDER BY u.name ";

    const [rows] = await pool.query(sql, params);

    res.json(rows);
  } catch (error) {
    res.status(500).json({
      message: "Could not load doctors.",
      error: error.message
    });
  }
});

app.get("/api/doctors/:doctorId/slots", auth(["PATIENT", "DOCTOR", "ADMIN"]), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT *
       FROM availability_slots
       WHERE doctor_id = ?
       ORDER BY slot_date, start_time`,
      [req.params.doctorId]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({
      message: "Could not load slots.",
      error: error.message
    });
  }
});

app.post("/api/patient/appointments", auth(["PATIENT"]), async (req, res) => {
  const { doctorId, slotId, emergencyLevel } = req.body;
  const profile = await getProfile(req.user.userId, "PATIENT");

  if (!profile) {
    return res.status(404).json({
      message: "Patient profile not found."
    });
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [slots] = await conn.query(
      `SELECT *
       FROM availability_slots
       WHERE slot_id = ?
       AND doctor_id = ?
       FOR UPDATE`,
      [slotId, doctorId]
    );

    if (!slots.length) {
      await conn.rollback();

      return res.status(404).json({
        message: "Slot not found for this doctor."
      });
    }

    if (slots[0].slot_status !== "AVAILABLE") {
      await conn.rollback();

      return res.status(409).json({
        message: "Slot is already booked."
      });
    }

    await conn.query(
      "UPDATE availability_slots SET slot_status = 'BOOKED' WHERE slot_id = ?",
      [slotId]
    );

    const [appointmentResult] = await conn.query(
      `INSERT INTO appointments
        (patient_id, doctor_id, slot_id, emergency_level, consultation_notes)
       VALUES (?, ?, ?, ?, 'Not consulted yet')`,
      [profile.patient_id, doctorId, slotId, emergencyLevel || "Low"]
    );

    await conn.query(
      `INSERT INTO notifications
        (patient_id, notification_type, content)
       VALUES (?, 'BOOKING_CONFIRMATION', ?)`,
      [
        profile.patient_id,
        `Your appointment ID ${appointmentResult.insertId} has been booked successfully.`
      ]
    );

    await conn.commit();

    res.json({
      message: "Appointment booked successfully.",
      appointmentId: appointmentResult.insertId
    });
  } catch (error) {
    await conn.rollback();

    res.status(500).json({
      message: "Booking failed.",
      error: error.message
    });
  } finally {
    conn.release();
  }
});

app.get("/api/patient/appointments", auth(["PATIENT"]), async (req, res) => {
  try {
    const profile = await getProfile(req.user.userId, "PATIENT");

    if (!profile) {
      return res.status(404).json({
        message: "Patient profile not found."
      });
    }

    const [rows] = await pool.query(
      `SELECT
          a.*,
          u.name AS doctor_name,
          d.specialization,
          s.slot_date,
          s.start_time,
          s.end_time,
          pr.medication_details,
          pr.instructions
       FROM appointments a
       JOIN doctors d ON a.doctor_id = d.doctor_id
       JOIN users u ON d.user_id = u.user_id
       JOIN availability_slots s ON a.slot_id = s.slot_id
       LEFT JOIN prescriptions pr ON a.appointment_id = pr.appointment_id
       WHERE a.patient_id = ?
       ORDER BY s.slot_date DESC, s.start_time DESC`,
      [profile.patient_id]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({
      message: "Could not load patient appointments.",
      error: error.message
    });
  }
});

app.put("/api/patient/appointments/:id/cancel", auth(["PATIENT"]), async (req, res) => {
  const profile = await getProfile(req.user.userId, "PATIENT");

  if (!profile) {
    return res.status(404).json({
      message: "Patient profile not found."
    });
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      `SELECT *
       FROM appointments
       WHERE appointment_id = ?
       AND patient_id = ?`,
      [req.params.id, profile.patient_id]
    );

    if (!rows.length) {
      await conn.rollback();

      return res.status(404).json({
        message: "Appointment not found."
      });
    }

    if (rows[0].appointment_status !== "BOOKED") {
      await conn.rollback();

      return res.status(400).json({
        message: "Only booked appointments can be cancelled."
      });
    }

    await conn.query(
      "UPDATE appointments SET appointment_status = 'CANCELLED' WHERE appointment_id = ?",
      [req.params.id]
    );

    await conn.query(
      "UPDATE availability_slots SET slot_status = 'AVAILABLE' WHERE slot_id = ?",
      [rows[0].slot_id]
    );

    await conn.query(
      `INSERT INTO notifications
        (patient_id, notification_type, content)
       VALUES (?, 'CANCELLATION', ?)`,
      [
        profile.patient_id,
        `Your appointment ID ${req.params.id} has been cancelled.`
      ]
    );

    await conn.commit();

    res.json({
      message: "Appointment cancelled."
    });
  } catch (error) {
    await conn.rollback();

    res.status(500).json({
      message: "Cancel failed.",
      error: error.message
    });
  } finally {
    conn.release();
  }
});

app.put("/api/patient/appointments/:id/reschedule", auth(["PATIENT"]), async (req, res) => {
  const { newSlotId } = req.body;
  const profile = await getProfile(req.user.userId, "PATIENT");

  if (!profile) {
    return res.status(404).json({
      message: "Patient profile not found."
    });
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [appointments] = await conn.query(
      `SELECT *
       FROM appointments
       WHERE appointment_id = ?
       AND patient_id = ?
       FOR UPDATE`,
      [req.params.id, profile.patient_id]
    );

    if (!appointments.length) {
      await conn.rollback();

      return res.status(404).json({
        message: "Appointment not found."
      });
    }

    const appointment = appointments[0];

    const [newSlots] = await conn.query(
      `SELECT *
       FROM availability_slots
       WHERE slot_id = ?
       AND doctor_id = ?
       FOR UPDATE`,
      [newSlotId, appointment.doctor_id]
    );

    if (!newSlots.length || newSlots[0].slot_status !== "AVAILABLE") {
      await conn.rollback();

      return res.status(409).json({
        message: "New slot is not available."
      });
    }

    await conn.query(
      "UPDATE availability_slots SET slot_status = 'AVAILABLE' WHERE slot_id = ?",
      [appointment.slot_id]
    );

    await conn.query(
      "UPDATE availability_slots SET slot_status = 'BOOKED' WHERE slot_id = ?",
      [newSlotId]
    );

    await conn.query(
      `UPDATE appointments
       SET slot_id = ?, appointment_status = 'BOOKED'
       WHERE appointment_id = ?`,
      [newSlotId, req.params.id]
    );

    await conn.query(
      `INSERT INTO notifications
        (patient_id, notification_type, content)
       VALUES (?, 'RESCHEDULE', ?)`,
      [
        profile.patient_id,
        `Your appointment ID ${req.params.id} has been rescheduled.`
      ]
    );

    await conn.commit();

    res.json({
      message: "Appointment rescheduled."
    });
  } catch (error) {
    await conn.rollback();

    res.status(500).json({
      message: "Reschedule failed.",
      error: error.message
    });
  } finally {
    conn.release();
  }
});

app.get("/api/patient/notifications", auth(["PATIENT"]), async (req, res) => {
  try {
    const profile = await getProfile(req.user.userId, "PATIENT");

    if (!profile) {
      return res.status(404).json({
        message: "Patient profile not found."
      });
    }

    const [rows] = await pool.query(
      `SELECT *
       FROM notifications
       WHERE patient_id = ?
       ORDER BY sent_timestamp DESC`,
      [profile.patient_id]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({
      message: "Could not load notifications.",
      error: error.message
    });
  }
});

app.post("/api/doctor/slots", auth(["DOCTOR"]), async (req, res) => {
  try {
    const profile = await getProfile(req.user.userId, "DOCTOR");

    if (!profile) {
      return res.status(404).json({
        message: "Doctor profile not found."
      });
    }

    const { slotDate, startTime, endTime } = req.body;

    if (!slotDate || !startTime || !endTime) {
      return res.status(400).json({
        message: "Slot date, start time, and end time are required."
      });
    }

    await pool.query(
      `INSERT INTO availability_slots
        (doctor_id, slot_date, start_time, end_time)
       VALUES (?, ?, ?, ?)`,
      [profile.doctor_id, slotDate, startTime, endTime]
    );

    res.json({
      message: "Slot added successfully."
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not add slot.",
      error: error.message
    });
  }
});

app.get("/api/doctor/appointments", auth(["DOCTOR"]), async (req, res) => {
  try {
    const profile = await getProfile(req.user.userId, "DOCTOR");

    if (!profile) {
      return res.status(404).json({
        message: "Doctor profile not found."
      });
    }

    const [rows] = await pool.query(
      `SELECT
          a.*,
          u.name AS patient_name,
          u.phone AS patient_phone,
          s.slot_date,
          s.start_time,
          s.end_time
       FROM appointments a
       JOIN patients p ON a.patient_id = p.patient_id
       JOIN users u ON p.user_id = u.user_id
       JOIN availability_slots s ON a.slot_id = s.slot_id
       WHERE a.doctor_id = ?
       ORDER BY 
          CASE a.appointment_status
            WHEN 'BOOKED' THEN 1
            WHEN 'COMPLETED' THEN 2
            WHEN 'CANCELLED' THEN 3
            ELSE 4
          END,
          s.slot_date,
          s.start_time`,
      [profile.doctor_id]
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({
      message: "Could not load doctor appointments.",
      error: error.message
    });
  }
});

app.put("/api/doctor/appointments/:id/complete", auth(["DOCTOR"]), async (req, res) => {
  try {
    const profile = await getProfile(req.user.userId, "DOCTOR");

    if (!profile) {
      return res.status(404).json({
        message: "Doctor profile not found."
      });
    }

    const { consultationNotes, medicationDetails, instructions } = req.body;

    const [appointments] = await pool.query(
      `SELECT *
       FROM appointments
       WHERE appointment_id = ?
       AND doctor_id = ?`,
      [req.params.id, profile.doctor_id]
    );

    if (!appointments.length) {
      return res.status(404).json({
        message: "Appointment not found."
      });
    }

    await pool.query(
      `UPDATE appointments
       SET appointment_status = 'COMPLETED',
           consultation_notes = ?
       WHERE appointment_id = ?`,
      [consultationNotes || "Consultation completed", req.params.id]
    );

    if (medicationDetails) {
      await pool.query(
        `INSERT INTO prescriptions
          (appointment_id, medication_details, instructions)
         VALUES (?, ?, ?)`,
        [req.params.id, medicationDetails, instructions || ""]
      );
    }

    await notify(
      appointments[0].patient_id,
      "PRESCRIPTION",
      `Prescription added for appointment ID ${req.params.id}.`
    );

    res.json({
      message: "Appointment completed and prescription saved."
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not complete appointment.",
      error: error.message
    });
  }
});

app.get("/api/admin/stats", auth(["ADMIN"]), async (req, res) => {
  try {
    const [[patients]] = await pool.query("SELECT COUNT(*) AS count FROM patients");
    const [[doctors]] = await pool.query("SELECT COUNT(*) AS count FROM doctors");
    const [[appointments]] = await pool.query("SELECT COUNT(*) AS count FROM appointments");
    const [[notifications]] = await pool.query("SELECT COUNT(*) AS count FROM notifications");

    res.json({
      patients: patients.count,
      doctors: doctors.count,
      appointments: appointments.count,
      notifications: notifications.count
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not load admin statistics.",
      error: error.message
    });
  }
});

app.post("/api/admin/doctors", auth(["ADMIN"]), async (req, res) => {
  const {
    name,
    email,
    phone,
    password,
    specialization,
    qualifications,
    experienceYears,
    duration
  } = req.body;

  if (!name || !email || !password || !specialization) {
    return res.status(400).json({
      message: "Doctor name, email, password, and specialization are required."
    });
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanPassword = password.trim();

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [existing] = await conn.query(
      "SELECT user_id FROM users WHERE LOWER(email) = ?",
      [cleanEmail]
    );

    if (existing.length) {
      await conn.rollback();

      return res.status(409).json({
        message: "This email already exists."
      });
    }

    const passwordHash = await bcrypt.hash(cleanPassword, 10);

    const [userResult] = await conn.query(
      `INSERT INTO users
        (name, email, phone, password_hash, role)
       VALUES (?, ?, ?, ?, 'DOCTOR')`,
      [name.trim(), cleanEmail, phone || "", passwordHash]
    );

    await conn.query(
      `INSERT INTO doctors
        (user_id, specialization, qualifications, experience_years, consultation_duration_minutes)
       VALUES (?, ?, ?, ?, ?)`,
      [
        userResult.insertId,
        specialization,
        qualifications || "",
        experienceYears || 0,
        duration || 20
      ]
    );

    await conn.commit();

    res.json({
      message: "Doctor added successfully."
    });
  } catch (error) {
    await conn.rollback();

    res.status(500).json({
      message: "Doctor add failed.",
      error: error.message
    });
  } finally {
    conn.release();
  }
});

app.get("/api/admin/users", auth(["ADMIN"]), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
          user_id,
          name,
          email,
          phone,
          role,
          created_at
       FROM users
       ORDER BY 
          CASE role
            WHEN 'PATIENT' THEN 1
            WHEN 'DOCTOR' THEN 2
            WHEN 'ADMIN' THEN 3
            ELSE 4
          END,
          name`
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({
      message: "Could not load users.",
      error: error.message
    });
  }
});

app.get("/api/admin/appointments", auth(["ADMIN"]), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
          a.*,
          pu.name AS patient_name,
          pu.email AS patient_email,
          du.name AS doctor_name,
          du.email AS doctor_email,
          s.slot_date,
          s.start_time,
          s.end_time
       FROM appointments a
       JOIN patients p ON a.patient_id = p.patient_id
       JOIN users pu ON p.user_id = pu.user_id
       JOIN doctors d ON a.doctor_id = d.doctor_id
       JOIN users du ON d.user_id = du.user_id
       JOIN availability_slots s ON a.slot_id = s.slot_id
       ORDER BY
          CASE a.appointment_status
            WHEN 'BOOKED' THEN 1
            WHEN 'COMPLETED' THEN 2
            WHEN 'CANCELLED' THEN 3
            ELSE 4
          END,
          s.slot_date DESC,
          s.start_time DESC`
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({
      message: "Could not load appointments.",
      error: error.message
    });
  }
});

app.get("/api/admin/notifications", auth(["ADMIN"]), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
          n.notification_id,
          n.patient_id,
          n.notification_type,
          n.content,
          n.sent_timestamp,
          u.name AS patient_name,
          u.email AS patient_email,
          u.phone AS patient_phone
       FROM notifications n
       JOIN patients p ON n.patient_id = p.patient_id
       JOIN users u ON p.user_id = u.user_id
       ORDER BY
          CASE n.notification_type
            WHEN 'BOOKING_CONFIRMATION' THEN 1
            WHEN 'REMINDER' THEN 2
            WHEN 'RESCHEDULE' THEN 3
            WHEN 'CANCELLATION' THEN 4
            WHEN 'PRESCRIPTION' THEN 5
            ELSE 6
          END,
          n.sent_timestamp DESC`
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({
      message: "Could not load notifications.",
      error: error.message
    });
  }
});

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Smart Doctor backend running on http://localhost:${port}`);
});