import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Satellite,
  Flame,
  LifeBuoy,
  FileCheck2,
  BarChart3,
  BellRing,
  ChevronLeft,
  ChevronRight,
  LogOut,
  LogIn,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/auth';

export const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, isAuthenticated, role, logout, quickLoginDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { label: 'Command Center', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Live Detections', path: '/detections', icon: Satellite },
    { label: 'Incidents', path: '/incidents', icon: Flame },
    { label: 'Response Operations', path: '/response', icon: LifeBuoy },
    { label: 'Field Reports', path: '/reports', icon: FileCheck2 },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Alerts', path: '/alerts', icon: BellRing },
  ];

  const handleRoleSwitch = async (targetRole: UserRole) => {
    try {
      await quickLoginDemo(targetRole);
    } catch (err) {
      console.error('Error switching role', err);
    }
  };

  return (
    <aside
      className={`relative bg-white border-r border-slate-200 flex flex-col transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200 bg-white">
        {!collapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-maroon-800 flex items-center justify-center text-white shadow-sm">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <div className="font-extrabold text-sm tracking-tight text-slate-900 leading-tight">
                FIRELENS
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                Wildfire Platform
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto w-7 h-7 rounded-md bg-maroon-800 flex items-center justify-center text-white shadow-sm">
            <Flame className="w-4 h-4" />
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors ${
            collapsed ? 'hidden' : 'block'
          }`}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Collapse button when collapsed */}
      {collapsed && (
        <button
          onClick={() => setCollapsed(false)}
          className="mx-auto my-2 p-1.5 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          title="Expand sidebar"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || (item.path === '/dashboard' && location.pathname === '/');
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive: active }) => {
                const isCurrent = active || isActive;
                return `flex items-center gap-3 px-3 py-2 rounded-md text-xs transition-colors ${
                  isCurrent
                    ? 'bg-maroon-50 text-maroon-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`;
              }}
              title={collapsed ? item.label : undefined}
            >
              <Icon
                className={`w-4 h-4 flex-shrink-0 transition-colors ${
                  isActive ? 'text-maroon-800' : 'text-slate-400 group-hover:text-slate-600'
                }`}
              />
              {!collapsed && (
                <span className="flex-1 tracking-normal">{item.label}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom User / Role Section */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/70">
        {isAuthenticated && user ? (
          <div>
            {!collapsed && (
              <div className="mb-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="truncate">
                    <div className="text-xs font-semibold text-slate-800 truncate">
                      {user.full_name || user.email}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {user.organization || user.email}
                    </div>
                  </div>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-maroon-100 text-maroon-900 uppercase">
                    {role}
                  </span>
                </div>

                {/* Role Switcher Demo */}
                <div className="mt-2 pt-2 border-t border-slate-200">
                  <div className="text-[10px] text-slate-500 font-medium mb-1.5 flex items-center gap-1">
                    <UserCheck className="w-3 h-3 text-maroon-700" />
                    <span>Demo Role Switch:</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['ADMIN', 'NGO', 'COMMUNITY'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => handleRoleSwitch(r)}
                        className={`text-[9px] py-1 rounded border transition-colors ${
                          role === r
                            ? 'bg-maroon-800 text-white border-maroon-800 font-semibold'
                            : 'bg-white text-slate-600 hover:text-slate-900 border-slate-200'
                        }`}
                      >
                        {r === 'COMMUNITY' ? 'COMM' : r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={logout}
              className={`w-full flex items-center justify-center gap-2 py-1.5 rounded text-xs text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors ${
                collapsed ? 'p-2' : 'px-3'
              }`}
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
        ) : (
          <div>
            {!collapsed ? (
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/login')}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-maroon-800 hover:bg-maroon-900 text-xs font-semibold text-white transition-colors shadow-sm"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Operator Sign In</span>
                </button>

                <div className="text-[10px] text-slate-500 text-center font-medium">
                  Demo Quick Access:
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(['ADMIN', 'NGO', 'COMMUNITY'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      onClick={() => handleRoleSwitch(r)}
                      className="text-[9px] py-1 rounded bg-white border border-slate-200 text-slate-600 hover:text-maroon-800 hover:border-maroon-300 font-medium"
                    >
                      {r === 'COMMUNITY' ? 'COMM' : r}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="w-full flex items-center justify-center p-2 rounded text-slate-600 hover:text-maroon-800"
                title="Sign In"
              >
                <LogIn className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
