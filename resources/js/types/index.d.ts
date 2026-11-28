export interface SharedNotificationItem {
    uuid: string;
    title: string;
    category_label: string;
    published_at: string | null;
}

export interface SharedNotifications {
    unread_announcements_count: number;
    pending_approvals_count: number;
    unread_announcements: SharedNotificationItem[];
}

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    roles?: string[];
    permissions?: string[];
    is_admin?: boolean;
    can_approve?: boolean;
    employee_id?: number | null;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    notifications?: SharedNotifications;
    flash?: {
        success?: string;
        error?: string;
    };
};
