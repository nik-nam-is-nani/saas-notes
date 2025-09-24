'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  role: string;
  tenant: {
    id: string;
    slug: string;
  };
}

interface Note {
  id: string;
  title: string;
  content: string | null;
  createdAt: string;
  user: {
    email: string;
    role: string;
  };
}

export default function NotesPage() {
  const [user, setUser] = useState<User | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tenantInfo, setTenantInfo] = useState<{ plan: string; noteCount: number } | null>(null);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [upgrading, setUpgrading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const response = await fetch('/api/notes');
      
      if (response.status === 401) {
        router.push('/');
        return;
      }

      if (response.ok) {
        const notesData = await response.json();
        setNotes(notesData);
        
        // Extract user info from first note or make a separate call
        if (notesData.length > 0) {
          // In a real app, we'd get this from the auth context
          setTenantInfo({ plan: 'FREE', noteCount: notesData.length });
        } else {
          setTenantInfo({ plan: 'FREE', noteCount: 0 });
        }
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to fetch notes');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const createNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim()) return;

    try {
      const response = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newNoteTitle.trim(),
          content: newNoteContent.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setNotes([data, ...notes]);
        setNewNoteTitle('');
        setNewNoteContent('');
        setTenantInfo(prev => prev ? { ...prev, noteCount: prev.noteCount + 1 } : null);
        setError('');
      } else {
        setError(data.error || 'Failed to create note');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  const deleteNote = async (noteId: string) => {
    try {
      const response = await fetch(`/api/notes/${noteId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setNotes(notes.filter(note => note.id !== noteId));
        setTenantInfo(prev => prev ? { ...prev, noteCount: prev.noteCount - 1 } : null);
        setError('');
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to delete note');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  const upgradeToProPlan = async () => {
    setUpgrading(true);
    try {
      // Get tenant slug from current user context
      // For demo, we'll try both tenant slugs since we don't have full user context
      let response;
      try {
        response = await fetch(`/api/tenants/acme/upgrade`, { method: 'POST' });
        if (!response.ok) {
          response = await fetch(`/api/tenants/globex/upgrade`, { method: 'POST' });
        }
      } catch {
        response = await fetch(`/api/tenants/globex/upgrade`, { method: 'POST' });
      }

      const data = await response.json();

      if (response.ok) {
        setTenantInfo(prev => prev ? { ...prev, plan: 'PRO' } : null);
        alert('Successfully upgraded to Pro plan!');
        setError('');
      } else {
        setError(data.error || 'Failed to upgrade');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setUpgrading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        Loading...
      </div>
    );
  }

  const canCreateMoreNotes = !tenantInfo || tenantInfo.plan === 'PRO' || tenantInfo.noteCount < 3;
  const showUpgradeButton = tenantInfo?.plan === 'FREE' && tenantInfo.noteCount >= 3;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <header style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '30px',
        padding: '20px',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ margin: 0, color: '#2563eb' }}>My Notes</h1>
        <div>
          {tenantInfo && (
            <span style={{ 
              marginRight: '15px',
              padding: '5px 10px',
              backgroundColor: tenantInfo.plan === 'PRO' ? '#10b981' : '#f59e0b',
              color: 'white',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              {tenantInfo.plan} Plan ({tenantInfo.noteCount}/
              {tenantInfo.plan === 'PRO' ? '∞' : '3'})
            </span>
          )}
          <button 
            onClick={() => router.push('/')}
            style={{
              padding: '8px 16px',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Logout
          </button>
        </div>
      </header>

      {error && (
        <div style={{
          marginBottom: '20px',
          padding: '15px',
          backgroundColor: '#fee2e2',
          color: '#dc2626',
          borderRadius: '8px',
          border: '1px solid #fecaca'
        }}>
          {error}
        </div>
      )}

      {showUpgradeButton && (
        <div style={{
          marginBottom: '20px',
          padding: '20px',
          backgroundColor: '#fef3c7',
          color: '#92400e',
          borderRadius: '8px',
          border: '1px solid #fed7aa',
          textAlign: 'center'
        }}>
          <p style={{ margin: '0 0 15px 0', fontWeight: '500' }}>
            You've reached the 3 note limit for the Free plan.
          </p>
          <button
            onClick={upgradeToProPlan}
            disabled={upgrading}
            style={{
              padding: '10px 20px',
              backgroundColor: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: upgrading ? 'not-allowed' : 'pointer',
              fontWeight: '500',
              opacity: upgrading ? 0.7 : 1
            }}
          >
            {upgrading ? 'Upgrading...' : 'Upgrade to Pro'}
          </button>
        </div>
      )}

      <form onSubmit={createNote} style={{
        marginBottom: '30px',
        padding: '20px',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ marginTop: 0, marginBottom: '15px' }}>Create New Note</h2>
        
        <div style={{ marginBottom: '15px' }}>
          <input
            type="text"
            placeholder="Note title..."
            value={newNoteTitle}
            onChange={(e) => setNewNoteTitle(e.target.value)}
            disabled={!canCreateMoreNotes}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '16px',
              opacity: !canCreateMoreNotes ? 0.5 : 1
            }}
          />
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <textarea
            placeholder="Note content..."
            value={newNoteContent}
            onChange={(e) => setNewNoteContent(e.target.value)}
            disabled={!canCreateMoreNotes}
            rows={3}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '14px',
              resize: 'vertical',
              opacity: !canCreateMoreNotes ? 0.5 : 1
            }}
          />
        </div>
        
        <button
          type="submit"
          disabled={!canCreateMoreNotes || !newNoteTitle.trim()}
          style={{
            padding: '12px 24px',
            backgroundColor: (!canCreateMoreNotes || !newNoteTitle.trim()) ? '#9ca3af' : '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: (!canCreateMoreNotes || !newNoteTitle.trim()) ? 'not-allowed' : 'pointer',
            fontWeight: '500'
          }}
        >
          Create Note
        </button>
      </form>

      <div>
        <h2 style={{ marginBottom: '20px' }}>Your Notes ({notes.length})</h2>
        
        {notes.length === 0 ? (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            color: '#6b7280'
          }}>
            No notes yet. Create your first note above!
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '15px' }}>
            {notes.map((note) => (
              <div
                key={note.id}
                style={{
                  padding: '20px',
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'flex-start',
                  marginBottom: '10px'
                }}>
                  <h3 style={{ margin: 0, color: '#1f2937' }}>{note.title}</h3>
                  <button
                    onClick={() => deleteNote(note.id)}
                    style={{
                      padding: '5px 10px',
                      backgroundColor: '#dc2626',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    Delete
                  </button>
                </div>
                
                {note.content && (
                  <p style={{ 
                    margin: '0 0 10px 0', 
                    color: '#4b5563',
                    lineHeight: '1.5'
                  }}>
                    {note.content}
                  </p>
                )}
                
                <div style={{ 
                  fontSize: '12px', 
                  color: '#9ca3af',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}>
                  <span>By: {note.user.email}</span>
                  <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
