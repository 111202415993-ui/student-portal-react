
import Swal from "sweetalert2";

export function confirmSwal({
  title = "Apakah Anda yakin?",
  text = "Tindakan ini tidak dapat dibatalkan.",
  confirmButtonText = "Ya",
  cancelButtonText = "Batal",
  icon = "warning"
}) {
  return Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
    confirmButtonColor: "#2563eb",
    cancelButtonColor: "#64748b"
  });
}
