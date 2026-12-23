
import { useState } from 'react'
import './App.css'

function App() {
  const [activePage, setActivePage] = useState('Overview')

  const navigation = [
    { icon: '⌂', label: 'Overview' },
    { icon: '◉', label: 'My Workouts' },
    { icon: '♧', label: 'Nutrition' },
    { icon: '▥', label: 'Progress' },
    { icon: '♡', label: 'Habits' },
  ]

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">F</div>
          <span>FITFLOW</span>
        </div>

        <p className="nav-heading">MENU</p>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.label}
              className={`nav-item ${activePage === item.label ? 'active' : ''}`}
              onClick={() => setActivePage(item.label)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>Your Profile</strong>
              <small>Personal account</small>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="breadcrumb">My workspace / {activePage}</p>
          </div>
          <div className="topbar-right">
            <button className="icon-button">♧</button>
            <div className="avatar">S</div>
          </div>
        </header>

        <section className="dashboard">

          <div className="welcome-section">
            <div>
              <p className="eyebrow">YOUR FITNESS JOURNEY</p>
              <h1>Good morning, Shruti <span>✦</span></h1>
              <p className="subtitle">
                Small steps every day create remarkable changes.
              </p>
            </div>
            <div className="date-pill">Today · Your daily overview</div>
          </div>

          {/* DAILY SUMMARY */}
          <div className="section-heading">
            <div>
              <h2>Your daily overview</h2>
              <p>Here's how your day is shaping up.</p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Calories consumed</span>
                <span className="stat-icon terracotta">◉</span>
              </div>
              <h3>0 <small>kcal</small></h3>
              <div className="progress-track">
                <div className="progress-fill calories"></div>
              </div>
              <p>Daily goal: 2,000 kcal</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Protein intake</span>
                <span className="stat-icon blue">◇</span>
              </div>
              <h3>0 <small>g</small></h3>
              <div className="progress-track">
                <div className="progress-fill protein"></div>
              </div>
              <p>Daily goal: 100 g</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Workout</span>
                <span className="stat-icon green">↗</span>
              </div>
              <h3>0 <small>min</small></h3>
              <div className="progress-track">
                <div className="progress-fill workout"></div>
              </div>
              <p>No workout logged yet</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Water intake</span>
                <span className="stat-icon purple">♧</span>
              </div>
              <h3>0 <small>glasses</small></h3>
              <div className="progress-track">
                <div className="progress-fill water"></div>
              </div>
              <p>Daily goal: 8 glasses</p>
            </div>
          </div>

          {/* WORKOUT AND NUTRITION */}
          <div className="content-grid">

            <div className="content-card workout-card">
              <div className="card-heading">
                <div>
                  <p className="eyebrow">STAY ACTIVE</p>
                  <h2>Today's workout</h2>
                </div>
                <span className="card-symbol">↗</span>
              </div>

              <div className="workout-illustration">✦</div>
              <h3>Ready to move?</h3>
              <p>Your personalised workout will appear here.</p>
              <button className="primary-button">
                Explore workouts →
              </button>
            </div>

            <div className="content-card nutrition-card">
              <div className="card-heading">
                <div>
                  <p className="eyebrow">EAT WELL</p>
                  <h2>Nutrition today</h2>
                </div>
                <span className="card-symbol">♡</span>
              </div>

              <div className="nutrition-placeholder">
                <div className="nutrition-circle">
                  <span>0%</span>
                  <small>consumed</small>
                </div>
              </div>

              <h3>Your food diary</h3>
              <p>Start logging your meals to track your nutrition.</p>
              <button className="secondary-button">
                Log your food →
              </button>
            </div>

          </div>

          <footer>
            FITFLOW · Your Fitness. Your Rhythm.
          </footer>

        </section>
      </main>
    </div>
  )
}

export default App
