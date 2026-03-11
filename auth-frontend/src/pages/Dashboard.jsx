import { useNavigate } from "react-router-dom";
import { FaLock, FaFileAlt, FaShieldAlt, FaCheckCircle, FaCog, FaUser } from 'react-icons/fa';

export default function Dashboard() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const clientId = localStorage.getItem("clientId");
  const email = localStorage.getItem("email") || "user@example.com";

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const getAppName = (id) => {
    const apps = {
      "app-a": "Application A",
      "app-b": "Application B",
      "admin-portal": "Admin Portal"
    };
    return apps[id] || id;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-bold text-blue-600">Auth Dashboard</h1>
              <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full">
                {getAppName(clientId)}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                {role}
              </span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Welcome to Your Dashboard</h2>
          <p className="text-gray-600 mt-2">Logged in as: {email}</p>
        </div>

        {/* Info Banner */}
        <div className="mb-8 p-6 bg-blue-50 border-l-4 border-blue-500 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-900 mb-2 flex items-center gap-2">
            <FaLock /> Centralized Authentication Active
          </h3>
          <p className="text-blue-800 text-sm">
            You are authenticated with <strong>{getAppName(clientId)}</strong> using a single account.
            Your JWT token is scoped to this application with role: <strong>{role}</strong>.
            The same account can access multiple applications with different permissions.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Current Application</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{getAppName(clientId)}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaFileAlt className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Your Role</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{role}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaShieldAlt className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Token Scope</p>
                <p className="text-2xl font-bold text-green-600 mt-2">Isolated</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <FaCheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {role === "ADMIN" && (
              <button
                onClick={() => navigate("/admin")}
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-left"
              >
                <FaCog className="w-6 h-6 text-blue-600 mb-2" />
                <p className="font-medium text-gray-900">Admin Panel</p>
                <p className="text-sm text-gray-600 mt-1">Manage system settings</p>
              </button>
            )}
            <button
              onClick={() => navigate("/user")}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-left"
            >
              <FaUser className="w-6 h-6 text-blue-600 mb-2" />
              <p className="font-medium text-gray-900">User Profile</p>
              <p className="text-sm text-gray-600 mt-1">View your profile</p>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
