import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logoutSuccess, syncSession } from "../features/authSlice";
import { getValidSession } from "../utils/security";

function SessionWatcher() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const activityEvents = ["mousedown", "keydown", "scroll", "touchstart"];
    let lastTouch = 0;

    function handleActivity() {
      const now = Date.now();
      if (now - lastTouch > 15000) {
        lastTouch = now;
        dispatch(syncSession());
      }
    }

    activityEvents.forEach((evt) =>
      window.addEventListener(evt, handleActivity, { passive: true })
    );

    const interval = setInterval(() => {
      const valid = getValidSession();
      if (!valid) {
        dispatch(logoutSuccess());
        navigate("/login", {
          replace: true,
          state: { reason: "Session expired due to timeout or inactivity." },
        });
      }
    }, 10000);

    return () => {
      activityEvents.forEach((evt) =>
        window.removeEventListener(evt, handleActivity)
      );
      clearInterval(interval);
    };
  }, [dispatch, isAuthenticated, navigate]);

  return null;
}

export default SessionWatcher;
