
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nxbhplyoprnwsxlzpavs.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im54YmhwbHlvcHJud3N4bHpwYXZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwODg2MjIsImV4cCI6MjA4MTY2NDYyMn0.3R1jlCgM3jObArsTpdf0adLPQbrzMQHyKEm1jUTM6aE';

export const supabase = createClient(supabaseUrl, supabaseKey);
