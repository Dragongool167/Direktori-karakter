'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Trash2, Plus, Upload, BarChart2, Lock, X } from 'lucide-react';

export default function SecretAdminPage() {
  const [pin, setPin] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);

  const [settings, setSettings] = useState({ site_title: '', primary_color: '#6366f1', font_family: 'sans', admin_pin: '123456' });
  const [divisions, setDivisions] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);

  const [newDivName, setNewDivName] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [bio, setBio] = useState('');
  const [divisionId, setDivisionId] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [links, setLinks] = useState([{ label: 'Instagram', url: '' }]);

  async function callAdminApi(action: string, payload?: any) {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin, action, payload }),
    });
    return res.json();
  }

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    const res = await callAdminApi('VERIFY');
    if (res.success) { setIsUnlocked(true); loadAllData(); } else { alert(res.error || 'PIN salah!'); }
  }

  async function loadAllData() {
    const [{ data: s }, { data: d }, { data: m }] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).single(),
      supabase.from('divisions').select('*').order('order_index'),
      supabase.from('members').select('*').order('click_count', { ascending: false }),
    ]);
    if (s) setSettings(s);
    if (d) { setDivisions(d); if (d.length > 0 && !divisionId) setDivisionId(d[0].id); }
    if (m) setMembers(m);
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await callAdminApi('UPDATE_SETTINGS', settings);
    setPin(settings.admin_pin);
    setLoading(false);
    alert('Pengaturan berhasil disimpan!');
  }

  async function handleAddDivision(e: React.FormEvent) {
    e.preventDefault();
    if (!newDivName.trim()) return;
    await callAdminApi('ADD_DIVISION', { name: newDivName, order_index: divisions.length });
    setNewDivName('');
    loadAllData();
  }

  function updateLink(index: number, field: 'label' | 'url', value: string) {
    const updated = [...links];
    updated[index][field] = value;
    setLinks(updated);
  }

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !divisionId) return alert('Nama dan Divisi wajib diisi');
    setLoading(true);

    let avatarUrl = '', avatarType = 'image';
    if (avatarFile) {
      const ext = avatarFile.name.split('.').pop()?.toLowerCase();
      avatarType = ext === 'json' ? 'lottie' : ext === 'gif' ? 'gif' : 'image';
      const fileName = `${Date.now()}-${avatarFile.name}`;
      const { data, error } = await supabase.storage.from('avatars').upload(fileName, avatarFile);
      if (!error && data) avatarUrl = supabase.storage.from('avatars').getPublicUrl(fileName).data.publicUrl;
    }

    const validLinks = links.filter((l) => l.label.trim() && l.url.trim());
    await callAdminApi('ADD_MEMBER', { name, role, bio, division_id: divisionId, avatar_url: avatarUrl, avatar_type: avatarType, links: validLinks });

    setName(''); setRole(''); setBio(''); setAvatarFile(null);
    setLinks([{ label: 'Instagram', url: '' }]);
    setLoading(false);
    loadAllData();
  }
  if (!isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <form onSubmit={handleUnlock} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl max-w-xs w-full text-center shadow-sm">
          <Lock className="w-8 h-8 mx-auto mb-3 text-indigo-500" />
          <h1 className="font-bold text-lg mb-1">Akses Personal</h1>
          <input type="password" placeholder="PIN Rahasia" value={pin} onChange={(e) => setPin(e.target.value)} className="w-full px-3 py-2 rounded-lg border dark:bg-zinc-800 text-center tracking-widest my-3" />
          <button type="submit" className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium">Buka Panel</button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Panel Kontrol Personal</h1>
        <a href="/" target="_blank" className="text-xs underline text-indigo-500">Lihat Website Publik →</a>
      </div>

      <form onSubmit={handleSaveSettings} className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border dark:border-zinc-800 space-y-4">
        <h2 className="font-semibold text-base">1. Tema, Font & Keamanan</h2>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <input type="text" placeholder="Judul Website" value={settings.site_title} onChange={(e) => setSettings({ ...settings, site_title: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-zinc-800" />
          <div className="flex gap-2">
            <input type="color" value={settings.primary_color} onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })} className="h-9 w-14 rounded" />
            <input type="text" value={settings.primary_color} onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })} className="w-full px-3 py-2 rounded-lg border dark:bg-zinc-800" />
          </div>
          <select value={settings.font_family} onChange={(e) => setSettings({ ...settings, font_family: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-zinc-800">
            <option value="sans">Modern (Sans)</option>
            <option value="serif">Klasik (Serif)</option>
            <option value="mono">Teknis (Mono)</option>
          </select>
          <input type="text" placeholder="Ganti PIN" value={settings.admin_pin} onChange={(e) => setSettings({ ...settings, admin_pin: e.target.value })} className="px-3 py-2 rounded-lg border dark:bg-zinc-800" />
        </div>
        <button disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-medium">Simpan Pengaturan</button>
      </form>

      <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border dark:border-zinc-800 space-y-4">
        <h2 className="font-semibold text-base">2. Divisi / Bagian Tempat</h2>
        <form onSubmit={handleAddDivision} className="flex gap-2">
          <input type="text" placeholder="Nama divisi baru" value={newDivName} onChange={(e) => setNewDivName(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border dark:bg-zinc-800 text-sm" />
          <button className="px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg text-xs font-medium"><Plus className="w-4 h-4 inline" /> Tambah</button>
        </form>
        <div className="flex flex-wrap gap-2">
          {divisions.map((d) => (
            <span key={d.id} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs">
              {d.name}
              <button onClick={async () => { await callAdminApi('DELETE_DIVISION', { id: d.id }); loadAllData(); }} className="text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
            </span>
          ))}
        </div>
      </div>

      <form onSubmit={handleAddMember} className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border dark:border-zinc-800 space-y-4">
        <h2 className="font-semibold text-base">3. Tambah Profil & Karakter</h2>
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <input type="text" placeholder="Nama Lengkap *" value={name} onChange={(e) => setName(e.target.value)} className="px-3 py-2 rounded-lg border dark:bg-zinc-800" />
          <select value={divisionId} onChange={(e) => setDivisionId(e.target.value)} className="px-3 py-2 rounded-lg border dark:bg-zinc-800">
            <option value="">-- Pilih Divisi --</option>
            {divisions.map((d) => (<option key={d.id} value={d.id}>{d.name}</option>))}
          </select>
          <input type="text" placeholder="Jabatan / Peran" value={role} onChange={(e) => setRole(e.target.value)} className="px-3 py-2 rounded-lg border dark:bg-zinc-800" />
          <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed cursor-pointer text-xs text-zinc-500">
            <Upload className="w-4 h-4" />
            <span>{avatarFile ? avatarFile.name : 'Upload Karakter (.json / .gif / .png)'}</span>
            <input type="file" accept=".json,.gif,.png,.jpg,.webp" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} className="hidden" />
          </label>
        </div>
        <textarea placeholder="Bio singkat..." value={bio} onChange={(e) => setBio(e.target.value)} rows={2} className="w-full px-3 py-2 rounded-lg border dark:bg-zinc-800 text-sm" />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Daftar Tautan / Sosmed</span>
            <button type="button" onClick={() => setLinks([...links, { label: '', url: '' }])} className="text-xs text-indigo-500 font-medium flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Tambah Link
            </button>
          </div>
          {links.map((item, idx) => (
            <div key={idx} className="flex gap-2 text-sm">
              <input type="text" placeholder="Judul (misal: Instagram)" value={item.label} onChange={(e) => updateLink(idx, 'label', e.target.value)} className="w-1/3 px-3 py-2 rounded-lg border dark:bg-zinc-800" />
              <input type="url" placeholder="https://..." value={item.url} onChange={(e) => updateLink(idx, 'url', e.target.value)} className="flex-1 px-3 py-2 rounded-lg border dark:bg-zinc-800" />
              {links.length > 1 && (
                <button type="button" onClick={() => setLinks(links.filter((_, i) => i !== idx))} className="px-2 text-red-500">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <button disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-medium">{loading ? 'Menyimpan...' : '+ Tambahkan Anggota'}</button>
      </form>

      <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border dark:border-zinc-800 space-y-3">
        <h2 className="font-semibold text-base"><BarChart2 className="w-4 h-4 inline text-indigo-500 mr-1" /> Statistik Klik & Daftar Anggota</h2>
        <div className="divide-y dark:divide-zinc-800 text-sm">
          {members.map((m) => (
            <div key={m.id} className="py-3 flex items-center justify-between">
              <div>
                <p className="font-medium">{m.name}</p>
                <p className="text-xs text-zinc-500">{divisions.find((d) => d.id === m.division_id)?.name} • {m.role || 'Anggota'} ({(m.links || []).length} link)</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 text-xs font-semibold">{m.click_count} klik</span>
                <button onClick={async () => { await callAdminApi('DELETE_MEMBER', { id: m.id }); loadAllData(); }} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
