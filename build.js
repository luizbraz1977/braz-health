import {build} from 'esbuild'
import {mkdirSync,copyFileSync} from 'node:fs'
const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)||!key?.startsWith('sb_publishable_')) throw Error('Configure SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY (sb_publishable_...)')
mkdirSync('dist',{recursive:true})
for(const f of ['index.html','app.js','hills.svg','font.woff2','lucide.min.js'])copyFileSync(f,'dist/'+f)
await build({stdin:{contents:"import {createClient} from '@supabase/supabase-js';window.sb=createClient("+JSON.stringify(url)+","+JSON.stringify(key)+",{auth:{persistSession:false,detectSessionInUrl:true}})",resolveDir:process.cwd()},outfile:'dist/client.js',bundle:true,minify:true})
copyFileSync('node_modules/lucide/dist/umd/lucide.min.js','dist/lucide.min.js')
copyFileSync('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2','dist/font.woff2')
