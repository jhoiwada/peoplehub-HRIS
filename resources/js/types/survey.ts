export type SurveyType =
    'engagement' | 'pulse' | 'enps' | 'onboarding' | 'training';

export type SurveyStatus = 'draft' | 'published' | 'closed';

export type QuestionType = 'scale_1_5' | 'scale_0_10' | 'text' | 'boolean';

export interface SurveyItem {
    id: number;
    uuid: string;
    title: string;
    type: SurveyType;
    type_label: string;
    type_color: string;
    description: string | null;
    is_anonymous: boolean;
    start_date: string;
    end_date: string;
    is_active: boolean;
    has_taken?: boolean;
    status?: SurveyStatus;
    status_label?: string;
    status_color?: string;
    questions_count: number;
    responses_count: number;
}

export interface SurveyQuestionItem {
    id: number;
    text: string;
    type: QuestionType;
    type_label: string;
    category_tag: string | null;
    is_required: boolean;
}

export interface SurveyIndexProps {
    publishedSurveys: SurveyItem[];
    allManagedSurveys: SurveyItem[];
    stats: {
        active_surveys_count: number;
        total_responses_count: number;
        my_participations_count: number;
    };
    isHrAdmin: boolean;
}

export interface SurveyCreateProps {
    surveyTypes: Array<{ value: string; label: string }>;
    questionTypes: Array<{ value: string; label: string }>;
}

export interface SurveyTakeProps {
    survey: SurveyItem & {
        status: string;
        questions: SurveyQuestionItem[];
    };
}

export interface QuestionAnalyticsItem {
    id: number;
    text: string;
    type: QuestionType;
    category: string;
    average_score?: number;
    enps_score?: number | null;
    distribution?: Record<number, number>;
    yes_count?: number;
    no_count?: number;
    yes_pct?: number;
    feedback_samples?: string[];
    response_count: number;
}

export interface SurveyAnalyticsProps {
    survey: SurveyItem;
    analytics: {
        total_responses: number;
        target_employees: number;
        participation_rate: number;
        enps_score: number | null;
        enps_breakdown: {
            promoters: number;
            passives: number;
            detractors: number;
            promoters_pct: number;
            passives_pct: number;
            detractors_pct: number;
            total: number;
        } | null;
        questions: QuestionAnalyticsItem[];
    };
}
