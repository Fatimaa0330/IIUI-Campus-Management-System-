import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function FacultyRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return user.role === "faculty" ? children : <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
}
