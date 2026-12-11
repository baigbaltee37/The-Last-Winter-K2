#include "campus_companion.h"
#include <arpa/inet.h>
#include <cctype>
#include <csignal>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <netinet/in.h>
#include <sstream>
#include <sys/socket.h>
#include <unistd.h>

// ============================================================
// 1. SHARED BEGINNER-FRIENDLY STRING & PARSING HELPERS
// ============================================================

std::string trimText(const std::string& text) {
    size_t start = 0;
    while (start < text.size() && std::isspace(static_cast<unsigned char>(text[start]))) {
        start++;
    }
    size_t end = text.size();
    while (end > start && std::isspace(static_cast<unsigned char>(text[end - 1]))) {
        end--;
    }
    return text.substr(start, end - start);
}

// Prevents pipe delimiter corruption or newline injection inside .txt files
std::string sanitizeField(const std::string& text) {
    std::string cleaned = trimText(text);
    for (size_t i = 0; i < cleaned.size(); i++) {
        if (cleaned[i] == '|') {
            cleaned[i] = '/';
        } else if (cleaned[i] == '\r' || cleaned[i] == '\n') {
            cleaned[i] = ' ';
        }
    }
    return cleaned;
}

std::string toLowerText(const std::string& text) {
    std::string out = text;
    for (size_t i = 0; i < out.size(); i++) {
        out[i] = static_cast<char>(std::tolower(static_cast<unsigned char>(out[i])));
    }
    return out;
}

// Escapes special HTML characters so user inputs can never inject HTML/scripts
std::string htmlEscape(const std::string& text) {
    std::string out;
    out.reserve(text.size());
    for (size_t i = 0; i < text.size(); i++) {
        switch (text[i]) {
            case '&': out += "&amp;"; break;
            case '<': out += "&lt;"; break;
            case '>': out += "&gt;"; break;
            case '"': out += "&quot;"; break;
            case '\'': out += "&#39;"; break;
            default: out += text[i]; break;
        }
    }
    return out;
}

static int hexVal(char c) {
    if (c >= '0' && c <= '9') return c - '0';
    if (c >= 'a' && c <= 'f') return c - 'a' + 10;
    if (c >= 'A' && c <= 'F') return c - 'A' + 10;
    return -1;
}

std::string urlDecode(const std::string& encoded) {
    std::string out;
    for (size_t i = 0; i < encoded.size(); i++) {
        if (encoded[i] == '+') {
            out += ' ';
        } else if (encoded[i] == '%' && i + 2 < encoded.size()) {
            int hi = hexVal(encoded[i + 1]);
            int lo = hexVal(encoded[i + 2]);
            if (hi >= 0 && lo >= 0) {
                out += static_cast<char>((hi << 4) | lo);
                i += 2;
            } else {
                out += encoded[i];
            }
        } else {
            out += encoded[i];
        }
    }
    return out;
}

std::string getFormValue(const std::string& body, const std::string& targetKey) {
    std::stringstream ss(body);
    std::string pair;
    while (std::getline(ss, pair, '&')) {
        size_t eqPos = pair.find('=');
        if (eqPos == std::string::npos) {
            continue;
        }
        std::string key = urlDecode(pair.substr(0, eqPos));
        if (key == targetKey) {
            return urlDecode(pair.substr(eqPos + 1));
        }
    }
    return "";
}

int splitLine(const std::string& line, char delimiter, std::string parts[], int maxParts) {
    int idx = 0;
    std::string current;
    for (size_t i = 0; i < line.size(); i++) {
        if (line[i] == delimiter && idx < maxParts - 1) {
            parts[idx++] = current;
            current.clear();
        } else {
            current += line[i];
        }
    }
    if (idx < maxParts) {
        parts[idx++] = current;
    }
    return idx;
}

static std::string replaceMarker(std::string page,
                                 const std::string& marker,
                                 const std::string& replacement) {
    size_t pos = page.find(marker);
    if (pos != std::string::npos) {
        page.replace(pos, marker.size(), replacement);
    }
    return page;
}

static bool readFileToString(const std::string& path, std::string& out) {
    std::ifstream file(path, std::ios::binary);
    if (!file.is_open()) {
        return false;
    }
    std::ostringstream buffer;
    buffer << file.rdbuf();
    out = buffer.str();
    file.close();
    return true;
}

// ============================================================
// 2. HTML PAGE RENDERERS POWERED BY C++ TEXT FILES
// ============================================================

static std::string buildOptionTag(const std::string& value,
                                  const std::string& label,
                                  const std::string& selectedValue) {
    std::string opt = "<option value=\"" + htmlEscape(value) + "\"";
    if (value == selectedValue) {
        opt += " selected";
    }
    opt += ">" + htmlEscape(label) + "</option>";
    return opt;
}

static std::string renderHomePage() {
    std::string html;
    if (!readFileToString("index.html", html)) {
        return "<h1>index.html not found</h1>";
    }

    LostFoundItem lfItems[MAX_LOST_FOUND];
    int lfTotal = loadLostFoundItems(lfItems, MAX_LOST_FOUND);
    int lostCount = countLostItems(lfItems, lfTotal);
    int foundCount = countFoundItems(lfItems, lfTotal);

    Scholarship scholList[MAX_SCHOLARSHIPS];
    int scholTotal = loadScholarships(scholList, MAX_SCHOLARSHIPS);

    SocietyRegistration regs[MAX_SOCIETIES];
    int regTotal = loadSocietyRegistrations(regs, MAX_SOCIETIES);

    std::ostringstream stats;
    stats << "<div class=\"stats-grid\">\n"
          << "  <div class=\"stat-card\">\n"
          << "    <span class=\"stat-label\">Lost &amp; Found Reports</span>\n"
          << "    <strong class=\"stat-value\">" << lfTotal << "</strong>\n"
          << "    <span class=\"stat-sub\">" << lostCount << " lost &middot; " << foundCount << " found</span>\n"
          << "  </div>\n"
          << "  <div class=\"stat-card\">\n"
          << "    <span class=\"stat-label\">Scholarship Programs</span>\n"
          << "    <strong class=\"stat-value\">" << scholTotal << "</strong>\n"
          << "    <span class=\"stat-sub\">Merit, need &amp; university aid</span>\n"
          << "  </div>\n"
          << "  <div class=\"stat-card\">\n"
          << "    <span class=\"stat-label\">Active Societies</span>\n"
          << "    <strong class=\"stat-value\">4</strong>\n"
          << "    <span class=\"stat-sub\">" << regTotal << " student registrations</span>\n"
          << "  </div>\n"
          << "  <div class=\"stat-card\">\n"
          << "    <span class=\"stat-label\">Project Team Members</span>\n"
          << "    <strong class=\"stat-value\">6</strong>\n"
          << "    <span class=\"stat-sub\">BS Data Science &middot; 1st Semester</span>\n"
          << "  </div>\n"
          << "</div>\n";

    html = replaceMarker(html, "<!--CPP_LF_COUNT-->", std::to_string(lfTotal));
    html = replaceMarker(html, "<!--CPP_SCHOL_COUNT-->", std::to_string(scholTotal));
    html = replaceMarker(html, "<!--CPP_SOC_REG_COUNT-->", std::to_string(regTotal));
    html = replaceMarker(html, "<!--CPP_STATS-->", stats.str());
    html = replaceMarker(html, "<!--CPP_RECENT_NOTICES-->", renderRecentNoticesHtml(4));
    return html;
}

static std::string renderLostFoundPage(const std::string& queryString) {
    std::string html;
    if (!readFileToString("pages/lost-found.html", html)) {
        return "<h1>pages/lost-found.html not found</h1>";
    }

    std::string search = getFormValue(queryString, "search");
    std::string category = getFormValue(queryString, "category");
    std::string reportType = getFormValue(queryString, "type");
    std::string statusFlag = getFormValue(queryString, "status");
    std::string savedType = getFormValue(queryString, "savedType");
    std::string errorMsg = getFormValue(queryString, "error");

    if (category.empty()) category = "All";
    if (reportType.empty()) reportType = "All";

    std::string banner;
    if (statusFlag == "saved") {
        banner = "<div class=\"alert alert-success\">Your " + htmlEscape(savedType.empty() ? "Lost & Found" : savedType) +
                 " item report has been saved to <code>cpp/data/lost_found.txt</code> and published below.</div>";
    } else if (!errorMsg.empty()) {
        banner = "<div class=\"alert alert-error\">" + htmlEscape(errorMsg) + "</div>";
    }

    const std::string categories[7] = {
        "All", "Electronics", "ID Cards", "Books", "Accessories", "Clothing", "Other"
    };
    std::ostringstream catOptions;
    for (int i = 0; i < 7; i++) {
        std::string label = (categories[i] == "All") ? "All Categories" : categories[i];
        catOptions << buildOptionTag(categories[i], label, category) << "\n";
    }

    const std::string types[3] = { "All", "Lost", "Found" };
    std::ostringstream typeOptions;
    for (int i = 0; i < 3; i++) {
        std::string label = (types[i] == "All") ? "All Reports" : (types[i] + " Items");
        typeOptions << buildOptionTag(types[i], label, reportType) << "\n";
    }

    html = replaceMarker(html, "<!--CPP_FEEDBACK_BANNER-->", banner);
    html = replaceMarker(html, "<!--CPP_SEARCH_VALUE-->", htmlEscape(search));
    html = replaceMarker(html, "<!--CPP_CATEGORY_OPTIONS-->", catOptions.str());
    html = replaceMarker(html, "<!--CPP_TYPE_OPTIONS-->", typeOptions.str());
    html = replaceMarker(html, "<!--CPP_LOST_FOUND_LIST-->", renderLostFoundCardsHtml(search, category, reportType));
    return html;
}

static std::string renderScholarshipsPage(const std::string& queryString) {
    std::string html;
    if (!readFileToString("pages/scholarships.html", html)) {
        return "<h1>pages/scholarships.html not found</h1>";
    }

    std::string category = getFormValue(queryString, "type");
    std::string search = getFormValue(queryString, "search");
    if (category.empty()) category = "All";

    const std::string categories[5] = {
        "All", "Merit-Based", "Need-Based", "Government", "University Assistance"
    };
    std::ostringstream catOptions;
    for (int i = 0; i < 5; i++) {
        std::string label = (categories[i] == "All") ? "All Scholarship Categories" : categories[i];
        catOptions << buildOptionTag(categories[i], label, category) << "\n";
    }

    html = replaceMarker(html, "<!--CPP_SCHOLARSHIP_SEARCH-->", htmlEscape(search));
    html = replaceMarker(html, "<!--CPP_SCHOLARSHIP_OPTIONS-->", catOptions.str());
    html = replaceMarker(html, "<!--CPP_SCHOLARSHIP_LIST-->", renderScholarshipsHtml(category, search));
    return html;
}

static std::string renderSocietiesPage(const std::string& queryString) {
    std::string html;
    if (!readFileToString("pages/societies.html", html)) {
        return "<h1>pages/societies.html not found</h1>";
    }

    std::string statusFlag = getFormValue(queryString, "status");
    std::string joinedSoc = getFormValue(queryString, "society");
    std::string errorMsg = getFormValue(queryString, "error");

    std::string banner;
    if (statusFlag == "joined") {
        banner = "<div class=\"alert alert-success\">Interest registration saved for <strong>" +
                 htmlEscape(joinedSoc) + "</strong> in <code>cpp/data/societies.txt</code>.</div>";
    } else if (!errorMsg.empty()) {
        banner = "<div class=\"alert alert-error\">" + htmlEscape(errorMsg) + "</div>";
    }

    SocietyRegistration regs[MAX_SOCIETIES];
    int total = loadSocietyRegistrations(regs, MAX_SOCIETIES);

    html = replaceMarker(html, "<!--CPP_SOCIETY_BANNER-->", banner);
    html = replaceMarker(html, "<!--CPP_IEEE_COUNT-->",
                         std::to_string(countRegistrationsForSociety(regs, total, "IEEE Society")));
    html = replaceMarker(html, "<!--CPP_SPORTS_COUNT-->",
                         std::to_string(countRegistrationsForSociety(regs, total, "Sports Society")));
    html = replaceMarker(html, "<!--CPP_MEDIA_COUNT-->",
                         std::to_string(countRegistrationsForSociety(regs, total, "Media Society")));
    html = replaceMarker(html, "<!--CPP_LITERARY_COUNT-->",
                         std::to_string(countRegistrationsForSociety(regs, total, "Literary Society")));
    html = replaceMarker(html, "<!--CPP_SOCIETY_REGISTRATIONS-->", renderSocietyRegistrationsHtml());
    return html;
}

static std::string renderContactPage(const std::string& queryString) {
    std::string html;
    if (!readFileToString("pages/contact.html", html)) {
        return "<h1>pages/contact.html not found</h1>";
    }

    std::string statusFlag = getFormValue(queryString, "status");
    std::string errorMsg = getFormValue(queryString, "error");

    std::string banner;
    if (statusFlag == "sent") {
        banner = "<div class=\"alert alert-success\">Your message has been recorded in <code>cpp/data/contact.txt</code>. Thank you for contacting NUTECH Campus Companion.</div>";
    } else if (!errorMsg.empty()) {
        banner = "<div class=\"alert alert-error\">" + htmlEscape(errorMsg) + "</div>";
    }

    html = replaceMarker(html, "<!--CPP_CONTACT_BANNER-->", banner);
    return html;
}

// ============================================================
// 3. HTTP / CGI SERVER (NO JAVASCRIPT, NO NODE.JS)
// ============================================================

static void sendHttpResponse(int clientFd,
                             const std::string& statusLine,
                             const std::string& contentType,
                             const std::string& body) {
    std::ostringstream res;
    res << "HTTP/1.1 " << statusLine << "\r\n"
        << "Content-Type: " << contentType << "\r\n"
        << "Content-Length: " << body.size() << "\r\n"
        << "X-Content-Type-Options: nosniff\r\n"
        << "Connection: close\r\n\r\n";

    std::string header = res.str();
    send(clientFd, header.data(), header.size(), 0);
    if (!body.empty()) {
        send(clientFd, body.data(), body.size(), 0);
    }
}

static void sendRedirect(int clientFd, const std::string& location) {
    std::ostringstream res;
    res << "HTTP/1.1 303 See Other\r\n"
        << "Location: " << location << "\r\n"
        << "Content-Length: 0\r\n"
        << "Connection: close\r\n\r\n";
    std::string header = res.str();
    send(clientFd, header.data(), header.size(), 0);
}

static std::string urlEncodeParam(const std::string& input) {
    std::ostringstream out;
    const char hex[] = "0123456789ABCDEF";
    for (size_t i = 0; i < input.size(); i++) {
        unsigned char c = static_cast<unsigned char>(input[i]);
        if (std::isalnum(c) || c == '-' || c == '_' || c == '.' || c == '~') {
            out << static_cast<char>(c);
        } else if (c == ' ') {
            out << '+';
        } else {
            out << '%' << hex[(c >> 4) & 0xF] << hex[c & 0xF];
        }
    }
    return out.str();
}

static void handleLostFoundPost(int clientFd, const std::string& body) {
    LostFoundItem item;
    item.reportType = trimText(getFormValue(body, "reportType"));
    item.studentName = trimText(getFormValue(body, "studentName"));
    item.itemName = trimText(getFormValue(body, "itemName"));
    item.category = trimText(getFormValue(body, "category"));
    item.description = trimText(getFormValue(body, "description"));
    item.date = trimText(getFormValue(body, "date"));
    item.location = trimText(getFormValue(body, "location"));
    item.contactInfo = trimText(getFormValue(body, "contactInfo"));

    if (item.reportType != "Lost" && item.reportType != "Found") {
        sendRedirect(clientFd, "/pages/lost-found.html?error=" + urlEncodeParam("Report type must be Lost or Found."));
        return;
    }
    if (item.studentName.size() < 2 || item.itemName.size() < 2 ||
        item.category.empty() || item.description.size() < 8 ||
        item.date.empty() || item.location.size() < 2 || item.contactInfo.size() < 3) {
        sendRedirect(clientFd, "/pages/lost-found.html?error=" + urlEncodeParam("Please fill in all required Lost & Found fields properly."));
        return;
    }

    if (saveLostFoundItem(item)) {
        sendRedirect(clientFd, "/pages/lost-found.html?status=saved&savedType=" + urlEncodeParam(item.reportType));
    } else {
        sendRedirect(clientFd, "/pages/lost-found.html?error=" + urlEncodeParam("Unable to save report to text file."));
    }
}

static void handleSocietiesPost(int clientFd, const std::string& body) {
    SocietyRegistration reg;
    reg.societyName = trimText(getFormValue(body, "societyName"));
    reg.studentName = trimText(getFormValue(body, "studentName"));
    reg.rollNumber = trimText(getFormValue(body, "rollNumber"));
    reg.email = trimText(getFormValue(body, "email"));
    reg.interestArea = trimText(getFormValue(body, "interestArea"));

    if (reg.societyName.empty() || reg.studentName.size() < 2 ||
        reg.rollNumber.size() < 3 || reg.email.find('@') == std::string::npos ||
        reg.interestArea.size() < 3) {
        sendRedirect(clientFd, "/pages/societies.html?error=" + urlEncodeParam("Please complete all required society registration fields."));
        return;
    }

    if (saveSocietyRegistration(reg)) {
        sendRedirect(clientFd, "/pages/societies.html?status=joined&society=" + urlEncodeParam(reg.societyName));
    } else {
        sendRedirect(clientFd, "/pages/societies.html?error=" + urlEncodeParam("Unable to write society registration."));
    }
}

static void handleContactPost(int clientFd, const std::string& body) {
    std::string fullName = trimText(getFormValue(body, "fullName"));
    std::string email = trimText(getFormValue(body, "email"));
    std::string subject = trimText(getFormValue(body, "subject"));
    std::string message = trimText(getFormValue(body, "message"));

    if (fullName.size() < 2 || email.find('@') == std::string::npos ||
        subject.size() < 3 || message.size() < 10) {
        sendRedirect(clientFd, "/pages/contact.html?error=" + urlEncodeParam("Please provide your name, valid email, subject, and a message (10+ characters)."));
        return;
    }

    if (saveContactMessage(fullName, email, subject, message)) {
        sendRedirect(clientFd, "/pages/contact.html?status=sent");
    } else {
        sendRedirect(clientFd, "/pages/contact.html?error=" + urlEncodeParam("Unable to record your message."));
    }
}

static bool isSafeImageName(const std::string& name) {
    if (name.empty() || name.find("..") != std::string::npos || name.find('/') != std::string::npos) {
        return false;
    }
    return true;
}

static void handleClientConnection(int clientFd) {
    std::string raw;
    char buf[4096];
    size_t headerEnd = std::string::npos;

    while (headerEnd == std::string::npos && raw.size() < 65536) {
        ssize_t n = recv(clientFd, buf, sizeof(buf), 0);
        if (n <= 0) {
            break;
        }
        raw.append(buf, static_cast<size_t>(n));
        headerEnd = raw.find("\r\n\r\n");
    }

    if (headerEnd == std::string::npos) {
        sendHttpResponse(clientFd, "400 Bad Request", "text/plain", "Invalid HTTP request");
        return;
    }

    std::string headerBlock = raw.substr(0, headerEnd);
    std::string body = raw.substr(headerEnd + 4);

    // Parse Content-Length for POST requests
    size_t contentLength = 0;
    std::istringstream headerStream(headerBlock);
    std::string requestLine;
    std::getline(headerStream, requestLine);
    if (!requestLine.empty() && requestLine.back() == '\r') {
        requestLine.pop_back();
    }

    std::string hdrLine;
    while (std::getline(headerStream, hdrLine)) {
        std::string lower = toLowerText(hdrLine);
        if (lower.rfind("content-length:", 0) == 0) {
            contentLength = static_cast<size_t>(std::strtoul(hdrLine.substr(15).c_str(), nullptr, 10));
        }
    }

    if (contentLength > 1048576) {
        sendHttpResponse(clientFd, "413 Payload Too Large", "text/plain", "Payload too large");
        return;
    }

    while (body.size() < contentLength) {
        ssize_t n = recv(clientFd, buf, sizeof(buf), 0);
        if (n <= 0) {
            break;
        }
        body.append(buf, static_cast<size_t>(n));
    }
    if (body.size() > contentLength && contentLength > 0) {
        body.resize(contentLength);
    }

    std::istringstream reqLineStream(requestLine);
    std::string method, fullTarget;
    reqLineStream >> method >> fullTarget;

    std::string route = fullTarget;
    std::string queryString;
    size_t qPos = fullTarget.find('?');
    if (qPos != std::string::npos) {
        route = fullTarget.substr(0, qPos);
        queryString = fullTarget.substr(qPos + 1);
    }

    if (method == "GET") {
        if (route == "/" || route == "/index.html") {
            sendHttpResponse(clientFd, "200 OK", "text/html; charset=utf-8", renderHomePage());
        } else if (route == "/style.css") {
            std::string css;
            if (readFileToString("style.css", css)) {
                sendHttpResponse(clientFd, "200 OK", "text/css; charset=utf-8", css);
            } else {
                sendHttpResponse(clientFd, "404 Not Found", "text/plain", "style.css not found");
            }
        } else if (route == "/pages/lost-found.html") {
            sendHttpResponse(clientFd, "200 OK", "text/html; charset=utf-8", renderLostFoundPage(queryString));
        } else if (route == "/pages/scholarships.html") {
            sendHttpResponse(clientFd, "200 OK", "text/html; charset=utf-8", renderScholarshipsPage(queryString));
        } else if (route == "/pages/societies.html") {
            sendHttpResponse(clientFd, "200 OK", "text/html; charset=utf-8", renderSocietiesPage(queryString));
        } else if (route == "/pages/team.html") {
            std::string page;
            if (readFileToString("pages/team.html", page)) {
                sendHttpResponse(clientFd, "200 OK", "text/html; charset=utf-8", page);
            } else {
                sendHttpResponse(clientFd, "404 Not Found", "text/plain", "Not found");
            }
        } else if (route == "/pages/contact.html") {
            sendHttpResponse(clientFd, "200 OK", "text/html; charset=utf-8", renderContactPage(queryString));
        } else if (route.rfind("/images/", 0) == 0) {
            std::string fileName = route.substr(8);
            std::string imgBytes;
            if (isSafeImageName(fileName) && readFileToString("images/" + fileName, imgBytes)) {
                std::string mime = "application/octet-stream";
                if (fileName.size() > 4 && fileName.substr(fileName.size() - 4) == ".jpg") mime = "image/jpeg";
                else if (fileName.size() > 4 && fileName.substr(fileName.size() - 4) == ".png") mime = "image/png";
                else if (fileName.size() > 4 && fileName.substr(fileName.size() - 4) == ".svg") mime = "image/svg+xml";
                sendHttpResponse(clientFd, "200 OK", mime, imgBytes);
            } else {
                sendHttpResponse(clientFd, "404 Not Found", "text/plain", "Image not found");
            }
        } else {
            sendHttpResponse(clientFd, "404 Not Found", "text/html; charset=utf-8",
                             "<!doctype html><html><body><h1>404 Not Found</h1><p><a href=\"/\">Return to NUTECH Campus Companion</a></p></body></html>");
        }
    } else if (method == "POST") {
        if (route == "/cgi-bin/lost_found") {
            handleLostFoundPost(clientFd, body);
        } else if (route == "/cgi-bin/societies") {
            handleSocietiesPost(clientFd, body);
        } else if (route == "/cgi-bin/contact") {
            handleContactPost(clientFd, body);
        } else {
            sendHttpResponse(clientFd, "404 Not Found", "text/plain", "Unknown endpoint");
        }
    } else {
        sendHttpResponse(clientFd, "405 Method Not Allowed", "text/plain", "Method not allowed");
    }
}

static void startWebServer(int port) {
    std::signal(SIGPIPE, SIG_IGN);

    int serverFd = socket(AF_INET, SOCK_STREAM, 0);
    if (serverFd < 0) {
        std::cerr << "Error creating socket.\n";
        return;
    }

    int opt = 1;
    setsockopt(serverFd, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));

    sockaddr_in addr;
    std::memset(&addr, 0, sizeof(addr));
    addr.sin_family = AF_INET;
    addr.sin_addr.s_addr = INADDR_ANY;
    addr.sin_port = htons(static_cast<uint16_t>(port));

    if (bind(serverFd, reinterpret_cast<sockaddr*>(&addr), sizeof(addr)) < 0) {
        std::cerr << "Error binding port " << port << ".\n";
        close(serverFd);
        return;
    }

    if (listen(serverFd, 32) < 0) {
        std::cerr << "Error listening on port " << port << ".\n";
        close(serverFd);
        return;
    }

    std::cout << "NUTECH Campus Companion C++ server running on http://0.0.0.0:" << port << std::endl;

    while (true) {
        sockaddr_in clientAddr;
        socklen_t clientLen = sizeof(clientAddr);
        int clientFd = accept(serverFd, reinterpret_cast<sockaddr*>(&clientAddr), &clientLen);
        if (clientFd < 0) {
            continue;
        }
        handleClientConnection(clientFd);
        close(clientFd);
    }

    close(serverFd);
}

// ============================================================
// 4. BEGINNER-FRIENDLY TERMINAL CLI MENU (--cli)
// ============================================================

static void runCliMenu() {
    int choice = 0;
    while (choice != 4) {
        std::cout << "\n========================================\n";
        std::cout << "  NUTECH CAMPUS COMPANION (C++ CLI)\n";
        std::cout << "  BS Data Science — 1st Semester\n";
        std::cout << "========================================\n";
        std::cout << "1. Lost & Found Management\n";
        std::cout << "2. Scholarships Directory\n";
        std::cout << "3. Student Societies & Registrations\n";
        std::cout << "4. Exit\n";
        std::cout << "Select an option (1-4): ";

        if (!(std::cin >> choice)) {
            std::cin.clear();
            std::cin.ignore(1000, '\n');
            continue;
        }

        switch (choice) {
            case 1:
                runLostFoundCliMenu();
                break;
            case 2:
                runScholarshipsCliMenu();
                break;
            case 3:
                runSocietiesCliMenu();
                break;
            case 4:
                std::cout << "Exiting NUTECH Campus Companion. Goodbye!\n";
                break;
            default:
                std::cout << "Invalid choice. Please enter 1 to 4.\n";
                break;
        }
    }
}

// ============================================================
// 5. STATIC DIST EXPORT FOR VERCEL DEPLOYMENT (--export dist)
// ============================================================

static bool writeStringToFile(const std::string& path, const std::string& content) {
    std::ofstream out(path, std::ios::binary);
    if (!out.is_open()) {
        return false;
    }
    out.write(content.data(), static_cast<std::streamsize>(content.size()));
    out.close();
    return true;
}

static int exportStaticDist(const std::string& outDir) {
    namespace fs = std::filesystem;
    std::error_code ec;

    fs::create_directories(outDir + "/pages", ec);
    fs::create_directories(outDir + "/images", ec);

    if (!writeStringToFile(outDir + "/index.html", renderHomePage()) ||
        !writeStringToFile(outDir + "/pages/lost-found.html", renderLostFoundPage("")) ||
        !writeStringToFile(outDir + "/pages/scholarships.html", renderScholarshipsPage("")) ||
        !writeStringToFile(outDir + "/pages/societies.html", renderSocietiesPage("")) ||
        !writeStringToFile(outDir + "/pages/contact.html", renderContactPage(""))) {
        std::cerr << "Error writing rendered HTML pages to " << outDir << "\n";
        return 1;
    }

    fs::copy_file("pages/team.html", outDir + "/pages/team.html",
                  fs::copy_options::overwrite_existing, ec);
    fs::copy_file("style.css", outDir + "/style.css",
                  fs::copy_options::overwrite_existing, ec);

    if (fs::exists("images", ec)) {
        for (const auto& entry : fs::directory_iterator("images", ec)) {
            if (entry.is_regular_file()) {
                fs::copy_file(entry.path(),
                              fs::path(outDir) / "images" / entry.path().filename(),
                              fs::copy_options::overwrite_existing, ec);
            }
        }
    }

    std::cout << "Exported static site into " << outDir << "/ successfully.\n";
    return 0;
}

int main(int argc, char* argv[]) {
    if (argc > 1 && std::string(argv[1]) == "--cli") {
        runCliMenu();
        return 0;
    }

    if (argc > 1 && std::string(argv[1]) == "--export") {
        std::string outDir = (argc > 2) ? argv[2] : "dist";
        return exportStaticDist(outDir);
    }

    int port = 3000;
    const char* envPort = std::getenv("PORT");
    if (envPort != nullptr && std::atoi(envPort) > 0) {
        port = std::atoi(envPort);
    }

    startWebServer(port);
    return 0;
}
