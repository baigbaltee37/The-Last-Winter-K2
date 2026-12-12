# NUTECH Campus Companion

**Programming Fundamentals (1st Semester) Project — BS Data Science**  
**National University of Technology (NUTECH), Islamabad**

---

## 1. Allowed Technologies Used

- **HTML5**: Page structure, navigation links, cards, tables, and input forms (`index.html`, `pages/*.html`).
- **CSS3**: Single-color university theme (Dark Navy Blue `#142B4F`, White `#FFFFFF`, Very Light Blue `#F4F7FB`), Flexbox, Grid, simple hover effects, and responsive layout (`style.css`).
- **Basic C++**: Console program (`cpp/main.cpp`) using ONLY:
  - Variables and `cin` / `cout`
  - `if`, `else if`, `else` conditions
  - `for` and `while` loops
  - One-dimensional (1D) arrays

No JavaScript, Python, PHP, SQL, React, Bootstrap, Tailwind, structs, functions (other than `main`), classes, pointers, file handling, vectors, templates, or socket/HTTP code are used in the project.

---

## 2. Project Structure

```text
nutech-campus-companion/
├── index.html               # Home page
├── style.css                # Beginner-friendly CSS3 stylesheet
├── pages/
│   ├── lost-found.html      # Lost & Found reporting forms + sample records
│   ├── scholarships.html    # Scholarship information cards
│   ├── societies.html       # Societies cards, registration form & table
│   ├── team.html            # About Our Team (6 BS Data Science members)
│   └── contact.html         # Project info & Contact Us form
├── images/                  # Campus and society images
├── cpp/
│   └── main.cpp             # Beginner C++ console program (arrays, loops, if/else)
└── README.md                # Project guide and VS Code instructions
```

---

## 3. How to Run in VS Code

### A. Run the HTML5 & CSS3 Website
1. Open the project folder in **VS Code**.
2. Install the **Live Server** extension in VS Code (or double-click `index.html` to open it in your browser).
3. Right-click `index.html` and choose **Open with Live Server**.
4. Browse **Home**, **Lost & Found**, **Scholarships**, **Societies**, **Our Team**, and **Contact Us**.

### B. Compile and Run the Basic C++ Console Program
1. Open the terminal in VS Code (`Ctrl + \``).
2. Compile `cpp/main.cpp`:
   ```bash
   g++ cpp/main.cpp -o campus_companion
   ```
3. Run the program:
   - On Windows:
     ```bash
     campus_companion.exe
     ```
   - On Linux / macOS:
     ```bash
     ./campus_companion
     ```

---

## 4. Team Members (BS Data Science — 1st Semester)

1. Muhammad Hanzala
2. Maisam Abbas Baig
3. Hassan Rehman
4. Ahmed Raza
5. Abdur Rehman
6. Muhammad Taha Mirza
