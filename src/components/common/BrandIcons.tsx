import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * Official recognizable Blogger / Blogspot "B" logo icon
 */
export const BlogspotIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path d="M19.5 2h-15C3.12 2 2 3.12 2 4.5v15C2 20.88 3.12 22 4.5 22h15c1.38 0 2.5-1.12 2.5-2.5v-15C22 3.12 20.88 2 19.5 2zm-4.75 7.75c0 .69-.56 1.25-1.25 1.25.97 0 1.75.78 1.75 1.75v1.5c0 1.38-1.12 2.5-2.5 2.5h-4.5c-.83 0-1.5-.67-1.5-1.5v-7c0-.83.67-1.5 1.5-1.5h4c1.38 0 2.5 1.12 2.5 2.5v.5zm-5 1.25h2.25c.41 0 .75-.34.75-.75s-.34-.75-.75-.75h-2.25v1.5zm2.75 3.5h-2.75v1.5h2.75c.41 0 .75-.34.75-.75s-.34-.75-.75-.75z" />
  </svg>
);
