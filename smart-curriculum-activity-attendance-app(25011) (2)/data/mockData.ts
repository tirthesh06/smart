import { User, UserRole, Student, AssignmentStatus, Exam, LiveClass, Club, Event, Notification } from '../types';

export const MOCK_USERS: User[] = [
  {
    id: 'user-1',
    name: 'Founder Admin',
    email: 'admin@gmail.com',
    role: UserRole.Teacher,
    password: 'password',
    registeredPhotoUrl: 'https://ui-avatars.com/api/?name=Admin&background=4f46e5&color=fff',
    enableScanOnLogin: true,
    isCoordinator: true, 
    isStaffReviewer: true,
  },
  {
    id: 'user-2',
    name: 'Sainath',
    email: 'sainath@gmail.com',
    role: UserRole.Student,
    password: 'password',
    registeredPhotoUrl: 'https://ui-avatars.com/api/?name=Sainath&background=10b981&color=fff',
    enableScanOnLogin: true,
  },
  {
    id: 'user-3',
    name: 'Parent Demo',
    email: 'parent@gmail.com',
    role: UserRole.Parent,
    password: 'password',
    childId: 'user-2',
    registeredPhotoUrl: 'https://ui-avatars.com/api/?name=Parent&background=f59e0b&color=fff',
    enableScanOnLogin: true,
  }
];

export const MOCK_STUDENTS: Student[] = [
  {
    id: 'user-2',
    name: 'Sainath',
    rollNumber: 'S2026-01',
    department: 'CS',
    academicYear: '2nd Year (2024-25)',
    admissionStatus: 'Confirmed',
    profilePictureUrl: 'https://ui-avatars.com/api/?name=Sainath&background=10b981&color=fff',
    points: 100,
    attendance: [
        { date: '2024-03-01', subject: 'Data Structures', teacherName: 'Prof. Sharma', timestamp: '09:05 AM', status: 'Present' },
        { date: '2024-03-01', subject: 'Algorithms', teacherName: 'Prof. Gupta', timestamp: '11:15 AM', status: 'Present' },
        { date: '2024-03-02', subject: 'Data Structures', teacherName: 'Prof. Sharma', timestamp: '09:10 AM', status: 'Present' },
        { date: '2024-03-02', subject: 'Computer Graphics', teacherName: 'Prof. Verma', timestamp: '02:00 PM', status: 'Absent' }
    ],
    learningPath: null,
    isAccessBlocked: false,
    behaviourStatus: 'Good',
    blockReason: null,
    progress: [
        { subjectName: 'Data Structures', overallGrade: 'A', teacherFeedback: 'Excellent logical skills.', syllabusCompletion: 85, assignments: [] },
        { subjectName: 'Algorithms', overallGrade: 'B+', teacherFeedback: 'Good understanding of complexities.', syllabusCompletion: 70, assignments: [] }
    ],
    skills: [],
    feeRecords: [
        { id: 'f1', category: 'Tuition Fee', amount: 55000, paidAmount: 55000, dueDate: '2024-01-15', status: 'Paid', updatedAt: Date.now() },
        { id: 'f2', category: 'Library Fee', amount: 2000, paidAmount: 2000, dueDate: '2024-02-10', status: 'Paid', updatedAt: Date.now() },
        { id: 'f3', category: 'Exam Fee', amount: 3500, paidAmount: 0, dueDate: '2024-04-30', status: 'Pending', updatedAt: Date.now() }
    ],
    teacherRemarks: [
        "Regular in class and shows great interest in coding challenges.",
        "Participated well in the annual tech fest."
    ],
    // Added complaints property to resolve TypeScript error (line 37)
    complaints: []
  },
];

export const MOCK_EXAMS: Exam[] = [];
export const MOCK_LIVE_CLASSES: LiveClass[] = [];
export const MOCK_CLUBS: Club[] = [];
export const MOCK_EVENTS: Event[] = [];
export const MOCK_NOTIFICATIONS: Notification[] = [];