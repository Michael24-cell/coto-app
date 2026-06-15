'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useTrainer } from '@/hooks/useTrainer'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Users, CalendarDays, LayoutDashboard, FileText, LogOut, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Sidebar() {
  const trainer = useTrainer()
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      setCollapsed(window.innerWidth <= 1024)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const initials = trainer.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <aside className={cn('sidebar', collapsed && 'collapsed')}>
      {/* Trainer branding header */}
      <div className="sidebar-header">
        {trainer.logo_url ? (
          <Image
            src={trainer.logo_url}
            alt={trainer.name}
            width={36}
            height={36}
            className="trainer-logo"
          />
        ) : (
          <div className="trainer-logo flex items-center justify-center font-sans text-sm font-semibold text-text-secondary">
            {initials}
          </div>
        )}
        {!collapsed && (
          <div className="min-w-0">
            <p className="trainer-name">{trainer.business_name ?? trainer.name}</p>
            {trainer.business_name && (
              <p className="trainer-business">{trainer.name}</p>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3">
        <Link
          href="/today"
          className={cn('nav-item', pathname.startsWith('/today') && 'active')}
        >
          <CalendarDays className="nav-icon" />
          {!collapsed && <span>Today</span>}
        </Link>

        <Link
          href="/clients"
          className={cn('nav-item', pathname.startsWith('/clients') && 'active')}
        >
          <Users className="nav-icon" />
          {!collapsed && <span>Clients</span>}
        </Link>

        {/* Stubbed — coming soon */}
        <div
          className={cn('nav-item opacity-40 cursor-not-allowed')}
          title="Coming soon"
        >
          <LayoutDashboard className="nav-icon" />
          {!collapsed && <span>Dashboard</span>}
        </div>

        <div
          className={cn('nav-item opacity-40 cursor-not-allowed')}
          title="Coming soon"
        >
          <FileText className="nav-icon" />
          {!collapsed && <span>Reports</span>}
        </div>
      </nav>

      {/* Collapse toggle + sign out */}
      <div className="border-t border-border-subtle py-3">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="nav-item w-full"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="nav-icon" />
          ) : (
            <>
              <ChevronLeft className="nav-icon" />
              <span>Collapse</span>
            </>
          )}
        </button>

        <button
          onClick={handleSignOut}
          className="nav-item w-full text-text-secondary hover:text-status-error"
        >
          <LogOut className="nav-icon" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  )
}
