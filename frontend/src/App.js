import React, { useState, useEffect, useCallback } from "react";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import RegisterProperty from "./components/RegisterProperty";
import AllProperties from "./components/AllProperties";
import AdminPanel from "./components/AdminPanel";
import MyProperties from "./components/MyProperties";
import TransferHistory from "./components/TransferHistory";
import { connectWallet, getCurrentAccount, getAdminAddress } from "./utils/blockchain";
import "./App.css";

function App() {
  const [theme, setTheme] = useState("dark");
  const [account, setAccount] = useState(null);
  const [adminAddress, setAdminAddress] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
  };

  const loadAdmin = useCallback(async () => {
    try {
      const admin = await getAdminAddress();
      setAdminAddress(admin?.toLowerCase());
    } catch {}
  }, []);

  useEffect(() => {
    loadAdmin();
    getCurrentAccount().then(setAccount);

    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts) => {
        setAccount(accounts[0] || null);
      });
      window.ethereum.on("chainChanged", () => window.location.reload());
    }
  }, [loadAdmin]);

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  const handleConnect = async () => {
    try {
      const acc = await connectWallet();
      setAccount(acc);
      await loadAdmin();
    } catch (e) {
      console.error(e);
    }
  };

  const isAdmin = account && adminAddress && account.toLowerCase() === adminAddress;

  const viewHistory = (id) => {
    setSelectedPropertyId(id);
    setActivePage("history");
  };

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard account={account} isAdmin={isAdmin} setActivePage={setActivePage} />;
      case "register":
        return <RegisterProperty account={account} />;
      case "properties":
        return <AllProperties account={account} isAdmin={isAdmin} onViewHistory={viewHistory} />;
      case "mine":
        return <MyProperties account={account} onViewHistory={viewHistory} />;
      case "admin":
        return isAdmin ? <AdminPanel account={account} /> : null;
      case "history":
        return <TransferHistory propertyId={selectedPropertyId} />;
      default:
        return <Dashboard account={account} isAdmin={isAdmin} setActivePage={setActivePage} />;
    }
  };

  return (
    <div className="app">
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <Navbar
          account={account}
          isAdmin={isAdmin}
          activePage={activePage}
          setActivePage={setActivePage}
          onConnect={handleConnect}
          theme={theme}
          toggleTheme={toggleTheme}
      />
      <main className="main-content">{renderPage()}</main>
    </div>
  );
}

export default App;
