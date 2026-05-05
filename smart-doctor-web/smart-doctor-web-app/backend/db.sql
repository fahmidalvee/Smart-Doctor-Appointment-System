DROP DATABASE IF EXISTS smart_doctor_db;
CREATE DATABASE smart_doctor_db;
USE smart_doctor_db;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(30),
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('PATIENT','DOCTOR','ADMIN') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE patients (
    patient_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    gender VARCHAR(20),
    date_of_birth DATE,
    registration_date DATE DEFAULT (CURRENT_DATE),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE doctors (
    doctor_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    specialization VARCHAR(100) NOT NULL,
    qualifications VARCHAR(255),
    experience_years INT DEFAULT 0,
    consultation_duration_minutes INT DEFAULT 20,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE availability_slots (
    slot_id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_id INT NOT NULL,
    slot_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    slot_status ENUM('AVAILABLE','BOOKED') DEFAULT 'AVAILABLE',
    FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE,
    UNIQUE KEY unique_doctor_slot (doctor_id, slot_date, start_time, end_time)
);

CREATE TABLE appointments (
    appointment_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    slot_id INT NOT NULL UNIQUE,
    appointment_status ENUM('BOOKED','CANCELLED','COMPLETED') DEFAULT 'BOOKED',
    consultation_notes TEXT,
    emergency_level ENUM('Low','Medium','High') DEFAULT 'Low',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id) ON DELETE CASCADE,
    FOREIGN KEY (slot_id) REFERENCES availability_slots(slot_id) ON DELETE CASCADE
);

CREATE TABLE prescriptions (
    prescription_id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT NOT NULL,
    issue_date DATE DEFAULT (CURRENT_DATE),
    medication_details TEXT NOT NULL,
    instructions TEXT,
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE CASCADE
);

CREATE TABLE notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    sent_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE
);

INSERT INTO users (name, email, phone, password_hash, role) VALUES
('Demo Patient', 'patient@demo.com', '01700000001', '$2a$10$18YAYHL0c8xTQbRH2sBq3eePe3PqMFF7CX4I9rP6HHVCvi9tGzp2G', 'PATIENT'),
('Dr. Demo', 'doctor@demo.com', '01700000002', '$2a$10$18YAYHL0c8xTQbRH2sBq3eePe3PqMFF7CX4I9rP6HHVCvi9tGzp2G', 'DOCTOR'),
('Demo Admin', 'admin@demo.com', '01700000003', '$2a$10$18YAYHL0c8xTQbRH2sBq3eePe3PqMFF7CX4I9rP6HHVCvi9tGzp2G', 'ADMIN');

INSERT INTO patients (user_id, gender, date_of_birth, registration_date)
VALUES (1, 'Male', '2001-01-01', '2026-03-16');

INSERT INTO doctors (user_id, specialization, qualifications, experience_years, consultation_duration_minutes)
VALUES (2, 'Cardiology', 'MBBS, FCPS', 8, 20);

INSERT INTO admins (user_id) VALUES (3);

INSERT INTO availability_slots (doctor_id, slot_date, start_time, end_time, slot_status) VALUES
(1, '2026-04-01', '10:00:00', '10:20:00', 'AVAILABLE'),
(1, '2026-04-01', '10:20:00', '10:40:00', 'AVAILABLE'),
(1, '2026-04-01', '10:40:00', '11:00:00', 'AVAILABLE');