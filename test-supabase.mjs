import { createClient } from '@supabase/supabase-js';

// Replace these with your Supabase project credentials
const SUPABASE_URL = 'your-supabase-project-url';
const SUPABASE_ANON_KEY = 'your-supabase-anon-key';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testSupabase() {
  console.log("Testing Supabase connection...");
  try {
    // Test write
    const { error: writeError } = await supabase
      .from('menu_items')
      .upsert({ id: 'test_item', name: 'Test', category: 'Test', price: '0', description: 'Test item' });
    if (writeError) throw writeError;
    console.log("SUCCESS: Wrote test item!");

    // Test read
    const { data, error: readError } = await supabase
      .from('menu_items')
      .select('*');
    if (readError) throw readError;
    console.log("SUCCESS: Read " + data.length + " items.");

    // Clean up test item
    await supabase.from('menu_items').delete().eq('id', 'test_item');
    console.log("Cleaned up test item.");

    process.exit(0);
  } catch (e) {
    console.error("FAILED:", e.message);
    process.exit(1);
  }
}

testSupabase();
