import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { LogOut, Package, Library as LibraryIcon, UserCircle } from 'lucide-react'
import type { Game, Order } from '../types'
import * as api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import GameCard from '../components/GameCard'
import PageHeader from '../components/PageHeader'
import { LoadingState } from '../components/StateViews'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatDate, formatPrice } from '../lib/format'

type Tab = 'profile' | 'orders' | 'library'

export default function Account() {
  useDocumentTitle('My Account')
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('profile')

  if (!user) return null // RequireAuth guards this; satisfies the type-checker

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const onLogout = async () => {
    await logout()
    navigate('/')
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile', icon: <UserCircle className="h-4 w-4" /> },
    { id: 'orders', label: 'Orders', icon: <Package className="h-4 w-4" /> },
    { id: 'library', label: 'Library', icon: <LibraryIcon className="h-4 w-4" /> },
  ]

  return (
    <div>
      <PageHeader eyebrow="Your account" title={`Hi, ${user.name.split(' ')[0]}`} />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[220px_1fr]">
          {/* Sidebar */}
          <aside>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/20 text-lg font-bold text-brand">
                {initials || <UserCircle className="h-6 w-6" />}
              </div>
              <div className="min-w-0">
                <div className="truncate font-semibold text-white">{user.name}</div>
                <div className="truncate text-xs text-white/50">{user.email}</div>
              </div>
            </div>

            <nav className="space-y-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    tab === t.id ? 'bg-brand/15 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
              <button
                type="button"
                onClick={onLogout}
                className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/60 transition-colors hover:bg-white/5 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </nav>
          </aside>

          {/* Content */}
          <div>
            {tab === 'profile' && <Profile user={user} />}
            {tab === 'orders' && <Orders />}
            {tab === 'library' && <Library />}
          </div>
        </div>
      </div>
    </div>
  )
}

function Profile({ user }: { user: import('../types').User }) {
  return (
    <div className="rounded-xl border border-white/10 bg-ink-800 p-6">
      <h2 className="text-lg font-semibold text-white">Profile</h2>
      <dl className="mt-4 divide-y divide-white/5">
        <Row label="Name" value={user.name} />
        <Row label="Email" value={user.email} />
        <Row label="Role" value={user.role === 'ADMIN' ? 'Administrator' : 'Member'} />
        {user.createdAt && <Row label="Member since" value={formatDate(user.createdAt)} />}
      </dl>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-3">
      <dt className="text-sm text-white/50">{label}</dt>
      <dd className="text-sm font-medium text-white">{value}</dd>
    </div>
  )
}

function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  useEffect(() => {
    api.listOrders().then((res) => setOrders(res.data)).catch(() => setOrders([]))
  }, [])

  if (orders === null) return <LoadingState label="Loading orders…" />
  if (orders.length === 0)
    return (
      <EmptyState
        icon={<Package className="h-8 w-8" />}
        title="No orders yet"
        body="When you buy a game, your order history will appear here."
        cta
      />
    )

  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <div key={o.id} className="rounded-xl border border-white/10 bg-ink-800 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 text-sm">
            <div>
              <span className="font-mono text-white">#{o.id.slice(-8).toUpperCase()}</span>
              <span className="ml-3 text-white/40">{formatDate(o.createdAt)}</span>
            </div>
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs font-semibold text-emerald-300">
              {o.status}
            </span>
          </div>
          <ul className="mt-3 space-y-1.5">
            {o.items.map((it) => (
              <li key={it.id} className="flex justify-between text-sm">
                <span className="text-white/80">
                  {it.title}
                  {it.quantity > 1 && <span className="text-white/40"> × {it.quantity}</span>}
                </span>
                <span className="text-white/60">{formatPrice(it.price * it.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-white/10 pt-3 text-sm font-semibold text-white">
            <span>Total</span>
            <span>{formatPrice(o.total)}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

function Library() {
  const [games, setGames] = useState<Game[] | null>(null)
  useEffect(() => {
    api.getLibrary().then((res) => setGames(res.data)).catch(() => setGames([]))
  }, [])

  if (games === null) return <LoadingState label="Loading library…" />
  if (games.length === 0)
    return (
      <EmptyState
        icon={<LibraryIcon className="h-8 w-8" />}
        title="Your library is empty"
        body="Games you own will show up here, ready to download."
        cta
      />
    )

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {games.map((g) => (
        <GameCard key={g.id} game={g} />
      ))}
    </div>
  )
}

function EmptyState({
  icon,
  title,
  body,
  cta,
}: {
  icon: React.ReactNode
  title: string
  body: string
  cta?: boolean
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-ink-900 px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5 text-white/40">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-white/50">{body}</p>
      {cta && (
        <Link
          to="/browse"
          className="mt-6 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          Browse games
        </Link>
      )}
    </div>
  )
}
