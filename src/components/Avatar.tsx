import type { AvatarSize, Profile } from '../types';
import { useMember } from '../contexts/MembersContext';

interface AvatarProps {
  /** Supabase profile id — resolved from MembersContext */
  id?: string;
  /** Pass a profile directly to skip context lookup */
  profile?: Pick<Profile, 'initials' | 'color' | 'name' | 'online' | 'avatar_url'>;
  size?: AvatarSize;
  presence?: boolean;
  ring?: boolean;
  style?: React.CSSProperties;
}

export function Avatar({ id, profile: profileProp, size = 'md', presence = false, ring = true, style }: AvatarProps) {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const contextProfile = id ? useMember(id) : null;
  const p = profileProp ?? contextProfile ?? { initials: '?', color: '#8A8F98', name: 'User', online: false };

  return (
    <div
      className={`avatar avatar--${size}`}
      style={{ background: p.avatar_url ? 'transparent' : p.color, overflow: 'hidden', ...(ring ? {} : { border: 'none' }), ...style }}
      title={p.name}
    >
      {p.avatar_url
        ? <img
            src={p.avatar_url}
            alt={p.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
          />
        : p.initials
      }
      {presence && <span className={`presence${p.online ? '' : ' presence--off'}`} />}
    </div>
  );
}
