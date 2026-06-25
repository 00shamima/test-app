import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const ROLE_LEVELS = {
  PUBLIC_VISITOR: 0,
  REGISTERED_USER: 1,
  EMPLOYEE_USER: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};


export default function ProtectedRoute({ children, minimumRole = "REGISTERED_USER" }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <AiOutlineLoading3Quarters className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const userLevel = ROLE_LEVELS[user.role] ?? 0;
  const requiredLevel = ROLE_LEVELS[minimumRole] ?? 1;

  if (userLevel < requiredLevel) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}