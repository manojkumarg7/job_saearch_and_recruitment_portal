

export function StatusBadge({
  status
}) {
  const normalizedStatus = APPLICATION_STATUSES.find((item) => item.toLowerCase() === status.toLowerCase()) || status;
  let cl = normalizedStatus.toLowerCase().replaceAll(' ', '-');
  return <span className={`status-badge ${cl}`}>{status}</span>;
}
import { APPLICATION_STATUSES } from '../../constants/applicationStatus'
