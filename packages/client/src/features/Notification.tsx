import { useEffect, useState } from "react";

import { NotificationsService } from "@/services/NotificationsService";
import type { Notification as Notif } from "@/services/NotificationsService";

import classes from "./_Notification.module.scss";

export const Notification = () => {
  const [notificationList, SetNotificationList] = useState<Notif[]>([]);

  useEffect(() => {
    const updateNotificationList = () => {
      SetNotificationList(NotificationsService.getNotifications());
    };

    window.addEventListener("update-notification", updateNotificationList);
    return () => {
      window.removeEventListener("update-notification", updateNotificationList);
    };
  }, []);

  if (notificationList.length == 0) return null;
  return (
    <div className={classes.wrapper}>
      <div className={classes.notificationList}>
        {notificationList.map((element) => {
          return (
            <div
              className={classes.notification}
              style={{ backgroundColor: element.color }}
              key={element.id}
            >
              <p>{element.text}</p>
              <button
                onClick={() =>
                  NotificationsService.deleteNotification(element.id)
                }
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M18 6L6 18"
                    stroke="black"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M6 6L18 18"
                    stroke="black"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
