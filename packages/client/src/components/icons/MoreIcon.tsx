import { useState } from "react"

type Props = {
  size?: number,
  color?: string,
  className?: string,
  isOpen?: boolean
  radius?: number
}

export const MoreIcon = ({ size = 24, color = "#3b82f6", className = '', isOpen, radius }: Props) => {
  const [isOpenb, SetIsOpenb] = useState(isOpen)
  const state = isOpen !== undefined ? isOpen : isOpenb
  const k = 2
  const r = radius ? radius : size * 0.08
  const x_center = size / 2
  const y_center = size / 2
  const y_top = size - r * k
  const y_bottom = r * k
  const x_left = r * k
  const x_right = size - r * k
  return(
    <svg 
      style={{ width: size, height: size}}
      fill="none" 
      className={className}
      onClick={() => SetIsOpenb(prev => !prev)}
    >
      <circle 
        cx={state ? x_left : x_center} 
        cy={state ? y_center : y_top} 
        r={r}
        fill={color} 
        style={{ transition: 'all 0.3s ease' }}
      />
      <circle cx={x_center} cy={y_center} r={r} fill={color} />
      <circle 
        cx={state ? x_right : x_center} 
        cy={state ? y_center : y_bottom} 
        r={r} 
        fill={color}
        style={{ transition: 'all 0.3s ease' }}
      />
    </svg>
  )
  
}
  
