export type UserRole = 'citizen' | 'officer' | 'admin';

export type TicketStatus = 'Submitted' | 'Acknowledged' | 'In Progress' | 'Resolved';

export type CategoryId =
  | 'roads'
  | 'garbage'
  | 'electrical'
  | 'nuisance'
  | 'water'
  | 'drainage'
  | 'parks'
  | 'other';

export interface Department {
  id: string;
  name: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  icon: CategoryId;
  defaultDeptId: string;
  defaultDeptName: string;
  slaHours: number;
  subIssues: string[];
  accentBg: string;
  accentText: string;
}

export interface LocationHierarchy {
  taluks: TalukNode[];
}

export interface TalukNode {
  id: string;
  name: string;
  municipalities: MunicipalityNode[];
}

export interface MunicipalityNode {
  id: string;
  name: string;
  wards: WardNode[];
}

export interface WardNode {
  id: string;
  wardNumber: number;
  label: string;
  areas: AreaNode[];
}

export interface AreaNode {
  id: string;
  name: string;
  streets: StreetNode[];
}

export interface StreetNode {
  id: string;
  name: string;
}

export interface SavedLocation {
  talukId: string;
  talukName: string;
  municipalityId: string;
  municipalityName: string;
  wardId: string;
  wardNumber: number;
  wardLabel: string;
  areaId: string;
  areaName: string;
  streetId: string;
  streetName: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  phoneVerified: boolean;
  emailVerified: boolean;
  role: UserRole;
  location: SavedLocation | null;
}

export interface TicketEvent {
  id: string;
  status: TicketStatus;
  note: string;
  createdAt: string;
  actorRole: 'citizen' | 'officer' | 'system';
}

export interface Ticket {
  id: string;
  ticketCode: string;
  reporterId: string;
  reporterLabel: string; // Always anonymized publicly ("Ward Resident")
  categoryId: CategoryId;
  subIssue: string;
  title: string;
  description: string;
  location: SavedLocation;
  landmark?: string;
  lat: number;
  lng: number;
  photoUrls: string[];
  status: TicketStatus;
  assignedDeptId: string;
  assignedDeptName: string;
  upvoteCount: number;
  upvotedByUserIds: string[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  timeline: TicketEvent[];
}

export interface CreateTicketInput {
  categoryId: CategoryId;
  subIssue: string;
  title: string;
  description: string;
  location: SavedLocation;
  landmark?: string;
  lat: number;
  lng: number;
  photoFiles: File[];
  photoDataUrls: string[];
}
