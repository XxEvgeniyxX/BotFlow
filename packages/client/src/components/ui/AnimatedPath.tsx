import React from 'react';

import classes from './_AnimatedPath.module.scss';

export interface AnimatedPathProps {
  d: string;
  /** Цвет основной линии */
  lineColor?: string;
  /** Толщина основной линии */
  lineWidth?: number;
  /** Цвет анимированной обводки */
  animatedColor?: string;
  /** Толщина анимированной обводки */
  animatedWidth?: number;
  /** Длина штриха */
  dashLength?: number;
  /** Длина промежутка */
  gapLength?: number;
  duration?: number;
  /** Задержка перед началом анимации */
  delay?: string;
  direction?: 'forward' | 'reverse';
  animationType?: 'dash';
  glow?: boolean;
  glowIntensity?: number;
  glowRadius?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const AnimatedPath: React.FC<AnimatedPathProps> = ({
  d,
  lineColor = '#4a6fa5',
  lineWidth = 2,
  animatedColor = '#6c5ce7',
  animatedWidth = 3,
  dashLength = 10,
  gapLength = 15,
  duration = 2,
  delay = '0s',
  direction = 'forward',
  animationType = 'dash',
  glow = true,
  glowIntensity = 0.5,
  glowRadius = 4,
  className = '',
  style = {},
}) => {
  const id = React.useId().replace(/:/g, '');

  const renderDashAnimation = () => {
    const totalDash = dashLength + gapLength;

    return (
      <g>
        {/* Основная линия */}
        <path
          d={d}
          id={`path-${id}`}
          stroke={lineColor}
          strokeWidth={lineWidth}
          fill="none"
          className={className}
          style={style}
        />

        {/* Анимированная обводка */}
        <path
          d={d}
          stroke={animatedColor}
          strokeWidth={animatedWidth}
          fill="none"
          strokeDasharray={`${dashLength}, ${gapLength}`}
          className={`${classes.animatedDash} ${direction === 'reverse' ? classes.reverse : ''}`}
          style={{
            animationDuration: `${duration}s`,
            animationDelay: delay,
            '--dash-offset': `${-totalDash}px`
          } as React.CSSProperties}
        />

        {/* Свечение (отдельный слой) */}
        {glow && (
          <path
            d={d}
            filter={`url(#glow-${id})`}
            stroke={animatedColor}
            strokeWidth={animatedWidth + 2}
            fill="none"
            strokeDasharray={`${dashLength}, ${gapLength}`}
            opacity={glowIntensity * 0.3}
            className={`${classes.animatedDash} ${direction === 'reverse' ? classes.reverse : ''}`}
            style={{
              animationDuration: `${duration}s`,
              animationDelay: delay,
              filter: `blur(${glowRadius}px)`,
              '--dash-offset': `${-totalDash}px`
            } as React.CSSProperties}
          />
        )}
      </g>
    );
  };

  const renderAnimation = () => {
    switch (animationType) {
      case 'dash':
        return renderDashAnimation();
    }
  };

  return (
    <svg className={classes.animatedPath} style={style}>
      {renderAnimation()}
    </svg>
  );
};
