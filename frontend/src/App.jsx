import { useState, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { 
  Home, 
  LayoutDashboard, 
  Activity, 
  Calendar, 
  BarChart2, 
  Settings as SettingsIcon, 
  LogOut, 
  Moon, 
  Sun, 
  Menu,
  Trophy,
  Wind,
  ShieldCheck
} from "lucide-react";
import Login from "./Login";
import Dashboard from "./Dashboard";
import BMI from "./BMI";
import Reports from "./Reports";
import DailyLog from "./DailyLog";
import Settings from "./Settings";
import Badges from "./Badges";
import ZenMode from "./ZenMode";
import AdminDashboard from "./AdminDashboard";

function App() {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState("Home");
  const [profileOpen, setProfileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  const isAdmin = user?.role === 'admin';

  const sections = [
    { name: "Home", icon: <Home size={20} />, roles: ["user", "admin"] },
    { name: "Dashboard", icon: <LayoutDashboard size={20} />, roles: ["user"] },
    { name: "BMI", icon: <Activity size={20} />, roles: ["user"] },
    { name: "Zen Mode", icon: <Wind size={20} />, roles: ["user"] },
    { name: "Achievements", icon: <Trophy size={20} />, roles: ["user"] },
    { name: "Daily Log", icon: <Calendar size={20} />, roles: ["user"] },
    { name: "Reports", icon: <BarChart2 size={20} />, roles: ["user"] },
    { name: "Admin Panel", icon: <ShieldCheck size={20} />, roles: ["admin"] },
    { name: "Settings", icon: <SettingsIcon size={20} />, roles: ["user", "admin"] },
  ];

  const visibleSections = sections.filter(s => s.roles.includes(user?.role || "user"));

  useEffect(() => {
    if (user && !visibleSections.some(s => s.name === activeSection)) {
      setActiveSection("Home");
    }
  }, [user, visibleSections, activeSection]);

  useEffect(() => {
    const savedUser =
      localStorage.getItem("fitness_hub_current_user") ||
      sessionStorage.getItem("fitness_hub_current_user");
    if (savedUser) setUser(JSON.parse(savedUser));

    // Theme initialization
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") setDarkMode(false);
  }, []);

  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("theme", newMode ? "dark" : "light");
  };

  const handleLogout = () => {
    localStorage.removeItem("fitness_hub_current_user");
    sessionStorage.removeItem("fitness_hub_current_user");
    setUser(null);
  };

  if (!user) return <Login setUser={setUser} />;

  const themeClasses = darkMode 
    ? "bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 text-white" 
    : "bg-slate-50 text-slate-900";

  return (
    <div className={`relative h-screen w-full transition-colors duration-300 ${themeClasses} overflow-hidden flex flex-col md:flex-row`}>
      <Toaster position="top-right" />
      {/* Mobile Header */}
      <div className={`md:hidden flex items-center justify-between p-4 border-b ${darkMode ? "bg-slate-900/50 border-white/10" : "bg-white border-slate-200"} backdrop-blur-lg z-30`}>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
          <Menu size={24} />
        </button>
        <h1 className="font-black text-xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
          HEALTH HUB
        </h1>
        <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-sm font-bold text-white">
          {user.name.charAt(0).toUpperCase()}
        </div>
      </div>
      {/* Sidebar / Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity duration-300 ${sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => setSidebarOpen(false)}
      ></div>
      <div className={`fixed md:relative inset-y-0 left-0 z-50 md:z-10 ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"} ${sidebarOpen ? "w-64" : "w-20"} h-full transition-all duration-500 ${darkMode ? "bg-slate-900 md:bg-white/10" : "bg-white shadow-lg"} backdrop-blur-lg border-r ${darkMode ? "border-white/20" : "border-slate-200"} p-5 flex flex-col`}>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`hidden md:block mb-8 p-2 rounded-lg ${darkMode ? "hover:bg-white/20" : "hover:bg-slate-100"} transition-colors w-fit`}
        >
          <Menu size={24} />
        </button>
        <div className="space-y-2 flex-1 overflow-y-auto custom-scrollbar pr-2">
          {visibleSections.map((item) => (
            <div
              key={item.name}
              onClick={() => {
                setActiveSection(item.name);
                if (window.innerWidth < 768) setSidebarOpen(false);
              }}
              className={`flex items-center gap-4 cursor-pointer p-3 rounded-xl transition ${
                activeSection === item.name
                  ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30"
                  : darkMode ? "hover:bg-white/10" : "hover:bg-slate-100"
              }`}
            >
              {item.icon}
              {(sidebarOpen || window.innerWidth < 768) && <span className="font-medium whitespace-nowrap">{item.name}</span>}
            </div>
          ))}
        </div>
        <div className="mt-auto space-y-4 pt-4 border-t border-white/10">
          <button
            onClick={toggleTheme}
            className={`flex items-center gap-4 w-full p-3 rounded-xl transition ${darkMode ? "hover:bg-white/10" : "hover:bg-slate-100"}`}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            {(sidebarOpen || window.innerWidth < 768) && <span>{darkMode ? "Light" : "Dark"}</span>}
          </button>
          <button
            onClick={handleLogout}
            className={`flex items-center gap-4 w-full p-3 rounded-xl text-red-400 transition ${darkMode ? "hover:bg-red-400/10" : "hover:bg-red-50"}`}
          >
            <LogOut size={20} />
            {(sidebarOpen || window.innerWidth < 768) && <span>Logout</span>}
          </button>
        </div>
      </div>
      {/* Main Content */}
      <div className="flex-1 p-4 md:p-10 relative z-10 overflow-y-auto custom-scrollbar min-h-screen">
        {/* Desktop Profile Button */}
        <div className="hidden md:flex absolute top-6 right-8 items-center gap-4">
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="w-12 h-12 rounded-full bg-purple-600 flex items-center justify-center text-lg font-bold hover:bg-purple-700 transition text-white shadow-lg"
            >
              {user.name.charAt(0).toUpperCase()}
            </button>
            {profileOpen && (
              <div className={`absolute right-0 mt-3 w-48 ${darkMode ? "bg-slate-800 border-white/20" : "bg-white border-slate-200"} backdrop-blur-lg rounded-xl p-4 border shadow-2xl z-20`}>
                <p className="text-sm opacity-70">Signed in as</p>
                <p className="font-semibold mb-3">{user.name}</p>
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
        {/* Render Sections */}
        <div className="mt-12 md:mt-12">
          {activeSection === "Home" && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
              <h1 className="text-4xl md:text-6xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                Welcome, {user.name}
              </h1>
              <p className={`text-lg md:text-xl ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
                Your journey to a healthier lifestyle starts here.
              </p>
            </div>
          )}
          {activeSection === "Dashboard" && <Dashboard darkMode={darkMode} />}
          {activeSection === "BMI" && <BMI darkMode={darkMode} />}
          {activeSection === "Zen Mode" && <ZenMode darkMode={darkMode} />}
          {activeSection === "Achievements" && <Badges darkMode={darkMode} />}
          {activeSection === "Reports" && <Reports darkMode={darkMode} />}
          {activeSection === "Daily Log" && <DailyLog darkMode={darkMode} />}
          {activeSection === "Admin Panel" && <AdminDashboard darkMode={darkMode} />}
          {activeSection === "Settings" && <Settings darkMode={darkMode} />}
        </div>
      </div>
    </div>
  );
}

export default App;
