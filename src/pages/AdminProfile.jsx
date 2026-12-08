import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, Plus, ShieldCheck, UserRound, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { axiosPrivate } from '../services/apiClient';
import { useUpdateProfileMutation } from '../store/api/authApiSlice';
import { selectCurrentUser, setUser } from '../store/slices/authSlice';

const AdminProfile = () => {
  const user = useSelector(selectCurrentUser);
  const dispatch = useDispatch();
  const [updateProfile, { isLoading: isSavingProfile }] = useUpdateProfileMutation();
  const [profileForm, setProfileForm] = useState(null);
  const [subAdmins, setSubAdmins] = useState([]);
  const [subAdminLoadState, setSubAdminLoadState] = useState('idle');
  const [subAdminLoadError, setSubAdminLoadError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreatingSubAdmin, setIsCreatingSubAdmin] = useState(false);
  const [updatingSubAdminId, setUpdatingSubAdminId] = useState(null);
  const [newSubAdmin, setNewSubAdmin] = useState({
    name: '',
    email: '',
    password: '',
  });

  const canManageSubAdmins = ['admin', 'super_admin'].includes(user?.role);

  useEffect(() => {
    if (!canManageSubAdmins) return undefined;

    let active = true;
    axiosPrivate
      .get('/users/admin/sub-admins')
      .then((response) => {
        if (active) {
          setSubAdmins(Array.isArray(response.data?.data) ? response.data.data : []);
          setSubAdminLoadState('loaded');
        }
      })
      .catch((error) => {
        if (active) {
          setSubAdminLoadState('error');
          setSubAdminLoadError(
            error.response?.data?.message || 'Could not load sub-admin accounts.'
          );
        }
      });

    return () => {
      active = false;
    };
  }, [canManageSubAdmins]);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    try {
      const response = await updateProfile({
        name: (profileForm?.name ?? user?.name ?? '').trim(),
        email: (profileForm?.email ?? user?.email ?? '').trim(),
      }).unwrap();
      const updatedUser = response?.data;
      if (!updatedUser) {
        throw new Error('The server did not return the updated profile.');
      }
      dispatch(setUser(updatedUser));
      setProfileForm({
        name: updatedUser.name || '',
        email: updatedUser.email || '',
      });
      toast.success('Profile updated successfully.');
    } catch (error) {
      toast.error(
        error?.data?.message || error?.message || 'Could not update your profile.'
      );
    }
  };

  const handleCreateSubAdmin = async (event) => {
    event.preventDefault();
    setIsCreatingSubAdmin(true);
    try {
      const response = await axiosPrivate.post('/users/admin/sub-admins', {
        name: newSubAdmin.name.trim(),
        email: newSubAdmin.email.trim(),
        password: newSubAdmin.password,
      });
      setSubAdmins((current) => [response.data.data, ...current]);
      setNewSubAdmin({ name: '', email: '', password: '' });
      setShowCreateForm(false);
      toast.success('Sub-admin account created.');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not create the sub-admin account.'
      );
    } finally {
      setIsCreatingSubAdmin(false);
    }
  };

  const handleSubAdminStatus = async (subAdmin) => {
    const status = subAdmin.status === 'active' ? 'banned' : 'active';
    setUpdatingSubAdminId(subAdmin._id);
    try {
      const response = await axiosPrivate.put(
        `/users/admin/sub-admins/${subAdmin._id}/status`,
        { status }
      );
      setSubAdmins((current) =>
        current.map((item) =>
          item._id === subAdmin._id ? response.data.data : item
        )
      );
      toast.success(
        status === 'active' ? 'Sub-admin account enabled.' : 'Sub-admin account disabled.'
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not update the sub-admin account.'
      );
    } finally {
      setUpdatingSubAdminId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-blue-600">Account</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Admin Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update your administrator name and email address.
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <UserRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Admin profile</h2>
            <p className="text-sm text-slate-500">Only your name and email are shown here.</p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="max-w-2xl space-y-5">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">Name</span>
            <input
              type="text"
              required
              maxLength={100}
              value={profileForm?.name ?? user?.name ?? ''}
              onChange={(event) =>
                setProfileForm((current) => ({
                  ...current,
                  name: event.target.value,
                  email: current?.email ?? user?.email ?? '',
                }))
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              autoComplete="name"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">Email</span>
            <span className="relative block">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                maxLength={254}
                value={profileForm?.email ?? user?.email ?? ''}
                onChange={(event) =>
                  setProfileForm((current) => ({
                    ...current,
                    name: current?.name ?? user?.name ?? '',
                    email: event.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                autoComplete="email"
              />
            </span>
          </label>

          <button
            type="submit"
            disabled={isSavingProfile}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSavingProfile ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </section>

      {canManageSubAdmins && (
        <section id="sub-admins" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">Sub-admin accounts</h2>
                <p className="text-sm text-slate-500">Create accounts and enable or disable access.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateForm((current) => !current)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              {showCreateForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showCreateForm ? 'Cancel' : 'Add sub-admin'}
            </button>
          </div>

          {showCreateForm && (
            <form
              onSubmit={handleCreateSubAdmin}
              className="mb-6 grid gap-4 rounded-xl border border-blue-100 bg-blue-50/50 p-4 md:grid-cols-2"
            >
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">Name</span>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={newSubAdmin.name}
                  onChange={(event) =>
                    setNewSubAdmin((current) => ({ ...current, name: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">Email</span>
                <input
                  type="email"
                  required
                  maxLength={254}
                  value={newSubAdmin.email}
                  onChange={(event) =>
                    setNewSubAdmin((current) => ({ ...current, email: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </label>
              <label className="block md:col-span-2">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">Password</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={newSubAdmin.password}
                  onChange={(event) =>
                    setNewSubAdmin((current) => ({ ...current, password: event.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
                <span className="mt-1 block text-xs text-slate-500">At least 8 characters.</span>
              </label>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={isCreatingSubAdmin}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCreatingSubAdmin ? 'Creating...' : 'Create sub-admin'}
                </button>
              </div>
            </form>
          )}

          {subAdminLoadState === 'idle' ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading sub-admin accounts...</p>
          ) : subAdminLoadError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {subAdminLoadError}
            </div>
          ) : subAdmins.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center">
              <p className="font-semibold text-slate-700">No sub-admin accounts yet</p>
              <p className="mt-1 text-sm text-slate-500">Add an account to give someone limited admin access.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-3 font-semibold">Name</th>
                    <th className="px-3 py-3 font-semibold">Email</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 text-right font-semibold">Access</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subAdmins.map((subAdmin) => (
                    <tr key={subAdmin._id}>
                      <td className="px-3 py-3 font-medium text-slate-900">{subAdmin.name}</td>
                      <td className="px-3 py-3 text-slate-600">{subAdmin.email}</td>
                      <td className="px-3 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            subAdmin.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {subAdmin.status === 'active' ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <button
                          type="button"
                          disabled={updatingSubAdminId === subAdmin._id}
                          onClick={() => handleSubAdminStatus(subAdmin)}
                          className={`font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            subAdmin.status === 'active'
                              ? 'text-rose-600 hover:text-rose-700'
                              : 'text-blue-600 hover:text-blue-700'
                          }`}
                        >
                          {updatingSubAdminId === subAdmin._id
                            ? 'Updating...'
                            : subAdmin.status === 'active'
                              ? 'Disable'
                              : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default AdminProfile;
