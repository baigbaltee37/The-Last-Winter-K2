#include "campus_companion.h"
#include <fstream>
#include <iostream>
#include <sstream>

// Reads all Lost & Found records from cpp/data/lost_found.txt into an array of structs
int loadLostFoundItems(LostFoundItem items[], int maxCount) {
    std::ifstream file(LOST_FOUND_FILE);
    if (!file.is_open()) {
        return 0;
    }

    std::string line;
    int count = 0;

    while (std::getline(file, line) && count < maxCount) {
        if (trimText(line).empty()) {
            continue;
        }

        std::string fields[9];
        int foundCols = splitLine(line, '|', fields, 9);
        if (foundCols < 9) {
            continue;
        }

        items[count].id = std::stoi(fields[0]);
        items[count].reportType = trimText(fields[1]);
        items[count].studentName = trimText(fields[2]);
        items[count].itemName = trimText(fields[3]);
        items[count].category = trimText(fields[4]);
        items[count].description = trimText(fields[5]);
        items[count].date = trimText(fields[6]);
        items[count].location = trimText(fields[7]);
        items[count].contactInfo = trimText(fields[8]);
        count++;
    }

    file.close();
    return count;
}

// Appends a new Lost or Found report to cpp/data/lost_found.txt using fstream
bool saveLostFoundItem(const LostFoundItem& item) {
    LostFoundItem existing[MAX_LOST_FOUND];
    int currentTotal = loadLostFoundItems(existing, MAX_LOST_FOUND);

    int nextId = 1;
    for (int i = 0; i < currentTotal; i++) {
        if (existing[i].id >= nextId) {
            nextId = existing[i].id + 1;
        }
    }

    std::ofstream outFile(LOST_FOUND_FILE, std::ios::app);
    if (!outFile.is_open()) {
        return false;
    }

    outFile << nextId << "|"
            << sanitizeField(item.reportType) << "|"
            << sanitizeField(item.studentName) << "|"
            << sanitizeField(item.itemName) << "|"
            << sanitizeField(item.category) << "|"
            << sanitizeField(item.description) << "|"
            << sanitizeField(item.date) << "|"
            << sanitizeField(item.location) << "|"
            << sanitizeField(item.contactInfo) << "\n";

    outFile.close();
    return true;
}

int countLostItems(const LostFoundItem items[], int total) {
    int count = 0;
    for (int i = 0; i < total; i++) {
        if (items[i].reportType == "Lost") {
            count++;
        }
    }
    return count;
}

int countFoundItems(const LostFoundItem items[], int total) {
    int count = 0;
    for (int i = 0; i < total; i++) {
        if (items[i].reportType == "Found") {
            count++;
        }
    }
    return count;
}

// Generates filtered HTML5 cards directly from cpp/data/lost_found.txt (newest first)
std::string renderLostFoundCardsHtml(const std::string& searchQuery,
                                     const std::string& categoryFilter,
                                     const std::string& typeFilter) {
    LostFoundItem items[MAX_LOST_FOUND];
    int total = loadLostFoundItems(items, MAX_LOST_FOUND);

    std::string lowerQuery = toLowerText(trimText(searchQuery));
    std::string cleanCat = trimText(categoryFilter);
    std::string cleanType = trimText(typeFilter);

    std::ostringstream html;
    int matched = 0;

    for (int i = total - 1; i >= 0; i--) {
        if (!cleanCat.empty() && cleanCat != "All" && items[i].category != cleanCat) {
            continue;
        }
        if (!cleanType.empty() && cleanType != "All" && items[i].reportType != cleanType) {
            continue;
        }

        if (!lowerQuery.empty()) {
            std::string hay = toLowerText(items[i].itemName + " " +
                                          items[i].description + " " +
                                          items[i].location + " " +
                                          items[i].studentName + " " +
                                          items[i].category);
            if (hay.find(lowerQuery) == std::string::npos) {
                continue;
            }
        }

        matched++;
        bool isFound = (items[i].reportType == "Found");
        std::string cardClass = isFound ? "record-card record-found" : "record-card record-lost";
        std::string badgeClass = isFound ? "status-tag status-found" : "status-tag status-lost";

        html << "<article class=\"" << cardClass << "\">\n"
             << "  <div class=\"record-top\">\n"
             << "    <span class=\"" << badgeClass << "\">" << htmlEscape(items[i].reportType) << " Item</span>\n"
             << "    <span class=\"record-meta\">#" << items[i].id << " &middot; "
             << htmlEscape(items[i].category) << " &middot; "
             << htmlEscape(items[i].date) << "</span>\n"
             << "  </div>\n"
             << "  <h3 class=\"record-title\">" << htmlEscape(items[i].itemName) << "</h3>\n"
             << "  <p class=\"record-desc\">" << htmlEscape(items[i].description) << "</p>\n"
             << "  <div class=\"record-details\">\n"
             << "    <div><strong>Location:</strong> " << htmlEscape(items[i].location) << "</div>\n"
             << "    <div><strong>Reported by:</strong> " << htmlEscape(items[i].studentName) << "</div>\n"
             << "    <div><strong>Contact:</strong> " << htmlEscape(items[i].contactInfo) << "</div>\n"
             << "  </div>\n"
             << "</article>\n";
    }

    if (matched == 0) {
        html << "<div class=\"empty-state\">\n"
             << "  <h3>No matching Lost &amp; Found reports</h3>\n"
             << "  <p>Try clearing your search keyword or category filter, or submit a new report above.</p>\n"
             << "  <a class=\"btn btn-secondary\" href=\"/pages/lost-found.html\">Reset Filters</a>\n"
             << "</div>\n";
    }

    return html.str();
}

// Renders latest notices for the Homepage announcement board
std::string renderRecentNoticesHtml(int maxToShow) {
    LostFoundItem items[MAX_LOST_FOUND];
    int total = loadLostFoundItems(items, MAX_LOST_FOUND);

    std::ostringstream html;
    int shown = 0;

    for (int i = total - 1; i >= 0 && shown < maxToShow; i--) {
        bool isFound = (items[i].reportType == "Found");
        std::string tagClass = isFound ? "status-tag status-found" : "status-tag status-lost";
        html << "<li class=\"notice-item\">\n"
             << "  <div class=\"notice-row\">\n"
             << "    <span class=\"" << tagClass << "\">" << htmlEscape(items[i].reportType) << "</span>\n"
             << "    <span class=\"notice-date\">" << htmlEscape(items[i].date) << "</span>\n"
             << "  </div>\n"
             << "  <p class=\"notice-title\">" << htmlEscape(items[i].itemName) << "</p>\n"
             << "  <p class=\"notice-loc\">" << htmlEscape(items[i].location) << " &middot; "
             << htmlEscape(items[i].category) << "</p>\n"
             << "</li>\n";
        shown++;
    }

    if (shown == 0) {
        html << "<li class=\"notice-item\"><p>No active Lost &amp; Found notices yet.</p></li>\n";
    }

    return html.str();
}

// Beginner-friendly terminal CLI menu for Lost & Found
void runLostFoundCliMenu() {
    int choice = 0;
    while (choice != 4) {
        std::cout << "\n--- LOST & FOUND MANAGEMENT ---\n";
        std::cout << "1. View All Reports\n";
        std::cout << "2. Report Lost Item\n";
        std::cout << "3. Report Found Item\n";
        std::cout << "4. Back to Main Menu\n";
        std::cout << "Enter choice: ";
        std::cin >> choice;
        std::cin.ignore();

        if (choice == 1) {
            LostFoundItem items[MAX_LOST_FOUND];
            int total = loadLostFoundItems(items, MAX_LOST_FOUND);
            std::cout << "\nTotal Reports: " << total << "\n";
            for (int i = 0; i < total; i++) {
                std::cout << "[" << items[i].id << "] " << items[i].reportType
                          << " | " << items[i].itemName
                          << " | " << items[i].category
                          << " | " << items[i].location
                          << " | " << items[i].date << "\n";
            }
        } else if (choice == 2 || choice == 3) {
            LostFoundItem newItem;
            newItem.reportType = (choice == 2) ? "Lost" : "Found";

            std::cout << "Student Name: ";
            std::getline(std::cin, newItem.studentName);
            std::cout << "Item Name: ";
            std::getline(std::cin, newItem.itemName);
            std::cout << "Category (Electronics/ID Cards/Books/Accessories/Clothing/Other): ";
            std::getline(std::cin, newItem.category);
            std::cout << "Description: ";
            std::getline(std::cin, newItem.description);
            std::cout << "Date (YYYY-MM-DD): ";
            std::getline(std::cin, newItem.date);
            std::cout << "Location: ";
            std::getline(std::cin, newItem.location);
            std::cout << "Contact Information: ";
            std::getline(std::cin, newItem.contactInfo);

            if (trimText(newItem.studentName).empty() || trimText(newItem.itemName).empty() ||
                trimText(newItem.location).empty() || trimText(newItem.contactInfo).empty()) {
                std::cout << "Error: Required fields cannot be empty.\n";
            } else if (saveLostFoundItem(newItem)) {
                std::cout << "Report saved successfully to " << LOST_FOUND_FILE << "\n";
            } else {
                std::cout << "Error: Unable to write to data file.\n";
            }
        }
    }
}
