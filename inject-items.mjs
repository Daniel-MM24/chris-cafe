import { createClient } from '@supabase/supabase-js';

// Replace these with your Supabase project credentials
const SUPABASE_URL = 'your-supabase-project-url';
const SUPABASE_ANON_KEY = 'your-supabase-anon-key';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const ITEMS = [
  { id: '1', name: 'Cinnamon Roll vanilla', category: 'Pastries', price: '100', imageUrl: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?q=80&w=600&auto=format&fit=crop', description: 'Classic cinnamon roll with vanilla icing.' },
  { id: '2', name: 'Peanut butter swirl roll', category: 'Pastries', price: '200', imageUrl: 'https://images.unsplash.com/photo-1555507015-1c5be4ba10fc?q=80&w=600&auto=format&fit=crop', description: 'Rich peanut butter swirled into a warm roll.' },
  { id: '3', name: 'Caramel roll', category: 'Pastries', price: '100', imageUrl: 'https://images.unsplash.com/photo-1621236378699-8597faf6a176?q=80&w=600&auto=format&fit=crop', description: 'Decadent caramel sauce roll.' },
  { id: '4', name: 'Chocolate sauce roll', category: 'Pastries', price: '100', imageUrl: 'https://images.unsplash.com/photo-1605807646983-377bc5a76493?q=80&w=600&auto=format&fit=crop', description: 'Drizzled with rich chocolate sauce.' },
  { id: '5', name: 'Pinrger wilat', category: 'Food', price: '100', imageUrl: 'https://images.unsplash.com/photo-1626804475297-4160aae01bc2?q=80&w=600&auto=format&fit=crop', description: 'Our signature wrap.' },
  { id: '6', name: 'Indomie wrap', category: 'Food', price: '200', imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=600&auto=format&fit=crop', description: 'Spicy Indomie wrapped up perfectly.' },
  { id: '7', name: 'Ginger beer', category: 'Drinks', price: '100', imageUrl: 'https://images.unsplash.com/photo-1614316151680-e7f095147823?q=80&w=600&auto=format&fit=crop', description: 'Refreshing ginger beer.' },
  { id: '8', name: 'Pineapple mint drink', category: 'Drinks', price: '100', imageUrl: 'https://images.unsplash.com/photo-1515823662972-da6a2b4d3002?q=80&w=600&auto=format&fit=crop', description: 'Cool pineapple and mint blend.' }
];

async function seed() {
  console.log("Injecting 8 poster items into Supabase...");
  try {
    const { data, error } = await supabase
      .from('menu_items')
      .upsert(ITEMS);
    if (error) throw error;
    console.log("SUCCESS! All items injected.");
    process.exit(0);
  } catch (e) {
    console.error("FAILED TO INJECT:", e.message);
    process.exit(1);
  }
}

seed();
