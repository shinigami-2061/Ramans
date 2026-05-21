import React from 'react'

function Navbar({ user, onLogout }) {
  return (
    <nav className="flex items-center justify-between px-8 py-4 bg-white border-b border-gray-200">
      <h2 className="text-xl font-semibold text-gray-900">ExpenseTracker</h2>

      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-600">Welcome, {user?.name || 'Guest'}</span>
        <button
          onClick={() => onLogout && onLogout()}
          className="px-4 py-1.5 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-100"
        >
          Logout
        </button>
      </div>
    </nav>
  )
}

export default Navbar