// NUTECH Campus Companion - Programming Fundamentals Console Program
// BS Data Science (1st Semester), NUTECH Islamabad
// Allowed concepts only: variables, cin/cout, if/else, switch, for/while/do-while, 1D arrays.

#include <iostream>
#include <string>

using namespace std;

int main() {
    // 1D arrays for Lost and Found sample records (maximum 20 items)
    int maxItems = 20;
    string itemType[20];
    string itemName[20];
    string itemCategory[20];
    string itemLocation[20];
    string studentName[20];
    string contactInfo[20];
    int itemCount = 4;

    // Initial sample Lost and Found items
    itemType[0] = "Lost";
    itemName[0] = "Casio Scientific Calculator";
    itemCategory[0] = "Electronics";
    itemLocation[0] = "Block A - Room 204";
    studentName[0] = "Hamza Tariq";
    contactInfo[0] = "Sample Contact 1";

    itemType[1] = "Found";
    itemName[1] = "Student ID Card";
    itemCategory[1] = "ID Card";
    itemLocation[1] = "Central Library";
    studentName[1] = "Ayesha Siddiqui";
    contactInfo[1] = "Student Affairs Desk";

    itemType[2] = "Lost";
    itemName[2] = "Laptop Charger";
    itemCategory[2] = "Electronics";
    itemLocation[2] = "Computer Lab 2";
    studentName[2] = "Usman Farooq";
    contactInfo[2] = "Sample Contact 2";

    itemType[3] = "Found";
    itemName[3] = "Calculus Notebook";
    itemCategory[3] = "Books";
    itemLocation[3] = "Main Cafeteria";
    studentName[3] = "Zainab Noor";
    contactInfo[3] = "Sample Contact 3";

    // 1D arrays for Scholarships information (sample summary)
    string scholarshipNames[4] = {
        "NUTECH Merit & Need-Based Financial Assistance",
        "HEC Need-Based Scholarship",
        "PEEF Scholarship",
        "Government Undergraduate Scholarships"
    };
    string scholarshipSources[4] = {
        "https://nutech.edu.pk",
        "https://scholarship.hec.gov.pk",
        "https://www.peef.org.pk",
        "https://honhaarscholarship.punjabhec.gov.pk"
    };

    // 1D arrays for Societies information
    string societyNames[4] = {
        "IEEE Society",
        "Sports Society",
        "Media Society",
        "Literary Society"
    };
    string societyInfo[4] = {
        "Coding workshops, robotics, and technical talks",
        "Cricket, futsal, badminton, and sports events",
        "Photography, videography, and graphic design",
        "Debates, creative writing, and public speaking"
    };

    // 1D array for Our Team members
    string teamMembers[6] = {
        "Muhammad Hanzala",
        "Maisam Abbas Baig",
        "Hassan Rehman",
        "Ahmed Raza",
        "Abdur Rehman",
        "Muhammad Taha Mirza"
    };

    // Main menu variable
    int choice = 0;

    // do-while loop runs the menu at least once until user selects 7 (Exit)
    do {
        cout << "\n==========================================" << endl;
        cout << "        NUTECH CAMPUS COMPANION" << endl;
        cout << "    BS Data Science - 1st Semester" << endl;
        cout << "==========================================" << endl;
        cout << "1. View Lost & Found Items" << endl;
        cout << "2. Report a Lost or Found Item" << endl;
        cout << "3. Filter Lost & Found by Status" << endl;
        cout << "4. View Scholarships" << endl;
        cout << "5. View Student Societies" << endl;
        cout << "6. View Team & Contact Info" << endl;
        cout << "7. Exit" << endl;
        cout << "Enter your choice (1-7): ";
        cin >> choice;

        // while loop handles invalid non-numeric input
        while (cin.fail()) {
            cin.clear();
            cin.ignore(1000, '\n');
            cout << "Invalid input. Please enter a number (1-7): ";
            cin >> choice;
        }
        cin.ignore(1000, '\n');

        // switch statement handles each menu choice
        switch (choice) {
            case 1: {
                int lostCount = 0;
                int foundCount = 0;
                cout << "\n--- Lost & Found Items (Sample Data) ---" << endl;

                // for loop displays all stored items
                for (int i = 0; i < itemCount; i++) {
                    if (itemType[i] == "Lost") {
                        lostCount = lostCount + 1;
                    } else {
                        foundCount = foundCount + 1;
                    }

                    cout << "\nItem " << (i + 1) << " [" << itemType[i] << "]" << endl;
                    cout << "  Name     : " << itemName[i] << endl;
                    cout << "  Category : " << itemCategory[i] << endl;
                    cout << "  Location : " << itemLocation[i] << endl;
                    cout << "  Student  : " << studentName[i] << endl;
                    cout << "  Contact  : " << contactInfo[i] << endl;
                }
                cout << "\nTotal Lost: " << lostCount << " | Total Found: " << foundCount << endl;
                break;
            }

            case 2: {
                if (itemCount >= maxItems) {
                    cout << "\nArray is full. Cannot add more items." << endl;
                } else {
                    int typeChoice = 0;
                    cout << "\n--- Report Lost or Found Item ---" << endl;
                    cout << "Enter 1 for Lost, 2 for Found: ";
                    cin >> typeChoice;

                    // while loop checks that typeChoice is either 1 or 2
                    while (cin.fail() || (typeChoice != 1 && typeChoice != 2)) {
                        cin.clear();
                        cin.ignore(1000, '\n');
                        cout << "Please enter 1 for Lost or 2 for Found: ";
                        cin >> typeChoice;
                    }
                    cin.ignore(1000, '\n');

                    if (typeChoice == 1) {
                        itemType[itemCount] = "Lost";
                    } else {
                        itemType[itemCount] = "Found";
                    }

                    cout << "Item Name: ";
                    getline(cin, itemName[itemCount]);

                    cout << "Category (Electronics / ID Card / Books / Other): ";
                    getline(cin, itemCategory[itemCount]);

                    cout << "Campus Location: ";
                    getline(cin, itemLocation[itemCount]);

                    cout << "Student Name: ";
                    getline(cin, studentName[itemCount]);

                    cout << "Contact Details: ";
                    getline(cin, contactInfo[itemCount]);

                    if (itemName[itemCount] == "" || studentName[itemCount] == "") {
                        cout << "\nError: Item name and student name cannot be empty." << endl;
                    } else {
                        itemCount = itemCount + 1;
                        cout << "\nItem recorded in C++ memory (Total: " << itemCount << ")." << endl;
                        cout << "Note: This console program runs separately from the HTML website." << endl;
                    }
                }
                break;
            }

            case 3: {
                int filterChoice = 0;
                int matches = 0;
                cout << "\n--- Filter by Status ---" << endl;
                cout << "1. Show Only Lost Items" << endl;
                cout << "2. Show Only Found Items" << endl;
                cout << "Choose option (1-2): ";
                cin >> filterChoice;
                cin.ignore(1000, '\n');

                if (filterChoice == 1) {
                    for (int i = 0; i < itemCount; i++) {
                        if (itemType[i] == "Lost") {
                            matches = matches + 1;
                            cout << "- " << itemName[i] << " (" << itemCategory[i]
                                 << ") - " << itemLocation[i] << endl;
                        }
                    }
                } else if (filterChoice == 2) {
                    for (int i = 0; i < itemCount; i++) {
                        if (itemType[i] == "Found") {
                            matches = matches + 1;
                            cout << "- " << itemName[i] << " (" << itemCategory[i]
                                 << ") - " << itemLocation[i] << endl;
                        }
                    }
                } else {
                    cout << "Invalid filter option." << endl;
                }

                if (matches == 0 && (filterChoice == 1 || filterChoice == 2)) {
                    cout << "No matching items found." << endl;
                }
                break;
            }

            case 4: {
                cout << "\n--- Scholarships (Sample Summary) ---" << endl;
                cout << "Always verify official deadlines on the portals below." << endl;

                for (int i = 0; i < 4; i++) {
                    cout << "\n" << (i + 1) << ". " << scholarshipNames[i] << endl;
                    cout << "   Official Site: " << scholarshipSources[i] << endl;
                }
                break;
            }

            case 5: {
                cout << "\n--- Student Societies ---" << endl;

                for (int i = 0; i < 4; i++) {
                    cout << "\n" << (i + 1) << ". " << societyNames[i] << endl;
                    cout << "   Focus: " << societyInfo[i] << endl;
                }
                break;
            }

            case 6: {
                cout << "\n--- Our Team (BS Data Science - 1st Semester) ---" << endl;

                for (int i = 0; i < 6; i++) {
                    cout << (i + 1) << ". " << teamMembers[i] << endl;
                }

                cout << "\n--- Official NUTECH Contact ---" << endl;
                cout << "Address : Karnal Sher Khan Shaheed Road (IJP Road), Sector I-12, Islamabad" << endl;
                cout << "Phone   : +92 51 5476809" << endl;
                cout << "Email   : info@nutech.edu.pk" << endl;
                cout << "Website : https://nutech.edu.pk" << endl;
                break;
            }

            case 7:
                cout << "\nThank you for using NUTECH Campus Companion. Goodbye!" << endl;
                break;

            default:
                cout << "\nInvalid choice. Please enter a number between 1 and 7." << endl;
                break;
        }
    } while (choice != 7);

    return 0;
}
