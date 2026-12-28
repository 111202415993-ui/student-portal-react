
import toast from "react-hot-toast";

export function successToast(message) {
  toast.success(message, {
    duration: 3000,
    position: "top-right"
  });
}

export function errorToast(message) {
  toast.error(message, {
    duration: 3000,
    position: "top-right"
  });
}
