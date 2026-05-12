export type AnnouncementStatus = 'published' | 'draft';

export interface AnnouncementAuthor {
  id: number;
  first_name: string | null;
  last_name: string | null;
  role: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string | null;
  organization_id: number;
  posted_by: number | null;
  posted_at: string;
  expires_at: string | null;
  status: AnnouncementStatus;
  deleted_at: string | null;
  users: AnnouncementAuthor | null;
}

export interface CreateAnnouncementDto {
  title: string;
  content?: string;
  expires_at?: string;
  status?: AnnouncementStatus;
}

export interface UpdateAnnouncementDto {
  title?: string;
  content?: string;
  expires_at?: string | null;
  status?: AnnouncementStatus;
}

export interface AnnouncementQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface AnnouncementPaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface AnnouncementPaginatedResponse {
  items: Announcement[];
  pagination: AnnouncementPaginationMeta;
}
