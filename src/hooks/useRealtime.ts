import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';

type RealtimeEvent = 'INSERT' | 'UPDATE' | 'DELETE' | '*';

interface RealtimeOptions<T extends Record<string, unknown>> {
  table: string;
  channelName: string;
  filter?: string;
  onInsert?: (row: T) => void;
  onUpdate?: (row: T) => void;
  onDelete?: (row: T) => void;
  enabled?: boolean;
}

/**
 * Subscribe to Supabase Postgres Changes for a single table.
 * Automatically unsubscribes on unmount.
 */
export function useRealtime<T extends Record<string, unknown>>({
  table,
  channelName,
  filter,
  onInsert,
  onUpdate,
  onDelete,
  enabled = true,
}: RealtimeOptions<T>): void {
  useEffect(() => {
    if (!enabled) return;

    const baseConfig = {
      event: '*' as RealtimeEvent,
      schema: 'public' as const,
      table,
      ...(filter ? { filter } : {}),
    };

    let channel: RealtimeChannel = supabase.channel(channelName);

    if (onInsert) {
      channel = channel.on(
        'postgres_changes',
        { ...baseConfig, event: 'INSERT' },
        (payload) => onInsert(payload.new as T),
      );
    }
    if (onUpdate) {
      channel = channel.on(
        'postgres_changes',
        { ...baseConfig, event: 'UPDATE' },
        (payload) => onUpdate(payload.new as T),
      );
    }
    if (onDelete) {
      channel = channel.on(
        'postgres_changes',
        { ...baseConfig, event: 'DELETE' },
        (payload) => onDelete(payload.old as T),
      );
    }

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, channelName, filter, onInsert, onUpdate, onDelete, enabled]);
}
