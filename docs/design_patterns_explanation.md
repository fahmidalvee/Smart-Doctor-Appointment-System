# Seven Design Patterns Used

## 1. Singleton - Database
Only one Database object exists in the whole program. All repositories use it.

## 2. Factory - UserFactory
Creates Patient, Doctor, or Admin based on role. The main program does not directly create user subclasses.

## 3. Repository - UserRepository, DoctorRepository, AppointmentRepository
These classes hide data access logic from menus and services.

## 4. Strategy - DoctorSearchStrategy
Different search algorithms can be used without changing patient menu code.

## 5. Observer - NotificationObserver
When an appointment is booked, the notification service is automatically called.

## 6. Facade - AppointmentFacade
Booking an appointment needs patient check, doctor check, slot check, double-booking check,
appointment creation, slot reservation, and notification. The facade gives one simple function.

## 7. Proxy - AuthProxy
Before patient, doctor, or admin actions, the proxy checks whether the logged-in user has permission.
