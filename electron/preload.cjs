const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('cyd',{
 listProjects:()=>ipcRenderer.invoke('projects:list'),saveProject:p=>ipcRenderer.invoke('projects:save',p),updateProjectStatus:p=>ipcRenderer.invoke('projects:status',p),updateProject:p=>ipcRenderer.invoke('projects:update',p),deleteProject:id=>ipcRenderer.invoke('projects:delete',id),
 listCustomers:()=>ipcRenderer.invoke('customers:list'),saveCustomer:c=>ipcRenderer.invoke('customers:save',c),deleteCustomer:id=>ipcRenderer.invoke('customers:delete',id),
 getSettings:()=>ipcRenderer.invoke('settings:get'),saveSettings:s=>ipcRenderer.invoke('settings:save',s),
 exportBackup:()=>ipcRenderer.invoke('backup:save'),restoreBackup:()=>ipcRenderer.invoke('backup:restore')
});
