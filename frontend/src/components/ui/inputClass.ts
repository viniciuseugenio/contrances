export const inputClass = (invalid: boolean, size = 'w-full text-base') =>
  `block h-12 ${size} rounded border-2 bg-page px-4 text-ink transition-colors duration-150 hover:border-mid focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${invalid ? 'border-ink' : 'border-line'}`
