import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const ROLES = ['Admin', 'Security', 'HOD', 'Principal', 'Staff'];

const roleColor = {
  Admin:     'bg-red-500/20 text-red-400',
  Security:  'bg-orange-500/20 text-orange-400',
  HOD:       'bg-blue-500/20 text-blue-400',
  Principal: 'bg-purple-500/20 text-purple-400',
  Staff:     'bg-slate-500/20 text-slate-400',
};

const activityLog = [
  { time: '2026-08-12 14:35', action: 'Viewed Live Feed — Main Entrance'    },
  { time: '2026-08-12 13:10', action: 'Resolved Incident INC-003'           },
  { time: '2026-08-12 10:00', action: 'Registered new camera — Back Gate'   },
  { time: '2026-08-12 09:00', action: 'Generated AI Report — INC-001'       },
  { time: '2026-08-11 17:30', action: 'Updated notification settings'        },
];

export default function ProfilePage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    fullName: 'Admin User',
    email: 'admin@camard.ai',
    phone: '+91 98765 43210',
    role: 'Admin',
    organization: 'ABC Engineering College',
    joinedDate: '2026-08-01',
  });
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [profileSaved,  setProfileSaved]  = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const handleProfileSave = (e) => {
    e.preventDefault();
    // TODO: PUT /api/users/profile
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (passwords.newPass !== passwords.confirm) {
      setPasswordError('New passwords do not match.');
      return;
    }
    if (passwords.newPass.length < 8) {
      setPasswordError('Password must be at least 8 characters.');
      return;
    }
    setPasswordError('');
    // TODO: PUT /api/users/change-password
    setPasswordSaved(true);
    setPasswords({ current: '', newPass: '', confirm: '' });
    setTimeout(() => setPasswordSaved(false), 3000);
  };

  const handleLogout = () => {
    // TODO: clear JWT token
    navigate('/login');
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-900">
      <Navbar pageTitle="My Profile" />

      <main className="flex-1 p-6 space-y-6 max-w-4xl">

        {/* Profile header card */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
            {profile.fullName.charAt(0)}
          </div>
          <div>
            <h2 className="text-white text-xl font-bold">{profile.fullName}</h2>
            <p className="text-slate-400 text-sm">{profile.email}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColor[profile.role]}`}>
                {profile.role}
              </span>
              <span className="text-slate-500 text-xs">{profile.organization}</span>
              <span className="text-slate-500 text-xs">Joined {profile.joinedDate}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="ml-auto bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-medium px-4 py-2 rounded-lg transition-colors border border-red-500/30"
          >
            🚪 Logout
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Edit profile */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h3 className="text-white font-semibold text-lg mb-5">Edit Profile</h3>
            {profileSaved && (
              <div className="mb-4 bg-green-500/20 border border-green-500 text-green-400 text-sm px-4 py-2 rounded-lg">
                Profile updated successfully.
              </div>
            )}
            <form onSubmit={handleProfileSave} className="space-y-4">
              {[
                { key: 'fullName',     label: 'Full Name',     type: 'text'  },
                { key: 'email',        label: 'Email',         type: 'email' },
                { key: 'phone',        label: 'Phone',         type: 'tel'   },
                { key: 'organization', label: 'Organization',  type: 'text'  },
              ].map(({ key, label, type }) => (
                <div key={key}>
                  <label className="block text-sm text-slate-300 mb-1">{label}</label>
                  <input
                    type={type}
                    value={profile[key]}
                    onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm text-slate-300 mb-1">Role</label>
                <input
                  value={profile.role} disabled
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-700/40 border border-slate-600 text-slate-400 cursor-not-allowed"
                />
                <p className="text-slate-500 text-xs mt-1">Role can only be changed by an Admin.</p>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors"
              >
                Update Profile
              </button>
            </form>
          </div>

          <div className="space-y-6">
            {/* Change Password */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-white font-semibold text-lg mb-5">Change Password</h3>
              {passwordSaved && (
                <div className="mb-4 bg-green-500/20 border border-green-500 text-green-400 text-sm px-4 py-2 rounded-lg">
                  Password changed successfully.
                </div>
              )}
              {passwordError && (
                <div className="mb-4 bg-red-500/20 border border-red-500 text-red-400 text-sm px-4 py-2 rounded-lg">
                  {passwordError}
                </div>
              )}
              <form onSubmit={handlePasswordSave} className="space-y-4">
                {[
                  { key: 'current', label: 'Current Password'  },
                  { key: 'newPass', label: 'New Password'       },
                  { key: 'confirm', label: 'Confirm Password'   },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-sm text-slate-300 mb-1">{label}</label>
                    <input
                      type="password"
                      value={passwords[key]}
                      onChange={(e) => setPasswords((p) => ({ ...p, [key]: e.target.value }))}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ))}
                <button
                  type="submit"
                  className="w-full bg-slate-600 hover:bg-slate-500 text-white font-semibold py-2.5 rounded-lg transition-colors"
                >
                  Change Password
                </button>
              </form>
            </div>

            {/* Activity log */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-white font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {activityLog.map((log, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <span className="text-slate-500 text-xs w-36 flex-shrink-0 pt-0.5">{log.time}</span>
                    <span className="text-slate-300">{log.action}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
