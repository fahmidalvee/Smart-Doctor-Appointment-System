CREATE TABLE users (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  password_hash VARCHAR(255),
  role ENUM('PATIENT','DOCTOR','ADMIN')
);

CREATE TABLE patients (
  patient_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  gender VARCHAR(20),
  date_of_birth DATE,
  registration_date DATE,
  FOREIGN KEY(user_id) REFERENCES users(user_id)
);

CREATE TABLE doctors (
  doctor_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  specialization VARCHAR(100),
  qualifications VARCHAR(200),
  experience_years INT,
  consultation_duration_minutes INT,
  FOREIGN KEY(user_id) REFERENCES users(user_id)
);

CREATE TABLE availability_slots (
  slot_id INT PRIMARY KEY AUTO_INCREMENT,
  doctor_id INT,
  slot_date DATE,
  start_time VARCHAR(10),
  end_time VARCHAR(10),
  slot_status ENUM('AVAILABLE','BOOKED'),
  FOREIGN KEY(doctor_id) REFERENCES doctors(doctor_id)
);

CREATE TABLE appointments (
  appointment_id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT,
  doctor_id INT,
  slot_id INT,
  appointment_status ENUM('BOOKED','CANCELLED','COMPLETED'),
  consultation_notes TEXT,
  emergency_level VARCHAR(30),
  FOREIGN KEY(patient_id) REFERENCES patients(patient_id),
  FOREIGN KEY(doctor_id) REFERENCES doctors(doctor_id),
  FOREIGN KEY(slot_id) REFERENCES availability_slots(slot_id)
);

CREATE TABLE prescriptions (
  prescription_id INT PRIMARY KEY AUTO_INCREMENT,
  appointment_id INT,
  issue_date DATE,
  medication_details TEXT,
  instructions TEXT,
  FOREIGN KEY(appointment_id) REFERENCES appointments(appointment_id)
);

CREATE TABLE notifications (
  notification_id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT,
  notification_type VARCHAR(50),
  content TEXT,
  sent_timestamp DATETIME,
  FOREIGN KEY(patient_id) REFERENCES patients(patient_id)
);
