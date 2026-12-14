import { School, Department } from './types';

export const TEZPUR_UNIVERSITY_SCHOOLS: School[] = [
  {
    id: 'school-engineering',
    name: 'School of Engineering',
    code: 'SOE',
  },
  {
    id: 'school-sciences',
    name: 'School of Sciences',
    code: 'SOS',
  },
  {
    id: 'school-humanities',
    name: 'School of Humanities and Social Sciences',
    code: 'SHSS',
  },
  {
    id: 'school-management',
    name: 'School of Management Sciences',
    code: 'SOMS',
  },
];

export const TEZPUR_UNIVERSITY_DEPARTMENTS: Department[] = [
  // School of Engineering
  {
    id: 'dept-cse',
    name: 'Computer Science and Engineering',
    code: 'CSE',
    schoolId: 'school-engineering',
    schoolName: 'School of Engineering',
    degreesOffered: ['B.Tech CSE', 'M.Tech CSE', 'M.Tech IT', 'MCA', 'Ph.D.'],
  },
  {
    id: 'dept-ece',
    name: 'Electronics and Communication Engineering',
    code: 'ECE',
    schoolId: 'school-engineering',
    schoolName: 'School of Engineering',
    degreesOffered: ['B.Tech ECE', 'M.Tech ELDT', 'M.Tech Bioelectronics', 'Ph.D.'],
  },
  {
    id: 'dept-me',
    name: 'Mechanical Engineering',
    code: 'ME',
    schoolId: 'school-engineering',
    schoolName: 'School of Engineering',
    degreesOffered: ['B.Tech ME', 'M.Tech Mechanical', 'Ph.D.'],
  },
  {
    id: 'dept-ce',
    name: 'Civil Engineering',
    code: 'CE',
    schoolId: 'school-engineering',
    schoolName: 'School of Engineering',
    degreesOffered: ['B.Tech CE', 'M.Tech Civil', 'Ph.D.'],
  },
  {
    id: 'dept-ee',
    name: 'Electrical Engineering',
    code: 'EE',
    schoolId: 'school-engineering',
    schoolName: 'School of Engineering',
    degreesOffered: ['B.Tech EE', 'M.Tech EE', 'Ph.D.'],
  },
  {
    id: 'dept-fet',
    name: 'Food Engineering and Technology',
    code: 'FET',
    schoolId: 'school-engineering',
    schoolName: 'School of Engineering',
    degreesOffered: ['B.Tech FET', 'M.Tech FET', 'Ph.D.'],
  },
  {
    id: 'dept-energy',
    name: 'Energy',
    code: 'ENE',
    schoolId: 'school-engineering',
    schoolName: 'School of Engineering',
    degreesOffered: ['M.Tech Energy Technology', 'Ph.D.'],
  },
  {
    id: 'dept-applied-sciences',
    name: 'Applied Sciences',
    code: 'AS',
    schoolId: 'school-engineering',
    schoolName: 'School of Engineering',
    degreesOffered: ['Integrated Foundation Courses', 'Ph.D.'],
  },
  {
    id: 'dept-design',
    name: 'Design',
    code: 'DES',
    schoolId: 'school-engineering',
    schoolName: 'School of Engineering',
    degreesOffered: ['B.Des', 'M.Des', 'Ph.D.'],
  },
  {
    id: 'dept-vocational',
    name: 'Vocational Studies and Skill Development',
    code: 'VSSD',
    schoolId: 'school-engineering',
    schoolName: 'School of Engineering',
    degreesOffered: ['B.Voc', 'Skill Diplomas'],
  },

  // School of Sciences
  {
    id: 'dept-chemical',
    name: 'Chemical Sciences',
    code: 'CS',
    schoolId: 'school-sciences',
    schoolName: 'School of Sciences',
    degreesOffered: ['Integrated M.Sc.', 'M.Sc. Chemistry', 'Ph.D.'],
  },
  {
    id: 'dept-physics',
    name: 'Physics',
    code: 'PHY',
    schoolId: 'school-sciences',
    schoolName: 'School of Sciences',
    degreesOffered: ['Integrated M.Sc.', 'M.Sc. Physics', 'M.Tech Nanoscience', 'Ph.D.'],
  },
  {
    id: 'dept-mathematical',
    name: 'Mathematical Sciences',
    code: 'MATH',
    schoolId: 'school-sciences',
    schoolName: 'School of Sciences',
    degreesOffered: ['Integrated M.Sc.', 'M.A./M.Sc. Mathematics', 'Ph.D.'],
  },
  {
    id: 'dept-mbbt',
    name: 'Molecular Biology and Biotechnology',
    code: 'MBBT',
    schoolId: 'school-sciences',
    schoolName: 'School of Sciences',
    degreesOffered: ['M.Sc. Molecular Biology', 'Ph.D.'],
  },
  {
    id: 'dept-env-sci',
    name: 'Environmental Science',
    code: 'EVS',
    schoolId: 'school-sciences',
    schoolName: 'School of Sciences',
    degreesOffered: ['M.Sc. Environmental Science', 'Ph.D.'],
  },

  // School of Humanities and Social Sciences
  {
    id: 'dept-english',
    name: 'English',
    code: 'ENG',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['M.A. English', 'Integrated M.A.', 'Ph.D.'],
  },
  {
    id: 'dept-foreign-lang',
    name: 'Foreign Languages',
    code: 'FL',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['Certificate / Diploma', 'M.A.', 'Ph.D.'],
  },
  {
    id: 'dept-cultural',
    name: 'Cultural Studies',
    code: 'CUL',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['M.A. Cultural Studies', 'Ph.D.'],
  },
  {
    id: 'dept-mcj',
    name: 'Mass Communication and Journalism',
    code: 'MCJ',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['M.A. MCJ', 'Ph.D.'],
  },
  {
    id: 'dept-sociology',
    name: 'Sociology',
    code: 'SOC',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['M.A. Sociology', 'Ph.D.'],
  },
  {
    id: 'dept-assamese',
    name: 'Assamese',
    code: 'ASM',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['M.A. Assamese', 'Ph.D.'],
  },
  {
    id: 'dept-hindi',
    name: 'Hindi',
    code: 'HND',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['M.A. Hindi', 'Ph.D.'],
  },
  {
    id: 'dept-education',
    name: 'Education',
    code: 'EDU',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['B.Ed.', 'M.A. Education', 'Ph.D.'],
  },
  {
    id: 'dept-social-work',
    name: 'Social Work',
    code: 'SW',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['Master of Social Work (MSW)', 'Ph.D.'],
  },
  {
    id: 'dept-llt',
    name: 'Linguistics and Language Technology',
    code: 'LLT',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['M.A. Linguistics', 'Ph.D.'],
  },
  {
    id: 'dept-law',
    name: 'Law',
    code: 'LAW',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['LL.M.', 'Ph.D.'],
  },
  {
    id: 'dept-cws',
    name: "Chandraprabha Saikiani Centre for Women's Studies",
    code: 'CWS',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['Postgraduate Diploma', 'Ph.D.'],
  },
  {
    id: 'dept-cel',
    name: 'Centre for Endangered Languages',
    code: 'CEL',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['Specialized Research', 'Ph.D.'],
  },
  {
    id: 'dept-cid',
    name: 'Centre for Inclusive Development',
    code: 'CID',
    schoolId: 'school-humanities',
    schoolName: 'School of Humanities and Social Sciences',
    degreesOffered: ['Diploma & Research Programs'],
  },

  // School of Management Sciences
  {
    id: 'dept-business-admin',
    name: 'Business Administration',
    code: 'BA',
    schoolId: 'school-management',
    schoolName: 'School of Management Sciences',
    degreesOffered: ['MBA (Full Time)', 'MBA (Executive)', 'Ph.D.'],
  },
  {
    id: 'dept-commerce',
    name: 'Commerce',
    code: 'COM',
    schoolId: 'school-management',
    schoolName: 'School of Management Sciences',
    degreesOffered: ['Integrated M.Com.', 'M.Com.', 'Ph.D.'],
  },
  {
    id: 'dept-disaster-mgmt',
    name: 'Centre for Disaster Management',
    code: 'CDM',
    schoolId: 'school-management',
    schoolName: 'School of Management Sciences',
    degreesOffered: ['Diploma in Disaster Management', 'Ph.D.'],
  },
];

export const getDepartmentById = (id: string): Department | undefined => {
  return TEZPUR_UNIVERSITY_DEPARTMENTS.find((d) => d.id === id);
};

export const getDepartmentsBySchool = (schoolId: string): Department[] => {
  return TEZPUR_UNIVERSITY_DEPARTMENTS.filter((d) => d.schoolId === schoolId);
};

