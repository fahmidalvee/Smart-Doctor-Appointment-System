#include "Repositories.h"
#include "Database.h"
#include "Utils.h"

bool UserRepository::emailExists(const string& email) {
    Database& db = Database::getInstance();
    for (const auto& p : db.patients) if (p.email == email) return true;
    for (const auto& d : db.doctors) if (d.email == email) return true;
    for (const auto& a : db.admins) if (a.email == email) return true;
    return false;
}

optional<Patient> UserRepository::findPatientByEmailPassword(const string& email, const string& password) {
    Database& db = Database::getInstance();
    string hash = simpleHash(password);
    for (const auto& p : db.patients) if (p.email == email && p.passwordHash == hash) return p;
    return nullopt;
}

optional<Doctor> UserRepository::findDoctorByEmailPassword(const string& email, const string& password) {
    Database& db = Database::getInstance();
    string hash = simpleHash(password);
    for (const auto& d : db.doctors) if (d.email == email && d.passwordHash == hash) return d;
    return nullopt;
}

optional<Administrator> UserRepository::findAdminByEmailPassword(const string& email, const string& password) {
    Database& db = Database::getInstance();
    string hash = simpleHash(password);
    for (const auto& a : db.admins) if (a.email == email && a.passwordHash == hash) return a;
    return nullopt;
}

void UserRepository::addPatient(const Patient& patient) { Database::getInstance().patients.push_back(patient); }

vector<Doctor> DoctorRepository::getAllDoctors() { return Database::getInstance().doctors; }

optional<Doctor> DoctorRepository::findById(int doctorId) {
    for (const auto& d : Database::getInstance().doctors) if (d.doctorId == doctorId) return d;
    return nullopt;
}

void DoctorRepository::addDoctor(const Doctor& doctor) { Database::getInstance().doctors.push_back(doctor); }

vector<AvailabilitySlot> SlotRepository::getSlotsByDoctor(int doctorId) {
    vector<AvailabilitySlot> result;
    for (const auto& s : Database::getInstance().slots) if (s.doctorId == doctorId) result.push_back(s);
    return result;
}

vector<AvailabilitySlot> SlotRepository::getAvailableSlotsByDoctor(int doctorId) {
    vector<AvailabilitySlot> result;
    for (const auto& s : Database::getInstance().slots) if (s.doctorId == doctorId && s.status == SlotStatus::AVAILABLE) result.push_back(s);
    return result;
}

optional<AvailabilitySlot> SlotRepository::findById(int slotId) {
    for (const auto& s : Database::getInstance().slots) if (s.slotId == slotId) return s;
    return nullopt;
}

bool SlotRepository::reserveSlot(int slotId) {
    for (auto& s : Database::getInstance().slots) {
        if (s.slotId == slotId && s.status == SlotStatus::AVAILABLE) {
            s.status = SlotStatus::BOOKED;
            return true;
        }
    }
    return false;
}

void SlotRepository::addSlot(const AvailabilitySlot& slot) { Database::getInstance().slots.push_back(slot); }

void AppointmentRepository::addAppointment(const Appointment& appointment) { Database::getInstance().appointments.push_back(appointment); }

vector<Appointment> AppointmentRepository::getAppointmentsByPatient(int patientId) {
    vector<Appointment> result;
    for (const auto& a : Database::getInstance().appointments) if (a.patientId == patientId) result.push_back(a);
    return result;
}

vector<Appointment> AppointmentRepository::getAppointmentsByDoctor(int doctorId) {
    vector<Appointment> result;
    for (const auto& a : Database::getInstance().appointments) if (a.doctorId == doctorId) result.push_back(a);
    return result;
}

optional<Appointment> AppointmentRepository::findById(int appointmentId) {
    for (const auto& a : Database::getInstance().appointments) if (a.appointmentId == appointmentId) return a;
    return nullopt;
}

bool AppointmentRepository::updateStatus(int appointmentId, AppointmentStatus status) {
    for (auto& a : Database::getInstance().appointments) {
        if (a.appointmentId == appointmentId) {
            a.status = status;
            return true;
        }
    }
    return false;
}

void PrescriptionRepository::addPrescription(const Prescription& prescription) { Database::getInstance().prescriptions.push_back(prescription); }

vector<Prescription> PrescriptionRepository::getPrescriptionsByAppointment(int appointmentId) {
    vector<Prescription> result;
    for (const auto& p : Database::getInstance().prescriptions) if (p.appointmentId == appointmentId) result.push_back(p);
    return result;
}

void NotificationRepository::addNotification(const Notification& notification) { Database::getInstance().notifications.push_back(notification); }

vector<Notification> NotificationRepository::getNotificationsByPatient(int patientId) {
    vector<Notification> result;
    for (const auto& n : Database::getInstance().notifications) if (n.patientId == patientId) result.push_back(n);
    return result;
}
