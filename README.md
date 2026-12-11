# NUTECH Campus Companion

**Centralized Student Portal for National University of Technology (NUTECH), Islamabad**  
Developed by **BS Data Science — 1st Semester** students using **HTML5**, **CSS3**, and **C++ (`<fstream>`)** only.

---

## 1. Technology Stack (Strict Scope)

This project intentionally uses **zero JavaScript, zero React/Node.js, and zero SQL databases**:

- **HTML5**: Semantic page layout, native form validation (`required`, `minlength`, `type="email"`, `type="date"`), and inline SVG icons.
- **CSS3**: Responsive Flexbox & CSS Grid layouts, custom color tokens, transitions, and a zero-JavaScript mobile navigation drawer.
- **C++17**: Modular backend logic using `struct`, arrays, loops, `if/else`, `switch`, functions, `<fstream>` permanent `.txt` file persistence, plus a built-in HTTP/CGI server (`PORT` default `3000`) and interactive terminal menu (`--cli`).

---

## 2. Project Folder Structure

```text
nutech-campus-companion/
├── index.html                  # Homepage (Hero, Live C++ Stats, Notice Board)
├── style.css                   # Responsive CSS3 Design System
├── pages/
│   ├── lost-found.html         # Lost & Found reporting forms + Search/Filter
│   ├── scholarships.html       # Scholarship directory + Category/Keyword filter
│   ├── societies.html          # IEEE, Sports, Media & Literary societies + Join form
│   ├── team.html               # 6 BS Data Science (1st Semester) team cards
│   └── contact.html            # Project overview + Contact inquiry form
├── images/
│   ├── nutech-campus.jpg       # Campus hero image
│   ├── campus-library.jpg      # Library showcase image
│   └── campus-ieee.jpg         # Student society showcase image
├── cpp/
│   ├── campus_companion.h      # Shared structs, constants, function prototypes
│   ├── main.cpp                # HTTP/CGI server, template markers & CLI main menu
│   ├── lost_found.cpp          # Lost & Found file read/write & HTML card generator
│   ├── scholarships.cpp        # Scholarship directory loader & search/filter
│   ├── societies.cpp           # Society registrations, counts & contact saver
│   └── data/
│       ├── lost_found.txt      # Pipe-delimited Lost & Found records
│       ├── scholarships.txt    # Editable Scholarship programs directory
│       ├── societies.txt       # Student society registration records
│       └── contact.txt         # Submitted contact form messages
└── README.md
```

---

## 3. How Frontend HTML5 Communicates with C++

1. **Dynamic Page Injection (`GET`)**:  
   When the browser requests `/index.html`, `/pages/lost-found.html`, `/pages/scholarships.html`, `/pages/societies.html`, or `/pages/contact.html`, the C++ server (`cpp/main.cpp`) reads the `.txt` data files via `<fstream>`, generates HTML blocks (live counts, filtered cards, recent notices, registration table), and injects them at comment markers such as `<!--CPP_STATS-->` and `<!--CPP_LOST_FOUND_LIST-->`.
2. **Form Submissions (`POST`)**:  
   HTML5 forms submit standard URL-encoded data directly to C++ routes:
   - `/cgi-bin/lost_found` → validates inputs, sanitizes delimiters, appends a new line to `cpp/data/lost_found.txt`, and redirects back with a confirmation banner.
   - `/cgi-bin/societies` → appends student interest registration to `cpp/data/societies.txt`.
   - `/cgi-bin/contact` → appends inquiry messages to `cpp/data/contact.txt`.
3. **Search & Filtering (`GET`)**:  
   Filter forms append query parameters (e.g., `?search=calculator&category=Electronics&type=Lost`) handled directly in C++ without any client-side JavaScript.

---

## 4. Compiling & Running in VS Code / Terminal

### Prerequisites
- **Linux / macOS**: `g++` (GCC 9+ or Clang)
- **Windows**: MinGW-w64 (`g++` installed and added to `PATH`), or WSL Ubuntu. *(Note: the socket HTTP server in `cpp/main.cpp` uses POSIX sockets `<sys/socket.h>`; on Windows run inside WSL/Linux or compile CLI mode directly.)*

### Step 1: Open in VS Code
1. Open the project folder in **Visual Studio Code**.
2. Open the integrated terminal (`Ctrl + \`` or `Terminal -> New Terminal`).

### Step 2: Compile the C++ Application
```bash
g++ -std=c++17 -Wall -Wextra cpp/main.cpp cpp/lost_found.cpp cpp/scholarships.cpp cpp/societies.cpp -o cpp/campus_companion
```

### Step 3A: Run the Web Portal Server (HTML5 + CSS3 + C++)
```bash
./cpp/campus_companion
```
Then open your browser and visit:
```text
http://localhost:3000
```

### Step 3B: Run the C++ Terminal CLI Mode
You can also interact with Lost & Found, Scholarships, and Societies directly in the terminal using the built-in `switch`-case menu:
```bash
./cpp/campus_companion --cli
```

---

## 5. Updating Data & Team Photos

- **Scholarships**: Edit `cpp/data/scholarships.txt` using the pipe (`|`) format:  
  `ID|Title|Category|Provider|Description|Eligibility|Documents|Instructions|VerifiedURL`
- **Team Member Photos**: Add portrait images inside `images/` and replace the `<div class="team-photo-slot">...</div>` inside `pages/team.html` with `<img src="/images/member.jpg" alt="Member Name">`.

---

## 6. Project Team (BS Data Science — 1st Semester, NUTECH Islamabad)

1. Muhammad Hanzala
2. Maisam Abbas Baig
3. Hassan Rehman
4. Ahmed Raza
5. Abdur Rehman
6. Muhammad Taha Mirza
