import { useState } from 'react'
import { Search, Plus, Edit, Trash2, UserCircle, Shield, Mail, Phone, Key, Check, X, ChevronDown, ChevronUp, Settings } from 'lucide-react'

interface UsersProps {
  user: any
}

// ─── Default Roles & Permissions ───────────────────────────────────────────
const DEFAULT_PERMISSIONS = [
  { key: 'new_enquiry',       label: 'New Enquiry',         group: 'Enquiries' },
  { key: 'view_enquiries',    label: 'View Enquiries',      group: 'Enquiries' },
  { key: 'edit_enquiries',    label: 'Edit Enquiries',      group: 'Enquiries' },
  { key: 'delete_enquiries',  label: 'Delete Enquiries',    group: 'Enquiries' },
  { key: 'view_quotes',       label: 'View Quotes',         group: 'Quotes' },
  { key: 'create_quotes',     label: 'Create Quotes',       group: 'Quotes' },
  { key: 'send_quotes',       label: 'Send Quotes',         group: 'Quotes' },
  { key: 'delete_quotes',     label: 'Delete Quotes',       group: 'Quotes' },
  { key: 'view_rates',        label: 'View Rates',          group: 'Rate Management' },
  { key: 'add_rates',         label: 'Add Rates',           group: 'Rate Management' },
  { key: 'edit_rates',        label: 'Edit Rates',          group: 'Rate Management' },
  { key: 'delete_rates',      label: 'Delete Rates',        group: 'Rate Management' },
  { key: 'view_agents',       label: 'View Agents',         group: 'Agents' },
  { key: 'manage_agents',     label: 'Manage Agents',       group: 'Agents' },
  { key: 'view_guests',       label: 'View Guests',         group: 'Guests' },
  { key: 'manage_guests',     label: 'Manage Guests',       group: 'Guests' },
  { key: 'view_reports',      label: 'View Reports',        group: 'Reports' },
  { key: 'export_reports',    label: 'Export Reports',      group: 'Reports' },
  { key: 'manage_users',      label: 'Manage Users',        group: 'Admin' },
  { key: 'manage_roles',      label: 'Manage Roles',        group: 'Admin' },
  { key: 'system_settings',   label: 'System Settings',     group: 'Admin' },
]

const DEFAULT_ROLES: Role[] = [
  {
    id: 'admin',
    name: 'ADMIN',
    color: 'red',
    description: 'Full system access. Can manage users, roles, rates and all modules.',
    isDefault: true,
    permissions: DEFAULT_PERMISSIONS.map(p => p.key),
  },
  {
    id: 'contracting_team',
    name: 'CONTRACTING TEAM',
    color: 'purple',
    description: 'Manages hotel rates, transfers, visa, attractions and all rate uploads.',
    isDefault: true,
    permissions: ['view_rates', 'add_rates', 'edit_rates', 'delete_rates', 'view_reports'],
  },
  {
    id: 'sales_tl',
    name: 'SALES TL',
    color: 'blue',
    description: 'Sales Team Leader. Full sales access + team oversight.',
    isDefault: true,
    permissions: ['new_enquiry', 'view_enquiries', 'edit_enquiries', 'view_quotes', 'create_quotes', 'send_quotes', 'view_agents', 'manage_agents', 'view_guests', 'manage_guests', 'view_reports', 'export_reports'],
  },
  {
    id: 'sales',
    name: 'SALES',
    color: 'green',
    description: 'Sales executive. Can create enquiries and generate quotes.',
    isDefault: true,
    permissions: ['new_enquiry', 'view_enquiries', 'edit_enquiries', 'view_quotes', 'create_quotes', 'send_quotes', 'view_agents', 'view_guests'],
  },
  {
    id: 'tl',
    name: 'TL',
    color: 'amber',
    description: 'Team Leader. Oversees reservation executives and approves quotes.',
    isDefault: true,
    permissions: ['new_enquiry', 'view_enquiries', 'edit_enquiries', 'delete_enquiries', 'view_quotes', 'create_quotes', 'send_quotes', 'delete_quotes', 'view_agents', 'manage_agents', 'view_guests', 'manage_guests', 'view_reports'],
  },
  {
    id: 'reservation_exec',
    name: 'RESERVATION EXEC',
    color: 'cyan',
    description: 'Handles reservations, enters enquiries and processes quotes.',
    isDefault: true,
    permissions: ['new_enquiry', 'view_enquiries', 'edit_enquiries', 'view_quotes', 'create_quotes', 'view_agents', 'view_guests'],
  },
]

interface Role {
  id: string
  name: string
  color: string
  description: string
  isDefault: boolean
  permissions: string[]
}

interface UserEntry {
  id: number
  name: string
  email: string
  role: string
  phone: string
  status: 'active' | 'inactive'
  createdAt: string
  lastLogin: string
}

const ROLE_COLOR_MAP: Record<string, string> = {
  red:    'bg-red-100 text-red-700 border-red-200',
  purple: 'bg-purple-100 text-purple-700 border-purple-200',
  blue:   'bg-blue-100 text-blue-700 border-blue-200',
  green:  'bg-green-100 text-green-700 border-green-200',
  amber:  'bg-amber-100 text-amber-700 border-amber-200',
  cyan:   'bg-cyan-100 text-cyan-700 border-cyan-200',
  orange: 'bg-orange-100 text-orange-700 border-orange-200',
  pink:   'bg-pink-100 text-pink-700 border-pink-200',
}

const COLOR_OPTIONS = ['red','purple','blue','green','amber','cyan','orange','pink']

const PERMISSION_GROUPS = [...new Set(DEFAULT_PERMISSIONS.map(p => p.group))]

export default function Users({ user }: UsersProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users')
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [showAddUserModal, setShowAddUserModal] = useState(false)
  const [showAddRoleModal, setShowAddRoleModal] = useState(false)
  const [showEditRoleModal, setShowEditRoleModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const [expandedRole, setExpandedRole] = useState<string | null>(null)
  const [editingRole, setEditingRole] = useState<Role | null>(null)

  const [roles, setRoles] = useState<Role[]>(DEFAULT_ROLES)

  const [users, setUsers] = useState<UserEntry[]>([
    { id: 1, name: 'Main Admin',          email: 'admin@dubaitours.com',        role: 'admin',            phone: '+971 50 123 4567', status: 'active',   createdAt: '2024-01-01', lastLogin: '2025-01-28 09:30' },
    { id: 2, name: 'Ahmed Al Mansouri',   email: 'ahmed@dubaitours.com',        role: 'sales_tl',         phone: '+971 50 234 5678', status: 'active',   createdAt: '2024-02-15', lastLogin: '2025-01-28 10:15' },
    { id: 3, name: 'Sara Khalid',         email: 'sara@dubaitours.com',         role: 'sales',            phone: '+971 50 345 6789', status: 'active',   createdAt: '2024-03-20', lastLogin: '2025-01-28 08:45' },
    { id: 4, name: 'Mohammed Hassan',     email: 'contracting@dubaitours.com',  role: 'contracting_team', phone: '+971 50 456 7890', status: 'active',   createdAt: '2024-04-10', lastLogin: '2025-01-27 16:20' },
    { id: 5, name: 'Fatima Al Zaabi',     email: 'fatima@dubaitours.com',       role: 'reservation_exec', phone: '+971 50 567 8901', status: 'active',   createdAt: '2024-05-01', lastLogin: '2025-01-28 11:00' },
    { id: 6, name: 'Khalid Rahman',       email: 'khalid@dubaitours.com',       role: 'tl',               phone: '+971 50 678 9012', status: 'active',   createdAt: '2024-06-01', lastLogin: '2025-01-27 14:30' },
    { id: 7, name: 'Layla Nasser',        email: 'layla@dubaitours.com',        role: 'reservation_exec', phone: '+971 50 789 0123', status: 'inactive', createdAt: '2024-07-10', lastLogin: '2025-01-20 11:30' },
  ])

  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'reservation_exec', phone: '' })
  const [newRole, setNewRole] = useState<{ name: string; color: string; description: string; permissions: string[] }>({
    name: '', color: 'blue', description: '', permissions: []
  })

  // Only admin can access this page
  if (user?.role !== 'admin') {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <Shield className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-red-800 mb-2">Access Denied</h2>
          <p className="text-red-600">Only Admin can access User Management.</p>
        </div>
      </div>
    )
  }

  const getRoleById = (id: string) => roles.find(r => r.id === id)

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = roleFilter === 'all' || u.role === roleFilter
    return matchesSearch && matchesRole
  })

  const handleAddUser = () => {
    if (!newUser.name || !newUser.email) return
    const newEntry: UserEntry = {
      id: users.length + 1,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone,
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0],
      lastLogin: 'Never'
    }
    setUsers([...users, newEntry])
    setShowAddUserModal(false)
    setNewUser({ name: '', email: '', password: '', role: 'reservation_exec', phone: '' })
  }

  const handleDeleteUser = (id: number) => {
    setUsers(users.filter(u => u.id !== id))
  }

  const handleToggleStatus = (id: number) => {
    setUsers(users.map(u => u.id === id ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u))
  }

  const handleAddRole = () => {
    if (!newRole.name) return
    const role: Role = {
      id: newRole.name.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now(),
      name: newRole.name.toUpperCase(),
      color: newRole.color,
      description: newRole.description,
      isDefault: false,
      permissions: newRole.permissions,
    }
    setRoles([...roles, role])
    setShowAddRoleModal(false)
    setNewRole({ name: '', color: 'blue', description: '', permissions: [] })
  }

  const handleDeleteRole = (id: string) => {
    setRoles(roles.filter(r => r.id !== id))
    setShowDeleteConfirm(null)
  }

  const handleSaveEditRole = () => {
    if (!editingRole) return
    setRoles(roles.map(r => r.id === editingRole.id ? editingRole : r))
    setShowEditRoleModal(false)
    setEditingRole(null)
  }

  const togglePermission = (permKey: string, target: 'new' | 'edit') => {
    if (target === 'new') {
      setNewRole(prev => ({
        ...prev,
        permissions: prev.permissions.includes(permKey)
          ? prev.permissions.filter(p => p !== permKey)
          : [...prev.permissions, permKey]
      }))
    } else if (editingRole) {
      setEditingRole(prev => prev ? ({
        ...prev,
        permissions: prev.permissions.includes(permKey)
          ? prev.permissions.filter(p => p !== permKey)
          : [...prev.permissions, permKey]
      }) : prev)
    }
  }

  const toggleAllInGroup = (group: string, target: 'new' | 'edit') => {
    const groupPerms = DEFAULT_PERMISSIONS.filter(p => p.group === group).map(p => p.key)
    if (target === 'new') {
      const allChecked = groupPerms.every(p => newRole.permissions.includes(p))
      setNewRole(prev => ({
        ...prev,
        permissions: allChecked
          ? prev.permissions.filter(p => !groupPerms.includes(p))
          : [...new Set([...prev.permissions, ...groupPerms])]
      }))
    } else if (editingRole) {
      const allChecked = groupPerms.every(p => editingRole.permissions.includes(p))
      setEditingRole(prev => prev ? ({
        ...prev,
        permissions: allChecked
          ? prev.permissions.filter(p => !groupPerms.includes(p))
          : [...new Set([...prev.permissions, ...groupPerms])]
      }) : prev)
    }
  }

  const activeUsers  = users.filter(u => u.status === 'active').length
  const inactiveUsers = users.filter(u => u.status === 'inactive').length

  return (
    <div className="p-6 min-h-screen bg-slate-50">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">User Management</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage users, roles and access permissions</p>
        </div>
        <div className="flex gap-3">
          {activeTab === 'users' && (
            <button onClick={() => setShowAddUserModal(true)}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 rounded-lg font-medium transition-colors text-sm">
              <Plus className="w-4 h-4" /> Add User
            </button>
          )}
          {activeTab === 'roles' && (
            <button onClick={() => setShowAddRoleModal(true)}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors text-sm">
              <Plus className="w-4 h-4" /> Add Role
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Users',   value: users.length,   color: 'blue',   icon: '👥' },
          { label: 'Active',        value: activeUsers,    color: 'green',  icon: '✅' },
          { label: 'Inactive',      value: inactiveUsers,  color: 'red',    icon: '⛔' },
          { label: 'Total Roles',   value: roles.length,   color: 'purple', icon: '🛡️' },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3 shadow-sm">
            <span className="text-2xl">{s.icon}</span>
            <div>
              <p className="text-xs text-slate-500 font-medium">{s.label}</p>
              <p className="text-2xl font-bold text-slate-800">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-white rounded-xl border border-slate-200 p-1 w-fit shadow-sm">
        <button onClick={() => setActiveTab('users')}
          className={`px-6 py-2 rounded-lg font-medium text-sm transition-colors ${activeTab === 'users' ? 'bg-amber-500 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}`}>
          👥 Users
        </button>
        <button onClick={() => setActiveTab('roles')}
          className={`px-6 py-2 rounded-lg font-medium text-sm transition-colors ${activeTab === 'roles' ? 'bg-purple-600 text-white shadow' : 'text-slate-600 hover:bg-slate-100'}`}>
          🛡️ Roles & Permissions
        </button>
      </div>

      {/* ─── USERS TAB ─────────────────────────────────────────────────────── */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          {/* Filters */}
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search users..."
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
            </div>
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400">
              <option value="all">All Roles</option>
              {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider">
                  <th className="text-left py-3 px-4 font-semibold">User</th>
                  <th className="text-left py-3 px-4 font-semibold">Contact</th>
                  <th className="text-left py-3 px-4 font-semibold">Role</th>
                  <th className="text-left py-3 px-4 font-semibold">Status</th>
                  <th className="text-left py-3 px-4 font-semibold">Last Login</th>
                  <th className="text-left py-3 px-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map(u => {
                  const role = getRoleById(u.role)
                  const colorClass = ROLE_COLOR_MAP[role?.color || 'blue']
                  return (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${colorClass}`}>
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800">{u.name}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1">
                          <span className="flex items-center gap-1 text-slate-600 text-xs"><Mail className="w-3 h-3" />{u.email}</span>
                          <span className="flex items-center gap-1 text-slate-500 text-xs"><Phone className="w-3 h-3" />{u.phone}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${colorClass}`}>
                          {role?.name || u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button onClick={() => handleToggleStatus(u.id)}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${u.status === 'active' ? 'bg-green-100 text-green-700 border border-green-200 hover:bg-green-200' : 'bg-red-100 text-red-700 border border-red-200 hover:bg-red-200'}`}>
                          {u.status === 'active' ? '● Active' : '● Inactive'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">{u.lastLogin}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors" title="Reset Password">
                            <Key className="w-4 h-4" />
                          </button>
                          {u.email !== 'admin@dubaitours.com' && (
                            <button onClick={() => handleDeleteUser(u.id)}
                              className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {filteredUsers.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <UserCircle className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p>No users found</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── ROLES TAB ─────────────────────────────────────────────────────── */}
      {activeTab === 'roles' && (
        <div className="space-y-4">
          {roles.map(role => {
            const colorClass = ROLE_COLOR_MAP[role.color] || ROLE_COLOR_MAP['blue']
            const usersWithRole = users.filter(u => u.role === role.id).length
            const isExpanded = expandedRole === role.id
            const permGroups = PERMISSION_GROUPS.map(group => ({
              group,
              perms: DEFAULT_PERMISSIONS.filter(p => p.group === group),
              granted: DEFAULT_PERMISSIONS.filter(p => p.group === group && role.permissions.includes(p.key)),
            }))

            return (
              <div key={role.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                {/* Role Header */}
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${colorClass}`}>
                      {role.name}
                    </span>
                    <div>
                      <p className="text-sm text-slate-600">{role.description}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {usersWithRole} user{usersWithRole !== 1 ? 's' : ''} · {role.permissions.length} permissions
                        {role.isDefault && <span className="ml-2 text-amber-500 font-medium">● Default Role</span>}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { setEditingRole({ ...role }); setShowEditRoleModal(true) }}
                      className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Edit Role">
                      <Edit className="w-4 h-4" />
                    </button>
                    {!role.isDefault && (
                      <button onClick={() => setShowDeleteConfirm(role.id)}
                        className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors" title="Delete Role">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    {role.isDefault && (
                      <span className="p-1.5 text-slate-300 cursor-not-allowed" title="Default roles cannot be deleted">
                        <Shield className="w-4 h-4" />
                      </span>
                    )}
                    <button onClick={() => setExpandedRole(isExpanded ? null : role.id)}
                      className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Permissions Grid (expanded) */}
                {isExpanded && (
                  <div className="border-t border-slate-100 p-4 bg-slate-50">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Settings className="w-3.5 h-3.5" /> Access Permissions
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {permGroups.map(({ group, perms, granted }) => (
                        <div key={group} className="bg-white rounded-lg border border-slate-200 p-3">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs font-bold text-slate-700 uppercase">{group}</p>
                            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${granted.length === perms.length ? 'bg-green-100 text-green-700' : granted.length > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-400'}`}>
                              {granted.length}/{perms.length}
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {perms.map(perm => (
                              <div key={perm.key} className="flex items-center gap-2">
                                {role.permissions.includes(perm.key)
                                  ? <Check className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                                  : <X className="w-3.5 h-3.5 text-slate-300 flex-shrink-0" />}
                                <span className={`text-xs ${role.permissions.includes(perm.key) ? 'text-slate-700' : 'text-slate-400'}`}>
                                  {perm.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* ─── ADD USER MODAL ─────────────────────────────────────────────────── */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Add New User</h2>
              <button onClick={() => setShowAddUserModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                <input value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="Enter full name"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                    placeholder="email@dubaitours.com" type="email"
                    className="w-full pl-9 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input value={newUser.phone} onChange={e => setNewUser({ ...newUser, phone: e.target.value })}
                    placeholder="+971 50 000 0000"
                    className="w-full pl-9 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Role *</label>
                <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400">
                  {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password *</label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                    placeholder="Set password" type="password"
                    className="w-full pl-9 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-slate-100">
              <button onClick={() => setShowAddUserModal(false)}
                className="flex-1 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
              <button onClick={handleAddUser}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-medium transition-colors">Create User</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── ADD ROLE MODAL ─────────────────────────────────────────────────── */}
      {showAddRoleModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-4">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Add New Role</h2>
              <button onClick={() => setShowAddRoleModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role Name *</label>
                  <input value={newRole.name} onChange={e => setNewRole({ ...newRole, name: e.target.value })}
                    placeholder="e.g. OPERATIONS"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Color</label>
                  <div className="flex gap-2 flex-wrap mt-1">
                    {COLOR_OPTIONS.map(c => (
                      <button key={c} onClick={() => setNewRole({ ...newRole, color: c })}
                        className={`w-6 h-6 rounded-full border-2 transition-all ${ROLE_COLOR_MAP[c].split(' ')[0]} ${newRole.color === c ? 'border-slate-800 scale-125' : 'border-transparent'}`} />
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <input value={newRole.description} onChange={e => setNewRole({ ...newRole, description: e.target.value })}
                  placeholder="Brief description of this role"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Access Permissions</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {PERMISSION_GROUPS.map(group => {
                    const perms = DEFAULT_PERMISSIONS.filter(p => p.group === group)
                    const allChecked = perms.every(p => newRole.permissions.includes(p.key))
                    return (
                      <div key={group} className="border border-slate-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-bold text-slate-700 uppercase">{group}</p>
                          <button onClick={() => toggleAllInGroup(group, 'new')}
                            className={`text-xs px-2 py-0.5 rounded font-medium transition-colors ${allChecked ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                            {allChecked ? 'All ✓' : 'All'}
                          </button>
                        </div>
                        {perms.map(perm => (
                          <label key={perm.key} className="flex items-center gap-2 cursor-pointer py-1 hover:bg-slate-50 rounded px-1">
                            <input type="checkbox" checked={newRole.permissions.includes(perm.key)}
                              onChange={() => togglePermission(perm.key, 'new')}
                              className="w-3.5 h-3.5 accent-purple-600" />
                            <span className="text-xs text-slate-600">{perm.label}</span>
                          </label>
                        ))}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-slate-100">
              <button onClick={() => setShowAddRoleModal(false)}
                className="flex-1 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
              <button onClick={handleAddRole}
                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors">Create Role</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── EDIT ROLE MODAL ─────────────────────────────────────────────────── */}
      {showEditRoleModal && editingRole && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-4">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Edit Role — {editingRole.name}</h2>
              <button onClick={() => setShowEditRoleModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role Name</label>
                  <input value={editingRole.name}
                    onChange={e => setEditingRole({ ...editingRole, name: e.target.value.toUpperCase() })}
                    disabled={editingRole.isDefault}
                    className={`w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 ${editingRole.isDefault ? 'bg-slate-100 cursor-not-allowed' : ''}`} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Color</label>
                  <div className="flex gap-2 flex-wrap mt-1">
                    {COLOR_OPTIONS.map(c => (
                      <button key={c} onClick={() => setEditingRole({ ...editingRole, color: c })}
                        className={`w-6 h-6 rounded-full border-2 transition-all ${ROLE_COLOR_MAP[c].split(' ')[0]} ${editingRole.color === c ? 'border-slate-800 scale-125' : 'border-transparent'}`} />
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <input value={editingRole.description}
                  onChange={e => setEditingRole({ ...editingRole, description: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Access Permissions</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {PERMISSION_GROUPS.map(group => {
                    const perms = DEFAULT_PERMISSIONS.filter(p => p.group === group)
                    const allChecked = perms.every(p => editingRole.permissions.includes(p.key))
                    return (
                      <div key={group} className="border border-slate-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-bold text-slate-700 uppercase">{group}</p>
                          <button onClick={() => toggleAllInGroup(group, 'edit')}
                            className={`text-xs px-2 py-0.5 rounded font-medium transition-colors ${allChecked ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                            {allChecked ? 'All ✓' : 'All'}
                          </button>
                        </div>
                        {perms.map(perm => (
                          <label key={perm.key} className="flex items-center gap-2 cursor-pointer py-1 hover:bg-slate-50 rounded px-1">
                            <input type="checkbox" checked={editingRole.permissions.includes(perm.key)}
                              onChange={() => togglePermission(perm.key, 'edit')}
                              className="w-3.5 h-3.5 accent-blue-600" />
                            <span className="text-xs text-slate-600">{perm.label}</span>
                          </label>
                        ))}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-slate-100">
              <button onClick={() => setShowEditRoleModal(false)}
                className="flex-1 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
              <button onClick={handleSaveEditRole}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── DELETE ROLE CONFIRM ─────────────────────────────────────────────── */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-7 h-7 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Delete Role?</h3>
            <p className="text-slate-500 text-sm mb-6">
              This will permanently delete the role <strong>{roles.find(r => r.id === showDeleteConfirm)?.name}</strong>. Users assigned to this role will need to be reassigned.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50">Cancel</button>
              <button onClick={() => handleDeleteRole(showDeleteConfirm)}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors">Delete Role</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
