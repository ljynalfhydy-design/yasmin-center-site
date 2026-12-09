export type UserRole = 'parent' | 'staff' | 'admin';

export type ScreenId =
  | 'splash'
  | 'role-select'
  | 'login'
  | 'signup'
  | 'home'
  | 'children'
  | 'attendance'
  | 'programs'
  | 'activities'
  | 'schedule'
  | 'notifications'
  | 'account'
  | 'program-register'
  | 'payment'
  | 'pricing'
  | 'announcements'
  | 'parent-messages'
  | 'ai-assistant'
  | 'staff-home'
  | 'staff-attendance'
  | 'staff-messages'
  | 'staff-evaluations'
  | 'staff-activities'
  | 'staff-ai'
  | 'staff-profile'
  | 'admin-home'
  | 'admin-payments'
  | 'admin-attendance'
  | 'admin-children'
  | 'admin-staff'
  | 'admin-reports'
  | 'admin-announcements'
  | 'admin-ai';

export type ProgramStage = 'حضانة' | 'روضة' | 'تمهيدي';

export interface PendingProgramRegistration {
  stage: ProgramStage;
  programTitle: string;
  childName: string;
}

export interface PendingChildInput {
  name: string;
  ageText: string;
  stage: ProgramStage;
  avatar: AvatarKey;
  bloodType?: string;
  allergies: string;
  notes: string;
}

export interface PendingPaymentOrder {
  stage: ProgramStage;
  attendancePlan: 'morning' | 'full';
  startDate: string;
  children: PendingChildInput[];
  subtotal: number;
  discount: number;
  totalAmount: number;
}

export type AttendanceStatus = 'present' | 'absent' | 'excused' | 'pickup_notified';

export type AvatarKey = 'girl_braids' | 'boy_curls' | 'twins' | 'girl_bun' | 'boy_cap';

export type ParentAvatarKey =
  | 'parent_woman'
  | 'parent_hijab'
  | 'parent_man'
  | 'parent_glasses';

export interface ParentProfile {
  name: string;
  phone: string;
  email: string;
  relation: string;
  emergencyPhone: string;
  avatar?: ParentAvatarKey;
  customAvatarUrl?: string;
}

export type EnrollmentStatus = 'active' | 'withdrawal_pending' | 'withdrawn';

export interface ChildProfile {
  id: string;
  name: string;
  ageText: string;
  stage: ProgramStage;
  classroom: string;
  teacherName: string;
  avatar: AvatarKey;
  bloodType?: string;
  allergies: string;
  notes: string;
  attendanceStatus: AttendanceStatus;
  checkInTime: string;
  checkOutTime?: string;
  parentId?: string;
  parentName?: string;
  parentPhone?: string;
  assignedStaffId?: string;
  enrollmentStatus?: EnrollmentStatus;
  withdrawalDate?: string;
  withdrawalReason?: string;
  withdrawalRequestedAt?: string;
}

export interface AttendanceDayRecord {
  id: string;
  childId: string;
  dateLabel: string;
  dayName: string;
  dayNumber: string;
  status: AttendanceStatus;
  checkIn?: string;
  checkOut?: string;
  note?: string;
}

export interface EducationalProgram {
  id: string;
  stage: ProgramStage;
  title: string;
  ageRange: string;
  hours: string;
  ratio: string;
  description: string;
  pillars: string[];
  imageUrl: string;
  seatsAvailable: number;
}

export interface ActivityItem {
  id: string;
  title: string;
  category: 'يومي' | 'مناسبة';
  dateLabel: string;
  timeLabel: string;
  location: string;
  targetStage: string;
  description: string;
  imageUrl?: string;
  registeredChildIds: string[];
}

export interface ScheduleItem {
  id: string;
  time: string;
  period: 'صباحي' | 'ظهيرة' | 'مسائي';
  type: 'برنامج' | 'وجبة' | 'نشاط' | 'راحة';
  stage: 'الكل' | ProgramStage;
  title: string;
  description: string;
  mealItems?: string[];
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: 'حضور وغياب' | 'أخبار المركز';
  timeLabel: string;
  isRead: boolean;
  childName?: string;
}

export interface CenterMessage {
  id: string;
  subject: string;
  body: string;
  sentAt: string;
  reply?: string;
}

export interface NotificationSettings {
  attendanceAlerts: boolean;
  activityReminders: boolean;
  dailyScheduleSummary: boolean;
}

export type SubscriptionCycle = 'شهري' | 'فصلي' | 'سنوي';

export interface StagePricingPlan {
  stage: ProgramStage;
  title: string;
  ageRange: string;
  iconSrc: string;
  registrationFee: number;
  plans: Record<
    SubscriptionCycle,
    {
      morning: number;
      full: number;
      durationLabel: string;
      savingsText?: string;
    }
  >;
  highlights: string[];
}

export interface SeasonalOffer {
  id: string;
  title: string;
  badge: string;
  description: string;
  validUntil: string;
}

export type AnnouncementCategory =
  | 'إعلانات المركز'
  | 'مواعيد التسجيل'
  | 'العروض والخصومات'
  | 'المناسبات والفعاليات'
  | 'أخبار المركز'
  | 'تعليق الدراسة والدوام';

export interface AnnouncementItem {
  id: string;
  title: string;
  category: AnnouncementCategory;
  dateLabel: string;
  summary: string;
  details: string;
  isUrgent?: boolean;
  actionScreen?: ScreenId;
  actionLabel?: string;
}

export interface StaffPermissions {
  attendance: boolean;
  messaging: boolean;
  reports: boolean;
  announcements: boolean;
}

export interface StaffProfile {
  id: string;
  name: string;
  jobTitle: string;
  employeeId: string;
  jobEmail: string;
  classroom: string;
  stage: ProgramStage;
  avatar: 'parent_woman' | 'parent_man';
  passwordHash?: string;
  createdByAdmin: string;
  permissions?: StaffPermissions;
}

export type FeePaymentStatus = 'paid' | 'partial' | 'overdue';

export interface ChildFeeRecord {
  id: string;
  childId: string;
  childName: string;
  parentName: string;
  stage: ProgramStage;
  planLabel: string;
  totalFee: number;
  paidAmount: number;
  status: FeePaymentStatus;
  dueDate: string;
  lastPaymentDate?: string;
  paymentMethod?: string;
}

export type NoteCategory =
  | 'تقرير يومي'
  | 'ملاحظة سلوكية'
  | 'متابعة صحية وغذائية'
  | 'إنجاز تعليمي'
  | 'تنبيه للطفل';

export type SkillRating = 'ممتاز' | 'جيد جدًا' | 'جيد' | 'يحتاج إلى متابعة';

export interface WeeklyEvaluation {
  id: string;
  childId: string;
  childName: string;
  stage: ProgramStage;
  staffId: string;
  staffName: string;
  weekLabel: string;
  createdAt: string;
  skills: {
    language: SkillRating;
    math: SkillRating;
    social: SkillRating;
    participation: SkillRating;
    interaction: SkillRating;
    creativity: SkillRating;
  };
  overallLevel: SkillRating;
  notesAndRecommendations: string;
}

export interface ActivitySuggestion {
  id: string;
  title: string;
  category: 'تعليمي' | 'ترفيهي';
  targetStage: ProgramStage | 'جميع المراحل';
  description: string;
  suggestedByStaffId: string;
  suggestedByStaffName: string;
  createdAt: string;
  status: 'pending' | 'approved';
}

export interface ThreadMessage {
  id: string;
  senderRole: UserRole;
  senderName: string;
  text: string;
  timeLabel: string;
}

export interface StaffParentThread {
  id: string;
  childId: string;
  childName: string;
  staffId: string;
  staffName: string;
  staffJobTitle: string;
  parentId: string;
  parentName: string;
  category: NoteCategory;
  subject: string;
  messages: ThreadMessage[];
  unreadByParent: boolean;
  unreadByStaff: boolean;
  updatedAt: string;
}

export type AdminAiTaskId =
  | 'admin_attendance_analysis'
  | 'admin_payments_summary'
  | 'admin_staff_distribution'
  | 'admin_smart_report'
  | 'admin_schedule_suggest'
  | 'admin_announcement_draft'
  | 'admin_qa';

export type StaffAiTaskId =
  | 'staff_activity_suggest'
  | 'staff_eval_summary'
  | 'staff_note_draft'
  | 'staff_child_summary'
  | 'staff_weekly_plan'
  | 'staff_reply_draft'
  | 'staff_skill_ideas';

export type ParentAiTaskId =
  | 'parent_center_qa'
  | 'parent_child_summary'
  | 'parent_weekly_report'
  | 'parent_home_activities'
  | 'parent_eval_explain'
  | 'parent_smart_alerts'
  | 'parent_message_draft';

export type AiTaskId = AdminAiTaskId | StaffAiTaskId | ParentAiTaskId;

export interface AiAssistResponse {
  title: string;
  summary: string;
  bullets: string[];
  draftTitle?: string;
  draftBody?: string;
  cautionNote: string;
}

export interface AiDraftTransfer {
  target: 'admin-announcement' | 'staff-note' | 'staff-evaluation' | 'staff-activity' | 'parent-message';
  childId?: string;
  title: string;
  body: string;
}
