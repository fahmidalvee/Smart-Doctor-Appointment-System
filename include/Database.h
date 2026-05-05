#ifndef DATABASE_H
#define DATABASE_H

#include "Models.h"
#include <vector>
#include <memory>

class Database {
private:
    Database();
    int nextUserId = 1;
    int nextPatientId = 1;
    int nextDoctorId = 1;
    int nextAdminId = 1;
    int nextSlotId = 1;
    int nextAppointmentId = 1;
    int nextPrescriptionId = 1;
    int nextNotificationId = 1;

public:
    vector<Patient> patients;
    vector<Doctor> doctors;
    vector<Administrator> admins;
    vector<AvailabilitySlot> slots;
    vector<Appointment> appointments;
    vector<Prescription> prescriptions;
    vector<Notification> notifications;

    Database(const Database&) = delete;
    Database& operator=(const Database&) = delete;

    static Database& getInstance();

    int generateUserId();
    int generatePatientId();
    int generateDoctorId();
    int generateAdminId();
    int generateSlotId();
    int generateAppointmentId();
    int generatePrescriptionId();
    int generateNotificationId();
};

#endif
