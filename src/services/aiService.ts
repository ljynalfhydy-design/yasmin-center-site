import {
  ActivityItem,
  ActivitySuggestion,
  AiAssistResponse,
  AiTaskId,
  AnnouncementItem,
  AppNotification,
  AttendanceDayRecord,
  ChildFeeRecord,
  ChildProfile,
  ParentProfile,
  SeasonalOffer,
  StaffParentThread,
  StaffProfile,
  UserRole,
  WeeklyEvaluation,
} from '../types';
import {
  DAILY_SCHEDULE,
  EDUCATIONAL_PROGRAMS,
  STAGE_PRICING_PLANS,
} from '../data/centerData';

interface BuildContextParams {
  role: UserRole;
  selectedChildId?: string;
  parent: ParentProfile;
  activeStaff: StaffProfile | null;
  childrenList: ChildProfile[];
  allCenterChildren: ChildProfile[];
  staffDirectory: StaffProfile[];
  feeRecords: ChildFeeRecord[];
  attendanceRecords: AttendanceDayRecord[];
  activities: ActivityItem[];
  activitySuggestions: ActivitySuggestion[];
  announcements: AnnouncementItem[];
  seasonalOffers: SeasonalOffer[];
  notifications: AppNotification[];
  roleEvaluations: WeeklyEvaluation[];
  roleThreads: StaffParentThread[];
}

export function buildScopedAiContext(params: BuildContextParams): Record<string, unknown> {
  const {
    role,
    selectedChildId,
    parent,
    activeStaff,
    childrenList,
    allCenterChildren,
    staffDirectory,
    feeRecords,
    attendanceRecords,
    activities,
    activitySuggestions,
    announcements,
    seasonalOffers,
    notifications,
    roleEvaluations,
    roleThreads,
  } = params;

  if (role === 'admin') {
    return {
      directorName: 'أ. نورة المنصور',
      children: allCenterChildren.map((c) => ({
        id: c.id,
        name: c.name,
        stage: c.stage,
        classroom: c.classroom,
        teacherName: c.teacherName,
        attendanceStatus: c.attendanceStatus,
        enrollmentStatus: c.enrollmentStatus || 'active',
        withdrawalDate: c.withdrawalDate,
      })),
      staff: staffDirectory.map((s) => ({
        id: s.id,
        name: s.name,
        jobTitle: s.jobTitle,
        stage: s.stage,
        classroom: s.classroom,
        assignedCount: allCenterChildren.filter(
          (c) => c.assignedStaffId === s.id && c.enrollmentStatus !== 'withdrawn'
        ).length,
      })),
      feeRecords: feeRecords.map((f) => ({
        childName: f.childName,
        stage: f.stage,
        planLabel: f.planLabel,
        totalFee: f.totalFee,
        paidAmount: f.paidAmount,
        remaining: Math.max(0, f.totalFee - f.paidAmount),
        status: f.status,
        dueDate: f.dueDate,
      })),
      attendanceRecords: attendanceRecords.slice(0, 20),
      activities: activities.map((a) => ({
        title: a.title,
        category: a.category,
        dateLabel: a.dateLabel,
        timeLabel: a.timeLabel,
        targetStage: a.targetStage,
        participantsCount: a.registeredChildIds.length,
      })),
      activitySuggestions: activitySuggestions.map((s) => ({
        title: s.title,
        category: s.category,
        targetStage: s.targetStage,
        status: s.status,
        suggestedByStaffName: s.suggestedByStaffName,
      })),
      announcements: announcements.map((a) => ({
        title: a.title,
        category: a.category,
        dateLabel: a.dateLabel,
        summary: a.summary,
      })),
      seasonalOffers,
      weeklyEvaluations: roleEvaluations.slice(0, 10),
    };
  }

  if (role === 'staff') {
    // Strictly ONLY assigned children, no pricing, no payments, no other staff
    const assignedIds = new Set(childrenList.map((c) => c.id));
    const selectedChild =
      childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0] ?? null;

    return {
      staffProfile: activeStaff
        ? {
            name: activeStaff.name,
            jobTitle: activeStaff.jobTitle,
            classroom: activeStaff.classroom,
            stage: activeStaff.stage,
          }
        : null,
      assignedChildren: childrenList.map((c) => ({
        id: c.id,
        name: c.name,
        ageText: c.ageText,
        stage: c.stage,
        attendanceStatus: c.attendanceStatus,
        enrollmentStatus: c.enrollmentStatus || 'active',
        withdrawalDate: c.withdrawalDate,
        allergies: c.allergies,
        notes: c.notes,
      })),
      selectedChild: selectedChild
        ? {
            id: selectedChild.id,
            name: selectedChild.name,
            ageText: selectedChild.ageText,
            stage: selectedChild.stage,
            attendanceStatus: selectedChild.attendanceStatus,
            enrollmentStatus: selectedChild.enrollmentStatus || 'active',
            allergies: selectedChild.allergies,
            notes: selectedChild.notes,
          }
        : null,
      attendanceRecords: attendanceRecords.filter((r) => assignedIds.has(r.childId)).slice(0, 15),
      activities: activities.map((a) => ({
        title: a.title,
        category: a.category,
        dateLabel: a.dateLabel,
        timeLabel: a.timeLabel,
        targetStage: a.targetStage,
        joinedAssignedNames: childrenList
          .filter((c) => a.registeredChildIds.includes(c.id))
          .map((c) => c.name),
      })),
      weeklyEvaluations: roleEvaluations,
      threads: roleThreads.map((t) => ({
        childName: t.childName,
        category: t.category,
        subject: t.subject,
        lastMessage: t.messages[t.messages.length - 1]?.text,
      })),
    };
  }

  // Parent strictly sees ONLY own children + public center info
  const ownIds = new Set(childrenList.map((c) => c.id));
  const selectedChild =
    childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0] ?? null;

  return {
    parentName: parent.name,
    ownChildren: childrenList.map((c) => ({
      id: c.id,
      name: c.name,
      ageText: c.ageText,
      stage: c.stage,
      classroom: c.classroom,
      teacherName: c.teacherName,
      attendanceStatus: c.attendanceStatus,
      enrollmentStatus: c.enrollmentStatus || 'active',
      withdrawalDate: c.withdrawalDate,
      allergies: c.allergies,
      notes: c.notes,
    })),
    selectedChild: selectedChild
      ? {
          id: selectedChild.id,
          name: selectedChild.name,
          ageText: selectedChild.ageText,
          stage: selectedChild.stage,
          classroom: selectedChild.classroom,
          teacherName: selectedChild.teacherName,
          attendanceStatus: selectedChild.attendanceStatus,
          enrollmentStatus: selectedChild.enrollmentStatus || 'active',
          notes: selectedChild.notes,
        }
      : null,
    attendanceRecords: attendanceRecords.filter((r) => ownIds.has(r.childId)).slice(0, 15),
    weeklyEvaluations: roleEvaluations,
    activities: activities.map((a) => ({
      title: a.title,
      category: a.category,
      dateLabel: a.dateLabel,
      timeLabel: a.timeLabel,
      targetStage: a.targetStage,
      joinedChildNames: childrenList
        .filter((c) => a.registeredChildIds.includes(c.id))
        .map((c) => c.name),
    })),
    notifications: notifications.slice(0, 8).map((n) => ({
      title: n.title,
      body: n.body,
      category: n.category,
      timeLabel: n.timeLabel,
    })),
    announcements: announcements.slice(0, 6).map((a) => ({
      title: a.title,
      category: a.category,
      dateLabel: a.dateLabel,
      summary: a.summary,
    })),
    pricingSummary: STAGE_PRICING_PLANS.map((p) => ({
      stage: p.stage,
      ageRange: p.ageRange,
      registrationFee: p.registrationFee,
      monthlyMorning: p.plans['شهري'].morning,
      monthlyFull: p.plans['شهري'].full,
      termMorning: p.plans['فصلي'].morning,
      yearlyMorning: p.plans['سنوي'].morning,
    })),
    seasonalOffers,
    scheduleSummary: DAILY_SCHEDULE.map((s) => ({
      time: s.time,
      period: s.period,
      title: s.title,
      stage: s.stage,
    })),
    programsSummary: EDUCATIONAL_PROGRAMS.map((p) => ({
      stage: p.stage,
      title: p.title,
      ageRange: p.ageRange,
      hours: p.hours,
      ratio: p.ratio,
    })),
    threads: roleThreads.slice(0, 5).map((t) => ({
      childName: t.childName,
      staffName: t.staffName,
      subject: t.subject,
      lastMessage: t.messages[t.messages.length - 1]?.text,
    })),
  };
}

export async function requestAiAssist(payload: {
  role: UserRole;
  taskId: AiTaskId;
  prompt: string;
  context: Record<string, unknown>;
}): Promise<AiAssistResponse> {
  const response = await fetch('/api/ai/assist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const errorMsg =
      data && typeof data.error === 'string'
        ? data.error
        : 'تعذر الاتصال بخدمة المساعد الذكي حالياً.';
    throw new Error(errorMsg);
  }

  return data as AiAssistResponse;
}
