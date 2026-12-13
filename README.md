# NUTECH Campus Companion

**Programming Fundamentals (1st Semester) Project — BS Data Science**  
**National University of Technology (NUTECH), Islamabad**

---

## 1. Technologies Used (Beginner Level)

- **Basic HTML5**: Semantic page layout, headings, paragraphs, images, links, lists, tables, and forms (`index.html`, `pages/*.html`).
- **Basic CSS3**: Simple selectors, single dark-navy color theme (`#142B4F`, `#FFFFFF`, `#F4F7FB`), margin, padding, borders, flexbox where needed, basic hover effects, and simple responsive rules (`style.css`).
- **Simple C++**: Console program (`cpp/main.cpp`) using ONLY:
  - Variables and basic input/output (`cin`, `cout`, `getline`)
  - `if`, `else if`, `else` statements
  - `do-while` and `for` loops
  - One-dimensional (1D) arrays

No React, Next.js, TypeScript, JavaScript, Tailwind CSS, Bootstrap, SQL, classes, structs, pointers, vectors, or file handling are used.

---

## 2. Folder Structure

```text
nutech-campus-companion/
├── index.html               # Home page
├── style.css                # Beginner CSS3 stylesheet
├── pages/
│   ├── lost-found.html      # Lost & Found forms, cards, and table
│   ├── scholarships.html    # Scholarship cards and table
│   ├── societies.html       # Societies cards, table, and form
│   ├── team.html            # 6 BS Data Science team members
│   └── contact.html         # Contact form and C++ run instructions
├── images/                  # Campus and society photos
├── cpp/
│   └── main.cpp             # Simple 1st-semester C++ console program
└── README.md                # Project documentation
```

---

## 3. How to Run

### Website (HTML5 + CSS3)
1. Open `index.html` in any web browser (or right-click `index.html` in VS Code and choose **Open with Live Server**).
2. Navigate between **Home**, **Lost & Found**, **Scholarships**, **Societies**, **Our Team**, and **Contact Us**.

### C++ Program
1. Compile `cpp/main.cpp`:
   ```bash
   g++ cpp/main.cpp -o campus_companion
   ```
2. Run the program:
   - Windows: `campus_companion.exe`
   - Linux / macOS: `./campus_companion`

---

## 4. Team Members (BS Data Science — 1st Semester)

1. Muhammad Hanzala
2. Maisam Abbas Baig
3. Hassan Rehman
4. Ahmed Raza
5. Abdur Rehman
6. Muhammad Taha Mirza
