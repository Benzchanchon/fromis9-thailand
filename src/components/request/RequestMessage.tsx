import styles from "./RequestMessage.module.css";

interface RequestMessageProps {
  error: boolean;
  retry: () => void;
}

export function RequestMessage({ error, retry }: RequestMessageProps) {
  return (
    <div className={styles.message}>
      <p role={error ? "alert" : "status"}>
        {error
          ? "ไม่สามารถโหลดข้อมูลได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง"
          : "กำลังโหลดข้อมูล…"}
      </p>
      {error ? (
        <button className={styles.retry} type="button" onClick={retry}>
          ลองใหม่อีกครั้ง
        </button>
      ) : null}
    </div>
  );
}
