// backend/utils/subjectHelper.js

// Static map for common courses
export const SUBJECT_MAP = {
  MCA: {
    1: [
      "Programming in C",
      "Mathematics – I",
      "Computer Organization",
      "IT Fundamentals",
    ],
    2: ["Data Structures", "DBMS", "OOP using Java", "Discrete Mathematics"],
    3: [
      "Operating Systems",
      "Computer Networks",
      "Software Engineering",
      "Web Technologies",
    ],
    4: [
      "Cloud Computing",
      "AI & Machine Learning Basics",
      "Advanced DBMS",
      "Data Mining",
    ],
  },
  BCA: {
    1: ["Fundamentals of IT", "Programming in C", "Basic Mathematics"],
    2: ["Data Structures", "DBMS", "Digital Electronics"],
  },
  "B.Tech (CSE)": {
    1: ["Programming in C", "Engineering Mathematics I", "Basic Electronics"],
    2: ["Data Structures", "Discrete Mathematics", "OOP using C++/Java"],
  },
  "B.Sc (CS)": {
    1: ["Computer Fundamentals", "Programming in C", "Basic Mathematics"],
    2: ["Data Structures", "DBMS", "Operating Systems"],
  },
};

// Custom course ke liye dynamic subjects
const buildSubjectsForCustomCourse = (courseName, semester) => {
  const cleanCourse = (courseName || "Your Course").trim();
  const semLabel = semester ? `Sem ${semester}` : "";

  return [
    `${cleanCourse} Fundamentals ${semLabel}`.trim(),
    `Programming & Data Structures (${cleanCourse})`,
    `Database Systems for ${cleanCourse}`,
    `Operating Systems & Networking Basics`,
    `Projects / Practicals in ${cleanCourse}`,
  ];
};

// Public helper – profile / quiz dono yahi use karein
export const buildSubjectsFromCourse = (course, semester) => {
  const rawCourse = (course || "MCA").trim();
  const sem = Number(semester) || 1;

  if (SUBJECT_MAP[rawCourse] && SUBJECT_MAP[rawCourse][sem]) {
    return SUBJECT_MAP[rawCourse][sem];
  }

  return buildSubjectsForCustomCourse(rawCourse, sem);
};
