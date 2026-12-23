'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import CharacterAvatar from '@/components/CharacterAvatar';
import { Search, X, ExternalLink, Sparkles } from 'lucide-react';

export default function HomePage() {
  const [settings, setSettings] = useState<any>({
    site_title: 'Direktori Tim Kami',
    primary_color: '#6366f1',
    font_family: 'sans',
  });
  const [divisions, setDivisions] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDivision, setSelectedDivision] = useState<string>('ALL');
  const [clickedId, setClickedId] = useState<string | null>(null);
  const [activeMember, setActiveMember] = useState<any | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const [{ data: setRes }, { data: divRes }, { data: memRes }] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).single(),
      supabase.from('divisions').select('*').order('order_index', { ascending: true }),
      supabase.from('members').select('*').order('created_at', { ascending: true }),
    ]);

    if (setRes) setSettings(setRes);
    if (divRes) setDivisions(divRes);
    if (memRes) setMembers(memRes);
  }

  async function handleCharacterClick(member: any) {
    setClickedId(member.id);
    setTimeout(() => setClickedId(null), 600);
    supabase.rpc('increment_click', { member_id: member.id }).then();
    setTimeout(() => setActiveMember(member), 280);
  }

  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.role && m.role.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesDiv = selectedDivision === 'ALL' || m.division_id === selectedDivision;
    return matchesSearch && matchesDiv;
  });

  const fontClass =
    settings.font_family === 'serif'
      ? 'font-serif'
      : settings.font_family === 'mono'
      ? 'font-mono'
      : 'font-sans';

  return (
    <main className={`min-h-screen py-10 px-4 max-w-2xl mx-auto ${fontClass}`}>
      <header className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">{settings.site_title}</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Klik karakter untuk melihat profil, bio, dan tautan sosial media
        </p>
      </header>

      <div className="relative mb-5">
        <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400" />
        <input
          type="text"
          placeholder="Cari nama atau posisi..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none focus:ring-2"
          style={{ '--tw-ring-color': settings.primary_color } as any}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar">
        <button
          onClick={() => setSelectedDivision('ALL')}
          style={selectedDivision === 'ALL' ? { backgroundColor: settings.primary_color, color: '#fff' } : {}}
          className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
            selectedDivision === 'ALL'
              ? 'shadow-sm'
              : 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
          }`}
        >
          Semua Bagian
        </button>
        {divisions.map((div) => (
          <button
            key={div.id}
            onClick={() => setSelectedDivision(div.id)}
            style={selectedDivision === div.id ? { backgroundColor: settings.primary_color, color: '#fff' } : {}}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
              selectedDivision === div.id
                ? 'shadow-sm'
                : 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            {div.name}
          </button>
        ))}
      </div>

      <div className="space-y-10">
        {divisions
          .filter((div) => selectedDivision === 'ALL' || div.id === selectedDivision)
          .map((div) => {
            const divMembers = filteredMembers.filter((m) => m.division_id === div.id);
            if (divMembers.length === 0) return null;

            return (
              <section key={div.id}>
                <div className="flex items-center gap-2 mb-4">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: settings.primary_color }}
                  />
                  <h2 className="text-base font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                    {div.name}
                  </h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {divMembers.map((member) => (
                    <button
                      key={member.id}
                      onClick={() => handleCharacterClick(member)}
                      className="group bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 text-center hover:shadow-md transition-all active:scale-95"
                    >
                      <CharacterAvatar
                        url={member.avatar_url}
                        type={member.avatar_type}
                        name={member.name}
                        isClicked={clickedId === member.id}
                        primaryColor={settings.primary_color}
                      />
                      <h3 className="font-semibold text-sm mt-3 group-hover:underline">{member.name}</h3>
                      {member.role && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{member.role}</p>
                      )}
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
      </div>

      {activeMember && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveMember(null)}
        >
          <div
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-sm w-full p-6 relative shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setActiveMember(null)}
              className="absolute right-4 top-4 p-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500"
            >
              <X className="w-4 h-4" />
            </button>

            <CharacterAvatar
              url={activeMember.avatar_url}
              type={activeMember.avatar_type}
              name={activeMember.name}
              isClicked={true}
              primaryColor={settings.primary_color}
            />

            <div className="text-center mt-4">
              <span
                className="inline-block px-3 py-0.5 rounded-full text-[11px] font-medium text-white mb-2"
                style={{ backgroundColor: settings.primary_color }}
              >
                {divisions.find((d) => d.id === activeMember.division_id)?.name || 'Anggota'}
              </span>
              <h2 className="text-xl font-bold">{activeMember.name}</h2>
              {activeMember.role && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{activeMember.role}</p>
              )}
              {activeMember.bio && (
                <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-3 leading-relaxed">
                  {activeMember.bio}
                </p>
              )}
            </div>

            <div className="mt-6 space-y-2.5">
              {(activeMember.links || []).map((link: any, idx: number) => (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: settings.primary_color }}
                  className="flex items-center justify-between w-full px-4 py-3 rounded-xl text-white text-sm font-medium hover:opacity-90 transition"
                >
                  <span className="flex items-center gap-2">
                    {link.label.toLowerCase().includes('instagram') ? (
                      <ExternalLink className="w-4 h-4" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    {link.label}
                  </span>
                  <ExternalLink className="w-4 h-4 opacity-80" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
