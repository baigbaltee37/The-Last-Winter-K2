// ============================================================================
// NUTECH CAMPUS COMPANION — Programming Fundamentals (1st Semester) Project
// BS Data Science — National University of Technology (NUTECH), Islamabad
//
// C++ Concepts Used (Strictly Beginner Level):
//   1. Variables and basic input/output (cin, cout, getline)
//   2. One-dimensional (1D) arrays
//   3. Conditional statements (if, else if, else)
//   4. Loops (while loop and for loop)
//
// Note: No functions (besides main), no structs, no classes, no pointers,
// no vectors, no file handling, and no advanced libraries are used.
// ============================================================================

#include <iostream>
#include <string>

using namespace std;

int main() {
    // ------------------------------------------------------------------------
    // 1. ONE-DIMENSIONAL ARRAYS FOR LOST & FOUND ITEMS
    //    We use parallel 1D arrays where the same index [i] stores all
    //    details of one Lost or Found item.
    // ------------------------------------------------------------------------
    const int MAX_ITEMS = 20;
    string itemType[MAX_ITEMS];       // "Lost" or "Found"
    string itemName[MAX_ITEMS];       // Name of the item
    string itemCategory[MAX_ITEMS];   // Electronics, ID Cards, Books, etc.
    string itemLocation[MAX_ITEMS];   // Where it was lost or found
    string itemStudent[MAX_ITEMS];    // Name of student who reported it
    string itemContact[MAX_ITEMS];    // Contact email or phone number
    int totalItems = 6;               // Current number of stored items

    // Pre-loaded sample campus records
    itemType[0] = "Lost";
    itemName[0] = "Casio Scientific Calculator";
    itemCategory[0] = "Electronics";
    itemLocation[0] = "Academic Block A - Room 204";
    itemStudent[0] = "Hamza Tariq";
    itemContact[0] = "hamza.tariq@student.nutech.edu.pk";

    itemType[1] = "Found";
    itemName[1] = "NUTECH Student ID Card";
    itemCategory[1] = "ID Cards";
    itemLocation[1] = "Central Library Entrance";
    itemStudent[1] = "Ayesha Siddiqui";
    itemContact[1] = "Student Affairs Desk";

    itemType[2] = "Lost";
    itemName[2] = "HP USB-C Laptop Charger";
    itemCategory[2] = "Electronics";
    itemLocation[2] = "Computer Lab 2 - Block B";
    itemStudent[2] = "Usman Farooq";
    itemContact[2] = "usman.farooq@student.nutech.edu.pk";

    itemType[3] = "Found";
    itemName[3] = "Blue Spiral Calculus Notebook";
    itemCategory[3] = "Books";
    itemLocation[3] = "Main Cafeteria - Table 4";
    itemStudent[3] = "Zainab Noor";
    itemContact[3] = "zainab.noor@student.nutech.edu.pk";

    itemType[4] = "Lost";
    itemName[4] = "Navy Insulated Water Bottle";
    itemCategory[4] = "Accessories";
    itemLocation[4] = "Engineering Workshop - Gate 2";
    itemStudent[4] = "Salman Khalid";
    itemContact[4] = "salman.khalid@student.nutech.edu.pk";

    itemType[5] = "Found";
    itemName[5] = "Black Wireless Mouse";
    itemCategory[5] = "Electronics";
    itemLocation[5] = "Academic Block B - Lab 1";
    itemStudent[5] = "Bilal Ahmed";
    itemContact[5] = "bilal.ahmed@student.nutech.edu.pk";

    // ------------------------------------------------------------------------
    // 2. ONE-DIMENSIONAL ARRAYS FOR SCHOLARSHIPS DIRECTORY
    // ------------------------------------------------------------------------
    const int TOTAL_SCHOLARSHIPS = 4;
    string scholTitle[TOTAL_SCHOLARSHIPS] = {
        "NUTECH Merit & Need-Based Financial Assistance",
        "HEC Need-Based Scholarship Program",
        "PEEF Undergraduate Merit & Need Scholarship",
        "Honhaar & Government Undergraduate Scholarships"
    };
    string scholCategory[TOTAL_SCHOLARSHIPS] = {
        "University Assistance",
        "Need-Based",
        "Merit-Based",
        "Government"
    };
    string scholProvider[TOTAL_SCHOLARSHIPS] = {
        "National University of Technology (NUTECH)",
        "Higher Education Commission (HEC) Pakistan",
        "Punjab Educational Endowment Fund (PEEF)",
        "Federal & Provincial Higher Education Programs"
    };
    string scholEligibility[TOTAL_SCHOLARSHIPS] = {
        "Enrolled NUTECH students meeting merit or financial need criteria.",
        "Pakistani nationals in eligible degree programs with verified financial need.",
        "Punjab domicile students meeting HSSC merit and household income limits.",
        "Undergraduate students meeting GPA, domicile, and enrollment criteria."
    };

    // ------------------------------------------------------------------------
    // 3. ONE-DIMENSIONAL ARRAYS FOR STUDENT SOCIETIES & REGISTRATIONS
    // ------------------------------------------------------------------------
    const int TOTAL_SOCIETIES = 4;
    string societyNames[TOTAL_SOCIETIES] = {
        "IEEE Society",
        "Sports Society",
        "Media Society",
        "Literary Society"
    };
    string societyFocus[TOTAL_SOCIETIES] = {
        "Coding workshops, robotics, and technical seminars",
        "Cricket, futsal, badminton, and annual sports gala",
        "Campus photography, videography, and graphic design",
        "Parliamentary debates, creative writing, and public speaking"
    };

    const int MAX_REGISTRATIONS = 20;
    string regSociety[MAX_REGISTRATIONS];
    string regStudent[MAX_REGISTRATIONS];
    string regRollNo[MAX_REGISTRATIONS];
    string regInterest[MAX_REGISTRATIONS];
    int totalRegistrations = 4;

    // Sample initial registrations
    regSociety[0] = "IEEE Society";
    regStudent[0] = "Muhammad Ali";
    regRollNo[0] = "NUTECH-24-DS-012";
    regInterest[0] = "C++ & Data Science Workshops";

    regSociety[1] = "Sports Society";
    regStudent[1] = "Saad Mahmood";
    regRollNo[1] = "NUTECH-24-CS-041";
    regInterest[1] = "Inter-Departmental Futsal";

    regSociety[2] = "Media Society";
    regStudent[2] = "Fatima Zahra";
    regRollNo[2] = "NUTECH-24-AI-009";
    regInterest[2] = "Campus Event Photography";

    regSociety[3] = "Literary Society";
    regStudent[3] = "Usama Khan";
    regRollNo[3] = "NUTECH-24-EE-027";
    regInterest[3] = "Parliamentary Debates";

    // ------------------------------------------------------------------------
    // 4. ONE-DIMENSIONAL ARRAYS FOR TEAM MEMBERS & CONTACT MESSAGES
    // ------------------------------------------------------------------------
    const int TOTAL_TEAM = 6;
    string teamMembers[TOTAL_TEAM] = {
        "Muhammad Hanzala",
        "Maisam Abbas Baig",
        "Hassan Rehman",
        "Ahmed Raza",
        "Abdur Rehman",
        "Muhammad Taha Mirza"
    };

    const int MAX_MESSAGES = 20;
    string msgSender[MAX_MESSAGES];
    string msgSubject[MAX_MESSAGES];
    string msgText[MAX_MESSAGES];
    int totalMessages = 0;

    // ------------------------------------------------------------------------
    // 5. MAIN MENU LOOP (while loop + if / else if / else conditions)
    // ------------------------------------------------------------------------
    int choice = 0;

    while (choice != 7) {
        cout << "\n==================================================" << endl;
        cout << "          NUTECH CAMPUS COMPANION (C++)" << endl;
        cout << "    BS Data Science - 1st Semester PF Project" << endl;
        cout << "==================================================" << endl;
        cout << "1. View Lost & Found Items" << endl;
        cout << "2. Report a Lost or Found Item" << endl;
        cout << "3. Search Lost & Found Items" << endl;
        cout << "4. View Scholarships Directory" << endl;
        cout << "5. View Societies & Register Interest" << endl;
        cout << "6. Contact Us & View Project Team" << endl;
        cout << "7. Exit Program" << endl;
        cout << "Enter your choice (1-7): ";

        cin >> choice;

        // Clear the newline left in the input buffer before any getline() call
        if (cin.fail()) {
            cin.clear();
            cin.ignore(1000, '\n');
            cout << "\nInvalid input. Please enter a number from 1 to 7." << endl;
            choice = 0;
        } else {
            cin.ignore(1000, '\n');

            // OPTION 1: VIEW ALL LOST & FOUND ITEMS
            if (choice == 1) {
                int lostCount = 0;
                int foundCount = 0;

                cout << "\n--- CAMPUS LOST & FOUND ITEMS (" << totalItems << " Total) ---" << endl;

                for (int i = 0; i < totalItems; i++) {
                    if (itemType[i] == "Lost") {
                        lostCount = lostCount + 1;
                    } else {
                        foundCount = foundCount + 1;
                    }

                    cout << "\n[" << (i + 1) << "] " << itemType[i] << " Item: " << itemName[i] << endl;
                    cout << "    Category : " << itemCategory[i] << endl;
                    cout << "    Location : " << itemLocation[i] << endl;
                    cout << "    Student  : " << itemStudent[i] << endl;
                    cout << "    Contact  : " << itemContact[i] << endl;
                }

                cout << "\nSummary -> Lost: " << lostCount << " | Found: " << foundCount << endl;
            }

            // OPTION 2: REPORT A LOST OR FOUND ITEM
            else if (choice == 2) {
                if (totalItems >= MAX_ITEMS) {
                    cout << "\nArray is full. Cannot store more than " << MAX_ITEMS << " items." << endl;
                } else {
                    int typeOption = 0;
                    cout << "\n--- REPORT LOST OR FOUND ITEM ---" << endl;
                    cout << "Select Report Type (1 = Lost Item, 2 = Found Item): ";
                    cin >> typeOption;
                    cin.ignore(1000, '\n');

                    if (typeOption == 1) {
                        itemType[totalItems] = "Lost";
                    } else if (typeOption == 2) {
                        itemType[totalItems] = "Found";
                    } else {
                        cout << "Invalid selection. Defaulting report type to Lost." << endl;
                        itemType[totalItems] = "Lost";
                    }

                    cout << "Enter Item Name: ";
                    getline(cin, itemName[totalItems]);

                    cout << "Enter Category (Electronics / ID Cards / Books / Accessories / Other): ";
                    getline(cin, itemCategory[totalItems]);

                    cout << "Enter Campus Location: ";
                    getline(cin, itemLocation[totalItems]);

                    cout << "Enter Your Name: ";
                    getline(cin, itemStudent[totalItems]);

                    cout << "Enter Contact Email or Phone: ";
                    getline(cin, itemContact[totalItems]);

                    // Basic validation check using if/else
                    if (itemName[totalItems] == "" || itemLocation[totalItems] == "" || itemStudent[totalItems] == "") {
                        cout << "\nError: Item name, location, and student name cannot be empty." << endl;
                    } else {
                        totalItems = totalItems + 1;
                        cout << "\nItem report added successfully! Total items: " << totalItems << endl;
                    }
                }
            }

            // OPTION 3: SEARCH LOST & FOUND ITEMS
            else if (choice == 3) {
                int searchMode = 0;
                cout << "\n--- SEARCH LOST & FOUND ---" << endl;
                cout << "1. Show Only Lost Items" << endl;
                cout << "2. Show Only Found Items" << endl;
                cout << "3. Search by Item Keyword" << endl;
                cout << "Choose option (1-3): ";
                cin >> searchMode;
                cin.ignore(1000, '\n');

                int matches = 0;

                if (searchMode == 1) {
                    for (int i = 0; i < totalItems; i++) {
                        if (itemType[i] == "Lost") {
                            matches = matches + 1;
                            cout << "- " << itemName[i] << " (" << itemCategory[i] << ") at " << itemLocation[i] << endl;
                        }
                    }
                } else if (searchMode == 2) {
                    for (int i = 0; i < totalItems; i++) {
                        if (itemType[i] == "Found") {
                            matches = matches + 1;
                            cout << "- " << itemName[i] << " (" << itemCategory[i] << ") at " << itemLocation[i] << endl;
                        }
                    }
                } else if (searchMode == 3) {
                    string keyword;
                    cout << "Enter keyword to search (e.g. Calculator, Library, Card): ";
                    getline(cin, keyword);

                    for (int i = 0; i < totalItems; i++) {
                        // string::find checks if the keyword appears in the item name or location
                        if (itemName[i].find(keyword) != string::npos ||
                            itemLocation[i].find(keyword) != string::npos ||
                            itemCategory[i].find(keyword) != string::npos) {
                            matches = matches + 1;
                            cout << "- [" << itemType[i] << "] " << itemName[i]
                                 << " | Location: " << itemLocation[i]
                                 << " | Contact: " << itemContact[i] << endl;
                        }
                    }
                } else {
                    cout << "Invalid search option." << endl;
                }

                if (matches == 0) {
                    cout << "No matching items found." << endl;
                }
            }

            // OPTION 4: VIEW SCHOLARSHIPS DIRECTORY
            else if (choice == 4) {
                int filterChoice = 0;
                cout << "\n--- NUTECH SCHOLARSHIPS DIRECTORY ---" << endl;
                cout << "1. View All Scholarships" << endl;
                cout << "2. Filter by Category" << endl;
                cout << "Choose option (1-2): ";
                cin >> filterChoice;
                cin.ignore(1000, '\n');

                string selectedCategory = "All";
                if (filterChoice == 2) {
                    int catNum = 0;
                    cout << "Select Category: 1=University Assistance, 2=Need-Based, 3=Merit-Based, 4=Government: ";
                    cin >> catNum;
                    cin.ignore(1000, '\n');

                    if (catNum == 1) selectedCategory = "University Assistance";
                    else if (catNum == 2) selectedCategory = "Need-Based";
                    else if (catNum == 3) selectedCategory = "Merit-Based";
                    else if (catNum == 4) selectedCategory = "Government";
                }

                for (int i = 0; i < TOTAL_SCHOLARSHIPS; i++) {
                    if (selectedCategory == "All" || scholCategory[i] == selectedCategory) {
                        cout << "\n[" << (i + 1) << "] " << scholTitle[i] << endl;
                        cout << "    Category    : " << scholCategory[i] << endl;
                        cout << "    Provider    : " << scholProvider[i] << endl;
                        cout << "    Eligibility : " << scholEligibility[i] << endl;
                    }
                }
            }

            // OPTION 5: VIEW STUDENT SOCIETIES & REGISTER INTEREST
            else if (choice == 5) {
                int socChoice = 0;
                cout << "\n--- NUTECH STUDENT SOCIETIES ---" << endl;
                for (int i = 0; i < TOTAL_SOCIETIES; i++) {
                    cout << (i + 1) << ". " << societyNames[i] << " - " << societyFocus[i] << endl;
                }

                cout << "\n1. View Current Registrations" << endl;
                cout << "2. Register Interest in a Society" << endl;
                cout << "Choose option (1-2): ";
                cin >> socChoice;
                cin.ignore(1000, '\n');

                if (socChoice == 1) {
                    cout << "\n--- REGISTERED STUDENTS (" << totalRegistrations << ") ---" << endl;
                    for (int i = 0; i < totalRegistrations; i++) {
                        cout << (i + 1) << ". " << regStudent[i] << " (" << regRollNo[i] << ") -> "
                             << regSociety[i] << " [" << regInterest[i] << "]" << endl;
                    }
                } else if (socChoice == 2) {
                    if (totalRegistrations >= MAX_REGISTRATIONS) {
                        cout << "Registration list is full." << endl;
                    } else {
                        int socNum = 0;
                        cout << "Choose Society (1=IEEE, 2=Sports, 3=Media, 4=Literary): ";
                        cin >> socNum;
                        cin.ignore(1000, '\n');

                        if (socNum >= 1 && socNum <= TOTAL_SOCIETIES) {
                            regSociety[totalRegistrations] = societyNames[socNum - 1];

                            cout << "Enter Student Name: ";
                            getline(cin, regStudent[totalRegistrations]);

                            cout << "Enter Roll Number (e.g. NUTECH-24-DS-015): ";
                            getline(cin, regRollNo[totalRegistrations]);

                            cout << "Enter Area of Interest: ";
                            getline(cin, regInterest[totalRegistrations]);

                            if (regStudent[totalRegistrations] == "" || regRollNo[totalRegistrations] == "") {
                                cout << "Error: Student name and roll number are required." << endl;
                            } else {
                                totalRegistrations = totalRegistrations + 1;
                                cout << "Registration added successfully!" << endl;
                            }
                        } else {
                            cout << "Invalid society number." << endl;
                        }
                    }
                } else {
                    cout << "Invalid option." << endl;
                }
            }

            // OPTION 6: CONTACT US & ABOUT OUR TEAM
            else if (choice == 6) {
                cout << "\n--- ABOUT OUR PROJECT TEAM (BS DATA SCIENCE, 1ST SEMESTER) ---" << endl;
                for (int i = 0; i < TOTAL_TEAM; i++) {
                    cout << (i + 1) << ". " << teamMembers[i] << " - NUTECH Islamabad" << endl;
                }

                int sendOption = 0;
                cout << "\nWould you like to send a contact message? (1 = Yes, 2 = No): ";
                cin >> sendOption;
                cin.ignore(1000, '\n');

                if (sendOption == 1) {
                    if (totalMessages >= MAX_MESSAGES) {
                        cout << "Message inbox is full." << endl;
                    } else {
                        cout << "Enter Your Name: ";
                        getline(cin, msgSender[totalMessages]);

                        cout << "Enter Subject: ";
                        getline(cin, msgSubject[totalMessages]);

                        cout << "Enter Message: ";
                        getline(cin, msgText[totalMessages]);

                        if (msgSender[totalMessages] == "" || msgText[totalMessages] == "") {
                            cout << "Error: Name and message cannot be empty." << endl;
                        } else {
                            totalMessages = totalMessages + 1;
                            cout << "\nThank you! Your message has been recorded (Total messages: "
                                 << totalMessages << ")." << endl;
                        }
                    }
                }
            }

            // OPTION 7: EXIT PROGRAM
            else if (choice == 7) {
                cout << "\nThank you for using NUTECH Campus Companion. Goodbye!" << endl;
            }

            // INVALID MENU OPTION
            else {
                cout << "\nPlease choose a valid option between 1 and 7." << endl;
            }
        }
    }

    return 0;
}
