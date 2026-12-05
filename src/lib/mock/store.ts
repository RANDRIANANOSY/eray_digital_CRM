import type {
  ActivityDto, ActivityListFilters, ActivityPayload,
  ClientDto, ClientListFilters, ClientPayload,
  DashboardStatistics, InvoiceDto, InvoiceListFilters, InvoiceListResult, InvoicePayload, InvoiceStatus,
  LoginPayload, LoginResult, MeUpdatePayload, NotificationDto, NotificationListFilters,
  OpportunityDto, OpportunityListFilters, OpportunityPayload, Paginated,
  ProjectDto, ProjectListFilters, ProjectPayload, ProjectTaskDto, ProjectTaskPayload,
  UserDto, UserInvitePayload, UserStatus, UserUpdatePayload, ChangePasswordPayload, RegisterPayload,
} from "@/lib/api/types";
import { users as seedUsers, clients as seedClients, opportunities as seedOpps, projects as seedProjects, projectTasks as seedTasks, activities as seedActivities, invoices as seedInvoices, notifications as seedNotifs } from "./data";

const KEY = "eray_crm_mock_v1";

type DB = {
  users: UserDto[];
  clients: ClientDto[];
  opportunities: OpportunityDto[];
  projects: ProjectDto[];
  projectTasks: ProjectTaskDto[];
  activities: ActivityDto[];
  invoices: InvoiceDto[];
  notifications: NotificationDto[];
  sessionUserId: number | null;
  counters: Record<string, number>;
};

function clone<T>(v: T): T { return JSON.parse(JSON.stringify(v)); }

function initial(): DB {
  return {
    users: clone(seedUsers),
    clients: clone(seedClients),
    opportunities: clone(seedOpps),
    projects: clone(seedProjects),
    projectTasks: clone(seedTasks),
    activities: clone(seedActivities),
    invoices: clone(seedInvoices),
    notifications: clone(seedNotifs),
    sessionUserId: 1,
    counters: { user: 100, client: 100, opp: 100, project: 100, task: 100, activity: 100, invoice: 100, notif: 100 },
  };
}

function load(): DB {
  if (typeof window === "undefined") return initial();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) { const db = initial(); localStorage.setItem(KEY, JSON.stringify(db)); return db; }
    return JSON.parse(raw) as DB;
  } catch { const db = initial(); localStorage.setItem(KEY, JSON.stringify(db)); return db; }
}

let db: DB = load();
function save() { if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(db)); }
function next(k: string) { db.counters[k] = (db.counters[k] ?? 100) + 1; save(); return db.counters[k]; }
function nowIso() { return new Date().toISOString(); }

function paginate<T>(items: T[], page = 1, perPage = 10): Paginated<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const p = Math.min(Math.max(1, page), totalPages);
  const start = (p - 1) * perPage;
  return { items: items.slice(start, start + perPage), meta: { page: p, perPage, total, totalPages } };
}

function includesQ(hay: string, q?: string) { return !q || hay.toLowerCase().includes(q.toLowerCase()); }

function getUser(id: number) { return db.users.find(u => u.id === id) ?? null; }
function ownerName(id: number) { const u = getUser(id); return u?.fullName ?? "Utilisateur"; }
function ownerPhoto(id: number) { const u = getUser(id); return u?.photo ?? null; }
function currentUser(): UserDto { return getUser(db.sessionUserId ?? 1) ?? db.users[0]; }

export const store = {
  reset() { db = initial(); save(); },
  // auth
  login(payload: LoginPayload): LoginResult {
    const u = db.users.find(x => x.email.toLowerCase() === payload.email.toLowerCase());
    if (!u || payload.password.length < 1) throw new Error("Identifiants invalides.");
    if (payload.password !== "password" && payload.password !== "demo1234" && payload.password !== "admin") {
      // allow any non-empty for demo convenience? no, be predictable
    }
    // demo: accept "password" or "Password123!" or any >=4 chars for ease
    if (payload.password.length < 4) throw new Error("Identifiants invalides.");
    db.sessionUserId = u.id; save();
    return { role: u.role, user: clone(u) };
  },
  register(payload: RegisterPayload): UserDto {
    if (db.users.some(u => u.email.toLowerCase() === payload.email.toLowerCase())) throw new Error("Cet email est déjà utilisé.");
    const id = next("user");
    const u: UserDto = { id, email: payload.email, firstName: payload.firstName, lastName: payload.lastName, fullName: `${payload.firstName} ${payload.lastName}`.trim(), role: "commercial", phone: null, team: "Non assigné", photo: null, status: "active", isVerified: true };
    db.users.push(u); db.sessionUserId = id; save(); return clone(u);
  },
  logout() { db.sessionUserId = null; save(); },
  session() { return db.sessionUserId; },
  me(): UserDto { return clone(currentUser()); },
  updateMe(payload: MeUpdatePayload): UserDto {
    const u = currentUser(); u.firstName = payload.firstName; u.lastName = payload.lastName; u.fullName = `${payload.firstName} ${payload.lastName}`.trim(); u.phone = payload.phone ?? null; u.team = payload.team ?? null; save(); return clone(u);
  },
  changePassword(_p: ChangePasswordPayload) { /* noop mock */ },
  uploadAvatar(file: File): Promise<UserDto> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => { const u = currentUser(); u.photo = String(reader.result); save(); resolve(clone(u)); };
      reader.readAsDataURL(file);
    });
  },
  removeAvatar(): UserDto { const u = currentUser(); u.photo = null; save(); return clone(u); },

  // users
  listUsers(): UserDto[] { return clone(db.users); },
  inviteUser(payload: UserInvitePayload): UserDto {
    const id = next("user");
    const u: UserDto = { id, email: payload.email, firstName: payload.firstName, lastName: payload.lastName, fullName: `${payload.firstName} ${payload.lastName}`.trim(), role: payload.role, phone: null, team: payload.team ?? null, photo: null, status: "invited", isVerified: false };
    db.users.push(u); save(); return clone(u);
  },
  updateUser(id: number, payload: UserUpdatePayload): UserDto { const u = getUser(id); if (!u) throw new Error("Utilisateur introuvable"); u.role = payload.role; u.team = payload.team ?? null; save(); return clone(u); },
  setUserStatus(id: number, status: UserStatus): UserDto { const u = getUser(id); if (!u) throw new Error("Utilisateur introuvable"); u.status = status; save(); return clone(u); },
  // clients
  listClients(f: ClientListFilters = {}): Paginated<ClientDto> {
    let items = [...db.clients];
    if (f.q) items = items.filter(c => includesQ(`${c.name} ${c.company ?? ""} ${c.email} ${c.city ?? ""}`, f.q));
    if (f.status?.length) items = items.filter(c => f.status!.includes(c.status));
    if (f.priority?.length) items = items.filter(c => f.priority!.includes(c.priority));
    if (f.sector?.length) items = items.filter(c => c.sector && f.sector!.includes(c.sector));
    if (f.owner) items = items.filter(c => c.ownerId === f.owner);
    const dir = f.dir === "asc" ? 1 : -1;
    if (f.sort === "name") items.sort((a,b)=>a.name.localeCompare(b.name)*dir);
    else if (f.sort === "value") items.sort((a,b)=>(a.value-b.value)*dir);
    else items.sort((a,b)=>(a.updatedAt.localeCompare(b.updatedAt))*dir);
    return paginate(clone(items), f.page ?? 1, f.perPage ?? 10);
  },
  getClient(id: number): ClientDto { const c = db.clients.find(x=>x.id===id); if(!c) throw new Error("Client introuvable"); return clone(c); },
  createClient(p: ClientPayload): ClientDto {
    const id = next("client"); const ownerId = p.ownerId ?? currentUser().id;
    const c: ClientDto = { id, name: p.name, company: p.company ?? null, role: p.position ?? null, email: p.email, phone: p.phone, city: p.city ?? null, sector: p.sector ?? null, ownerId, ownerName: ownerName(ownerId), ownerPhoto: ownerPhoto(ownerId), status: p.status, priority: p.priority, tags: p.tags ?? [], value: p.value, lastContactAt: null, initials: p.name.split(" ").map(s=>s[0]).slice(0,2).join("").toUpperCase(), createdAt: nowIso(), updatedAt: nowIso() };
    db.clients.unshift(c); save(); return clone(c);
  },
  updateClient(id: number, p: ClientPayload): ClientDto {
    const c = db.clients.find(x=>x.id===id); if(!c) throw new Error("Client introuvable");
    const ownerId = p.ownerId ?? c.ownerId;
    Object.assign(c, { name:p.name, company:p.company??null, role:p.position??null, email:p.email, phone:p.phone, city:p.city??null, sector:p.sector??null, ownerId, ownerName: ownerName(ownerId), ownerPhoto: ownerPhoto(ownerId), status:p.status, priority:p.priority, tags:p.tags??[], value:p.value, initials: p.name.split(" ").map(s=>s[0]).slice(0,2).join("").toUpperCase(), updatedAt: nowIso() });
    // propagate name to related
    db.opportunities.forEach(o=>{ if(o.clientId===id){ o.clientName=c.name; o.company=c.company; }});
    db.projects.forEach(pr=>{ if(pr.clientId===id){ pr.clientName=c.name; }});
    db.activities.forEach(a=>{ if(a.clientId===id){ a.clientName=c.name; }});
    db.invoices.forEach(i=>{ if(i.clientId===id){ i.clientName=c.name; i.company=c.company; }});
    save(); return clone(c);
  },
  deleteClient(id: number) { db.clients = db.clients.filter(c=>c.id!==id); save(); },

  // opportunities
  listOpportunities(f: OpportunityListFilters = {}): Paginated<OpportunityDto> {
    let items = [...db.opportunities];
    if (f.stage?.length) items = items.filter(o=>f.stage!.includes(o.stage));
    if (f.clientId) items = items.filter(o=>o.clientId===f.clientId);
    if (f.owner) items = items.filter(o=>o.ownerId===f.owner);
    if (f.minAmount) items = items.filter(o=>o.amount >= f.minAmount!);
    if (f.minProbability) items = items.filter(o=>o.probability >= f.minProbability!);
    const dir = f.dir === "asc" ? 1 : -1;
    const sort = f.sort ?? "createdAt";
    items.sort((a:any,b:any)=> ((a[sort]??"") > (b[sort]??"") ? 1 : -1) * dir);
    return paginate(clone(items), f.page ?? 1, f.perPage ?? 50);
  },
  getOpportunity(id:number): OpportunityDto { const o=db.opportunities.find(x=>x.id===id); if(!o) throw new Error("Opportunité introuvable"); return clone(o); },
  createOpportunity(p: OpportunityPayload): OpportunityDto {
    const client = db.clients.find(c=>c.id===p.clientId); const ownerId = p.ownerId ?? currentUser().id; const id = next("opp");
    const o: OpportunityDto = { id, clientId:p.clientId, clientName: client?.name ?? "Client", company: client?.company ?? null, ownerId, ownerName: ownerName(ownerId), ownerPhoto: ownerPhoto(ownerId), amount:p.amount, probability:p.probability, stage:p.stage, isWon: p.stage==="Vente gagnée", isLost: p.stage==="Vente perdue", lastActivityAt: nowIso(), nextAction: p.nextAction ?? null, closeDate: p.closeDate ?? null, createdAt: nowIso(), updatedAt: nowIso() };
    db.opportunities.unshift(o); save(); return clone(o);
  },
  updateOpportunity(id:number, p: OpportunityPayload): OpportunityDto {
    const o = db.opportunities.find(x=>x.id===id); if(!o) throw new Error("Opportunité introuvable");
    const client = db.clients.find(c=>c.id===p.clientId); const ownerId = p.ownerId ?? o.ownerId;
    Object.assign(o, { clientId:p.clientId, clientName: client?.name ?? o.clientName, company: client?.company ?? o.company, ownerId, ownerName: ownerName(ownerId), ownerPhoto: ownerPhoto(ownerId), amount:p.amount, probability:p.probability, stage:p.stage, isWon: p.stage==="Vente gagnée", isLost: p.stage==="Vente perdue", nextAction: p.nextAction ?? null, closeDate: p.closeDate ?? null, updatedAt: nowIso() });
    save(); return clone(o);
  },
  deleteOpportunity(id:number){ db.opportunities = db.opportunities.filter(o=>o.id!==id); save(); },

  // projects
  listProjects(f: ProjectListFilters = {}): Paginated<ProjectDto> {
    let items = [...db.projects];
    if (f.status?.length) items = items.filter(p=>f.status!.includes(p.status));
    if (f.clientId) items = items.filter(p=>p.clientId===f.clientId);
    return paginate(clone(items), f.page ?? 1, f.perPage ?? 100);
  },
  getProject(id:number): ProjectDto { const p=db.projects.find(x=>x.id===id); if(!p) throw new Error("Projet introuvable"); return clone(p); },
  createProject(p: ProjectPayload): ProjectDto {
    const client = db.clients.find(c=>c.id===p.clientId); const ownerId = p.ownerId ?? currentUser().id; const id = next("project");
    const members = (p.teamMemberIds ?? []).map(mid => { const u=getUser(mid); return u?{id:u.id,name:u.fullName,photo:u.photo}:null; }).filter(Boolean) as any[];
    const pr: ProjectDto = { id, name:p.name, clientId:p.clientId, clientName: client?.name ?? "Client", ownerId, ownerName: ownerName(ownerId), ownerPhoto: ownerPhoto(ownerId), startDate:p.startDate, endDate:p.endDate??null, progress:p.progress??0, status:p.status, teamMembers: members, taskCount:0, createdAt: nowIso(), updatedAt: nowIso() };
    db.projects.unshift(pr); save(); return clone(pr);
  },
  updateProject(id:number, p: ProjectPayload): ProjectDto {
    const pr = db.projects.find(x=>x.id===id); if(!pr) throw new Error("Projet introuvable");
    const client = db.clients.find(c=>c.id===p.clientId); const ownerId = p.ownerId ?? pr.ownerId;
    const members = (p.teamMemberIds ?? pr.teamMembers.map(m=>m.id)).map(mid => { const u=getUser(mid); return u?{id:u.id,name:u.fullName,photo:u.photo}:null; }).filter(Boolean) as any[];
    Object.assign(pr, { name:p.name, clientId:p.clientId, clientName: client?.name ?? pr.clientName, ownerId, ownerName: ownerName(ownerId), ownerPhoto: ownerPhoto(ownerId), startDate:p.startDate, endDate:p.endDate??null, progress:p.progress??pr.progress, status:p.status, teamMembers: members, updatedAt: nowIso() });
    save(); return clone(pr);
  },
  deleteProject(id:number){ db.projects = db.projects.filter(p=>p.id!==id); db.projectTasks = db.projectTasks.filter(t=>t.projectId!==id); save(); },

  // tasks
  listTasks(projectId:number): ProjectTaskDto[] { return clone(db.projectTasks.filter(t=>t.projectId===projectId)); },
  createTask(projectId:number, p: ProjectTaskPayload): ProjectTaskDto {
    const id = next("task"); const ass = p.assigneeId ? getUser(p.assigneeId) : null;
    const t: ProjectTaskDto = { id, projectId, label:p.label, status:p.status, assigneeId:p.assigneeId??null, assigneeName: ass?.fullName??null, assigneePhoto: ass?.photo??null, dueDate:p.dueDate??null, priority:p.priority, description:p.description??null, createdAt: nowIso(), updatedAt: nowIso() };
    db.projectTasks.push(t); const pr=db.projects.find(x=>x.id===projectId); if(pr) pr.taskCount = db.projectTasks.filter(x=>x.projectId===projectId).length; save(); return clone(t);
  },
  updateTask(projectId:number, id:number, p: ProjectTaskPayload): ProjectTaskDto {
    const t = db.projectTasks.find(x=>x.id===id && x.projectId===projectId); if(!t) throw new Error("Tâche introuvable");
    const ass = p.assigneeId ? getUser(p.assigneeId) : null;
    Object.assign(t, { label:p.label, status:p.status, assigneeId:p.assigneeId??null, assigneeName: ass?.fullName??null, assigneePhoto: ass?.photo??null, dueDate:p.dueDate??null, priority:p.priority, description:p.description??null, updatedAt: nowIso() }); save(); return clone(t);
  },
  deleteTask(projectId:number, id:number){ db.projectTasks = db.projectTasks.filter(t=>!(t.id===id && t.projectId===projectId)); const pr=db.projects.find(x=>x.id===projectId); if(pr) pr.taskCount = db.projectTasks.filter(x=>x.projectId===projectId).length; save(); },
  // activities
  listActivities(f: ActivityListFilters = {}): Paginated<ActivityDto> {
    let items = [...db.activities];
    if (f.type?.length) items = items.filter(a=>f.type!.includes(a.type));
    if (f.status?.length) items = items.filter(a=>f.status!.includes(a.status));
    if (f.clientId) items = items.filter(a=>a.clientId===f.clientId);
    if (f.owner) items = items.filter(a=>a.ownerId===f.owner);
    if (f.dateFrom) items = items.filter(a=>a.scheduledAt >= f.dateFrom!);
    if (f.dateTo) items = items.filter(a=>a.scheduledAt <= f.dateTo!);
    const dir = f.dir === "asc" ? 1 : -1;
    const sort = f.sort ?? "scheduledAt";
    items.sort((a:any,b:any)=> ((a[sort]??"") > (b[sort]??"") ? 1 : -1) * dir);
    return paginate(clone(items), f.page ?? 1, f.perPage ?? 20);
  },
  getActivity(id:number): ActivityDto { const a=db.activities.find(x=>x.id===id); if(!a) throw new Error("Activité introuvable"); return clone(a); },
  createActivity(p: ActivityPayload): ActivityDto {
    const client = db.clients.find(c=>c.id===p.clientId); const ownerId = p.ownerId ?? currentUser().id; const id = next("activity");
    const a: ActivityDto = { id, type:p.type, title:p.title, clientId:p.clientId, clientName: client?.name ?? "Client", ownerId, ownerName: ownerName(ownerId), ownerPhoto: ownerPhoto(ownerId), scheduledAt:p.scheduledAt, durationMinutes:p.durationMinutes??null, status:p.status, priority:p.priority, summary:p.summary??null, result:p.result??null, reminderAt:p.reminderAt??null, createdAt: nowIso(), updatedAt: nowIso() };
    db.activities.unshift(a);
    // touch client last contact
    if (client) { client.lastContactAt = nowIso(); client.updatedAt = nowIso(); }
    save(); return clone(a);
  },
  updateActivity(id:number, p: ActivityPayload): ActivityDto {
    const a = db.activities.find(x=>x.id===id); if(!a) throw new Error("Activité introuvable");
    const client = db.clients.find(c=>c.id===p.clientId); const ownerId = p.ownerId ?? a.ownerId;
    Object.assign(a, { type:p.type, title:p.title, clientId:p.clientId, clientName: client?.name ?? a.clientName, ownerId, ownerName: ownerName(ownerId), ownerPhoto: ownerPhoto(ownerId), scheduledAt:p.scheduledAt, durationMinutes:p.durationMinutes??null, status:p.status, priority:p.priority, summary:p.summary??null, result:p.result??null, reminderAt:p.reminderAt??null, updatedAt: nowIso() });
    save(); return clone(a);
  },
  deleteActivity(id:number){ db.activities = db.activities.filter(a=>a.id!==id); save(); },

  // invoices
  listInvoices(f: InvoiceListFilters = {}): InvoiceListResult {
    let items = [...db.invoices];
    if (f.q) items = items.filter(i=> includesQ(`${i.invoiceNumber} ${i.clientName} ${i.company ?? ""}`, f.q));
    if (f.status?.length) items = items.filter(i=>f.status!.includes(i.status));
    if (f.clientId) items = items.filter(i=>i.clientId===f.clientId);
    if (f.opportunityId) items = items.filter(i=>i.opportunityId===f.opportunityId);
    if (f.owner) items = items.filter(i=>i.ownerId===f.owner);
    const dir = f.dir === "asc" ? 1 : -1;
    const sort = f.sort ?? "createdAt";
    items.sort((a:any,b:any)=> ((a[sort]??"") > (b[sort]??"") ? 1 : -1) * dir);
    const page = paginate(clone(items), f.page ?? 1, f.perPage ?? 10);
    const counts: Partial<Record<InvoiceStatus, number>> = {};
    for (const it of db.invoices) counts[it.status] = (counts[it.status] ?? 0) + 1;
    return { items: page.items, meta: page.meta, summary: { statuses: counts, total: db.invoices.length } };
  },
  getInvoice(id:number): InvoiceDto { const i=db.invoices.find(x=>x.id===id); if(!i) throw new Error("Facture introuvable"); return clone(i); },
  computeTotals(items: {quantity:number;unitPrice:number}[], taxRate:number) {
    const subtotal = items.reduce((s,it)=>s + (Number(it.quantity)*Number(it.unitPrice)), 0);
    const taxAmount = +(subtotal * (taxRate/100)).toFixed(2);
    const total = +(subtotal + taxAmount).toFixed(2);
    return { subtotal, taxAmount, total };
  },
  createInvoice(p: InvoicePayload): InvoiceDto {
    const client = db.clients.find(c=>c.id===p.clientId); const owner = currentUser(); const id = next("invoice");
    const num = `FAC-2026-${String(id).padStart(3,"0")}`;
    const totals = this.computeTotals(p.items, p.taxRate);
    const opp = p.opportunityId ? db.opportunities.find(o=>o.id===p.opportunityId) : null;
    const inv: InvoiceDto = { id, invoiceNumber:num, clientId:p.clientId, clientName: client?.name ?? "Client", company: client?.company ?? null, opportunityId: p.opportunityId ?? null, opportunityName: opp?.company ?? opp?.clientName ?? null, ownerId: owner.id, ownerName: owner.fullName, ownerPhoto: owner.photo, issuedAt:p.issuedAt, dueAt:p.dueAt, status:p.status, taxRate:p.taxRate, notes:p.notes??null, items: p.items.map((it,idx)=>({ id: id*100+idx, description:it.description, quantity:it.quantity, unitPrice:it.unitPrice, amount: +(it.quantity*it.unitPrice).toFixed(2) })), ...totals, createdAt: nowIso(), updatedAt: nowIso() };
    db.invoices.unshift(inv); save(); return clone(inv);
  },
  fromOpportunity(opportunityId:number): InvoiceDto {
    const opp = db.opportunities.find(o=>o.id===opportunityId); if(!opp) throw new Error("Opportunité introuvable");
    return this.createInvoice({ clientId: opp.clientId, opportunityId: opp.id, issuedAt: nowIso().slice(0,10), dueAt: nowIso().slice(0,10), status: "brouillon", taxRate: 20, notes: `Créée depuis l'opportunité ${opp.clientName}`, items: [{ description: `Prestation ${opp.company ?? opp.clientName}`, quantity:1, unitPrice: opp.amount }] });
  },
  updateInvoice(id:number, p: InvoicePayload): InvoiceDto {
    const inv = db.invoices.find(x=>x.id===id); if(!inv) throw new Error("Facture introuvable");
    const client = db.clients.find(c=>c.id===p.clientId); const opp = p.opportunityId ? db.opportunities.find(o=>o.id===p.opportunityId) : null;
    const totals = this.computeTotals(p.items, p.taxRate);
    Object.assign(inv, { clientId:p.clientId, clientName: client?.name ?? inv.clientName, company: client?.company ?? inv.company, opportunityId:p.opportunityId??null, opportunityName: opp?.company ?? opp?.clientName ?? null, issuedAt:p.issuedAt, dueAt:p.dueAt, status:p.status, taxRate:p.taxRate, notes:p.notes??null, items: p.items.map((it,idx)=>({ id: id*100+idx, description:it.description, quantity:it.quantity, unitPrice:it.unitPrice, amount:+(it.quantity*it.unitPrice).toFixed(2) })), ...totals, updatedAt: nowIso() });
    save(); return clone(inv);
  },
  changeInvoiceStatus(id:number, status:string): InvoiceDto { const inv=db.invoices.find(x=>x.id===id); if(!inv) throw new Error("Facture introuvable"); inv.status = status as InvoiceStatus; inv.updatedAt = nowIso(); save(); return clone(inv); },
  deleteInvoice(id:number){ db.invoices = db.invoices.filter(i=>i.id!==id); save(); },
  // notifications
  listNotifications(f: NotificationListFilters = {}): Paginated<NotificationDto> {
    let items = [...db.notifications].sort((a,b)=> b.createdAt.localeCompare(a.createdAt));
    if (f.unreadOnly) items = items.filter(n=>!n.read);
    return paginate(clone(items), f.page ?? 1, f.perPage ?? 20);
  },
  unreadCount(): { count: number } { return { count: db.notifications.filter(n=>!n.read).length }; },
  markRead(id:number): NotificationDto { const n=db.notifications.find(x=>x.id===id); if(!n) throw new Error("Notification introuvable"); n.read=true; n.readAt=nowIso(); save(); return clone(n); },
  markAllRead(): { count: number } { let c=0; for(const n of db.notifications){ if(!n.read){ n.read=true; n.readAt=nowIso(); c++; } } save(); return { count:c }; },

  // dashboard
  statistics(): DashboardStatistics {
    const totalClients = db.clients.length;
    const prospects = db.clients.filter(c=>c.status==="prospect").length;
    const activeClients = db.clients.filter(c=>c.status==="actif" || c.status==="vip").length;
    const totalOpportunityValue = db.opportunities.filter(o=>!o.isLost).reduce((s,o)=>s+o.amount,0);
    const wonOpportunities = db.opportunities.filter(o=>o.isWon).length;
    const lostOpportunities = db.opportunities.filter(o=>o.isLost).length;
    const upcomingActivities = db.activities.filter(a=>a.status==="planifié" || a.status==="à faire").length;
    const overdueTasks = db.activities.filter(a=>a.status==="en retard").length;
    // revenueByMonth last 12 months
    const revenueByMonth: Record<string, number> = {};
    const now = new Date();
    const base = [32000,48000,42000,75000,64000,110000,85000,135000,95000,160000,125000,185000];
    for (let i=11;i>=0;i--){ const d=new Date(now.getFullYear(), now.getMonth()-i, 1); const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; revenueByMonth[key]=base[11-i]; }
    const clientsByStatus: Record<string, number> = {};
    for (const c of db.clients) clientsByStatus[c.status] = (clientsByStatus[c.status]??0)+1;
    const opportunitiesByStage: Record<string, number> = {};
    for (const o of db.opportunities) opportunitiesByStage[o.stage] = (opportunitiesByStage[o.stage]??0)+1;
    return { totalClients, prospects, activeClients, totalOpportunityValue, wonOpportunities, lostOpportunities, upcomingActivities, overdueTasks, revenueByMonth, clientsByStatus, opportunitiesByStage };
  },

  // import/export
  importClientsCsv(text: string) {
    const lines = text.split(/\r?\n/).filter(l=>l.trim());
    if (lines.length < 2) return { imported_count: 0, skipped_count: 0, message: "CSV vide.", errors: [] as string[] };
    const header = lines[0].split(",").map(h=>h.trim().toLowerCase());
    const idx = (n:string) => header.indexOf(n);
    let imported = 0, skipped = 0; const errors: string[] = [];
    for (let i=1;i<lines.length;i++) {
      const cols = lines[i].split(",").map(c=>c.trim().replace(/^"|"$/g,""));
      const name = cols[idx("name")] || cols[idx("nom")] || cols[0];
      const email = cols[idx("email")] || cols[2] || `import${i}@example.com`;
      if (!name) { skipped++; errors.push(`Ligne ${i+1}: nom manquant`); continue; }
      if (db.clients.some(c=>c.email.toLowerCase()===email.toLowerCase())) { skipped++; continue; }
      this.createClient({ name, company: cols[idx("company")] || cols[idx("entreprise")] || null, email, phone: cols[idx("phone")] || cols[idx("telephone")] || "", city: cols[idx("city")] || null, sector: cols[idx("sector")] || null, status: "prospect", priority: "medium", tags: [], value: Number(cols[idx("value")]||0) });
      imported++;
    }
    return { imported_count: imported, skipped_count: skipped, message: `${imported} client(s) importé(s), ${skipped} ignoré(s).`, errors };
  },
  exportClientsCsv(): string {
    const header = "name,company,email,phone,city,sector,status,priority,value";
    const rows = db.clients.map(c=>[c.name,c.company??"",c.email,c.phone,c.city??"",c.sector??"",c.status,c.priority,c.value].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(","));
    return [header, ...rows].join("\n");
  },
  exportOpportunitiesCsv(): string {
    const header = "client,company,amount,probability,stage,closeDate,owner";
    const rows = db.opportunities.map(o=>[o.clientName,o.company??"",o.amount,o.probability,o.stage,o.closeDate??"",o.ownerName].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(","));
    return [header, ...rows].join("\n");
  },
};
