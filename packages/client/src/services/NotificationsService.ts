export interface Notification {
  id: number;
  text: string;
  color: string;
}
export interface NotifColors {
  green: "#c7e8c7bd";
  red: "#f4c4c7b6";
  yellow: "#f4f2c4b6";
}

export class NotificationsService {
  static list: Notification[] = [];
  static delay = 2000;
  static colors: NotifColors;

  static newNotification({
    text,
    color,
  }: {
    text: string;
    color: keyof NotifColors;
  }) {
    const id = Date.now() + Math.random();
    this.list.push({ id, text, color: this.colors[color] });
    setTimeout(() => {
      this.deleteNotification(id);
    }, this.delay);

    window.dispatchEvent(new CustomEvent("update-notification"));
  }
  static getNotifications() {
    return this.list;
  }
  static deleteNotification(id: number) {
    this.list = this.list.filter((elem) => elem.id != id);
    window.dispatchEvent(new CustomEvent("update-notification"));
  }
}
