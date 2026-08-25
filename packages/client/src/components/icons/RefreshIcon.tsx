type Props = {
  size?: number;
  color?: string;
  isActive?: boolean;
  activeColor?: string;
  disabledColor?: string;
  className?: string;
};

export const RefreshIcon = ({ 
  size = 24, 
  color, 
  isActive = true, 
  activeColor = "#3b82f6", 
  disabledColor = "#c4c4c4",
  className = ""
}: Props) => {
  const strokeColor = color || (isActive ? activeColor : disabledColor);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M21 12C21 16.97 16.97 21 12 21C7.03 21 3 16.97 3 12C3 7.03 7.03 3 12 3"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 3V9H15"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
