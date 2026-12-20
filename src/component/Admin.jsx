import React from 'react'

const Admin = ({ onLogout }) => {
  return (
    <div>

        <button
          type="button"
          onClick={onLogout}
          style={{
            backgroundColor: '#dc2626',
            color: '#ffffff',
            border: 'none',
            padding: '9px 15px',
            borderRadius: '5px',
            fontWeight: '700',
            fontSize: '12.5px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
        
    </div>
  )
}

export default Admin