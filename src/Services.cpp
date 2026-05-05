#include "Services.h"
#include "Database.h"
#include "Utils.h"
#include <algorithm>

static string lowerText(string text) {
    transform(text.begin(), text.end(), text.begin(), [](unsigned char c){ return tolower(c); });
    return text;
}

vector<Doctor> SearchBySpecialization::search(const string& keyword) {
    DoctorRepository repo;
    vector<Doctor> result;
    string key = lowerText(keyword);
    for (const auto& d : repo.getAllDoctors()) {
        if (lowerText(d.specialization).find(key) != string::npos) result.push_back(d);
    }
    return result;
}

vector<Doctor> SearchByAvailability::search(const string& date) {
    DoctorRepository doctorRepo;
    SlotRepository slotRepo;
    vector<Doctor> result;
    for (const auto& d : doctorRepo.getAllDoctors()) {
        for (const auto& s : slotRepo.getAvailableSlotsByDoctor(d.doctorId)) {
            if (s.date == date) {
                result.push_back(d);
                break;
            }
        }
    }
    return result;
}

vector<Doctor> SearchBySpecializationAndAvailability::search(const string& keywordAndDate) {
    size_t bar = keywordAndDate.find('|');
    string specialization = keywordAndDate.substr(0, bar);
    string date = bar == string::npos ? "" : keywordAndDate.substr(bar + 1);
    vector<Doctor> bySpec = SearchBySpecialization().search(specialization);
    SlotRepository slotRepo;
    vector<Doctor> result;
    for (const auto& d : bySpec) {
        for (const auto& s : slotRepo.getAvailableSlotsByDoctor(d.doctorId)) {
            if (s.date == date) {
                result.push_back(d);
                break;
            }
        }
    }
    return result;
}

void NotificationService::onAppointmentBooked(const Appointment& appointment) {
    Database& db = Database::getInstance();
    Notification n;
    n.notificationId = db.generateNotificationId();
    n.patientId = appointment.patientId;
    n.type = "BOOKING_CONFIRMATION";
    n.content = "Your appointment ID " + to_string(appointment.appointmentId) + " has been booked successfully.";
    n.sentTimestamp = nowText();
    NotificationRepository().addNotification(n);
}

void AppointmentFacade::addObserver(AppointmentObserver* observer) {
    observers.push_back(observer);
}

optional<Appointment> AppointmentFacade::bookAppointment(int patientId, int doctorId, int slotId, const string& emergencyLevel) {
    auto doctor = doctorRepo.findById(doctorId);
    auto slot = slotRepo.findById(slotId);
    if (!doctor.has_value()) {
        cout << "Doctor not found.\n";
        return nullopt;
    }
    if (!slot.has_value()) {
        cout << "Slot not found.\n";
        return nullopt;
    }
    if (slot->doctorId != doctorId) {
        cout << "This slot does not belong to this doctor.\n";
        return nullopt;
    }
    if (slot->status != SlotStatus::AVAILABLE) {
        cout << "Slot is already booked. Choose another slot.\n";
        return nullopt;
    }
    if (!slotRepo.reserveSlot(slotId)) {
        cout << "Could not reserve slot.\n";
        return nullopt;
    }

    Appointment appointment;
    appointment.appointmentId = Database::getInstance().generateAppointmentId();
    appointment.patientId = patientId;
    appointment.doctorId = doctorId;
    appointment.slotId = slotId;
    appointment.status = AppointmentStatus::BOOKED;
    appointment.emergencyLevel = emergencyLevel;
    appointment.consultationNotes = "Not consulted yet";
    appointmentRepo.addAppointment(appointment);

    for (auto* observer : observers) observer->onAppointmentBooked(appointment);
    return appointment;
}

bool AuthProxy::allow(Role loggedInRole, Role requiredRole) {
    if (loggedInRole == requiredRole) return true;
    cout << "Access denied. This menu is only for " << roleToString(requiredRole) << ".\n";
    return false;
}
