'use client';
import { useState, useEffect, useMemo } from 'react';
import { supabase, isConfigured } from '../lib/supabase';

// Mock data to show if Supabase is not configured
const MOCK_DATA = {
  menu: [
    { id: '1', name: 'Cinnamon Roll Vanilla', category: 'Pastries', price: '100', imageUrl: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?q=80&w=600&auto=format&fit=crop', description: 'Classic vanilla glaze.' },
    { id: '2', name: 'Peanut Butter Swirl Roll', category: 'Pastries', price: '200', imageUrl: 'https://images.unsplash.com/photo-1555507015-1c5be4ba10fc?q=80&w=600&auto=format&fit=crop', description: 'Rich peanut butter.' },
    { id: '3', name: 'Indomie Wrap', category: 'Food', price: '200', imageUrl: 'https://images.unsplash.com/photo-1626804475297-4160aae01bc2?q=80&w=600&auto=format&fit=crop', description: 'Spicy noodles wrapped.' },
    { id: '4', name: 'Pineapple Mint Drink', category: 'Drinks', price: '100', imageUrl: 'https://images.unsplash.com/photo-1515823662972-da6a2b4d3002?q=80&w=600&auto=format&fit=crop', description: 'Refreshing mocktail.' }
  ],
  settings: {
    address: 'Thika Runda near Imperial college opposite Affordable housing',
    phone: '0794742165',
    hours: 'MON-SUN 8:00AM to 8:00PM'
  }
};

export default function Home() {
  const [menu, setMenu] = useState([]);
  const [settings, setSettings] = useState(null);
  const [activeCardId, setActiveCardId] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    if (!isConfigured) {
      setMenu(MOCK_DATA.menu);
      setSettings(MOCK_DATA.settings);
      return;
    }

    // --- Initial data fetch ---
    async function fetchData() {
      try {
        const { data: menuData, error: menuError } = await supabase
          .from('menu_items')
          .select('*');
        if (menuError) throw menuError;
        setMenu(menuData || []);

        const { data: settingsData, error: settingsError } = await supabase
          .from('cafe_settings')
          .select('*')
          .eq('id', 'main')
          .single();
        if (settingsError && settingsError.code !== 'PGRST116') throw settingsError;
        setSettings(settingsData || MOCK_DATA.settings);
      } catch (error) {
        console.error("Supabase fetch error:", error);
        setMenu(MOCK_DATA.menu);
        setSettings(MOCK_DATA.settings);
      }
    }

    fetchData();

    // --- Real-time subscriptions ---
    const menuChannel = supabase
      .channel('menu_items_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setMenu(prev => [...prev, payload.new]);
        } else if (payload.eventType === 'UPDATE') {
          setMenu(prev => prev.map(item => item.id === payload.new.id ? payload.new : item));
        } else if (payload.eventType === 'DELETE') {
          setMenu(prev => prev.filter(item => item.id !== payload.old.id));
        }
      })
      .subscribe();

    const settingsChannel = supabase
      .channel('cafe_settings_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cafe_settings' }, (payload) => {
        if (payload.new && payload.new.id === 'main') {
          setSettings(payload.new);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(menuChannel);
      supabase.removeChannel(settingsChannel);
    };
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(menu.map(item => item.category));
    return ['All', ...Array.from(cats).filter(Boolean)];
  }, [menu]);

  const filteredMenu = useMemo(() => {
    if (activeCategory === 'All') return menu;
    return menu.filter(item => item.category === activeCategory);
  }, [menu, activeCategory]);

  if (!menu.length && !settings) {
    return (
      <div className="container text-center" style={{ marginTop: '20vh' }}>
        <h2>LOADING CNM...</h2>
      </div>
    );
  }

  const toggleOverlay = (id) => {
    setActiveCardId(activeCardId === id ? null : id);
  };

  return (
    <>
      <main className="container">
        <div className="header">
          <h1>CNM's Bread and Meat</h1>
          <p>By your's Truly Chef Chris</p>
        </div>

        {/* Category Filters */}
        <div className="tabs">
          {categories.map(cat => (
            <button 
              key={cat} 
              className={`tab-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="masonry-grid">
          {filteredMenu.map(item => (
            <div key={item.id} className="pin-card masonry-item" onClick={() => toggleOverlay(item.id)}>
              {item.imageUrl && (
                <img src={item.imageUrl} alt={item.name} className="pin-image" />
              )}
              <div className="pin-content">
                <h3 className="pin-title">{item.name}</h3>
                <div className="pin-category">{item.category}</div>
                <div className="pin-price">${parseFloat(item.price || 0).toFixed(2)}</div>
              </div>
              
              <div className={`pin-overlay ${activeCardId === item.id ? 'active' : ''}`}>
                <div className="pin-overlay-content">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <p style={{ color: 'var(--gold)', fontWeight: 'bold' }}>Tap to View Details/Order</p>
                  <div className="pin-actions mt-1">
                    <button className="btn" onClick={(e) => { e.stopPropagation(); alert('ORDER PLACED.'); }}>
                      ORDER NOW
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-2 mb-2">
          <a href="/admin" style={{ color: 'var(--white)', textDecoration: 'none', opacity: 0.5, fontSize: '0.9rem', fontWeight: 'bold' }}>ADMIN PORTAL</a>
        </div>
      </main>

      {/* Fixed Footer / Sidebar */}
      <div className="fixed-info-bar">
        <div className="info-item">
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
          <span>{settings?.address}</span>
        </div>
        <div className="info-item">
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
          </svg>
          <span>{settings?.phone || '0794742165'}</span>
        </div>
        <div className="info-item">
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
          </svg>
          <strong>{settings?.hours || 'MON-SUN 8:00AM to 8:00PM'}</strong>
        </div>
      </div>
    </>
  );
}
