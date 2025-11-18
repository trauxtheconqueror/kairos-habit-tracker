"use client";

import React, { useState, useEffect, ChangeEvent } from "react";

type Habit = {
  name: string;
  streak: number;
};

type Settings = {
  title: string;
  subtitle: string;
  backgroundColor: string;
  accentColor: string;
  compactMode: boolean;
};

const defaultSettings: Settings = {
  title: "Kairos Habit Tracker",
  subtitle: "Your habits are saved automatically.",
  backgroundColor: "#050816",
  accentColor: "#2563eb",
  compactMode: false
};

export default function Home() {
  const [habitName, setHabitName] = useState("");
  const [habits, setHabits] = useState<Habit[]>([]);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [showSettings, setShowSettings] = useState(false);

  // Shake animation state
  const [shake, setShake] = useState(false);

  // Two-step delete state
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(
    null
  );

  function triggerShake() {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  }

  // Derived stats
  const totalHabits = habits.length;
  const totalDays = habits.reduce((sum, habit) => sum + habit.streak, 0);

  // Layout / typography adjustments for compact mode
  const mainMinHeight = settings.compactMode ? "0" : "100vh";
  const cardPadding = settings.compactMode
    ? "14px 14px 16px"
    : "20px 20px 24px";
  const headerTitleSize = settings.compactMode ? "16px" : "18px";
  const headerSubtitleSize = settings.compactMode ? "12px" : "13px";
  const statsFontSize = settings.compactMode ? "12px" : "13px";
  const statsNumberSize = settings.compactMode ? "14px" : "16px";
  const habitCardPadding = settings.compactMode ? "10px" : "15px";
  const habitGap = settings.compactMode ? "10px" : "16px";
  const sectionBottomMargin = settings.compactMode ? "12px" : "18px";

  // Load habits + settings from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedHabits = window.localStorage.getItem("kairos-habits");
    if (storedHabits) {
      try {
        setHabits(JSON.parse(storedHabits) as Habit[]);
      } catch {}
    }

    const storedSettings = window.localStorage.getItem("kairos-habits-settings");
    if (storedSettings) {
      try {
        const parsed = JSON.parse(storedSettings) as Partial<Settings>;
        setSettings({ ...defaultSettings, ...parsed });
      } catch {}
    }
  }, []);

  // Save habits whenever they change
  useEffect(() => {
    window.localStorage.setItem("kairos-habits", JSON.stringify(habits));
  }, [habits]);

  // Save settings whenever they change
  useEffect(() => {
    window.localStorage.setItem(
      "kairos-habits-settings",
      JSON.stringify(settings)
    );
  }, [settings]);

  function addHabit() {
    if (!habitName.trim()) {
      triggerShake();
      return;
    }
    setHabits([...habits, { name: habitName.trim(), streak: 0 }]);
    setHabitName("");
    setPendingDeleteIndex(null);
  }

  function incrementStreak(index: number) {
    const updated = [...habits];
    updated[index].streak += 1;
    setHabits(updated);
  }

  function resetStreak(index: number) {
    const updated = [...habits];
    updated[index].streak = 0;
    setHabits(updated);
  }

  // Two-step delete: first click arms, second click confirms
  function handleDeleteClick(index: number) {
    if (pendingDeleteIndex === index) {
      const updated = habits.filter((_, i) => i !== index);
      setHabits(updated);
      setPendingDeleteIndex(null);
    } else {
      setPendingDeleteIndex(index);
    }
  }

  function handleColorChange(
    key: "backgroundColor" | "accentColor",
    event: ChangeEvent<HTMLInputElement>
  ) {
    setSettings((prev) => ({ ...prev, [key]: event.target.value }));
  }

  return (
    <>
      {/* Shake animation */}
      <style>{`
        @keyframes shake {
          0% { transform: translateX(0); }
          20% { transform: translateX(-4px); }
          40% { transform: translateX(4px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
          100% { transform: translateX(0); }
        }
      `}</style>

      <main
        style={{
          minHeight: mainMinHeight,
          display: "flex",
          justifyContent: "center",
          alignItems: settings.compactMode ? "flex-start" : "center",
          fontFamily: "system-ui",
          background: settings.backgroundColor,
          color: "white",
          padding: "20px"
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "520px",
            background: "rgba(0,0,0,0.35)",
            border: `1px solid ${settings.accentColor}33`,
            padding: cardPadding,
            borderRadius: "12px",
            position: "relative"
          }}
        >
          {/* Header with title/subtitle and gear */}
          <div
            style={{
              marginBottom: settings.compactMode ? "10px" : "16px",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "12px"
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  textAlign: "left",
                  fontSize: headerTitleSize,
                  fontWeight: 600,
                  marginBottom: "4px",
                  wordBreak: "break-word"
                }}
              >
                {settings.title || "Untitled Tracker"}
              </div>
              <div
                style={{
                  fontSize: headerSubtitleSize,
                  opacity: 0.8,
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word"
                }}
              >
                {settings.subtitle}
              </div>
            </div>

            <button
              onClick={() => setShowSettings((prev) => !prev)}
              aria-label="Settings"
              style={{
                flexShrink: 0,
                width: "32px",
                height: "32px",
                borderRadius: "999px",
                border: `1px solid ${settings.accentColor}66`,
                background: "rgba(0,0,0,0.4)",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                fontSize: "16px"
              }}
            >
              ⚙
            </button>
          </div>

          {/* Settings panel */}
          {showSettings && (
            <div
              style={{
                marginBottom: sectionBottomMargin,
                padding: "12px 12px 14px",
                borderRadius: "10px",
                background: "rgba(0,0,0,0.6)",
                border: "1px solid rgba(255,255,255,0.12)",
                fontSize: "12px"
              }}
            >
              <div style={{ marginBottom: "10px", fontWeight: 600 }}>
                Settings
              </div>

              {/* Title */}
              <div style={{ marginBottom: "12px" }}>
                <div style={{ marginBottom: "4px" }}>Title</div>
                <input
                  value={settings.title}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, title: e.target.value }))
                  }
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    borderRadius: "6px",
                    border: "1px solid rgba(255,255,255,0.25)",
                    background: "rgba(0,0,0,0.4)",
                    color: "white",
                    fontSize: "12px"
                  }}
                />
              </div>

              {/* Subtitle */}
              <div style={{ marginBottom: "14px" }}>
                <div style={{ marginBottom: "4px" }}>Subtitle</div>
                <textarea
                  value={settings.subtitle}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      subtitle: e.target.value
                    }))
                  }
                  rows={2}
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    borderRadius: "6px",
                    border: "1px solid rgba(255,255,255,0.25)",
                    background: "rgba(0,0,0,0.4)",
                    color: "white",
                    fontSize: "12px",
                    resize: "vertical"
                  }}
                />
              </div>

              {/* Colors */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "12px",
                  marginBottom: "10px"
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ marginBottom: "4px" }}>Background</div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}
                  >
                    <input
                      type="color"
                      value={settings.backgroundColor}
                      onChange={(e) =>
                        handleColorChange("backgroundColor", e)
                      }
                      style={{
                        width: "28px",
                        height: "28px",
                        borderRadius: "8px",
                        border: "none",
                        padding: 0
                      }}
                    />
                    <input
                      value={settings.backgroundColor}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          backgroundColor: e.target.value
                        }))
                      }
                      style={{
                        flex: 1,
                        padding: "6px 8px",
                        borderRadius: "6px",
                        border: "1px solid rgba(255,255,255,0.3)",
                        background: "rgba(0,0,0,0.3)",
                        color: "white",
                        fontSize: "11px"
                      }}
                    />
                  </div>
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ marginBottom: "4px" }}>Accent</div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px"
                    }}
                  >
                    <input
                      type="color"
                      value={settings.accentColor}
                      onChange={(e) => handleColorChange("accentColor", e)}
                      style={{
                        width: "28px",
                        height: "28px",
                        borderRadius: "8px",
                        border: "none",
                        padding: 0
                      }}
                    />
                    <input
                      value={settings.accentColor}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          accentColor: e.target.value
                        }))
                      }
                      style={{
                        flex: 1,
                        padding: "6px 8px",
                        borderRadius: "6px",
                        border: "1px solid rgba(255,255,255,0.3)",
                        background: "rgba(0,0,0,0.3)",
                        color: "white",
                        fontSize: "11px"
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Compact mode toggle */}
              <div style={{ marginTop: "4px" }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    cursor: "pointer"
                  }}
                >
                  <input
                    type="checkbox"
                    checked={settings.compactMode}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        compactMode: e.target.checked
                      }))
                    }
                  />
                  <span>Compact mode (better for Notion embeds)</span>
                </label>
              </div>
            </div>
          )}

          {/* Stats */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "10px",
              marginBottom: sectionBottomMargin,
              fontSize: statsFontSize,
              opacity: 0.9
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "11px",
                  textTransform: "uppercase",
                  opacity: 0.7
                }}
              >
                Habits
              </div>
              <div style={{ fontSize: statsNumberSize, fontWeight: 600 }}>
                {totalHabits}
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: "11px",
                  textTransform: "uppercase",
                  opacity: 0.7
                }}
              >
                Total days
              </div>
              <div style={{ fontSize: statsNumberSize, fontWeight: 600 }}>
                {totalDays}
              </div>
            </div>
          </div>

          {/* New Habit */}
          <label style={{ marginBottom: "8px", display: "block" }}>
            New Habit:
          </label>
          <input
            value={habitName}
            onChange={(e) => setHabitName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addHabit();
            }}
            placeholder="e.g. Pray, Run, Study…"
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "8px",
              marginBottom: "10px",
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.2)",
              color: "white",
              animation: shake ? "shake 0.4s" : "none"
            }}
          />

          <button
            onClick={addHabit}
            style={{
              width: "100%",
              padding: "11px",
              background: settings.accentColor,
              border: "none",
              borderRadius: "8px",
              color: "white",
              fontWeight: "bold",
              marginBottom: sectionBottomMargin,
              cursor: "pointer"
            }}
          >
            Add Habit
          </button>

          {/* Habit list */}
          {habits.length === 0 && (
            <p style={{ textAlign: "center", fontSize: "14px", opacity: 0.7 }}>
              No habits yet.
            </p>
          )}

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: habitGap
            }}
          >
            {habits.map((habit, index) => (
              <div
                key={index}
                style={{
                  background: "rgba(0,0,0,0.4)",
                  border: "1px solid rgba(255,255,255,0.18)",
                  padding: habitCardPadding,
                  borderRadius: "10px"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "8px"
                  }}
                >
                  <div>
                    <strong>{habit.name}</strong>
                    <div style={{ fontSize: "13px", opacity: 0.7 }}>
                      {habit.streak} day{habit.streak === 1 ? "" : "s"}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteClick(index)}
                    style={{
                      fontSize: "12px",
                      padding: "4px 8px",
                      borderRadius: "999px",
                      border:
                        pendingDeleteIndex === index
                          ? `1px solid #f97373`
                          : `1px solid ${settings.accentColor}88`,
                      background:
                        pendingDeleteIndex === index
                          ? "rgba(248,113,113,0.2)"
                          : "transparent",
                      color:
                        pendingDeleteIndex === index
                          ? "#fecaca"
                          : settings.accentColor,
                      cursor: "pointer"
                    }}
                  >
                    {pendingDeleteIndex === index ? "Confirm?" : "Remove"}
                  </button>
                </div>

                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    onClick={() => incrementStreak(index)}
                    style={{
                      flex: 1,
                      padding: "9px",
                      background: "#059669",
                      border: "none",
                      borderRadius: "8px",
                      color: "white",
                      cursor: "pointer"
                    }}
                  >
                    +1 Day
                  </button>
                  <button
                    onClick={() => resetStreak(index)}
                    style={{
                      flex: 1,
                      padding: "9px",
                      background: "#b91c1c",
                      border: "none",
                      borderRadius: "8px",
                      color: "white",
                      cursor: "pointer"
                    }}
                  >
                    Reset
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
