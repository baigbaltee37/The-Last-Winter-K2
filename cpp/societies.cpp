#include "campus_companion.h"
#include <fstream>
#include <iostream>
#include <sstream>

// Reads society interest registrations from cpp/data/societies.txt
int loadSocietyRegistrations(SocietyRegistration regs[], int maxCount) {
    std::ifstream file(SOCIETIES_FILE);
    if (!file.is_open()) {
        return 0;
    }

    std::string line;
    int count = 0;

    while (std::getline(file, line) && count < maxCount) {
        if (trimText(line).empty()) {
            continue;
        }

        std::string fields[6];
        int cols = splitLine(line, '|', fields, 6);
        if (cols < 6) {
            continue;
        }

        regs[count].id = std::stoi(fields[0]);
        regs[count].societyName = trimText(fields[1]);
        regs[count].studentName = trimText(fields[2]);
        regs[count].rollNumber = trimText(fields[3]);
        regs[count].email = trimText(fields[4]);
        regs[count].interestArea = trimText(fields[5]);
        count++;
    }

    file.close();
    return count;
}

// Appends a new society registration to cpp/data/societies.txt
bool saveSocietyRegistration(const SocietyRegistration& reg) {
    SocietyRegistration existing[MAX_SOCIETIES];
    int total = loadSocietyRegistrations(existing, MAX_SOCIETIES);

    int nextId = 1;
    for (int i = 0; i < total; i++) {
        if (existing[i].id >= nextId) {
            nextId = existing[i].id + 1;
        }
    }

    std::ofstream outFile(SOCIETIES_FILE, std::ios::app);
    if (!outFile.is_open()) {
        return false;
    }

    outFile << nextId << "|"
            << sanitizeField(reg.societyName) << "|"
            << sanitizeField(reg.studentName) << "|"
            << sanitizeField(reg.rollNumber) << "|"
            << sanitizeField(reg.email) << "|"
            << sanitizeField(reg.interestArea) << "\n";

    outFile.close();
    return true;
}

int countRegistrationsForSociety(const SocietyRegistration regs[], int total, const std::string& societyName) {
    int count = 0;
    for (int i = 0; i < total; i++) {
        if (regs[i].societyName == societyName) {
            count++;
        }
    }
    return count;
}

// Renders recent society interest registrations table/cards from societies.txt
std::string renderSocietyRegistrationsHtml() {
    SocietyRegistration regs[MAX_SOCIETIES];
    int total = loadSocietyRegistrations(regs, MAX_SOCIETIES);

    std::ostringstream html;
    if (total == 0) {
        html << "<p class=\"muted-text\">No student registrations logged yet.</p>";
        return html.str();
    }

    html << "<div class=\"table-wrap\">\n"
         << "  <table class=\"data-table\">\n"
         << "    <thead>\n"
         << "      <tr>\n"
         << "        <th>ID</th>\n"
         << "        <th>Society</th>\n"
         << "        <th>Student Name</th>\n"
         << "        <th>Roll Number</th>\n"
         << "        <th>Focus / Interest</th>\n"
         << "      </tr>\n"
         << "    </thead>\n"
         << "    <tbody>\n";

    int start = (total > 8) ? total - 8 : 0;
    for (int i = total - 1; i >= start; i--) {
        html << "      <tr>\n"
             << "        <td class=\"mono-cell\">#" << regs[i].id << "</td>\n"
             << "        <td><strong>" << htmlEscape(regs[i].societyName) << "</strong></td>\n"
             << "        <td>" << htmlEscape(regs[i].studentName) << "</td>\n"
             << "        <td class=\"mono-cell\">" << htmlEscape(regs[i].rollNumber) << "</td>\n"
             << "        <td>" << htmlEscape(regs[i].interestArea) << "</td>\n"
             << "      </tr>\n";
    }

    html << "    </tbody>\n"
         << "  </table>\n"
         << "</div>\n";

    return html.str();
}

// Saves a student contact/inquiry submission to cpp/data/contact.txt
bool saveContactMessage(const std::string& fullName,
                        const std::string& email,
                        const std::string& subject,
                        const std::string& message) {
    std::ifstream inFile(CONTACT_FILE);
    int lines = 0;
    std::string temp;
    while (std::getline(inFile, temp)) {
        if (!trimText(temp).empty()) {
            lines++;
        }
    }
    inFile.close();

    std::ofstream outFile(CONTACT_FILE, std::ios::app);
    if (!outFile.is_open()) {
        return false;
    }

    outFile << (lines + 1) << "|"
            << sanitizeField(fullName) << "|"
            << sanitizeField(email) << "|"
            << sanitizeField(subject) << "|"
            << sanitizeField(message) << "\n";

    outFile.close();
    return true;
}

void runSocietiesCliMenu() {
    int choice = 0;
    while (choice != 3) {
        std::cout << "\n--- STUDENT SOCIETIES ---\n";
        std::cout << "1. View Society Registrations\n";
        std::cout << "2. Register Interest in a Society\n";
        std::cout << "3. Back to Main Menu\n";
        std::cout << "Enter choice: ";
        std::cin >> choice;
        std::cin.ignore();

        if (choice == 1) {
            SocietyRegistration regs[MAX_SOCIETIES];
            int total = loadSocietyRegistrations(regs, MAX_SOCIETIES);
            std::cout << "\nTotal Registrations: " << total << "\n";
            for (int i = 0; i < total; i++) {
                std::cout << "[" << regs[i].id << "] " << regs[i].societyName
                          << " | " << regs[i].studentName
                          << " (" << regs[i].rollNumber << ") - "
                          << regs[i].interestArea << "\n";
            }
        } else if (choice == 2) {
            SocietyRegistration reg;
            std::cout << "Society (IEEE Society / Sports Society / Media Society / Literary Society): ";
            std::getline(std::cin, reg.societyName);
            std::cout << "Student Name: ";
            std::getline(std::cin, reg.studentName);
            std::cout << "Roll Number: ";
            std::getline(std::cin, reg.rollNumber);
            std::cout << "University Email: ";
            std::getline(std::cin, reg.email);
            std::cout << "Area of Interest: ";
            std::getline(std::cin, reg.interestArea);

            if (trimText(reg.societyName).empty() || trimText(reg.studentName).empty() ||
                trimText(reg.email).empty()) {
                std::cout << "Error: Society, Student Name, and Email are required.\n";
            } else if (saveSocietyRegistration(reg)) {
                std::cout << "Registration saved to " << SOCIETIES_FILE << "\n";
            } else {
                std::cout << "Error: Unable to write to societies file.\n";
            }
        }
    }
}
