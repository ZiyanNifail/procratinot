import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface InviteData {
  id: string;
  group_id: string;
  invited_email: string;
  status: string;
  expires_at: string;
  token: string;
  groups: { name: string; course: string } | null;
}

export default function InviteAcceptScreen() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [invite, setInvite] = useState<InviteData | null>(null);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [acting, setActing] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) { setPageError('Invalid invite link.'); setFetchLoading(false); return; }
    supabase
      .from('group_invites')
      .select('*, groups(name, course)')
      .eq('token', token)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error || !data) {
          setPageError('Invite not found or has expired.');
        } else if (data.status !== 'pending') {
          setPageError('This invite has already been used.');
        } else if (new Date(data.expires_at) < new Date()) {
          setPageError('This invite link has expired.');
        } else {
          setInvite(data as InviteData);
        }
        setFetchLoading(false);
      });
  }, [token]);

  async function handleAccept() {
    if (!invite || !user) return;
    if (user.email?.toLowerCase() !== invite.invited_email.toLowerCase()) {
      setPageError(`This invite was sent to ${invite.invited_email}. Please sign in with that account.`);
      return;
    }
    setActing(true);
    try {
      const { error: memberErr } = await supabase
        .from('group_members')
        .insert({ group_id: invite.group_id, user_id: user.id });
      if (memberErr) throw new Error(memberErr.message);
      await supabase.from('group_invites').update({ status: 'accepted' }).eq('token', token);
      setDone(true);
      setTimeout(() => navigate(`/groups/${invite.group_id}`, { replace: true }), 1500);
    } catch (e) {
      setPageError(e instanceof Error ? e.message : 'Failed to join group.');
      setActing(false);
    }
  }

  async function handleDecline() {
    await supabase.from('group_invites').update({ status: 'declined' }).eq('token', token);
    setPageError('You declined the invitation.');
  }

  if (fetchLoading || authLoading) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' }}>
        <div className="ss-caption">Loading…</div>
      </div>
    );
  }

  const group = invite?.groups;
  const emailMatches = user && user.email?.toLowerCase() === invite?.invited_email?.toLowerCase();

  return (
    <div style={{
      flex: 1, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, background: 'var(--bg-base)',
    }}>
      <div className="glass" style={{ maxWidth: 440, width: '100%', padding: 36, display: 'flex', flexDirection: 'column', gap: 24 }}>

        <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em' }} className="game-banner">
          ProcrastiNot
        </div>

        {done ? (
          <div style={{ textAlign: 'center', color: 'var(--status-completed)', fontSize: 16, fontWeight: 600 }}>
            ✓ Joined! Redirecting you to the guild…
          </div>
        ) : pageError ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 14, color: 'var(--urgency-high)', lineHeight: 1.6 }}>{pageError}</div>
            <button className="btn btn--primary" onClick={() => navigate('/')}>
              Go to sign in
            </button>
          </div>
        ) : invite ? (
          <>
            <div>
              <div className="ss-micro" style={{ marginBottom: 8 }}>Guild invitation</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--accent)', letterSpacing: '-0.01em' }}>
                {group?.name ?? 'Unknown Group'}
              </div>
              {group?.course && (
                <div className="ss-caption" style={{ marginTop: 4 }}>{group.course}</div>
              )}
            </div>

            <div className="ss-caption" style={{ lineHeight: 1.8 }}>
              You've been invited to join this guild.
              {!user && (
                <><br /><span>Sign in to accept the invitation.</span></>
              )}
              {user && !emailMatches && (
                <><br /><span style={{ color: 'var(--urgency-high)' }}>
                  This invite was sent to <strong>{invite.invited_email}</strong>.<br />
                  You're signed in as <strong>{user.email}</strong> — please sign in with the correct account.
                </span></>
              )}
              {user && emailMatches && (
                <><br /><span style={{ color: 'var(--text-secondary)' }}>Signed in as {user.email}</span></>
              )}
            </div>

            {!user ? (
              <button className="btn btn--primary" style={{ height: 44 }} onClick={() => navigate(`/?redirect=/invite/${token}`)}>
                Sign in to accept
              </button>
            ) : emailMatches ? (
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn" style={{ flex: 1, height: 44 }} disabled={acting} onClick={handleDecline}>
                  Decline
                </button>
                <button className="btn btn--primary" style={{ flex: 2, height: 44 }} disabled={acting} onClick={handleAccept}>
                  {acting ? 'Joining…' : 'Accept & join guild'}
                </button>
              </div>
            ) : (
              <button className="btn btn--primary" onClick={() => navigate('/')}>
                Switch account
              </button>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
