import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";

const AdminDashboard = ({ darkMode }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userActivities, setUserActivities] = useState(null);
  const [activitiesLoading, setActivitiesLoading] = useState(false);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem("fitness_hub_token") || sessionStorage.getItem("fitness_hub_token");
      const response = await fetch("http://localhost:5000/api/admin/users", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }
      const users = await response.json();
      setUsers(users);
    } catch {
      toast.error("Failed to fetch admin data");
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      const token = localStorage.getItem("fitness_hub_token") || sessionStorage.getItem("fitness_hub_token");
      const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error("Failed to delete user");
      }
      toast.success("User deleted successfully");
      fetchAdminData(); // Refresh the list
    } catch {
      toast.error("Failed to delete user");
    }
  };

  const viewUserActivities = async (user) => {
    setSelectedUser(user);
    setActivitiesLoading(true);
    try {
      const token = localStorage.getItem("fitness_hub_token") || sessionStorage.getItem("fitness_hub_token");
      const response = await fetch(`http://localhost:5000/api/admin/users/${user.id}/activities`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error("Failed to fetch user activities");
      }
      const activities = await response.json();
      setUserActivities(activities);
    } catch {
      toast.error("Failed to fetch user activities");
    } finally {
      setActivitiesLoading(false);
    }
  };

  const closeActivities = () => {
    setSelectedUser(null);
    setUserActivities(null);
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  return (
    <div className={`w-full p-6 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-7xl mx-auto">
        <h1 className={`text-3xl font-bold mb-8 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Admin Dashboard - User Management</h1>
        
        <div className={`rounded-lg shadow p-6 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Users</h2>
          {loading ? (
            <div className={`text-center py-8 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Loading users...</div>
          ) : users.length === 0 ? (
            <div className={`text-center py-8 ${darkMode ? 'text-white' : 'text-gray-900'}`}>No users found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className={`min-w-full table-auto border-collapse border ${darkMode ? 'border-gray-600' : 'border-gray-300'}`}>
                <thead>
                  <tr className={darkMode ? 'bg-gray-700' : 'bg-gray-100'}>
                    <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>ID</th>
                    <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Name</th>
                    <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Email</th>
                    <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Role</th>
                    <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id} className={darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                      <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{user.id}</td>
                      <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{user.name}</td>
                      <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{user.email}</td>
                      <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{user.role}</td>
                      <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>
                        <button
                          onClick={() => viewUserActivities(user)}
                          className="bg-blue-500 text-white px-3 py-1 rounded mr-2 hover:bg-blue-600"
                        >
                          View Activities
                        </button>
                        <button
                          onClick={() => deleteUser(user.id)}
                          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedUser && (
          <div className={`rounded-lg shadow p-6 mt-6 ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="flex justify-between items-center mb-4">
              <h2 className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Activities for {selectedUser.name}</h2>
              <button
                onClick={closeActivities}
                className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600"
              >
                Close
              </button>
            </div>
            {activitiesLoading ? (
              <div className={`text-center py-8 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Loading activities...</div>
            ) : userActivities ? (
              <div>
                <div className="mb-6">
                  <h3 className={`text-lg font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Diet Logs</h3>
                  {userActivities.diet.length > 0 ? (
                    <table className={`min-w-full table-auto border-collapse border ${darkMode ? 'border-gray-600' : 'border-gray-300'}`}>
                      <thead>
                        <tr className={darkMode ? 'bg-gray-700' : 'bg-gray-100'}>
                          <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Date</th>
                          <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Food</th>
                          <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Calories</th>
                          <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Meal Type</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userActivities.diet.map(log => (
                          <tr key={log.id} className={darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                            <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{log.date}</td>
                            <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{log.food_name}</td>
                            <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{log.calories}</td>
                            <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{log.meal_type}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className={darkMode ? 'text-white' : 'text-gray-900'}>No diet logs found.</p>
                  )}
                </div>

                <div className="mb-6">
                  <h3 className={`text-lg font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Water Intake</h3>
                  {userActivities.water.length > 0 ? (
                    <table className={`min-w-full table-auto border-collapse border ${darkMode ? 'border-gray-600' : 'border-gray-300'}`}>
                      <thead>
                        <tr className={darkMode ? 'bg-gray-700' : 'bg-gray-100'}>
                          <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Date</th>
                          <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Amount (L)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userActivities.water.map(log => (
                          <tr key={log.id} className={darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                            <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{log.date}</td>
                            <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{log.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className={darkMode ? 'text-white' : 'text-gray-900'}>No water intake logs found.</p>
                  )}
                </div>

                <div>
                  <h3 className={`text-lg font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Activities</h3>
                  {userActivities.activities.length > 0 ? (
                    <table className={`min-w-full table-auto border-collapse border ${darkMode ? 'border-gray-600' : 'border-gray-300'}`}>
                      <thead>
                        <tr className={darkMode ? 'bg-gray-700' : 'bg-gray-100'}>
                          <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Date</th>
                          <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Type</th>
                          <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Steps</th>
                          <th className={`border px-4 py-2 text-left ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>Calories Burned</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userActivities.activities.map(activity => (
                          <tr key={activity.id} className={darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                            <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{activity.date}</td>
                            <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{activity.activity_type}</td>
                            <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{activity.steps}</td>
                            <td className={`border px-4 py-2 ${darkMode ? 'border-gray-600 text-white' : 'border-gray-300 text-gray-900'}`}>{activity.calories_burned}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className={darkMode ? 'text-white' : 'text-gray-900'}>No activities found.</p>
                  )}
                </div>
              </div>
            ) : (
              <div className={`text-center py-8 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Failed to load activities.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;