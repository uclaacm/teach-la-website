'use client';

import { useEffect, useState } from 'react';
import { decryptPii, registerPayload } from '@/lib/userCrypto.js';

const piiKey = process.env.NEXT_PUBLIC_PII_KEY || '';

type StoredUser = {
    _id?: string;
    emailLookup: string;
    emailCipher: string;
    usernameCipher: string;
};

type DisplayUser = {
    _id?: string;
    emailLookup: string;
    email: string;
    username: string;
};

export default function UsersPage() {
  const [users, setUsers] = useState<DisplayUser[]>([]);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const decryptUsers = async (records: StoredUser[]): Promise<DisplayUser[]> => {
    return Promise.all(records.map(async (user) => {
        let emailPlain = '[decrypt failed]';
        let usernamePlain = '[decrypt failed]';
        try {
            emailPlain = await decryptPii(user.emailCipher, piiKey);
            usernamePlain = await decryptPii(user.usernameCipher, piiKey);
        } catch (error) {
            console.error('Failed to decrypt user record', error);
        }
        return {
            _id: user._id,
            emailLookup: user.emailLookup,
            email: emailPlain,
            username: usernamePlain,
        };
    }));
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(await decryptUsers(data));
      } else {
        console.error("Failed to fetch users");
      }
    } catch (error) {
      console.error("Network error:", error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = await registerPayload(username, email, password, piiKey);
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setEmail('');
        setUsername('');
        setPassword('');
        await fetchUsers();
      } else {
        console.error("Failed to create user");
      }
    } catch (error) {
      console.error("Network error:", error);
    }

    setLoading(false);
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px', fontFamily: 'sans-serif' }}>
      <h1>👥 User Management Test</h1>
      <button 
  type="button" 
  onClick={() => alert("REACT IS ALIVE!")}
  style={{ padding: '10px', background: 'red', color: 'white', marginBottom: '20px' }}
>
  PULSE CHECK
</button>
      
      <div style={{ display: 'flex', gap: '40px', marginTop: '30px' }}>
        
        <div style={{ flex: 1 }}>
          <h2>Create New User</h2>
          <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Email</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Username</label>
              <input 
                type="text" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                required 
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Password</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              style={{ 
                padding: '12px', 
                background: loading ? '#ccc' : '#0070f3', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: 'bold'
              }}
            >
              {loading ? 'Adding User...' : 'Add to Database'}
            </button>
          </form>
        </div>

        <div style={{ flex: 1 }}>
          <h2>Live Database Records</h2>
          <p style={{ fontSize: '12px', color: '#666' }}>
            Decrypted in the browser. The API never returns passwords.
          </p>
          <div style={{ 
            background: '#1e1e1e', 
            color: '#00ff00', 
            padding: '20px', 
            borderRadius: '8px', 
            minHeight: '300px', 
            maxHeight: '500px',
            overflowY: 'auto' 
          }}>
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
              {users.length === 0 
                ? "No users found in DB." 
                : JSON.stringify(users, null, 2)}
            </pre>
          </div>
        </div>

      </div>
    </div>
  );
}
