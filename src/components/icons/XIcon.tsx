import type { SVGProps } from 'react'

type XIconProps = SVGProps<SVGSVGElement> & {
  size?: number | string
}

export default function XIcon({
  size,
  width,
  height,
  ...props
}: XIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      width={width ?? size ?? 24}
      height={height ?? size ?? 24}
      {...props}
    >
      <path d="M18.244 2H21.5l-7.11 8.128L22.75 22h-6.545l-5.126-6.708L5.21 22H1.95l7.606-8.693L1.55 2h6.71l4.633 6.12L18.244 2Zm-1.142 18h1.804L7.279 3.895H5.343L17.102 20Z" />
    </svg>
  )
}
