#ifndef CAMPUS_COMPANION_H
#define CAMPUS_COMPANION_H

#include <string>

// Maximum records kept in beginner-friendly fixed-size C++ arrays
const int MAX_LOST_FOUND = 200;
const int MAX_SCHOLARSHIPS = 50;
const int MAX_SOCIETIES = 200;

// Data file paths (relative to project root)
const std::string LOST_FOUND_FILE = "cpp/data/lost_found.txt";
const std::string SCHOLARSHIPS_FILE = "cpp/data/scholarships.txt";
const std::string SOCIETIES_FILE = "cpp/data/societies.txt";
const std::string CONTACT_FILE = "cpp/data/contact.txt";

// Structure 1: Lost & Found report record
struct LostFoundItem {
    int id;
    std::string reportType;   // "Lost" or "Found"
    std::string studentName;
    std::string itemName;
    std::string category;     // Electronics, ID Cards, Books, Accessories, Clothing, Other
    std::string description;
    std::string date;         // YYYY-MM-DD
    std::string location;
    std::string contactInfo;
};

// Structure 2: Scholarship directory record
struct Scholarship {
    int id;
    std::string title;
    std::string category;     // Merit-Based, Need-Based, Government, University Assistance
    std::string provider;
    std::string description;
    std::string eligibility;
    std::string documents;
    std::string instructions;
    std::string verifiedUrl;
};

// Structure 3: Student society interest registration record
struct SocietyRegistration {
    int id;
    std::string societyName;
    std::string studentName;
    std::string rollNumber;
    std::string email;
    std::string interestArea;
};

// Shared utility functions (defined in main.cpp)
std::string trimText(const std::string& text);
std::string sanitizeField(const std::string& text);
std::string toLowerText(const std::string& text);
std::string htmlEscape(const std::string& text);
std::string urlDecode(const std::string& encoded);
std::string getFormValue(const std::string& body, const std::string& targetKey);
int splitLine(const std::string& line, char delimiter, std::string parts[], int maxParts);

// Lost & Found module functions (defined in lost_found.cpp)
int loadLostFoundItems(LostFoundItem items[], int maxCount);
bool saveLostFoundItem(const LostFoundItem& item);
int countLostItems(const LostFoundItem items[], int total);
int countFoundItems(const LostFoundItem items[], int total);
std::string renderLostFoundCardsHtml(const std::string& searchQuery,
                                     const std::string& categoryFilter,
                                     const std::string& typeFilter);
std::string renderRecentNoticesHtml(int maxToShow);
void runLostFoundCliMenu();

// Scholarships module functions (defined in scholarships.cpp)
int loadScholarships(Scholarship list[], int maxCount);
std::string renderScholarshipsHtml(const std::string& categoryFilter,
                                   const std::string& searchQuery);
void runScholarshipsCliMenu();

// Societies & Contact module functions (defined in societies.cpp)
int loadSocietyRegistrations(SocietyRegistration regs[], int maxCount);
bool saveSocietyRegistration(const SocietyRegistration& reg);
int countRegistrationsForSociety(const SocietyRegistration regs[], int total, const std::string& societyName);
std::string renderSocietyRegistrationsHtml();
bool saveContactMessage(const std::string& fullName,
                        const std::string& email,
                        const std::string& subject,
                        const std::string& message);
void runSocietiesCliMenu();

#endif
