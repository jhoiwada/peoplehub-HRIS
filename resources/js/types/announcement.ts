export type AnnouncementCategoryType =
    'general' | 'policy' | 'holiday' | 'event' | 'urgent';

export interface AnnouncementItem {
    id: number;
    uuid: string;
    title: string;
    content?: string;
    content_snippet?: string;
    category: AnnouncementCategoryType;
    category_label: string;
    is_pinned: boolean;
    published_at: string | null;
    expires_at: string | null;
    branch_name: string;
    department_name: string;
    author_name: string;
    is_read?: boolean;
    reads_count?: number;
}

export interface CategoryOption {
    value: string;
    label: string;
}

export interface OrganizationOption {
    id: number;
    name: string;
    code: string;
}
