# NUTECH Campus Companion

**A First-Semester University Project — National University of Technology (NUTECH), Islamabad**  
Developed by **BS Data Science (1st Semester)** students using **HTML5**, **CSS3**, and **C++** only.

---

## 1. Simple Technologies Used

- **HTML5**: Basic semantic tags (`<header>`, `<main>`, `<section>`, `<article>`, `<form>`, `<footer>`) with built-in field validation (`required`, `minlength`, `type="email"`, `type="date"`).
- **CSS3**: Beginner-friendly CSS variables (`--navy`, `--royal-blue`, `--cyan`, `--orange`), Flexbox, CSS Grid, rounded cards, simple hover effects, and smooth CSS transitions.
- **C++17**: Basic programming concepts taught in 1st semester:
  - `struct` (`LostFoundItem`, `Scholarship`, `SocietyRegistration`)
  - Arrays & `for`/`while` loops
  - `if/else` & `switch` statements
  - Modular functions across `.cpp` files
  - `<fstream>` (`ifstream` and `ofstream`) to store permanent records in `.txt` files

**Strictly Excluded**: No React, no JavaScript, no Bootstrap, no Tailwind, no Python, no PHP, no Node.js, and no SQL databases.

---

## 2. Project File Structure

```text
nutech-campus-companion/
├── index.html                  # Home page ("Your Campus. Your Community.")
├── style.css                   # Commented CSS3 stylesheet (Navy, Royal Blue, Cyan, Orange)
├── pages/
│   ├── lost-found.html         # Lost & Found reporting forms + Search/Filter
│   ├── scholarships.html       # Scholarship information cards + Filter
│   ├── societies.html          # IEEE, Sports, Media & Literary cards + Registration form
│   ├── team.html               # 6 BS Data Science (1st Semester) member cards
│   └── contact.html            # Project overview + Contact form
├── images/                     # Campus & society photos
├── cpp/
│   ├── campus_companion.h      # Shared structs, constants & function declarations
│   ├── main.cpp                # HTTP/CGI server, HTML template injection & CLI menu
│   ├── lost_found.cpp          # Lost & Found file read/write & card rendering
│   ├── scholarships.cpp        # Scholarship directory loader & search/filter
│   ├── societies.cpp           # Society registrations, counts & contact form saver
│   └── data/
│       ├── lost_found.txt      # Saved Lost & Found records
│       ├── scholarships.txt    # Editable Scholarship entries
│       ├── societies.txt       # Saved Society registrations
│       └── contact.txt         # Saved Contact messages
└── README.md
```

---

## 3. How HTML5 Connects to C++ (Easy to Explain in Viva)

1. **Dynamic HTML Markers (`GET`)**:  
   When you open a page (for example `/index.html` or `/pages/lost-found.html`), C++ reads the HTML file, reads the `.txt` records using `std::ifstream`, builds HTML cards/tables, and replaces comment placeholders like `<!--CPP_STATS-->` and `<!--CPP_LOST_FOUND_LIST-->`.
2. **Saving Form Data (`POST`)**:  
   When a student submits a form (`action="/cgi-bin/lost_found"`, `/cgi-bin/societies`, or `/cgi-bin/contact`), C++ reads the submitted text, validates required fields, appends a new line to the `.txt` file using `std::ofstream(..., std::ios::app)`, and redirects back with a confirmation banner.
3. **Filtering Records (`GET`)**:  
   Search bars send URL query parameters (such as `?search=calculator&category=Electronics`) that C++ filters inside a `for` loop without needing any JavaScript.

---

## 4. How to Compile & Run in VS Code

### Step 1: Compile with `g++`
Open the VS Code terminal (`Ctrl + \``) inside the project folder and run:
```bash
g++ -std=c++17 -Wall -Wextra cpp/main.cpp cpp/lost_found.cpp cpp/scholarships.cpp cpp/societies.cpp -o cpp/campus_companion
```

### Step 2: Run the Website Server
```bash
./cpp/campus_companion
```
Open your browser and go to:
```text
http://localhost:3000
```

### Step 3: Optional Terminal CLI Mode
To test the menu-driven `switch`-case C++ program directly in the terminal:
```bash
./cpp/campus_companion --cli
```

---

## 5. Project Team (BS Data Science — 1st Semester, NUTECH Islamabad)

1. Muhammad Hanzala
2. Maisam Abbas Baig
3. Hassan Rehman
4. Ahmed Raza
5. Abdur Rehman
6. Muhammad Taha Mirza
