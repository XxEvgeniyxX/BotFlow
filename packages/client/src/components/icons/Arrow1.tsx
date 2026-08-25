type Props = {
  className?: string;
  size?: number;
  color?: string;
  animated?: boolean;
  direction?: 'right' | 'left' | 'up' | 'down';
  variant?: 'default' | 'thin' | 'bold' | 'dashed';
}

export const Arrow1 = ({ 
  className = "", 
  size = 24, 
  color = "currentColor",
  animated = false,
  direction = 'right',
  variant = 'default'
}: Props) => {
  
  // Поворот стрелки в зависимости от направления
  const getRotation = () => {
    switch (direction) {
      case 'right': return '0deg';
      case 'down': return '90deg';
      case 'left': return '180deg';
      case 'up': return '270deg';
      default: return '0deg';
    }
  };

  // Разные формы стрелки
  const getPath = () => {
    switch (variant) {
      case 'thin':
        return "M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z";
      case 'bold':
        return "M7 17L14 12 7 7l1.5-1.5L17 12 8.5 18.5 7 17z";
      case 'dashed':
        return "M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z";
      default:
        return "M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z";
    }
  };

  return (
    <svg 
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`${className} ${animated ? 'arrow-animated' : ''}`}
      style={{
        transform: `rotate(${getRotation()})`,
        transition: 'transform 0.3s ease',
        flexShrink: 0,
      }}
      fill="none"
      stroke={color}
      strokeWidth={variant === 'thin' ? 1.5 : variant === 'bold' ? 3 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={getPath()} />
      
      {/* Дополнительная линия для dashed варианта */}
      {variant === 'dashed' && (
        <>
          <path d="M8.59 16.59L13.17 12 8.59 7.41" strokeDasharray="3 3" />
          <path d="M10 6l6 6-6 6" />
        </>
      )}
    </svg>
  );
};