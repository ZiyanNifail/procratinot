import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { AuraConfig } from '../types';

const DEFAULTS: Omit<AuraConfig, 'user_id'> = {
  aura_name: 'Aura',
  aura_type: 'air',
  color: '#7EB8F7',
  particle_intensity: 50,
};

export function useAuraConfig(userId: string | undefined) {
  const [config, setConfig] = useState<AuraConfig | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const { data } = await supabase
      .from('aura_config')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (!data) {
      const row = { user_id: userId, ...DEFAULTS };
      await supabase.from('aura_config').insert(row);
      setConfig(row as AuraConfig);
    } else {
      setConfig(data as AuraConfig);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  async function updateAura(fields: Partial<Omit<AuraConfig, 'user_id'>>) {
    if (!userId || !config) return;
    const updated = { ...config, ...fields };
    setConfig(updated);
    await supabase
      .from('aura_config')
      .update({ ...fields, updated_at: new Date().toISOString() })
      .eq('user_id', userId);
  }

  return { config, loading, updateAura };
}
