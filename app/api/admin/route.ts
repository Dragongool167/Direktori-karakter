import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return NextResponse.json({ error: `Env kosong: URL=${!!url}, KEY=${!!key}` }, { status: 500 });

    const supabaseAdmin = createClient(url, key);
    const { pin, action, payload } = await req.json();

    const { data: settings, error: dbErr } = await supabaseAdmin
      .from('site_settings')
      .select('admin_pin')
      .eq('id', 1)
      .single();

    if (dbErr) return NextResponse.json({ error: `DB Error: ${dbErr.message}` }, { status: 500 });
    if (!settings || settings.admin_pin !== pin) return NextResponse.json({ error: `PIN beda (DB: ${settings?.admin_pin})` }, { status: 401 });

    if (action === 'VERIFY') return NextResponse.json({ success: true });
    if (action === 'UPDATE_SETTINGS') {
      const { error } = await supabaseAdmin.from('site_settings').update(payload).eq('id', 1);
      if (error) throw error;
      return NextResponse.json({ success: true });
    }
    if (action === 'ADD_DIVISION') {
      const { error } = await supabaseAdmin.from('divisions').insert([payload]);
      if (error) throw error;
      return NextResponse.json({ success: true });
    }
    if (action === 'DELETE_DIVISION') {
      const { error } = await supabaseAdmin.from('divisions').delete().eq('id', payload.id);
      if (error) throw error;
      return NextResponse.json({ success: true });
    }
    if (action === 'ADD_MEMBER') {
      const { error } = await supabaseAdmin.from('members').insert([payload]);
      if (error) throw error;
      return NextResponse.json({ success: true });
    }
    if (action === 'DELETE_MEMBER') {
      const { error } = await supabaseAdmin.from('members').delete().eq('id', payload.id);
      if (error) throw error;
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: 'Aksi tidak dikenal' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
