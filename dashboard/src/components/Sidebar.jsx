import React from "react";

function Sidebar({ activePage, setActivePage }) {
  const navigation = [
    {
      section: "COMMAND",
      items: [
        {
          id: "overview",
          icon: "⌂",
          label: "Command Center",
        },
        {
          id: "map",
          icon: "◎",
          label: "Live Map",
        },
      ],
    },

    {
      section: "MONITORING",
      items: [
        {
          id: "fleet",
          icon: "▣",
          label: "Fleet Monitoring",
        },
        {
          id: "road-damage",
          icon: "▰",
          label: "Road Damage",
        },
        {
          id: "traffic",
          icon: "≋",
          label: "Traffic Intelligence",
        },
        {
          id: "safety",
          icon: "✚",
          label: "Safety & Emergency",
        },
      ],
    },

    {
      section: "ANALYSIS",
      items: [
        {
          id: "traffic-analysis",
          icon: "◫",
          label: "Traffic Analysis",
        },
        {
          id: "accident-analysis",
          icon: "◈",
          label: "Accident Analysis",
        },
        {
          id: "pothole-analysis",
          icon: "▧",
          label: "Pothole Analysis",
        },
        {
          id: "area-comparison",
          icon: "⇄",
          label: "Area Comparison",
        },
        {
          id: "trend-analysis",
          icon: "⌁",
          label: "Trend Analysis",
        },
      ],
    },

    {
      section: "OPERATIONS",
      items: [
        {
          id: "alerts",
          icon: "!",
          label: "Alerts",
        },
        {
          id: "accountability",
          icon: "✓",
          label: "Accountability",
        },
      ],
    },

    {
      section: "MEDIA",
      items: [
        {
          id: "video",
          icon: "▶",
          label: "Video Footage",
        },
      ],
    },
  ];

  return (
    <aside className="sidebar">

      {/* BRAND */}
      <div className="sidebar-brand">

        <div className="brand-mark">
          UE
        </div>

        <div className="brand-text">
          <strong>URBAN EYE AI</strong>
          <span>Urban Intelligence</span>
        </div>

      </div>


      {/* NAVIGATION */}
      <nav className="sidebar-nav">

        {navigation.map((group) => (
          <div key={group.section}>

            <div className="sidebar-section-title">
              {group.section}
            </div>

            {group.items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={
                  activePage === item.id
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setActivePage(item.id)
                }
              >

                <span>
                  {item.icon}
                </span>

                <label>
                  {item.label}
                </label>

              </button>
            ))}

          </div>
        ))}

      </nav>


      {/* SYSTEM STATUS */}
      <div className="sidebar-system">

        <div className="system-indicator"></div>

        <div>
          <strong>
            System Online
          </strong>

          <span>
            AI services active
          </span>
        </div>

      </div>

    </aside>
  );
}

export default Sidebar;