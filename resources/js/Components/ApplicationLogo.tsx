import { SVGAttributes } from 'react';

export default function ApplicationLogo(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="PeopleHub Logo"
        >
            {/* Background Rounded Shield with Deep Botanical Forest Tone */}
            <rect
                width="40"
                height="40"
                rx="10"
                className="fill-[#064E3B] dark:fill-emerald-600"
            />

            {/* Left Pillar / Letter P element */}
            <path
                d="M11 12H18.5C21.5376 12 24 14.4624 24 17.5C24 20.5376 21.5376 23 18.5 23H15V28H11V12Z"
                fill="#FAF9F6"
            />

            {/* Right Connected Team Node / Human Icon */}
            <circle cx="27" cy="14.5" r="3" fill="#FAF9F6" />
            <path
                d="M22 28V24.5C22 22.567 23.567 21 25.5 21H28.5C30.433 21 32 22.567 32 24.5V28H22Z"
                fill="#FAF9F6"
                fillOpacity="0.92"
            />
        </svg>
    );
}
