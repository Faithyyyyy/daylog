import type { ReactNode } from 'react'
export type IconName =
  | 'history'
  | 'search'
  | 'chevronLeft'
  | 'chevronRight'
  | 'book'
  | 'today'
  | 'week'
  | 'recap'
  | 'sun'
  | 'moon'
  | 'plus'
  | 'close'
  | 'build'
  | 'trophy'
  | 'lesson'
  | 'spark'
  | 'check'
  | 'drained'
  | 'low'
  | 'okay'
  | 'good'
  | 'fire'
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    history: (
      <>
        <path d="M3 11a9 9 0 1 1 3 8M3 4v7h7" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    chevronLeft: <path d="m15 6-6 6 6 6" />,
    chevronRight: <path d="m9 6 6 6-6 6" />,
    book: (
      <>
        <path d="M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H4z" />
        <path d="M13 7a3 3 0 0 1 3-3h4v15h-3a4 4 0 0 0-4 2" />
      </>
    ),
    today: (
      <>
        <rect x="4" y="5" width="16" height="16" rx="3" />
        <path d="M8 3v4m8-4v4M4 11h16m-12 5h3" />
      </>
    ),
    week: (
      <>
        <path d="M4 20h17M7 16v-5m5 5V5m5 11V8" />
      </>
    ),
    recap: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M9 8h6m-6 4h6m-6 4h3" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" />
      </>
    ),
    moon: <path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    build: (
      <>
        <path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-11-2 14" />
      </>
    ),
    trophy: (
      <>
        <path d="M8 3h8v7a4 4 0 0 1-8 0ZM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 2v6m-4 0h8" />
      </>
    ),
    lesson: (
      <>
        <path d="m12 3 10 17H2Z" />
        <path d="M12 9v4m0 3v1" />
      </>
    ),
    spark: (
      <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z" />
    ),
    check: <path d="m5 12 4 4L19 6" />,
    drained: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m7 8 3 2-3 2m10-4-3 2 3 2m-8 5q3-3 6 0" />
      </>
    ),
    low: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 9h.01M16 9h.01M8 17q4-5 8 0" />
      </>
    ),
    okay: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 9h.01M16 9h.01M8 16h8" />
      </>
    ),
    good: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 9h.01M16 9h.01M8 14q4 6 8 0" />
      </>
    ),
    fire: (
      <path d="M13 2c2 6-4 7-1 11 2-1 3-3 3-5 6 5 6 13-3 14C3 21 3 14 7 9c0 4 2 5 2 5-2-6 4-7 4-12Z" />
    ),
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}
