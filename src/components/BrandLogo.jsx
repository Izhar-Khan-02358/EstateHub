function BrandLogo({ size = 36 }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <rect width="40" height="40" rx="10" fill="url(#eh-gold-grad)" />
            <path
                d="M9 19.5L20 10L31 19.5V30C31 30.8284 30.3284 31.5 29.5 31.5H10.5C9.67157 31.5 9 30.8284 9 30V19.5Z"
                fill="#0F2342"
            />
            <path
                d="M16.5 31.5V23.5C16.5 22.9477 16.9477 22.5 17.5 22.5H22.5C23.0523 22.5 23.5 22.9477 23.5 23.5V31.5"
                fill="url(#eh-gold-grad)"
            />
            <path
                d="M20 14.5L26.5 20"
                stroke="#F7D992"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            <defs>
                <linearGradient id="eh-gold-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#E9C268" />
                    <stop offset="1" stopColor="#C89122" />
                </linearGradient>
            </defs>
        </svg>
    );
}

export default BrandLogo;
