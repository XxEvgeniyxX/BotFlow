import { useRef, useState } from "react";

/**
 * Хук для управления состоянием наведения с задержкой.
 *
 * Позволяет добавить задержку перед активацией hover-состояния.
 *
 * @param {number} [delay=500] - Задержка в миллисекундах перед активацией состояния.
 * @returns {Object} Объект, содержащий:
 *   - `isHovered` (boolean) — текущее состояние наведения (true — активно).
 *   - `bind` (object) — объект с обработчиками событий `onMouseEnter` и `onMouseLeave`,
 *      которые необходимо привязать к целевому DOM-элементу.
 *
 * @example
 * const { isHovered, bind } = useDelayedHover(300);
 * 
 * return (
 *   <div {...bind} style={{ background: isHovered ? 'blue' : 'gray' }}>
 *     hover me
 *   </div>
 * );
 */
export const useDelayedHover = (delay = 500) => {
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef(0);

  const handleMouseEnter = () => {
    timerRef.current = window.setTimeout(() => setIsHovered(true), delay);
  };

  const handleMouseLeave = () => {
    clearTimeout(timerRef.current);
    setIsHovered(false);
  };

  return { isHovered, bind: { onMouseEnter: handleMouseEnter, onMouseLeave: handleMouseLeave } };
};