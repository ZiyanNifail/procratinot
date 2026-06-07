import type { AvatarSize } from '../types';
import { Avatar } from './Avatar';
import { useMember } from '../contexts/MembersContext';

interface AvatarStackProps {
  ids: string[];
  size?: AvatarSize;
  max?: number;
}

function StackedAvatar({ id, size }: { id: string; size: AvatarSize }) {
  const profile = useMember(id);
  return <Avatar profile={profile} size={size} />;
}

export function AvatarStack({ ids, size = 'md', max = 4 }: AvatarStackProps) {
  const shown = ids.slice(0, max);
  const extra = ids.length - shown.length;
  return (
    <div className="avatar-stack">
      {shown.map((id) => <StackedAvatar key={id} id={id} size={size} />)}
      {extra > 0 && (
        <div
          className={`avatar avatar--${size}`}
          style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)', border: '1.5px solid var(--border)' }}
        >
          +{extra}
        </div>
      )}
    </div>
  );
}
