import { useState } from "react";
/**
 * Хук для управления состоянием модального окна
 *
 * @param [onAction] - Опциональная функция, которая будет вызвана при сохранении (onSave)
 * @returns Объект с свойством isOpen и методами open(), close(), onSave()
 *
 * @example
 * // Простое использование
 * const modal = useModal();
 * modal.isOpen() && <ModalWindow />
 *
 * @example
 * // С действием при сохранении
 * const modal = useModal(() => saveData());
 * modal.isOpen() && <ModalWindow onSave={modal.onSave}/>
 *
 * // В компоненте
 * {modal.isOpen &&
 * <Modal  onClose={modal.close}>
 *   <Form onSave={modal.onSave} />
 * </Modal>}
 */
export const useModal = (onAction: (...args: any) => void = () => {}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const open = (): void => setIsOpen(true);
  const close = (): void => setIsOpen(false);
  const onSave = (...args: any): unknown => onAction(...args);

  return { isOpen, open, close, onSave };
};
