
export enum UserRole {
  Student = 'student',
  Teacher = 'teacher',
  Parent = 'parent',
  Admin = 'admin',
}

export enum IDCardRequestStatus {
  Draft = 'Draft',
  Step1_StaffReview = 'Step 1: Preliminary Review',
  Step2_HODApproval = 'Step 2: HOD Approval',
  Step3_CCApproval = 'Step 3: CC Approval',
  Approved = 'Approved',
  Rejected = 'Rejected'
}

export interface IDCardSignature {
  roleName: string;
  signedBy: string;
  timestamp: number;
  comments?: string;
}

export interface IDCardRequest {
  id: string;
  studentId: string;
  status: IDCardRequestStatus;
  signatures: IDCardSignature[];
  formData: {
    dob: string;
    bloodGroup: string;
    contact: string;
    address: string;
    photoUrl: string;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  mobile?: string;
  registeredPhotoUrl: string;
  childId?: string; // For parents
  enableScanOnLogin?: boolean;
  profilePictureUrl?: string; // Added for profile image
  isCoordinator?: boolean; // For teachers who manage clubs
  isHOD?: boolean; // Added for ID workflow
  isStaffReviewer?: boolean; // Added for ID workflow
  lastActive?: number; // Timestamp for monitoring
  totalMinutesActive?: number; // Total time in minutes spent on platform
}

export interface AttendanceRecord {
  date: string; // e.g., '2023-10-27'
  subject: string;
  teacherName: string;
  timestamp: string; // e.g., '09:05 AM'
  status: 'Present' | 'Absent' | 'Late';
}

export interface DailyPlanItem {
    day: string;
    focus_topic: string;
    learning_activity: string;
    practice_task: string;
    estimated_time: string;
}

export interface LearningPath {
    overall_summary: string;
    daily_plan: DailyPlanItem[];
}

export enum AssignmentStatus {
  Graded = 'Graded',
  Submitted = 'Submitted',
  Pending = 'Pending',
  Late = 'Late',
  InProgress = 'In Progress',
  NotStarted = 'Not Started',
}

export interface Assignment {
  id: string;
  title: string;
  dueDate: string;
  submittedDate?: string;
  status: AssignmentStatus;
  score?: number;
  maxScore: number;
  notes?: string;
}

export interface SubjectProgress {
  subjectName: string;
  overallGrade: string;
  teacherFeedback: string;
  assignments: Assignment[];
  syllabusCompletion: number; // Percentage (0-100)
}

export interface Skill {
  id: string;
  name: string;
  category: 'Technical' | 'Soft Skill' | 'Certification' | 'Project';
  dateAcquired: string; // 'YYYY-MM-DD'
  description?: string;
  documentUrl?: string; // Data URL for certificate PDF/image
}

export interface StudentTask {
  id: string;
  teacherId: string;
  teacherName: string;
  studentId: string; // Can be a specific ID or "all"
  title: string;
  description: string;
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  createdAt: number;
}

export interface FeeRecord {
  id: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  status: 'Paid' | 'Pending' | 'Partial';
  category: string;
  description?: string;
  updatedAt: number;
}

export interface Complaint {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  issueType: 'Academic' | 'Fees' | 'General';
  description: string;
  status: 'Pending' | 'Resolved';
  createdAt: number;
  teacherComment?: string;
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  department: string;
  academicYear: string;
  admissionStatus: 'Confirmed' | 'Pending';
  attendance: AttendanceRecord[];
  learningPath: LearningPath | null;
  isAccessBlocked: boolean;
  behaviourStatus: 'Good' | 'Needs Improvement';
  blockReason: 'Low Attendance' | 'Behaviour Issue' | 'Attendance & Behaviour' | null;
  progress: SubjectProgress[]; // Added progress tracking
  temporaryAccessExpires?: number; // Timestamp for manual override
  profilePictureUrl?: string; // Added for profile image
  points: number; // For participation in events
  skills: Skill[]; // For tracking achievements
  idCardRequest?: IDCardRequest; // Link to the approval workflow
  feeRecords: FeeRecord[];
  teacherRemarks: string[];
  complaints: Complaint[];
}

export interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  data: string;
  liked?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  image?: string;
  attachments?: ChatAttachment[];
  feedback?: 'like' | 'dislike';
  isPinned?: boolean;
  correction?: string; // AI suggested query correction
  timestamp: number;
}

export interface PerformancePrediction {
  predicted_performance: string;
  confidence_score: string;
  rationale: string;
  preparation_advice: string;
  practice_advice: string;
  hard_work_analysis: string;
  attendance_impact: string;
}

export interface ProgressInsight {
    strengths: string[];
    areas_for_improvement: string[];
    actionable_advice: string;
}

export interface ActivitySuggestion {
  title: string;
  description: string;
  category: 'Online Course' | 'Workshop' | 'Competition' | 'Project Idea' | 'Reading';
  rationale: string;
}

export interface FileNode {
    id: string;
    name: string;
    type: 'file';
    parentId: string | null;
    dataUrl: string;
    fileType: string;
    uploadStatus?: 'pending' | 'success' | 'failed';
    progress?: number;
}
export interface FolderNode {
    id:string;
    name: string;
    type: 'folder';
    parentId: string | null;
}
export type FileSystemNode = FileNode | FolderNode;

export interface SharedLink {
  id: string;
  title: string;
  url: string;
  description?: string;
  createdBy: string; // teacher's user id
}

export interface LeaveApplication {
  id: string;
  studentId: string;
  studentName: string;
  studentRollNumber: string;
  startDate: string; // 'YYYY-MM-DD'
  endDate: string;   // 'YYYY-MM-DD'
  reason: string;
  documentUrl?: string; // Data URL for the uploaded file
  status: 'Pending' | 'Approved' | 'Rejected';
  teacherComment?: string;
  applicationDate: string; // ISO string of submission date
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
}

export interface Exam {
  id:string;
  title: string;
  subject: string;
  durationMinutes: number;
  createdBy: string; // teacher's user id
  questions: Question[];
}

export interface ExamSubmission {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  answers: { [questionId: string]: string }; // questionId: selectedAnswer
  submittedAt: number; // timestamp
  score: number; // percentage
  status: 'Completed' | 'Blocked';
  violationCount: number;
}

export interface LiveClass {
  id: string;
  topic: string;
  subject: string;
  scheduledTime: number; // timestamp
  durationMinutes: number;
  meetLink: string;
  recordingUrl?: string;
  teacherId: string; // user.id of the teacher who created it
  teacherName: string;
  status: 'Scheduled' | 'Live' | 'Completed';
}

export interface ParentMeeting {
  id: string;
  topic: string;
  studentId: string;
  studentName: string;
  scheduledTime: number;
  durationMinutes: number;
  meetLink: string;
  status: 'Scheduled' | 'Live' | 'Completed';
}

export interface Club {
  id: string;
  name: string;
  description: string;
  coordinatorId: string; // teacher's user id
}

export interface Event {
  id: string;
  title: string;
  description: string;
  clubId: string;
  date: number; // timestamp
  location: string;
  points: number;
  /** Added optional properties to support rich event display and management */
  imageUrl?: string;
  organizerName?: string;
  organizerId?: string;
  externalLink?: string;
}

export interface EventRegistration {
  eventId: string;
  studentId: string;
  registeredAt: number; // timestamp
  /** Added studentName to store the identity of the student at registration time */
  studentName?: string;
}

export interface Notification {
  id: string;
  userId: string; // The user this notification is for
  message: string;
  type: 'attendance' | 'assignment' | 'event' | 'system' | 'task';
  isRead: boolean;
  createdAt: number; // timestamp
  link?: string; // Optional link to navigate to (e.g., #events)
}

export interface SyncAction {
  id: string;
  type: 'ADD_STUDENT' | 'UPDATE_FEE' | 'MARK_ATTENDANCE' | 'UPDATE_STATUS';
  payload: any;
  timestamp: number;
}

export interface AppFeedback {
  id: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  category: string; // 'general', 'feature', 'bug'
  comment: string;
  timestamp: number;
}

export interface AdminTask {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  createdAt: number;
}

export interface AdminMeeting {
  id: string;
  title: string;
  agenda: string;
  timestamp: number;
  participants: string[];
}
