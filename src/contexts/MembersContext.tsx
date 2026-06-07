import { createContext, useContext, type ReactNode } from 'react';
import type { Profile } from '../types';

interface MembersContextValue {
  membersMap: Record<string, Profile>;
  members: Profile[];
}

const MembersContext = createContext<MembersContextValue>({ membersMap: {}, members: [] });

export function MembersProvider({
  children,
  membersMap,
  members,
}: { children: ReactNode; membersMap: Record<string, Profile>; members: Profile[] }) {
  return (
    <MembersContext.Provider value={{ membersMap, members }}>
      {children}
    </MembersContext.Provider>
  );
}

export function useMembers() {
  return useContext(MembersContext);
}

/** Resolve a profile by id from context; returns a fallback if not found */
export function useMember(id: string | undefined): Profile {
  const { membersMap } = useMembers();
  return (id && membersMap[id]) || {
    id: id ?? 'unknown',
    name: 'Unknown',
    initials: '??',
    color: '#8A8F98',
    skills: [],
    online: false,
  };
}
