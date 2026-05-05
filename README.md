# Smart Doctor Appointment System - C++ Version for CSE327

This is a complete C++ console implementation based on the project proposal.
It covers patients, doctors, admin, appointment booking, doctor search, availability slots,
notifications, prescriptions, and appointment history.

## Implemented Design Patterns

1. Singleton Pattern - `Database` class gives one shared storage object.
2. Factory Pattern - `UserFactory` creates Patient, Doctor, and Admin objects.
3. Repository Pattern - Repository classes manage data operations separately.
4. Strategy Pattern - Search doctors by specialization, availability, or both.
5. Observer Pattern - Notification service observes appointment booking events.
6. Facade Pattern - `AppointmentFacade` hides complicated booking steps.
7. Proxy Pattern - `AuthProxy` checks role permissions before menu actions.

## How to Run

### Option 1: Linux / Mac / Git Bash
```bash
g++ -std=c++17 src/*.cpp -Iinclude -o SmartDoctorSystem
./SmartDoctorSystem
```

### Option 2: Windows MinGW
```bash
g++ -std=c++17 src\*.cpp -Iinclude -o SmartDoctorSystem.exe
SmartDoctorSystem.exe
```

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Patient | patient@demo.com | password123 |
| Doctor | doctor@demo.com | password123 |
| Admin | admin@demo.com | password123 |

## Important Note

The original proposal says React, Node.js, Express, and MySQL. Since you asked for everything in C++, this version is a console-based C++ system. It still follows the same project requirements and implements seven design patterns clearly.
