import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logoutSuccess } from "../features/authSlice";

function Logout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(logoutSuccess());
    navigate("/login", {
      replace: true,
      state: { success: "You have been securely logged out." },
    });
  }, [dispatch, navigate]);

  return null;
}

export default Logout;
