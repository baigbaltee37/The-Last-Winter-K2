#include "campus_companion.h"
#include <fstream>
#include <iostream>
#include <sstream>

// Reads scholarship entries from cpp/data/scholarships.txt
int loadScholarships(Scholarship list[], int maxCount) {
    std::ifstream file(SCHOLARSHIPS_FILE);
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
        int cols = splitLine(line, '|', fields, 9);
        if (cols < 9) {
            continue;
        }

        list[count].id = std::stoi(fields[0]);
        list[count].title = trimText(fields[1]);
        list[count].category = trimText(fields[2]);
        list[count].provider = trimText(fields[3]);
        list[count].description = trimText(fields[4]);
        list[count].eligibility = trimText(fields[5]);
        list[count].documents = trimText(fields[6]);
        list[count].instructions = trimText(fields[7]);
        list[count].verifiedUrl = trimText(fields[8]);
        count++;
    }

    file.close();
    return count;
}

// Validates safe https URL before rendering link
static bool isSafeHttpUrl(const std::string& url) {
    return url.rfind("https://", 0) == 0 || url.rfind("http://", 0) == 0;
}

// Generates scholarship directory cards filtered by category and keyword
std::string renderScholarshipsHtml(const std::string& categoryFilter,
                                   const std::string& searchQuery) {
    Scholarship list[MAX_SCHOLARSHIPS];
    int total = loadScholarships(list, MAX_SCHOLARSHIPS);

    std::string cleanCategory = trimText(categoryFilter);
    std::string lowerQuery = toLowerText(trimText(searchQuery));

    std::ostringstream html;
    int matched = 0;

    for (int i = 0; i < total; i++) {
        if (!cleanCategory.empty() && cleanCategory != "All" && list[i].category != cleanCategory) {
            continue;
        }

        if (!lowerQuery.empty()) {
            std::string hay = toLowerText(list[i].title + " " +
                                          list[i].category + " " +
                                          list[i].provider + " " +
                                          list[i].description);
            if (hay.find(lowerQuery) == std::string::npos) {
                continue;
            }
        }

        matched++;
        html << "<article class=\"scholarship-card\">\n"
             << "  <div class=\"record-top\">\n"
             << "    <span class=\"status-tag status-info\">" << htmlEscape(list[i].category) << "</span>\n"
             << "    <span class=\"record-meta\">" << htmlEscape(list[i].provider) << "</span>\n"
             << "  </div>\n"
             << "  <h3 class=\"record-title\">" << htmlEscape(list[i].title) << "</h3>\n"
             << "  <p class=\"record-desc\">" << htmlEscape(list[i].description) << "</p>\n"
             << "  <div class=\"eligibility-indicator\">\n"
             << "    <div class=\"eligibility-head\">\n"
             << "      <span>Eligibility Criteria</span>\n"
             << "      <span class=\"eligibility-status\">Verify Official Circular</span>\n"
             << "    </div>\n"
             << "    <p class=\"eligibility-text\">" << htmlEscape(list[i].eligibility) << "</p>\n"
             << "  </div>\n"
             << "  <div class=\"scholarship-specs\">\n"
             << "    <div class=\"spec-row\"><strong>Required Documents:</strong> "
             << htmlEscape(list[i].documents) << "</div>\n"
             << "    <div class=\"spec-row\"><strong>Application Instructions:</strong> "
             << htmlEscape(list[i].instructions) << "</div>\n"
             << "  </div>\n";

        if (isSafeHttpUrl(list[i].verifiedUrl)) {
            html << "  <div class=\"card-footer\">\n"
                 << "    <a class=\"btn btn-glow btn-sm\" href=\""
                 << htmlEscape(list[i].verifiedUrl)
                 << "\" target=\"_blank\" rel=\"noopener noreferrer\">Visit Official Portal &rarr;</a>\n"
                 << "  </div>\n";
        }

        html << "</article>\n";
    }

    if (matched == 0) {
        html << "<div class=\"empty-state\">\n"
             << "  <h3>No scholarship programs match your filter</h3>\n"
             << "  <p>Select All Categories or clear your search term to view all directory entries.</p>\n"
             << "  <a class=\"btn btn-secondary\" href=\"/pages/scholarships.html\">Show All Scholarships</a>\n"
             << "</div>\n";
    }

    return html.str();
}

void runScholarshipsCliMenu() {
    Scholarship list[MAX_SCHOLARSHIPS];
    int total = loadScholarships(list, MAX_SCHOLARSHIPS);

    std::cout << "\n--- SCHOLARSHIP DIRECTORY (" << total << " Programs) ---\n";
    for (int i = 0; i < total; i++) {
        std::cout << "[" << list[i].id << "] " << list[i].title
                  << " (" << list[i].category << ") - " << list[i].provider << "\n"
                  << "    Portal: " << list[i].verifiedUrl << "\n";
    }
}
