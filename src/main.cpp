#include "Database.h"
#include "Models.h"
#include "Repositories.h"
#include "Services.h"
#include "UserFactory.h"
#include "Utils.h"
#include <iostream>
#include <memory>

using namespace std;

void printDoctor(const Doctor& d) {
    cout << "Doctor ID: " << d.doctorId << " | Name: " << d.name
         << " | Specialization: " << d.specialization
         << " | Qualification: " << d.qualifications
         << " | Experience: " << d.experienceYears << " years\n";
}

void printSlot(const AvailabilitySlot& s) {
    cout << "Slot ID: " << s.slotId << " | Date: " << s.date
         << " | Time: " << s.startTime << "-" << s.endTime
         << " | Status: " << (s.status == SlotStatus::AVAILABLE ? "AVAILABLE" : "BOOKED") << "\n";
}

void registerPatient() {
    UserRepository repo;
    string name = readLine("Name: ");
    string email = readLine("Email: ");
    if (repo.emailExists(email)) {
        cout << "This email already exists.\n";
        return;
    }
    string phone = readLine("Phone: ");
    string password = readLine("Password: ");
    string gender = readLine("Gender: ");
    string dob = readLine("Date of birth (YYYY-MM-DD): ");

    Patient p = UserFactory::createPatient(name, email, phone, password, gender, dob);
    repo.addPatient(p);
    cout << "Patient account created successfully. Your Patient ID is " << p.patientId << ".\n";
}

void patientMenu(const Patient& patient) {
    NotificationService notificationService;
    AppointmentFacade appointmentFacade;
    appointmentFacade.addObserver(&notificationService);

    while (true) {
        cout << "\n--- Patient Menu ---\n";
        cout << "1. View all doctors\n";
        cout << "2. Search doctor by specialization\n";
        cout << "3. Search doctor by available date\n";
        cout << "4. View doctor slots\n";
        cout << "5. Book appointment\n";
        cout << "6. View my appointments\n";
        cout << "7. View my notifications\n";
        cout << "8. Logout\n";
        int choice = readInt("Choose: ");

        if (choice == 1) {
            for (const auto& d : DoctorRepository().getAllDoctors()) printDoctor(d);
        } else if (choice == 2) {
            string spec = readLine("Enter specialization: ");
            SearchBySpecialization strategy;
            auto doctors = strategy.search(spec);
            if (doctors.empty()) cout << "No doctor found.\n";
            for (const auto& d : doctors) printDoctor(d);
        } else if (choice == 3) {
            string date = readLine("Enter date (YYYY-MM-DD): ");
            SearchByAvailability strategy;
            auto doctors = strategy.search(date);
            if (doctors.empty()) cout << "No available doctor found.\n";
            for (const auto& d : doctors) printDoctor(d);
        } else if (choice == 4) {
            int doctorId = readInt("Doctor ID: ");
            auto slots = SlotRepository().getSlotsByDoctor(doctorId);
            if (slots.empty()) cout << "No slots found for this doctor.\n";
            for (const auto& s : slots) printSlot(s);
        } else if (choice == 5) {
            int doctorId = readInt("Doctor ID: ");
            auto slots = SlotRepository().getAvailableSlotsByDoctor(doctorId);
            if (slots.empty()) {
                cout << "No available slots.\n";
                continue;
            }
            cout << "Available slots:\n";
            for (const auto& s : slots) printSlot(s);
            int slotId = readInt("Slot ID to book: ");
            string emergency = readLine("Emergency level (Low/Medium/High): ");
            auto appointment = appointmentFacade.bookAppointment(patient.patientId, doctorId, slotId, emergency);
            if (appointment.has_value()) cout << "Booked! Appointment ID: " << appointment->appointmentId << "\n";
        } else if (choice == 6) {
            auto appointments = AppointmentRepository().getAppointmentsByPatient(patient.patientId);
            if (appointments.empty()) cout << "No appointments yet.\n";
            for (const auto& a : appointments) {
                cout << "Appointment ID: " << a.appointmentId << " | Doctor ID: " << a.doctorId
                     << " | Slot ID: " << a.slotId << " | Status: "
                     << (a.status == AppointmentStatus::BOOKED ? "BOOKED" : a.status == AppointmentStatus::CANCELLED ? "CANCELLED" : "COMPLETED")
                     << " | Notes: " << a.consultationNotes << "\n";
            }
        } else if (choice == 7) {
            auto notifications = NotificationRepository().getNotificationsByPatient(patient.patientId);
            if (notifications.empty()) cout << "No notifications.\n";
            for (const auto& n : notifications) cout << n.sentTimestamp << " | " << n.type << " | " << n.content << "\n";
        } else if (choice == 8) {
            return;
        } else {
            cout << "Invalid choice.\n";
        }
    }
}

void doctorMenu(const Doctor& doctor) {
    while (true) {
        cout << "\n--- Doctor Menu ---\n";
        cout << "1. View my schedule\n";
        cout << "2. Add availability slot\n";
        cout << "3. View appointments\n";
        cout << "4. Complete appointment and add prescription\n";
        cout << "5. Logout\n";
        int choice = readInt("Choose: ");

        if (choice == 1) {
            auto slots = SlotRepository().getSlotsByDoctor(doctor.doctorId);
            if (slots.empty()) cout << "No slots.\n";
            for (const auto& s : slots) printSlot(s);
        } else if (choice == 2) {
            Database& db = Database::getInstance();
            AvailabilitySlot slot;
            slot.slotId = db.generateSlotId();
            slot.doctorId = doctor.doctorId;
            slot.date = readLine("Date (YYYY-MM-DD): ");
            slot.startTime = readLine("Start time (HH:MM): ");
            slot.endTime = readLine("End time (HH:MM): ");
            slot.status = SlotStatus::AVAILABLE;
            SlotRepository().addSlot(slot);
            cout << "Slot added. Slot ID: " << slot.slotId << "\n";
        } else if (choice == 3) {
            auto appointments = AppointmentRepository().getAppointmentsByDoctor(doctor.doctorId);
            if (appointments.empty()) cout << "No appointments.\n";
            for (const auto& a : appointments) {
                cout << "Appointment ID: " << a.appointmentId << " | Patient ID: " << a.patientId
                     << " | Slot ID: " << a.slotId << " | Emergency: " << a.emergencyLevel << "\n";
            }
        } else if (choice == 4) {
            int appointmentId = readInt("Appointment ID: ");
            auto appt = AppointmentRepository().findById(appointmentId);
            if (!appt.has_value() || appt->doctorId != doctor.doctorId) {
                cout << "Appointment not found for you.\n";
                continue;
            }
            Prescription prescription;
            prescription.prescriptionId = Database::getInstance().generatePrescriptionId();
            prescription.appointmentId = appointmentId;
            prescription.issueDate = nowText().substr(0, 10);
            prescription.medicationDetails = readLine("Medication details: ");
            prescription.instructions = readLine("Instructions: ");
            PrescriptionRepository().addPrescription(prescription);
            AppointmentRepository().updateStatus(appointmentId, AppointmentStatus::COMPLETED);
            cout << "Appointment completed and prescription added.\n";
        } else if (choice == 5) {
            return;
        } else {
            cout << "Invalid choice.\n";
        }
    }
}

void adminMenu(const Administrator& admin) {
    while (true) {
        cout << "\n--- Admin Menu ---\n";
        cout << "1. Add doctor profile\n";
        cout << "2. View all doctors\n";
        cout << "3. View all appointments/statistics\n";
        cout << "4. Logout\n";
        int choice = readInt("Choose: ");

        if (choice == 1) {
            string name = readLine("Doctor name: ");
            string email = readLine("Doctor email: ");
            string phone = readLine("Phone: ");
            string password = readLine("Password: ");
            string spec = readLine("Specialization: ");
            string qual = readLine("Qualifications: ");
            int exp = readInt("Experience years: ");
            int duration = readInt("Consultation duration minutes: ");
            Doctor d = UserFactory::createDoctor(name, email, phone, password, spec, qual, exp, duration);
            DoctorRepository().addDoctor(d);
            cout << "Doctor added. Doctor ID: " << d.doctorId << "\n";
        } else if (choice == 2) {
            for (const auto& d : DoctorRepository().getAllDoctors()) printDoctor(d);
        } else if (choice == 3) {
            Database& db = Database::getInstance();
            cout << "Total patients: " << db.patients.size() << "\n";
            cout << "Total doctors: " << db.doctors.size() << "\n";
            cout << "Total appointments: " << db.appointments.size() << "\n";
            cout << "Total notifications: " << db.notifications.size() << "\n";
        } else if (choice == 4) {
            return;
        } else {
            cout << "Invalid choice.\n";
        }
    }
}

void login() {
    string email = readLine("Email: ");
    string password = readLine("Password: ");
    UserRepository repo;

    auto patient = repo.findPatientByEmailPassword(email, password);
    if (patient.has_value()) {
        if (AuthProxy::allow(Role::PATIENT, Role::PATIENT)) patientMenu(patient.value());
        return;
    }

    auto doctor = repo.findDoctorByEmailPassword(email, password);
    if (doctor.has_value()) {
        if (AuthProxy::allow(Role::DOCTOR, Role::DOCTOR)) doctorMenu(doctor.value());
        return;
    }

    auto admin = repo.findAdminByEmailPassword(email, password);
    if (admin.has_value()) {
        if (AuthProxy::allow(Role::ADMIN, Role::ADMIN)) adminMenu(admin.value());
        return;
    }

    cout << "Invalid email or password.\n";
}

int main() {
    Database::getInstance();
    while (true) {
        cout << "\n============================================\n";
        cout << " Smart Doctor Appointment System\n";
        cout << "============================================\n";
        cout << "1. Register Patient\n";
        cout << "2. Login\n";
        cout << "3. Exit\n";
        int choice = readInt("Choose: ");
        if (choice == 1) registerPatient();
        else if (choice == 2) login();
        else if (choice == 3) {
            cout << "Goodbye!\n";
            break;
        } else cout << "Invalid choice.\n";
    }
    return 0;
}
