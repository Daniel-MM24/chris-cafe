'use client';
import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { supabase, isConfigured } from '../../lib/supabase';
import { sanitizeString, sanitizeURL, sanitizeNumber, rateLimit } from '../../lib/security';

const MOCK_DATA = {
  menu: [
    { id: '1', name: 'Cinnamon Rolls', category: 'Rolls', price: '100', imageUrl: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?q=80&w=600&auto=format&fit=crop', description: 'Classic, soft, glazed cinnamon roll with swirls of warm cinnamon.' },
    { id: '2', name: 'Peanut Butter Rolls', category: 'Rolls', price: '200', imageUrl: 'https://images.unsplash.com/photo-1612182233598-5765b88f3cc4?q=80&w=600&auto=format&fit=crop', description: 'A warm roll drizzled with rich, creamy peanut butter sauce.' },
    { id: '3', name: 'Caramel Rolls', category: 'Rolls', price: '100', imageUrl: 'https://images.unsplash.com/photo-1621236378699-8597faf6a176?q=80&w=600&auto=format&fit=crop', description: 'Topped with a thick, glossy caramel glaze that melts in your mouth.' },
    { id: '4', name: 'Chocolate Rolls', category: 'Rolls', price: '100', imageUrl: 'https://images.unsplash.com/photo-1558326567-98ae2405596b?q=80&w=600&auto=format&fit=crop', description: 'Drizzled with decadent dark chocolate for the ultimate indulgence.' },
    { id: '5', name: 'Vanilla Rolls', category: 'Rolls', price: '100', imageUrl: 'https://images.unsplash.com/photo-1634118520179-0c78b72df69a?q=80&w=600&auto=format&fit=crop', description: 'A soft roll topped with smooth, bright white vanilla icing.' },
    { id: '6', name: 'Pizza', category: 'Food', price: '250', imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=600&auto=format&fit=crop', description: 'Fresh, wood-fired style pepperoni pizza with melted cheese pull.' },
    { id: '7', name: 'Indomie Wrap', category: 'Food', price: '200', imageUrl: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?q=80&w=600&auto=format&fit=crop', description: 'Fusion-style wrap with seasoned noodles, spices, and vegetables.' },
    { id: '8', name: 'Pineapple Mint', category: 'Drinks', price: '100', imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed514?q=80&w=600&auto=format&fit=crop', description: 'Refreshing pineapple mocktail with fresh mint leaves.' }
  ],
  settings: { address: 'Thika Runda near Imperial college opposite Affordable housing', phone: '0794742165', hours: 'MON-SUN 8:00AM to 8:00PM' }
};

export default function AdminPortal() {
  const [menu, setMenu] = useState([]);
  const [settings, setSettings] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [baseURL, setBaseURL] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') setBaseURL(window.location.origin);
    if (!isConfigured) { setMenu(MOCK_DATA.menu); setSettings(MOCK_DATA.settings); return; }

    async function fetchData() {
      try {
        const { data: menuData, error: menuErr } = await supabase.from('menu_items').select('*');
        if (menuErr) throw menuErr;
        setMenu(menuData || []);
        const { data: sData, error: sErr } = await supabase.from('cafe_settings').select('*').eq('id', 'main').single();
        if (sErr && sErr.code !== 'PGRST116') throw sErr;
        setSettings(sData || MOCK_DATA.settings);
      } catch (err) { console.error("Supabase fetch error:", err); setMenu(MOCK_DATA.menu); setSettings(MOCK_DATA.settings); }
    }
    fetchData();

    const menuCh = supabase.channel('admin_menu').on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items' }, (p) => {
      if (p.eventType === 'INSERT') setMenu(prev => [...prev, p.new]);
      else if (p.eventType === 'UPDATE') setMenu(prev => prev.map(i => i.id === p.new.id ? p.new : i));
      else if (p.eventType === 'DELETE') setMenu(prev => prev.filter(i => i.id !== p.old.id));
    }).subscribe();
    const setCh = supabase.channel('admin_settings').on('postgres_changes', { event: '*', schema: 'public', table: 'cafe_settings' }, (p) => {
      if (p.new && p.new.id === 'main') setSettings(p.new);
    }).subscribe();
    return () => { supabase.removeChannel(menuCh); supabase.removeChannel(setCh); };
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    
    // Rate limiting for login attempts
    const clientIP = 'client_' + (typeof window !== 'undefined' ? window.location.hostname : 'unknown');
    if (!rateLimit(clientIP, 5, 60000)) {
      alert('TOO MANY LOGIN ATTEMPTS. PLEASE TRY AGAIN LATER.');
      return;
    }
    
    // Use environment variable for password (more secure than hardcoded)
    const adminPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'brutal123';
    if (sanitizeString(passwordInput) === adminPassword) {
      setIsAuthenticated(true);
      setPasswordInput('');
    } else {
      alert('INCORRECT PASSPHRASE.');
    }
  };
  const handleMenuChange = (id, field, value) => {
    // Sanitize inputs based on field type
    let sanitizedValue = value;
    if (field === 'imageUrl') {
      sanitizedValue = sanitizeURL(value);
    } else if (field === 'price') {
      sanitizedValue = sanitizeNumber(value, 0).toString();
    } else {
      sanitizedValue = sanitizeString(value);
    }
    setMenu(prev => prev.map(item => item.id === id ? { ...item, [field]: sanitizedValue } : item));
  };
  
  const handleSettingsChange = (field, value) => {
    const sanitizedValue = sanitizeString(value);
    setSettings(prev => ({ ...prev, [field]: sanitizedValue }));
  };

  const saveMenuItem = async (item) => {
    if (!isConfigured) { alert('Saved locally (mock mode). Configure Supabase for real sync.'); return; }
    
    // Sanitize item before saving
    const sanitizedItem = {
      ...item,
      name: sanitizeString(item.name),
      description: sanitizeString(item.description),
      category: sanitizeString(item.category),
      imageUrl: sanitizeURL(item.imageUrl),
      price: sanitizeNumber(item.price, 0).toString()
    };
    
    try {
      const { error } = await supabase.from('menu_items').upsert(sanitizedItem);
      if (error) throw error;
      alert('ITEM SAVED.');
    } catch (e) { console.error("Error in saveMenuItem:", e); alert('ERROR SAVING ITEM: ' + e.message); }
  };

  const saveSettings = async () => {
    if (!isConfigured) { alert('Saved locally (mock mode). Configure Supabase for real sync.'); return; }
    
    // Sanitize settings before saving
    const sanitizedSettings = {
      id: 'main',
      address: sanitizeString(settings?.address),
      phone: sanitizeString(settings?.phone),
      hours: sanitizeString(settings?.hours)
    };
    
    try {
      const { error } = await supabase.from('cafe_settings').upsert(sanitizedSettings);
      if (error) throw error;
      alert('SETTINGS SAVED.');
    } catch (e) { console.error(e); alert('ERROR SAVING SETTINGS.'); }
  };

  const addMenuItem = () => {
    const newItem = { id: `item_${Date.now()}`, name: 'NEW ITEM', description: '', price: '0.00', category: 'Pastries', imageUrl: '' };
    setMenu([...menu, newItem]);
    if (isConfigured) saveMenuItem(newItem);
  };

  const seedDatabase = async () => {
    if (!isConfigured) return alert("Supabase not configured.");
    if (!confirm("This will add all 8 poster items to the database. Continue?")) return;
    try {
      const { error } = await supabase.from('menu_items').upsert(MOCK_DATA.menu);
      if (error) throw error;
      alert("Demo items injected successfully!");
    } catch (e) { console.error(e); alert("Failed to inject demo items."); }
  };

  const removeMenuItem = async (id) => {
    setMenu(prev => prev.filter(item => item.id !== id));
    if (isConfigured) {
      try { const { error } = await supabase.from('menu_items').delete().eq('id', id); if (error) throw error; }
      catch (e) { console.error("Error deleting item:", e); }
    }
  };

  if (!menu && !settings) return <div className="container text-center"><h2 style={{marginTop: '20vh', color: 'var(--gold)'}}>LOADING...</h2></div>;

  if (!isAuthenticated) {
    return (
      <main className="container" style={{ maxWidth: '600px', marginTop: '10vh' }}>
        <div className="card">
          <h2 className="text-center mb-1" style={{ color: 'var(--gold)' }}>RESTRICTED AREA</h2>
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <input type="password" className="form-input" placeholder="PASSPHRASE" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} />
            </div>
            <button type="submit" className="btn" style={{ width: '100%' }}>ENTER ADMIN</button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="flex-between mb-2 header" style={{ paddingBottom: '1rem', borderBottom: '2px solid var(--glass-border)'}}>
        <h1 style={{ fontSize: '2.5rem', color: 'var(--gold)' }}>CNM Admin Portal</h1>
        <button className="btn btn-danger" onClick={() => setIsAuthenticated(false)}>LOGOUT</button>
      </div>
      <section className="card">
        <div className="flex-between mb-2">
          <h2 style={{ color: 'var(--gold)' }}>MENU EDITOR</h2>
          <button className="btn" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem', background: 'transparent', border: '1px solid var(--gold)', color: 'var(--gold)' }} onClick={seedDatabase}>INJECT POSTER ITEMS</button>
        </div>
        {menu.map((item) => (
          <div key={item.id} className="mb-2" style={{ border: '1px solid var(--glass-border)', borderRadius: '16px', padding: '1.5rem', background: 'rgba(0,0,0,0.2)' }}>
            <div className="flex-between mb-1">
              <h3 style={{ fontSize: '1.5rem', color: 'var(--white)' }}>{item.name || 'UNNAMED'}</h3>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn" style={{ padding: '0.5rem 1rem', fontSize: '1rem' }} onClick={() => saveMenuItem(item)}>SYNC</button>
                <button className="btn btn-danger" style={{ padding: '0.5rem 1rem', fontSize: '1rem' }} onClick={() => removeMenuItem(item.id)}>DELETE</button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div className="form-group"><label>NAME</label><input className="form-input" value={item.name} onChange={(e) => handleMenuChange(item.id, 'name', e.target.value)} /></div>
              <div className="form-group"><label>CATEGORY</label><input className="form-input" value={item.category} onChange={(e) => handleMenuChange(item.id, 'category', e.target.value)} /></div>
              <div className="form-group"><label>PRICE (Ksh)</label><input className="form-input" type="number" step="0.01" value={item.price} onChange={(e) => handleMenuChange(item.id, 'price', e.target.value)} /></div>
              <div className="form-group"><label>IMAGE URL</label><input className="form-input" value={item.imageUrl || ''} onChange={(e) => handleMenuChange(item.id, 'imageUrl', e.target.value)} placeholder="HTTPS://..." /></div>
            </div>
            <div className="form-group" style={{ marginTop: '1rem' }}><label>DESCRIPTION</label><textarea className="form-input" value={item.description} onChange={(e) => handleMenuChange(item.id, 'description', e.target.value)} style={{ minHeight: '80px' }} /></div>
          </div>
        ))}
        <button className="btn" onClick={addMenuItem} style={{ width: '100%' }}>+ ADD NEW ITEM</button>
      </section>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        <section className="card">
          <h2 className="mb-1" style={{ color: 'var(--gold)' }}>CAFE SETTINGS</h2>
          <div className="form-group"><label>ADDRESS / LOCATION</label><input className="form-input" value={settings?.address || ''} onChange={(e) => handleSettingsChange('address', e.target.value)} /></div>
          <div className="form-group"><label>PHONE NUMBER</label><input className="form-input" value={settings?.phone || ''} onChange={(e) => handleSettingsChange('phone', e.target.value)} /></div>
          <div className="form-group"><label>WORKING HOURS</label><input className="form-input" value={settings?.hours || ''} onChange={(e) => handleSettingsChange('hours', e.target.value)} /></div>
          <button className="btn" style={{ width: '100%' }} onClick={saveSettings}>SYNC SETTINGS</button>
        </section>
        <section className="card text-center">
          <h2 className="mb-1" style={{ color: 'var(--gold)' }}>SHARE MENU QR</h2>
          <p className="mb-1" style={{ fontSize: '1rem', fontWeight: 'bold' }}>TARGET: {baseURL}</p>
          <div className="qr-container"><QRCodeSVG value={baseURL || 'http://localhost:3000'} size={200} fgColor="var(--maroon-dark)" bgColor="var(--white)" /></div>
          <p className="mt-1" style={{ fontSize: '0.9rem', color: 'var(--gold)' }}>Scan to order and vibin' with us!</p>
        </section>
      </div>
    </main>
  );
}
