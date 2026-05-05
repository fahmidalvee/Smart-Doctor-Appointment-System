#ifndef USER_FACTORY_H
#define USER_FACTORY_H

#include "Models.h"
#include <memory>

class UserFactory {
public:
    static Patient createPatient(const string& name, const string& email, const string& phone, const string& password, const string& gender, const string& dob);
    static Doctor createDoctor(const string& name, const string& email, const string& phone, const string& password, const string& specialization, const string& qualifications, int experience, int duration);
    static Administrator createAdmin(const string& name, const string& email, const string& phone, const string& password);
};

#endif
