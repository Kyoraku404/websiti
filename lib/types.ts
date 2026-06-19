export type Role = "STUDENT" | "REVIEWER" | "ADMIN" | "SUPER_ADMIN";
export type UserStatus = "ACTIVE" | "SUSPENDED" | "BANNED";
export type ProjectStatus = "LOCKED" | "UNLOCKED" | "IN_PROGRESS" | "SUBMITTED" | "PASSED" | "FAILED";
export type SubmissionStatus = "PENDING" | "IN_REVIEW" | "PASSED" | "FAILED" | "NEEDS_CHANGES";

export interface UserProfile {
  uid: string; email: string; username: string; fullName: string; avatarUrl?: string;
  role: Role; status: UserStatus; xp: number; level: number; rank: number;
  correctionPoints: number; bio?: string; country?: string; createdAt?: unknown; updatedAt?: unknown;
}
export interface Project {
  id: string; title: string; slug: string; shortDescription: string; description: string;
  fullInstructions: string; difficulty: "EASY"|"MEDIUM"|"HARD"|"EXTREME"; requiredLevel: number;
  xpReward: number; correctionXpReward: number; estimatedHours: number; isActive: boolean;
  orderIndex: number; coverImageUrl?: string; skills?: string[];
}
export interface Progress { id: string; userId: string; projectId: string; status: ProjectStatus; bestScore: number; attemptsCount: number; }
export interface Submission {
  id: string; userId: string; projectId: string; submissionType: string; status: SubmissionStatus;
  finalScore?: number; attemptNumber: number; notes?: string; codeText?: string; externalLink?: string;
  githubRepoUrl?: string; submittedAt?: { toDate(): Date }; reviewedAt?: { toDate(): Date };
}
