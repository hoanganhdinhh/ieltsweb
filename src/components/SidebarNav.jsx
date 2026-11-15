"use client";

import * as React from "react";
import { 
  IconLayoutDashboard, 
  IconMicrophone, 
  IconHistory, 
  IconSettings, 
  IconTerminal2 
} from "@tabler/icons-react";

export default function SidebarNav({ activeTab, setActiveTab }) {
  // Dinh nghia list cac Menu dieu huong
  const workspaceItems = [
    { id: "writing", label: "IELTS Writing", icon: <IconLayoutDashboard size={18} stroke={1.75} /> },
    { id: "speaking", label: "IELTS Speaking", icon: <IconMicrophone size={18} stroke={1.75} /> },
    { id: "history", label: "Score History", icon: <IconHistory size={18} stroke={1.75} /> },
  ];

  const settingItems = [
    { id: "settings", label: "Account Settings", icon: <IconSettings size={18} stroke={1.75} /> },
    { id: "api", label: "Developer API", icon: <IconTerminal2 size={18} stroke={1.75} />, premium: true },
  ];

  return (
    <nav style={styles.sidebar}>
      {/* KHOI 1: not GIAN LAM VIEC (WORKSPACE) */}
      <div style={styles.section}>
        <div style={styles.sectionLabel}>Workspace</div>
        <div style={styles.group}>
          {workspaceItems.map((item) => (
            <button
              key={item.id}
              style={activeTab === item.id ? styles.navBtnActive : styles.navBtn}
              onClick={() => setActiveTab(item.id)}
            >
              <span style={styles.iconWrapper}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* KHOI 2: TUY CHINH & system (SETTINGS) */}
      <div style={styles.section}>
        <div style={styles.sectionLabel}>System</div>
        <div style={styles.group}>
          {settingItems.map((item) => (
            <button
              key={item.id}
              style={
                activeTab === item.id 
                  ? styles.navBtnActive 
                  : item.premium ? styles.navBtnPremium : styles.navBtn
              }
              onClick={() => setActiveTab(item.id)}
            >
              <span style={styles.iconWrapper}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

// structure STYLE DONG BO HIEN DAI
const styles = {
  sidebar: {
    width: "240px",
    background: "#fff",
    borderRight: "1px solid #e1e4e8",
    padding: "24px 12px",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    height: "calc(100vh - 70px)",
    boxSizing: "border-box",
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  sectionLabel: {
    fontSize: "11px",
    fontWeight: "700",
    textTransform: "uppercase",
    color: "#8c95a0",
    paddingLeft: "12px",
    letterSpacing: "0.5px",
  },
  group: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  navBtn: {
    display: "flex",
    alignItems: "center",
    width: "100%",
    padding: "10px 12px",
    background: "none",
    border: "none",
    borderRadius: "8px",
    fontSize: "13.5px",
    fontWeight: "600",
    color: "#57606a",
    cursor: "pointer",
    textAlign: "left",
    transition: "background 0.2s, color 0.2s",
  },
  navBtnActive: {
    display: "flex",
    alignItems: "center",
    width: "100%",
    padding: "10px 12px",
    background: "#f0f7f9",
    border: "none",
    borderRadius: "8px",
    fontSize: "13.5px",
    fontWeight: "700",
    color: "#087ea4",
    cursor: "pointer",
    textAlign: "left",
  },
  navBtnPremium: {
    display: "flex",
    alignItems: "center",
    width: "100%",
    padding: "10px 12px",
    background: "#fff9e6",
    border: "1px dashed #e6b800",
    borderRadius: "8px",
    fontSize: "13.5px",
    fontWeight: "700",
    color: "#b38600",
    cursor: "pointer",
    textAlign: "left",
  },
  iconWrapper: {
    display: "flex",
    alignItems: "center",
    marginRight: "10px",
    color: "inherit",
  },
};
