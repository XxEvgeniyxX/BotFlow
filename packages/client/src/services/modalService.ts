import { JSX } from "react";

export interface ModalComponent {
  component: null | JSX.ElementType;
  props: { [key: string]: any };
}
export class ModalService {
  static modalComponent: ModalComponent | undefined = undefined;

  static open(
    component: ModalComponent["component"],
    props: ModalComponent["props"],
  ) {
    this.modalComponent = { component, props };
    window.dispatchEvent(new CustomEvent("modal-update"));
  }
  static close() {
    this.modalComponent = undefined;
    window.dispatchEvent(new CustomEvent("modal-update"));
  }
  static getModalComponent() {
    return this.modalComponent;
  }
}
