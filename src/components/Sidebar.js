'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, ListTodo, Activity, Server, Settings, 
  Network, Clock, FileText 
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  const mainLinks = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/queues', label: 'Queues', icon: ListTodo },
    { href: '/jobs', label: 'Job Explorer', icon: Activity },
    { href: '/workers', label: 'Workers', icon: Server },
  ];

  const systemLinks = [
    { href: '/logs', label: 'Execution Logs', icon: FileText },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <Network size={20} color="#ffffff" />
          </div>
          <div>
            <div className="sidebar-title">QueueFlow</div>
            <div className="sidebar-subtitle">Task Engine</div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Main</div>
        {mainLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon"><Icon size={18} /></span>
              {link.label}
            </Link>
          );
        })}

        <div className="sidebar-section-label">System</div>
        {systemLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon"><Icon size={18} /></span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-status">
          <span className="pulse-dot"></span>
          System Operational
        </div>
      </div>
    </aside>
  );
}
