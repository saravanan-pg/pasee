import { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import {
  Plus, Edit2, Trash2, Search,
  Check, LayoutDashboard, X,
  CheckCircle2, UserCheck
} from 'lucide-react';

type RoleName = 'Owner' | 'Administrator' | 'Manager' | 'Cashier' | 'Server';

const PERMISSION_LIST = [
  'Dashboard Access', 'Sales Access', 'Dining Access', 'Items Access',
  'Inventory Access', 'Customers Access', 'Employees Access', 'Settings Access',
  'Billing Access', 'Reports Access', 'Add Permission', 'Edit Permission', 'Delete Permission'
];

type PermissionsState = Record<string, boolean>;

const DEFAULT_PERMISSIONS: Record<RoleName, PermissionsState> = {
  Owner: PERMISSION_LIST.reduce((acc, p) => ({ ...acc, [p]: true }), {}),
  Administrator: PERMISSION_LIST.reduce((acc, p) => ({ ...acc, [p]: true }), {}),
  Manager: {
    'Dashboard Access': true, 'Sales Access': true, 'Dining Access': true,
    'Items Access': true, 'Inventory Access': true, 'Reports Access': true,
    'Add Permission': true, 'Edit Permission': true, 'Delete Permission': true
  },
  Cashier: {
    'Sales Access': true, 'Billing Access': true, 'Customers Access': true,
    'Reports Access': true
  },
  Server: {
    'Dining Access': true, 'Items Access': true
  }
};

const SIDEBAR_PREVIEWS: Record<RoleName, string[]> = {
  Owner: ['Dashboard', 'Sales', 'Dining', 'Items', 'Inventory', 'Customers', 'Employees', 'Settings', 'Billing', 'Reports'],
  Administrator: ['Dashboard', 'Employees', 'Settings', 'Inventory'],
  Manager: ['Dashboard', 'Items', 'Inventory', 'Dining', 'Reports'],
  Cashier: ['Sales', 'Billing', 'Customers'],
  Server: ['Dining', 'Orders', 'Available Items']
};

const ROLE_COLORS: Record<RoleName, string> = {
  Owner: 'bg-amber-100 text-amber-800 border-amber-300',
  Administrator: 'bg-rose-100 text-rose-700 border-rose-200',
  Manager: 'bg-blue-100 text-blue-700 border-blue-200',
  Cashier: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Server: 'bg-violet-100 text-violet-700 border-violet-200'
};

const TEMPORARY_ACCESS_MOCK = [
  { absentRole: 'Cashier', replacementRole: 'Server', permissionsShared: 'Sales, Billing', status: 'Active' },
  { absentRole: 'Administrator', replacementRole: 'Manager', permissionsShared: 'Settings, Full Access', status: 'Pending' }
];

export default function Employees() {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useHotel();

  const [selectedRole, setSelectedRole] = useState<RoleName>('Administrator');
  const [rolePermissions, setRolePermissions] = useState(DEFAULT_PERMISSIONS);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Panels
  const [showModal, setShowModal] = useState(false);
  const [showTempModal, setShowTempModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Temporary assignments state
  const [tempAssignments, setTempAssignments] = useState<any[]>([]);
  const [tempForm, setTempForm] = useState({
    absentRole: 'Cashier' as RoleName,
    replacementRole: 'Server' as RoleName,
    permissionsShared: 'Sales, Billing' as string,
    startDate: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endDate: new Date().toISOString().split('T')[0],
    endTime: '18:00',
    reason: ''
  });

  // Form state
  const [empForm, setEmpForm] = useState({
    name: '', role: 'Server' as RoleName, email: '', phone: '', avatar: '👤',
    gender: '' as any, maritalStatus: '' as any, place: '', status: 'active' as 'active' | 'inactive', joinedDate: new Date().toISOString().split('T')[0],
    proofType: 'Aadhaar' as any, proofNumber: ''
  });

  const resetEmpForm = () => setEmpForm({
    name: '', role: 'Server', email: '', phone: '', avatar: '👤',
    gender: '' as any, maritalStatus: '' as any, place: '', status: 'active', joinedDate: new Date().toISOString().split('T')[0],
    proofType: 'Aadhaar', proofNumber: ''
  });

  const filteredEmployees = employees.filter(e =>
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveEmployee = () => {
    if (editingId) {
      updateEmployee(editingId, { ...empForm } as any);
    } else {
      addEmployee({
        id: `emp-${Date.now()}`,
        ...empForm,
        permissions: {},
        assignedShift: { type: 'Morning', startTime: '08:00', endTime: '16:00', status: 'scheduled' },
        attendance: { date: new Date().toISOString().split('T')[0], status: 'Absent', workingHours: 0, breakTime: 0 },
        performance: { efficiencyScore: 75 },
        attendanceHistory: []
      } as any);
    }
    setShowModal(false);
    setEditingId(null);
    resetEmpForm();
  };

  const openEditEmployee = (id: string) => {
    const emp = employees.find(e => e.id === id);
    if (!emp) return;
    setEmpForm({
      name: emp.name, role: emp.role as RoleName, email: emp.email, phone: emp.phone, avatar: emp.avatar,
      gender: emp.gender || '', maritalStatus: emp.maritalStatus || '', place: emp.place || '', status: emp.status, joinedDate: emp.joinedDate,
      proofType: emp.proofType || 'Aadhaar', proofNumber: emp.proofNumber || ''
    });
    setEditingId(id);
    setShowModal(true);
  };

  const toggleEmployeeStatus = (id: string, currentStatus: 'active' | 'inactive') => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    updateEmployee(id, { status: newStatus } as any);
  };

  const togglePermission = (role: RoleName, perm: string) => {
    if (role === 'Owner') return; // Owner permissions are immutable
    setRolePermissions(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [perm]: !prev[role][perm]
      }
    }));
  };

  const handleSavePerms = () => {
    setSaveStatus('saving');
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 600);
  };

  const handleSaveTempAssignment = () => {
    if (!tempForm.permissionsShared || !tempForm.reason) return;
    setTempAssignments(prev => [...prev, { ...tempForm, status: 'Active' }]);
    setShowTempModal(false);
    setTempForm({
      absentRole: 'Cashier',
      replacementRole: 'Server',
      permissionsShared: '',
      startDate: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endDate: new Date().toISOString().split('T')[0],
      endTime: '18:00',
      reason: ''
    });
  };

  return (
    <div className="space-y-8 pb-12 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="page-title text-2xl font-bold text-gray-900">Employee Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage staff roles, permissions, and directory access</p>
        </div>
        <button onClick={() => { resetEmpForm(); setEditingId(null); setShowModal(true); }} className="btn-primary px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20">
          <Plus size={18} /> Add New Employee
        </button>
      </div>

      {/* 1. Role Cards Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['Administrator', 'Manager', 'Cashier', 'Server'] as RoleName[]).map((role) => {
          const count = employees.filter(e => e.role === role).length;
          const isSelected = selectedRole === role;

          return (
            <button
              key={role}
              onClick={() => setSelectedRole(role)}
              className={`p-5 rounded-2xl border-2 transition-all text-left ${isSelected
                  ? 'border-primary-500 bg-primary-50/30 ring-4 ring-primary-500/10 shadow-sm'
                  : 'border-gray-100 bg-white hover:border-primary-200 hover:shadow-sm'
                }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className={`inline-flex px-2 py-0.5 rounded-lg text-[10px] font-bold border uppercase tracking-wider ${ROLE_COLORS[role]}`}>
                  {role}
                </span>
                {isSelected && <CheckCircle2 size={18} className="text-primary-600" />}
              </div>
              <p className="text-2xl font-black text-gray-900">{count} <span className="text-xs text-gray-400 font-medium tracking-normal">staff</span></p>
            </button>
          );
        })}
      </div>

      {/* 2. User Role Mapping Section & Sidebar Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden min-h-[400px] flex flex-col">
            <div className="px-8 py-6 border-b border-gray-100 bg-gray-50/30 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-gray-900">User Role Mapping: {selectedRole}</h2>
                <p className="text-xs text-gray-500 mt-0.5">Control which modules {selectedRole.toLowerCase()}s can access</p>
              </div>
              <button
                onClick={handleSavePerms}
                disabled={saveStatus === 'saving'}
                className="btn-primary px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
              >
                {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? <><Check size={16} /> Saved</> : 'Save Permissions'}
              </button>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2 flex-1">
              {PERMISSION_LIST.map((perm) => {
                const isChecked = rolePermissions[selectedRole]?.[perm] || false;
                return (
                  <div key={perm} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 group">
                    <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">{perm}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={isChecked}
                        onChange={() => togglePermission(selectedRole, perm)}
                      />
                      <div className="w-10 h-5 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. Sidebar Access Preview */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden h-fit">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/30">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <LayoutDashboard className="text-primary-600" size={16} />
                Sidebar Access Preview
              </h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Live visibility for {selectedRole}</p>
            </div>
            <div className="p-6">
              <div className="bg-gray-900 rounded-2xl p-4 shadow-inner border border-gray-800 space-y-1">
                {SIDEBAR_PREVIEWS[selectedRole]?.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-gray-300 text-sm font-medium py-2.5 px-3 rounded-xl hover:bg-white/5 transition-all">
                    <div className="w-1.5 h-1.5 bg-primary-500 rounded-full opacity-60"></div>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 5. Temporary Access Section */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden h-fit">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/30">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <UserCheck className="text-amber-500" size={16} />
                Temporary Access Assignment
              </h3>
            </div>
            <div className="divide-y divide-gray-50">
              {tempAssignments.map((access, idx) => (
                <div key={idx} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-gray-900">{access.replacementRole} ➔ {access.absentRole}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-700">
                      Active
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Until: {access.endDate} {access.endTime}</p>
                    <p className="text-[10px] text-primary-600 font-medium italic line-clamp-1">{access.reason}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 pt-0">
              <button
                onClick={() => setShowTempModal(true)}
                className="w-full py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-600 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all border border-dashed border-gray-200"
              >
                + Add Temp Assignment
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Employee Table Section */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-lg font-black text-gray-900">Staff Directory</h2>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-primary-500 focus:border-primary-500"
                placeholder="Search staff members..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <button onClick={() => { resetEmpForm(); setEditingId(null); setShowModal(true); }} className="btn-primary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 whitespace-nowrap">
              <Plus size={16} /> Add Employee
            </button>
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left whitespace-nowrap">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest w-1/4">Name / Info</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Role</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Contact Details</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Joined Date</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredEmployees.map((emp) => (
                <tr key={emp.id} className="hover:bg-gray-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center text-xl shadow-sm border border-gray-100">{emp.avatar}</div>
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{emp.name}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">{emp.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-black border uppercase tracking-wider ${ROLE_COLORS[emp.role] || 'bg-gray-50'}`}>
                      {emp.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-gray-700">{emp.phone}</div>
                    <div className="text-[11px] text-gray-400 leading-tight mb-1">{emp.email}</div>
                    {emp.place && <div className="text-[10px] text-primary-600 font-medium italic">📍 {emp.place}</div>}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="text-sm font-bold text-gray-900">{emp.joinedDate}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={emp.status === 'active'}
                          onChange={() => toggleEmployeeStatus(emp.id, emp.status)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                      </label>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${emp.status === 'active' ? 'text-emerald-600' : 'text-gray-400'}`}>
                        {emp.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 outline-none">
                      <button onClick={() => openEditEmployee(emp.id)} className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all"><Edit2 size={16} /></button>
                      <button onClick={() => deleteEmployee(emp.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setShowModal(false)}>
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl overflow-hidden animate-scale-in flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <div className="px-8 py-5 border-b border-gray-100 flex justify-between">
              <h3 className="text-lg font-bold text-gray-900">{editingId ? 'Edit Profile' : 'Add Employee'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="p-8 grid grid-cols-2 gap-5 overflow-y-auto custom-scrollbar">
              <div className="col-span-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Full Name</label>
                <input className="input-field w-full px-4 py-2.5 bg-gray-50 border-gray-200" value={empForm.name} onChange={e => setEmpForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Role</label>
                <select className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" value={empForm.role} onChange={e => setEmpForm(f => ({ ...f, role: e.target.value as any }))}>
                  {['Administrator', 'Manager', 'Cashier', 'Server'].map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Phone Number</label>
                <input className="input-field w-full px-4 py-2.5 bg-gray-50 border-gray-200" value={empForm.phone} onChange={e => setEmpForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Place (Address)</label>
                <input className="input-field w-full px-4 py-2.5 bg-gray-50 border-gray-200" value={empForm.place} onChange={e => setEmpForm(f => ({ ...f, place: e.target.value }))} placeholder="e.g., 123 Main St, New York" />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Email Address</label>
                <input className="input-field w-full px-4 py-2.5 bg-gray-50 border-gray-200" value={empForm.email} onChange={e => setEmpForm(f => ({ ...f, email: e.target.value }))} placeholder="email@address.com" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Gender</label>
                <select className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" value={empForm.gender} onChange={e => setEmpForm(f => ({ ...f, gender: e.target.value as any }))}>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Marital Status</label>
                <select className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" value={empForm.maritalStatus} onChange={e => setEmpForm(f => ({ ...f, maritalStatus: e.target.value as any }))}>
                  <option value="">Select Status</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                </select>
              </div>
              <div className="col-span-2 pt-2 border-t border-gray-50">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Joined Date</label>
                <input type="date" className="input-field w-full px-4 py-2.5 bg-gray-50 border-gray-200" value={empForm.joinedDate} onChange={e => setEmpForm(f => ({ ...f, joinedDate: e.target.value }))} />
              </div>
              <div className="col-span-2 grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">ID Proof Type</label>
                  <select className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" value={empForm.proofType} onChange={e => setEmpForm(f => ({ ...f, proofType: e.target.value as any }))}>
                    <option value="Aadhaar">Aadhaar Card</option>
                    <option value="PAN">PAN Card</option>
                    <option value="Voter ID">Voter ID</option>
                    <option value="Driving License">Driving License</option>
                    <option value="Other">Other ID</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">ID Proof Number</label>
                  <input className="input-field w-full px-4 py-2.5 bg-gray-50 border-gray-200" value={empForm.proofNumber} onChange={e => setEmpForm(f => ({ ...f, proofNumber: e.target.value }))} placeholder="XXXX-XXXX-XXXX" />
                </div>
              </div>
            </div>
            <div className="px-8 py-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/30">
              <button onClick={() => setShowModal(false)} className="px-6 py-2 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-colors">Cancel</button>
              <button onClick={handleSaveEmployee} className="btn-primary px-8 py-2 rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/20">Save Profile</button>
            </div>
          </div>
        </div>
      )}
      {/* Add Temp Assignment Modal */}
      {showTempModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setShowTempModal(false)}>
          <div className="bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden animate-scale-in flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <div className="px-8 py-5 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2"><UserCheck size={20} className="text-amber-500" /> New Temp Assignment</h3>
              <button onClick={() => setShowTempModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="p-8 space-y-5 overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Absent Role</label>
                  <select className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" value={tempForm.absentRole} onChange={e => setTempForm(f => ({ ...f, absentRole: e.target.value as any }))}>
                    {['Administrator', 'Manager', 'Cashier', 'Server'].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Replacement Role</label>
                  <select className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" value={tempForm.replacementRole} onChange={e => setTempForm(f => ({ ...f, replacementRole: e.target.value as any }))}>
                    {['Administrator', 'Manager', 'Cashier', 'Server'].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Permissions to Share</label>
                <select className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" value={tempForm.permissionsShared} onChange={e => setTempForm(f => ({ ...f, permissionsShared: e.target.value }))}>
                  {['Full Access', 'Sales, Billing', 'Dining, Kitchen', 'Inventory, Items', 'Reports & Analytics', 'Management Only'].map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Start Date</label>
                  <input type="date" className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" value={tempForm.startDate} onChange={e => setTempForm(f => ({ ...f, startDate: e.target.value }))} />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Start Time</label>
                  <input type="time" className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" value={tempForm.startTime} onChange={e => setTempForm(f => ({ ...f, startTime: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">End Date</label>
                  <input type="date" className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" value={tempForm.endDate} onChange={e => setTempForm(f => ({ ...f, endDate: e.target.value }))} />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">End Time</label>
                  <input type="time" className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" value={tempForm.endTime} onChange={e => setTempForm(f => ({ ...f, endTime: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Reason / Note</label>
                <textarea className="input-field w-full px-4 py-2 bg-gray-50 border-gray-200" rows={2} value={tempForm.reason} onChange={e => setTempForm(f => ({ ...f, reason: e.target.value }))} placeholder="e.g. Regular Cashier on leave" />
              </div>
            </div>
            <div className="px-8 py-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/30">
              <button onClick={() => setShowTempModal(false)} className="px-6 py-2 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-colors">Cancel</button>
              <button onClick={handleSaveTempAssignment} className="btn-primary px-8 py-2 rounded-xl text-sm font-bold shadow-lg shadow-amber-500/20 bg-amber-600 hover:bg-amber-700">Add Assignment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
