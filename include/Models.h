#ifndef MODELS_H
#define MODELS_H

#include <string>

using namespace std;

enum class Role { PATIENT, DOCTOR, ADMIN };
enum class SlotStatus { AVAILABLE, BOOKED };
enum class AppointmentStatus { BOOKED, CANCELLED, COMPLETED };

inline string roleToString(Role role) {
    if (role == Role::PATIENT) return "PATIENT";
    if (role == Role::DOCTOR) return "DOCTOR";
    return "ADMIN";
}

struct User {
    int userId{};
    string name;
    string email;
    string phone;
    string passwordHash;
    Role role{};
    virtual ~User() = default;
};

struct Patient : public User {
    int patientId{};
    string gender;
    string dateOfBirth;
    string registrationDate;
};

struct Doctor : public User {
    int doctorId{};
    string specialization;
    string qualifications;
    int experienceYears{};
    int consultationDurationMinutes{};
};

struct Administrator : public User {
    int adminId{};
};

struct AvailabilitySlot {
    int slotId{};
    int doctorId{};
    string date;
    string startTime;
    string endTime;
    SlotStatus status{SlotStatus::AVAILABLE};
};

struct Appointment {
    int appointmentId{};
    int patientId{};
    int doctorId{};
    int slotId{};
    AppointmentStatus status{AppointmentStatus::BOOKED};
    string consultationNotes;
    string emergencyLevel;
};

struct Prescription {
    int prescriptionId{};
    int appointmentId{};
    string issueDate;
    string medicationDetails;
    string instructions;
};

struct Notification {
    int notificationId{};
    int patientId{};
    string type;
    string content;
    string sentTimestamp;
};

#endif
