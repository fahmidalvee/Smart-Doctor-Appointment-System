#include "Database.h"
#include "Utils.h"

Database::Database() {
    Patient p;
    p.userId = generateUserId();
    p.patientId = generatePatientId();
    p.name = "Demo Patient";
    p.email = "patient@demo.com";
    p.phone = "01700000001";
    p.passwordHash = simpleHash("password123");
    p.role = Role::PATIENT;
    p.gender = "Male";
    p.dateOfBirth = "2001-01-01";
    p.registrationDate = "2026-03-16";
    patients.push_back(p);

    Doctor d;
    d.userId = generateUserId();
    d.doctorId = generateDoctorId();
    d.name = "Dr. Demo";
    d.email = "doctor@demo.com";
    d.phone = "01700000002";
    d.passwordHash = simpleHash("password123");
    d.role = Role::DOCTOR;
    d.specialization = "Cardiology";
    d.qualifications = "MBBS, FCPS";
    d.experienceYears = 8;
    d.consultationDurationMinutes = 20;
    doctors.push_back(d);

    Administrator a;
    a.userId = generateUserId();
    a.adminId = generateAdminId();
    a.name = "Demo Admin";
    a.email = "admin@demo.com";
    a.phone = "01700000003";
    a.passwordHash = simpleHash("password123");
    a.role = Role::ADMIN;
    admins.push_back(a);

    AvailabilitySlot s1{generateSlotId(), d.doctorId, "2026-04-01", "10:00", "10:20", SlotStatus::AVAILABLE};
    AvailabilitySlot s2{generateSlotId(), d.doctorId, "2026-04-01", "10:20", "10:40", SlotStatus::AVAILABLE};
    AvailabilitySlot s3{generateSlotId(), d.doctorId, "2026-04-01", "10:40", "11:00", SlotStatus::AVAILABLE};
    slots.push_back(s1);
    slots.push_back(s2);
    slots.push_back(s3);
}

Database& Database::getInstance() {
    static Database instance;
    return instance;
}

int Database::generateUserId() { return nextUserId++; }
int Database::generatePatientId() { return nextPatientId++; }
int Database::generateDoctorId() { return nextDoctorId++; }
int Database::generateAdminId() { return nextAdminId++; }
int Database::generateSlotId() { return nextSlotId++; }
int Database::generateAppointmentId() { return nextAppointmentId++; }
int Database::generatePrescriptionId() { return nextPrescriptionId++; }
int Database::generateNotificationId() { return nextNotificationId++; }
