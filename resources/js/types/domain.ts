export type Role = 'student' | 'coordinator' | 'admin';
export type ActivityStatus = 'pending' | 'approved' | 'rejected';
export type EnrollmentStatus = 'pending' | 'approved' | 'rejected';
export type CategoryColor =
    | 'cyan'
    | 'yellow'
    | 'magenta'
    | 'green'
    | 'violet'
    | 'orange';

export type CategoryProgress = {
    id: number;
    name: string;
    description: string | null;
    color: CategoryColor;
    maxHours: number | null;
    approved: number;
    pending: number;
    counted: number;
    excess: number;
    remainingCapacity: number | null;
};

export type StudentProgress = {
    required: number;
    counted: number;
    remaining: number;
    percent: number;
    completed: boolean;
    categories: CategoryProgress[];
};

export type ValidationImpact = {
    hours: number;
    wouldCount: number;
    wouldExceed: number;
};

export type ActivityItem = {
    id: number;
    title: string;
    hours: number;
    status: ActivityStatus;
    statusLabel: string;
    categoryId: number;
    rejectionReason: string | null;
    unseen: boolean;
    submittedAt: string;
    reviewedAt: string | null;
    proof: { url: string; name: string; mime: string; isImage: boolean };
};

export type Badges = { unseenDecisions: number; pendingReviews: number };

export type SharedEnrollment = {
    status: EnrollmentStatus;
    course: string;
} | null;

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};
