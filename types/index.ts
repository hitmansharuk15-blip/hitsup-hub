export type ContentType =
  | "ARTICLE"
  | "SOFTWARE"
  | "APK"
  | "VIDEO"
  | "DOCUMENT"
  | "RESOURCE"
  | "TUTORIAL"
  | "ANNOUNCEMENT"
  | (string & {});

export type PublishStatus = "DRAFT" | "SCHEDULED" | "PUBLISHED";

export interface ContentTypeOption {
  value: string;
  label: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  updateCount: number;
  latestUpdatedAt?: string;
  latestUpdateTitle?: string;
  parentSlug?: string | null;
  children?: Category[];
}
export interface Update {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  contentType: ContentType;
  categorySlug: string;
  categoryName: string;
  tags: string[];
  version?: string;
  platform?: string;
  publishedAt: string;
  author: { name: string; avatarInitials: string };
  featured: boolean;
  trending: boolean;
  editorsPick: boolean;
  views: number;
  downloads: number;
  fileType?: string;
  fileSize?: string;
  fileName?: string;
  thumbnailUrl?: string;
  fileUrl?: string;
  status?: PublishStatus;
  categoryParentSlug?: string | null;
}

export interface DownloadItem {
  id: string;
  title: string;
  slug: string;
  fileType: string;
  fileSize: string;
  downloads: number;
  categoryName: string;
}