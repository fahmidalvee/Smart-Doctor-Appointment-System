#ifndef SERVICES_H
#define SERVICES_H

#include "Models.h"
#include "Repositories.h"
#include <memory>

class DoctorSearchStrategy {
public:
    virtual vector<Doctor> search(const string& keyword) = 0;
    virtual ~DoctorSearchStrategy() = default;
};

class SearchBySpecialization : public DoctorSearchStrategy {
public:
    vector<Doctor> search(const string& keyword) override;
};

class SearchByAvailability : public DoctorSearchStrategy {
public:
    vector<Doctor> search(const string& date) override;
};

class SearchBySpecializationAndAvailability : public DoctorSearchStrategy {
public:
    vector<Doctor> search(const string& keywordAndDate) override;
};

class AppointmentObserver {
public:
    virtual void onAppointmentBooked(const Appointment& appointment) = 0;
    virtual ~AppointmentObserver() = default;
};

class NotificationService : public AppointmentObserver {
public:
    void onAppointmentBooked(const Appointment& appointment) override;
};

class AppointmentFacade {
private:
    DoctorRepository doctorRepo;
    SlotRepository slotRepo;
    AppointmentRepository appointmentRepo;
    vector<AppointmentObserver*> observers;

public:
    void addObserver(AppointmentObserver* observer);
    optional<Appointment> bookAppointment(int patientId, int doctorId, int slotId, const string& emergencyLevel);
};

class AuthProxy {
public:
    static bool allow(Role loggedInRole, Role requiredRole);
};

#endif
