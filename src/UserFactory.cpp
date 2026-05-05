#include "UserFactory.h"
#include "Database.h"
#include "Utils.h"

Patient UserFactory::createPatient(const string& name, const string& email, const string& phone, const string& password, const string& gender, const string& dob) {
    Database& db = Database::getInstance();
    Patient p;
    p.userId = db.generateUserId();
    p.patientId = db.generatePatientId();
    p.name = name;
    p.email = email;
    p.phone = phone;
    p.passwordHash = simpleHash(password);
    p.role = Role::PATIENT;
    p.gender = gender;
    p.dateOfBirth = dob;
    p.registrationDate = nowText().substr(0, 10);
    return p;
}

Doctor UserFactory::createDoctor(const string& name, const string& email, const string& phone, const string& password, const string& specialization, const string& qualifications, int experience, int duration) {
    Database& db = Database::getInstance();
    Doctor d;
    d.userId = db.generateUserId();
    d.doctorId = db.generateDoctorId();
    d.name = name;
    d.email = email;
    d.phone = phone;
    d.passwordHash = simpleHash(password);
    d.role = Role::DOCTOR;
    d.specialization = specialization;
    d.qualifications = qualifications;
    d.experienceYears = experience;
    d.consultationDurationMinutes = duration;
    return d;
}

Administrator UserFactory::createAdmin(const string& name, const string& email, const string& phone, const string& password) {
    Database& db = Database::getInstance();
    Administrator a;
    a.userId = db.generateUserId();
    a.adminId = db.generateAdminId();
    a.name = name;
    a.email = email;
    a.phone = phone;
    a.passwordHash = simpleHash(password);
    a.role = Role::ADMIN;
    return a;
}
