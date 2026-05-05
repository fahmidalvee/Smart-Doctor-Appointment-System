#ifndef REPOSITORIES_H
#define REPOSITORIES_H

#include "Models.h"
#include <optional>
#include <vector>

class UserRepository {
public:
    bool emailExists(const string& email);
    optional<Patient> findPatientByEmailPassword(const string& email, const string& password);
    optional<Doctor> findDoctorByEmailPassword(const string& email, const string& password);
    optional<Administrator> findAdminByEmailPassword(const string& email, const string& password);
    void addPatient(const Patient& patient);
};

class DoctorRepository {
public:
    vector<Doctor> getAllDoctors();
    optional<Doctor> findById(int doctorId);
    void addDoctor(const Doctor& doctor);
};

class SlotRepository {
public:
    vector<AvailabilitySlot> getSlotsByDoctor(int doctorId);
    vector<AvailabilitySlot> getAvailableSlotsByDoctor(int doctorId);
    optional<AvailabilitySlot> findById(int slotId);
    bool reserveSlot(int slotId);
    void addSlot(const AvailabilitySlot& slot);
};

class AppointmentRepository {
public:
    void addAppointment(const Appointment& appointment);
    vector<Appointment> getAppointmentsByPatient(int patientId);
    vector<Appointment> getAppointmentsByDoctor(int doctorId);
    optional<Appointment> findById(int appointmentId);
    bool updateStatus(int appointmentId, AppointmentStatus status);
};

class PrescriptionRepository {
public:
    void addPrescription(const Prescription& prescription);
    vector<Prescription> getPrescriptionsByAppointment(int appointmentId);
};

class NotificationRepository {
public:
    void addNotification(const Notification& notification);
    vector<Notification> getNotificationsByPatient(int patientId);
};

#endif
