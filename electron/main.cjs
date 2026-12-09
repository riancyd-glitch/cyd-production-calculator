const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
let db;
const now = () => new Date().toISOString();
function initDb(){
  const dir=path.join(app.getPath('userData'),'data'); fs.mkdirSync(dir,{recursive:true});
  db=new Database(path.join(dir,'cyd-production.sqlite')); db.pragma('journal_mode = WAL'); db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY AUTOINCREMENT, project_name TEXT NOT NULL, customer_name TEXT DEFAULT '', created_at TEXT NOT NULL, payload TEXT NOT NULL, status TEXT DEFAULT 'New');
    CREATE TABLE IF NOT EXISTS customers(id INTEGER PRIMARY KEY AUTOINCREMENT, customer_code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, email TEXT DEFAULT '', phone TEXT DEFAULT '', country TEXT DEFAULT 'Indonesia', customer_type TEXT DEFAULT 'Domestic', source TEXT DEFAULT '', follow_up_status TEXT DEFAULT 'New', marketing_consent INTEGER DEFAULT 0, interest_category TEXT DEFAULT 'Tokusatsu', interest_custom TEXT DEFAULT '', facebook TEXT DEFAULT '', instagram TEXT DEFAULT '', tiktok TEXT DEFAULT '', notes TEXT DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
  `);
  const projectCols=db.prepare('PRAGMA table_info(projects)').all().map(x=>x.name);
  if(!projectCols.includes('status'))db.exec("ALTER TABLE projects ADD COLUMN status TEXT DEFAULT 'New'");
  const customerCols=db.prepare('PRAGMA table_info(customers)').all().map(x=>x.name);
  if(!customerCols.includes('interest_category'))db.exec("ALTER TABLE customers ADD COLUMN interest_category TEXT DEFAULT 'Tokusatsu'");
  if(!customerCols.includes('interest_custom'))db.exec("ALTER TABLE customers ADD COLUMN interest_custom TEXT DEFAULT ''");
  if(!customerCols.includes('facebook'))db.exec("ALTER TABLE customers ADD COLUMN facebook TEXT DEFAULT ''");
  if(!customerCols.includes('instagram'))db.exec("ALTER TABLE customers ADD COLUMN instagram TEXT DEFAULT ''");
  if(!customerCols.includes('tiktok'))db.exec("ALTER TABLE customers ADD COLUMN tiktok TEXT DEFAULT ''");
}
function safeJson(s){try{return JSON.parse(s)}catch{throw new Error('Format data tidak valid.')}}
function createWindow(){const win=new BrowserWindow({width:1500,height:960,minWidth:1100,minHeight:720,backgroundColor:'#10131a',webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}}); if(!app.isPackaged)win.loadURL('http://127.0.0.1:5173');else win.loadFile(path.join(__dirname,'../dist/index.html'));}
app.whenReady().then(()=>{
  initDb();
  ipcMain.handle('projects:list',()=>db.prepare('SELECT id,project_name,customer_name,created_at,payload,status FROM projects ORDER BY id DESC').all().map(x=>({...x,payload:safeJson(x.payload)})));
  ipcMain.handle('projects:save',(_e,p)=>{if(!p||typeof p.projectName!=='string'||!p.projectName.trim())throw new Error('Nama proyek wajib diisi.');const info=db.prepare('INSERT INTO projects(project_name,customer_name,created_at,payload,status) VALUES(?,?,?,?,?)').run(p.projectName.trim(),String(p.customerName||''),now(),JSON.stringify(p),String(p.projectStatus||'New'));return {id:Number(info.lastInsertRowid)};});
  ipcMain.handle('projects:update',(_e,{id,payload})=>{
    if(!payload||!String(payload.projectName||'').trim())throw new Error('Nama proyek wajib diisi.');
    db.prepare('UPDATE projects SET project_name=?,customer_name=?,payload=?,status=? WHERE id=?').run(String(payload.projectName).trim(),String(payload.customerName||''),JSON.stringify(payload),String(payload.projectStatus||'New'),id);
    return true;
  });
  ipcMain.handle('projects:delete',(_e,id)=>{db.prepare('DELETE FROM projects WHERE id=?').run(id);return true;});
  ipcMain.handle('projects:status',(_e,{id,status})=>{
    const allowed=['New','Contacted','Negotiable','Follow Up','Won','Lost'];
    if(!allowed.includes(status))throw new Error('Status proyek tidak valid.');
    const project=db.prepare('SELECT customer_name,payload FROM projects WHERE id=?').get(id);
    db.prepare('UPDATE projects SET status=? WHERE id=?').run(status,id);
    if(project){
      let payload={};try{payload=safeJson(project.payload)}catch{}
      if(payload.customerEmail)db.prepare('UPDATE customers SET follow_up_status=?,updated_at=? WHERE lower(email)=lower(?)').run(status,now(),payload.customerEmail);
      else if(project.customer_name)db.prepare('UPDATE customers SET follow_up_status=?,updated_at=? WHERE lower(name)=lower(?)').run(status,now(),project.customer_name);
    }
    return true;
  });
  ipcMain.handle('customers:list',()=>db.prepare('SELECT * FROM customers ORDER BY id DESC').all());
  ipcMain.handle('customers:delete',(_e,id)=>{db.prepare('DELETE FROM customers WHERE id=?').run(id);return true;});
  ipcMain.handle('customers:save',(_e,c)=>{
    if(!c||!String(c.name||'').trim())throw new Error('Nama customer wajib diisi.');
    const t=now();
    const existing=c.id?{id:c.id}:((c.email&&String(c.email).trim())?db.prepare('SELECT id FROM customers WHERE lower(email)=lower(?) LIMIT 1').get(String(c.email).trim()):db.prepare('SELECT id FROM customers WHERE lower(name)=lower(?) AND phone=? LIMIT 1').get(String(c.name).trim(),c.phone||''));
    if(existing){
      db.prepare('UPDATE customers SET name=?,email=?,phone=?,country=?,customer_type=?,source=?,follow_up_status=?,marketing_consent=?,interest_category=?,interest_custom=?,facebook=?,instagram=?,tiktok=?,notes=?,updated_at=? WHERE id=?').run(c.name,c.email||'',c.phone||'',c.country||'Indonesia',c.customer_type||'Domestic',c.source||'',c.follow_up_status||'New',c.marketing_consent?1:0,c.interest_category||'Tokusatsu',c.interest_custom||'',c.facebook||'',c.instagram||'',c.tiktok||'',c.notes||'',t,existing.id);
      return {id:existing.id};
    }
    const code='CYD-CUS-'+Date.now().toString(36).toUpperCase();
    const r=db.prepare('INSERT INTO customers(customer_code,name,email,phone,country,customer_type,source,follow_up_status,marketing_consent,interest_category,interest_custom,facebook,instagram,tiktok,notes,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(code,c.name,c.email||'',c.phone||'',c.country||'Indonesia',c.customer_type||'Domestic',c.source||'',c.follow_up_status||'New',c.marketing_consent?1:0,c.interest_category||'Tokusatsu',c.interest_custom||'',c.facebook||'',c.instagram||'',c.tiktok||'',c.notes||'',t,t);
    return {id:Number(r.lastInsertRowid),customer_code:code};
  });
  ipcMain.handle('settings:get',()=>Object.fromEntries(db.prepare('SELECT key,value FROM settings').all().map(x=>[x.key,safeJson(x.value)])));
  ipcMain.handle('settings:save',(_e,obj)=>{const s=db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value');for(const [k,v] of Object.entries(obj||{}))s.run(k,JSON.stringify(v));return true;});
  ipcMain.handle('backup:save',async()=>{const result=await dialog.showSaveDialog({defaultPath:`cyd-production-backup-${new Date().toISOString().slice(0,10)}.json`,filters:[{name:'CYD Backup',extensions:['json']}]});if(result.canceled||!result.filePath)return {canceled:true};const data={app:'CYD Production Calculator',schemaVersion:2,exportedAt:now(),projects:db.prepare('SELECT * FROM projects').all(),customers:db.prepare('SELECT * FROM customers').all(),settings:db.prepare('SELECT * FROM settings').all()};fs.writeFileSync(result.filePath,JSON.stringify(data,null,2),'utf8');return {canceled:false,filePath:result.filePath};});
  ipcMain.handle('backup:restore',async()=>{const result=await dialog.showOpenDialog({properties:['openFile'],filters:[{name:'CYD Backup JSON',extensions:['json']}]});if(result.canceled||!result.filePaths[0])return {canceled:true};const data=safeJson(fs.readFileSync(result.filePaths[0],'utf8'));if(data.app!=='CYD Production Calculator'||!Array.isArray(data.projects))throw new Error('File bukan backup CYD yang valid.');data.customers=Array.isArray(data.customers)?data.customers:[];data.settings=Array.isArray(data.settings)?data.settings:[];const tx=db.transaction(()=>{db.exec('DELETE FROM projects; DELETE FROM customers; DELETE FROM settings;');const p=db.prepare('INSERT INTO projects(id,project_name,customer_name,created_at,payload,status) VALUES(?,?,?,?,?,?)');for(const x of data.projects)p.run(x.id,x.project_name,x.customer_name,x.created_at,x.payload,x.status||'New');const c=db.prepare('INSERT INTO customers(id,customer_code,name,email,phone,country,customer_type,source,follow_up_status,marketing_consent,interest_category,interest_custom,facebook,instagram,tiktok,notes,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');for(const x of data.customers)c.run(x.id,x.customer_code,x.name,x.email,x.phone,x.country,x.customer_type,x.source,x.follow_up_status,x.marketing_consent,x.interest_category||'Tokusatsu',x.interest_custom||'',x.facebook||'',x.instagram||'',x.tiktok||'',x.notes,x.created_at,x.updated_at);const s=db.prepare('INSERT INTO settings(key,value) VALUES(?,?)');for(const x of data.settings)s.run(x.key,x.value);});tx();return {canceled:false};});
  createWindow();app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});
});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
