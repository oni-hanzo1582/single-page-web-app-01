import type { AlertState } from "@/types/user";

export default function FormAlert({
  alert,
  onClose,
}: {
  alert: AlertState;
  onClose: () => void;
}) {
  if (!alert) return null;
  return (
    <div className={`alert alert-${alert.type} alert-dismissible`} role="alert">
      {alert.message}
      <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
    </div>
  );
}
