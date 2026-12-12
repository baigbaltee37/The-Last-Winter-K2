// ============================================================================
// NUTECH CAMPUS COMPANION — PROTOTYPE SAMPLE DATASET
// Clearly marked sample data for demonstration (no live NUTECH backend link)
// ============================================================================

export const SAMPLE_LOST_FOUND = [
  {
    id: 'LF-101',
    type: 'Lost',
    itemName: 'Casio fx-991EX Scientific Calculator',
    category: 'Electronics',
    location: 'Academic Block A · Room 204',
    date: '2026-12-08',
    studentName: 'Hamza Tariq',
    contact: 'hamza.tariq@student.nutech.edu.pk (Sample)',
    description: 'Black Casio ClassWiz calculator inside a grey zip pouch with a blue NUTECH sticker on the lid.',
    image: '/images/hero-campus.jpg',
    resolved: false
  },
  {
    id: 'LF-102',
    type: 'Found',
    itemName: 'NUTECH Undergraduate Student ID Card',
    category: 'ID Cards',
    location: 'Central Library · Main Staircase',
    date: '2026-12-09',
    studentName: 'Ayesha Siddiqui',
    contact: 'Student Affairs Desk · Sample Demo',
    description: 'Found an undergraduate computing student ID card in a navy lanyard sleeve near the library entrance.',
    image: '/images/campus-library.jpg',
    resolved: false
  },
  {
    id: 'LF-103',
    type: 'Lost',
    itemName: 'HP 65W USB-C Laptop Charger',
    category: 'Electronics',
    location: 'Computer Lab 2 · Block B',
    date: '2026-12-10',
    studentName: 'Usman Farooq',
    contact: 'usman.farooq@student.nutech.edu.pk (Sample)',
    description: 'Black laptop power adapter with two-pin extension cord left plugged beneath the third-row workstation.',
    image: '/images/campus-ieee.jpg',
    resolved: false
  },
  {
    id: 'LF-104',
    type: 'Found',
    itemName: 'Blue Spiral Calculus & Linear Algebra Notebook',
    category: 'Books',
    location: 'Main Cafeteria · Counter Table 4',
    date: '2026-12-10',
    studentName: 'Zainab Noor',
    contact: 'zainab.noor@student.nutech.edu.pk (Sample)',
    description: 'Handwritten Calculus and Linear Algebra lecture notes with graph sheets tucked inside the front cover.',
    image: '/images/campus-library.jpg',
    resolved: false
  },
  {
    id: 'LF-105',
    type: 'Lost',
    itemName: 'Matte Navy Stainless Steel Thermal Flask',
    category: 'Accessories',
    location: 'Engineering Workshop · Gate 2',
    date: '2026-12-11',
    studentName: 'Salman Khalid',
    contact: 'salman.khalid@student.nutech.edu.pk (Sample)',
    description: '500ml insulated water bottle with a brushed steel cap left outside after the morning workshop lab.',
    image: '/images/nutech-campus.jpg',
    resolved: false
  },
  {
    id: 'LF-106',
    type: 'Found',
    itemName: 'Logitech M185 Wireless Mouse',
    category: 'Electronics',
    location: 'Academic Block B · Lab 1',
    date: '2026-12-11',
    studentName: 'Bilal Ahmed',
    contact: 'bilal.ahmed@student.nutech.edu.pk (Sample)',
    description: 'Black wireless mouse with USB receiver stored inside the battery compartment, found near the podium.',
    image: '/images/campus-ieee.jpg',
    resolved: false
  }
];

export const SAMPLE_SCHOLARSHIPS = [
  {
    id: 'SCH-01',
    title: 'NUTECH Merit & Need-Based Financial Assistance',
    category: 'University Assistance',
    provider: 'NUTECH Financial Aid Office (Sample Info)',
    coverage: 'Up to 100% Tuition Waiver',
    deadline: 'Sample Cycle · Fall / Spring Intake',
    shortDesc: 'Institutional merit scholarships and need-based tuition fee assistance for enrolled NUTECH undergraduate students.',
    eligibility: 'Currently enrolled undergraduate student at NUTECH meeting semester GPA standing or verified financial need criteria.',
    documents: [
      'Completed University Financial Aid Application Form',
      'Latest Semester Grade Sheet / Admission Merit Record',
      'Parent or Guardian Monthly Income Certificate',
      'Recent Utility Bills & Copy of Student ID / CNIC'
    ],
    applicationSteps: 'Collect or submit the financial assistance dossier through the NUTECH Student Affairs & Financial Aid Office after checking active semester circulars on nutech.edu.pk.'
  },
  {
    id: 'SCH-02',
    title: 'HEC Need-Based Scholarship Program',
    category: 'Need-Based',
    provider: 'Higher Education Commission (Sample Info)',
    coverage: 'Tuition + Monthly Stipend Support',
    deadline: 'Sample Cycle · Annual University Allocation',
    shortDesc: 'National financial assistance supporting talented Pakistani undergraduate students from low-income households.',
    eligibility: 'Pakistani national enrolled in an eligible full-time undergraduate degree program with verified financial need.',
    documents: [
      'HEC Need-Based Application Dossier',
      'Applicant CNIC / B-Form & Guardian CNIC',
      'Verified Income Affidavit & Salary Slip',
      'Past 3 Months Electricity & Gas Bills + Fee Challan'
    ],
    applicationSteps: 'Submit required documentation to the designated university Financial Aid focal person whenever HEC announces allocations for the academic year.'
  },
  {
    id: 'SCH-03',
    title: 'PEEF Undergraduate Merit & Need Scholarship',
    category: 'Merit-Based',
    provider: 'Punjab Educational Endowment Fund (Sample Info)',
    coverage: 'Annual Tuition & Living Stipend',
    deadline: 'Sample Cycle · Post-Admission Verification',
    shortDesc: 'Merit-cum-need scholarship supporting high-achieving Punjab-domiciled students in engineering and computing.',
    eligibility: 'Punjab domicile, top HSSC/Intermediate board score, admission in an accredited university, and household income within PEEF limits.',
    documents: [
      'Punjab Domicile Certificate',
      'Matric & HSSC Official Result Cards',
      'University Bonafide Enrollment Verification',
      'Family Income Affidavit & Bank Account IBAN'
    ],
    applicationSteps: 'Apply via the university scholarship focal office or official PEEF verification portal once merit quota announcements open.'
  },
  {
    id: 'SCH-04',
    title: 'Honhaar & Government Undergraduate Scholarships',
    category: 'Government',
    provider: 'Federal & Provincial Education Programs (Sample Info)',
    coverage: 'Full / Partial Tuition Grant',
    deadline: 'Sample Cycle · Official Government Window',
    shortDesc: 'Public-sector merit and talent grants aimed at empowering undergraduate students in Data Science, AI, and Engineering.',
    eligibility: 'Undergraduate student meeting domicile, recent board/university GPA thresholds, and enrollment status rules.',
    documents: [
      'CNIC & Verified Domicile',
      'Academic Transcripts (Matric / FSc / Current GPA)',
      'Official University Enrollment Certificate',
      'Guardian Income & Household Declaration'
    ],
    applicationSteps: 'Monitor official government education portals and university notice boards for active application windows and online document upload.'
  }
];

export const SAMPLE_SOCIETIES = [
  {
    id: 'SOC-IEEE',
    name: 'IEEE Society',
    tagline: 'Computing, Robotics & Innovation',
    image: '/images/society-ieee.jpg',
    membersCount: 142,
    meetingSchedule: 'Wednesdays · 2:30 PM · Block B Seminar Hall',
    description: 'Empowers NUTECH students with hands-on C++, Python, Data Science, embedded electronics, and hackathon mentorship.',
    activities: [
      'Weekly Data Science & Competitive Coding Circles',
      'Robotics Prototyping & Hardware Lab Demos',
      'Inter-University Tech Symposiums & Hackathons'
    ],
    benefit: 'Build portfolio-grade technical projects and collaborate with senior engineering mentors.'
  },
  {
    id: 'SOC-SPORTS',
    name: 'Sports Society',
    tagline: 'Athletics, Fitness & Team Spirit',
    image: '/images/society-sports.jpg',
    membersCount: 186,
    meetingSchedule: 'Tuesdays & Fridays · 4:00 PM · Main Campus Grounds',
    description: 'Coordinates inter-departmental leagues, annual NUTECH Sports Gala tournaments, and student team tryouts.',
    activities: [
      'Inter-Departmental Futsal, Cricket & Volleyball Leagues',
      'Badminton, Table Tennis & Athletics Championships',
      'Annual NUTECH Sports Gala & Fitness Sessions'
    ],
    benefit: 'Develop teamwork, stay active on campus, and represent your department in university leagues.'
  },
  {
    id: 'SOC-MEDIA',
    name: 'Media Society',
    tagline: 'Photography, Film & Digital Design',
    image: '/images/society-media.jpg',
    membersCount: 98,
    meetingSchedule: 'Thursdays · 3:00 PM · Student Media Studio',
    description: 'Captures campus life through event photography, documentary videography, motion graphics, and visual design.',
    activities: [
      'Official Event Photography & Aftermovie Production',
      'UI/Graphic Design & Campus Newsletter Visuals',
      'Camera Lighting & Video Editing Workshops'
    ],
    benefit: 'Master creative production workflows and build a real-world campus visual portfolio.'
  },
  {
    id: 'SOC-LITERARY',
    name: 'Literary Society',
    tagline: 'Debates, Writing & Public Speaking',
    image: '/images/society-literary.jpg',
    membersCount: 114,
    meetingSchedule: 'Mondays · 2:00 PM · Central Auditorium',
    description: 'Cultivates parliamentary debating, persuasive public speaking, bilingual creative writing, and campus publications.',
    activities: [
      'All-Pakistan Parliamentary Debates & Declamation',
      'Campus Magazine Essays, Poetry & Editorial Reviews',
      'Presentation Confidence & Communication Labs'
    ],
    benefit: 'Gain poise on stage and sharpen critical communication skills for academic and career success.'
  }
];

export const SAMPLE_ANNOUNCEMENTS = [
  {
    id: 'ANN-1',
    tag: 'Prototype Notice',
    date: 'Dec 12, 2026',
    title: 'Fall Semester Lost & Found Collection Drive',
    detail: 'Sample notice: Unclaimed ID cards and calculators from Block A and Block B labs are cataloged at the Student Affairs Desk.'
  },
  {
    id: 'ANN-2',
    tag: 'Scholarships',
    date: 'Dec 10, 2026',
    title: 'Need-Based Financial Aid Document Checklist Updated',
    detail: 'Sample notice: Review the updated guardian income and utility bill verification checklist in the Scholarships module below.'
  },
  {
    id: 'ANN-3',
    tag: 'Societies',
    date: 'Dec 08, 2026',
    title: 'IEEE & Literary Society Orientation Sessions',
    detail: 'Sample notice: First-semester BS Data Science students can register interest directly through the Societies directory.'
  }
];

export const INITIAL_ACTIVITIES = [
  {
    id: 'ACT-1',
    category: 'Lost & Found',
    text: 'Bilal Ahmed logged a Found Wireless Mouse in Academic Block B · Lab 1.',
    time: 'Today · Sample'
  },
  {
    id: 'ACT-2',
    category: 'Societies',
    text: 'IEEE Society opened registrations for the Winter C++ & Data Science Bootcamp.',
    time: 'Yesterday · Sample'
  },
  {
    id: 'ACT-3',
    category: 'Scholarships',
    text: 'PEEF & HEC Undergraduate guidance cards updated for prototype preview.',
    time: '2 days ago · Sample'
  }
];

export const TEAM_MEMBERS = [
  { name: 'Muhammad Hanzala', initials: 'MH', role: 'BS Data Science · 1st Semester' },
  { name: 'Maisam Abbas Baig', initials: 'MB', role: 'BS Data Science · 1st Semester' },
  { name: 'Hassan Rehman', initials: 'HR', role: 'BS Data Science · 1st Semester' },
  { name: 'Ahmed Raza', initials: 'AR', role: 'BS Data Science · 1st Semester' },
  { name: 'Abdur Rehman', initials: 'AR', role: 'BS Data Science · 1st Semester' },
  { name: 'Muhammad Taha Mirza', initials: 'MT', role: 'BS Data Science · 1st Semester' }
];
