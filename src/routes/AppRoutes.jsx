import { Navigate, Route, Routes } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Logout from "../pages/Logout";
import Members from "../pages/Members";
import MemberDetails from "../pages/MemberDetails";
import AddMember from "../pages/AddMember";
import EditMember from "../pages/EditMember";
import Trainers from "../pages/Trainers";
import TrainerDetails from "../pages/TrainerDetails";
import FavoriteTrainers from "../pages/FavoriteTrainers";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/logout" element={<Logout />} />

      <Route path="/trainers" element={<Trainers />} />
      <Route path="/trainers/:id" element={<TrainerDetails />} />

      <Route
        path="/members"
        element={
          <ProtectedRoute>
            <Members />
          </ProtectedRoute>
        }
      />
      <Route
        path="/members/:id"
        element={
          <ProtectedRoute>
            <MemberDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/add-member"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff"]}>
            <AddMember />
          </ProtectedRoute>
        }
      />
      <Route
        path="/edit-member/:id"
        element={
          <ProtectedRoute allowedRoles={["admin", "staff"]}>
            <EditMember />
          </ProtectedRoute>
        }
      />
      <Route
        path="/favorite-trainers"
        element={
          <ProtectedRoute>
            <FavoriteTrainers />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
