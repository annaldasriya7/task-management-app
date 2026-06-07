import { useEffect, useState } from "react";

function Navbar() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {
      document.body.classList.add("dark-mode");
      setDarkMode(true);
    } else {
      document.body.classList.remove("dark-mode");
      setDarkMode(false);
    }
  }, []);

  const handleThemeToggle = () => {
    const newTheme = darkMode ? "light" : "dark";

    localStorage.setItem("theme", newTheme);

    if (newTheme === "dark") {
      document.body.classList.add("dark-mode");
      setDarkMode(true);
    } else {
      document.body.classList.remove("dark-mode");
      setDarkMode(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <nav className="navbar">
      <div>
        <h2>TaskFlow</h2>
        <p>Smart Task Management System</p>
      </div>

      <div className="nav-right">
        <span>Hello, {user?.name}</span>

        <button onClick={handleThemeToggle} className="theme-btn">
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>

        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;