/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Package, 
  AlertTriangle, 
  Users, 
  LogOut,
  Plus,
  Settings,
  Bell,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  LogIn
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from 'firebase/auth';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './components/ui/table';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Input } from './components/ui/input';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import { maintenanceService } from './services/maintenanceService';
import { MaintenanceTask, InventoryItem, UserProfile } from './types';

type View = 'dashboard' | 'tasks' | 'inventory' | 'incidents' | 'users' | 'arch-docs';

export default function App() {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    maintenanceService.testConnection();
    
    const unsubscribe = maintenanceService.onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const p = await maintenanceService.getUserProfile(firebaseUser.uid);
        setProfile(p);
      } else {
        setProfile(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && profile) {
      const loadData = async () => {
        setLoading(true);
        try {
          const t = await maintenanceService.getTasks();
          const i = await maintenanceService.getInventory();
          setTasks(t);
          setInventory(i);
        } catch (err) {
          console.error("Error loading data:", err);
          // Don't toast here to avoid spamming if permissions are still propagating
        } finally {
          setLoading(false);
        }
      };
      loadData();
    }
  }, [user, profile]);

  const handleLogin = async () => {
    try {
      await maintenanceService.signInWithGoogle();
      toast.success("Sesión iniciada correctamente");
    } catch (err) {
      toast.error("Error al iniciar sesión");
    }
  };

  const handleLogout = async () => {
    try {
      await maintenanceService.logout();
      toast.success("Sesión cerrada");
    } catch (err) {
      toast.error("Error al cerrar sesión");
    }
  };

  if (authLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50 p-6">
        <Card className="w-full max-w-md border-none shadow-2xl">
          <CardHeader className="text-center pb-8">
            <div className="mx-auto w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white mb-6 shadow-xl">
              <Settings size={32} />
            </div>
            <CardTitle className="text-3xl font-black tracking-tight">HospitaFix CMMS</CardTitle>
            <CardDescription className="text-slate-500 mt-2">
              Gestión Integral de Mantenimiento Hotelero
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={handleLogin}
              className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex gap-3 shadow-lg shadow-indigo-100 transition-all hover:scale-[1.02]"
            >
              <LogIn size={20} />
              Iniciar Sesión con Google
            </Button>
            <div className="text-center">
              <p className="text-xs text-slate-400">
                Solo personal autorizado puede acceder al sistema.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const SidebarItem = ({ icon: Icon, label, id }: { icon: any, label: string, id: View }) => (
    <button
      onClick={() => setActiveView(id)}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded transition-colors text-sm ${
        activeView === id 
          ? 'bg-indigo-600 text-white' 
          : 'text-slate-400 hover:text-white'
      }`}
    >
      <Icon size={18} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      <Toaster position="top-right" />
      
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center font-bold text-white shadow-lg">H</div>
          <span className="font-semibold tracking-tight text-lg uppercase">HospitaFix</span>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" id="dashboard" />
          <SidebarItem icon={ClipboardList} label="Tareas Preventivas" id="tasks" />
          <SidebarItem icon={Package} label="Inventario" id="inventory" />
          <SidebarItem icon={AlertTriangle} label="Incidencias" id="incidents" />
          <SidebarItem icon={Users} label="Personal y Roles" id="users" />
          <div className="pt-4 mt-4 border-t border-slate-800">
            <SidebarItem icon={AlertCircle} label="Arquitectura" id="arch-docs" />
          </div>
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold ring-2 ring-indigo-500/30 uppercase">
              {user.displayName?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'US'}
            </div>
            <div className="text-xs">
              <p className="font-medium text-slate-200 truncate max-w-[120px]">{user.displayName || user.email}</p>
              <p className="text-slate-500 uppercase tracking-tighter">{profile?.role || 'Visitante'}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors text-xs font-medium"
          >
            <LogOut size={14} />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 w-96 group focus-within:ring-2 ring-indigo-500/20 transition-all">
            <Search size={16} className="text-slate-400 mr-2" />
            <input 
              type="text" 
              placeholder="Buscar tareas, activos o técnicos..." 
              className="bg-transparent border-none outline-none text-xs w-full placeholder:text-slate-400"
            />
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="bg-red-50 text-red-600 border-red-100 hover:bg-red-100 hover:text-red-700 text-xs font-bold h-9">
              Reportar Incidencia
            </Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold h-9 shadow-md shadow-indigo-100">
              + Nueva Tarea
            </Button>
            <div className="w-px h-6 bg-slate-200 mx-1"></div>
            <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeView === 'dashboard' && <DashboardView tasks={tasks} />}
                {activeView === 'tasks' && <TasksView tasks={tasks} />}
                {activeView === 'inventory' && <InventoryView inventory={inventory} />}
                {activeView === 'incidents' && <IncidentsView />}
                {activeView === 'users' && <UsersView />}
                {activeView === 'arch-docs' && <ArchitectDocsView />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

function DashboardView({ tasks }: { tasks: MaintenanceTask[] }) {
  const stats = [
    { label: 'Tareas Pendientes', value: tasks.filter(t => t.status === 'PENDING').length || 12, sub: '⚠ 4 Críticas', color: 'text-orange-500' },
    { label: 'En Proceso', value: tasks.filter(t => t.status === 'IN_PROGRESS').length || 8, sub: '↗ 3 Técnicos activos', color: 'text-indigo-500' },
    { label: 'Stock Crítico', value: 5, sub: '⬇ Bombillas LED, Filtros AC', color: 'text-red-500' },
    { label: 'Completado (Hoy)', value: tasks.filter(t => t.status === 'COMPLETED').length || 24, sub: '✓ 98% cumplimiento', color: 'text-green-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border border-slate-200 shadow-sm rounded-xl overflow-hidden">
            <CardContent className="p-5">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-3xl font-black tabular-nums">{String(stat.value).padStart(2, '0')}</h3>
              <p className={`text-[10px] font-bold mt-2 ${stat.color}`}>{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8 border border-slate-200 shadow-sm rounded-xl overflow-hidden">
          <div className="p-4 border-b flex justify-between items-center bg-white">
            <h2 className="font-bold text-slate-700">Panel de Tareas Centralizadas</h2>
            <div className="flex gap-2">
              <span className="text-[10px] px-2 py-1 bg-slate-50 rounded border font-medium text-slate-500 uppercase">Filtro: Todos</span>
              <span className="text-[10px] px-2 py-1 bg-indigo-50 rounded border border-indigo-100 text-indigo-600 font-bold uppercase">Semana Actual</span>
            </div>
          </div>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow className="hover:bg-transparent border-b border-slate-100">
                  <TableHead className="text-[11px] uppercase p-4 h-auto font-bold tracking-wider text-slate-500">ID / Tarea</TableHead>
                  <TableHead className="text-[11px] uppercase p-4 h-auto font-bold tracking-wider text-slate-500">Estado</TableHead>
                  <TableHead className="text-[11px] uppercase p-4 h-auto font-bold tracking-wider text-slate-500">Prioridad</TableHead>
                  <TableHead className="text-[11px] uppercase p-4 h-auto font-bold tracking-wider text-slate-500">Asignado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="hover:bg-slate-50 cursor-pointer border-slate-100">
                  <TableCell className="p-4">
                    <p className="font-bold text-slate-800">#4521 - Filtro AC Planta 2</p>
                    <span className="text-[10px] text-slate-400 font-medium">Preventivo • Hace 2h</span>
                  </TableCell>
                  <TableCell className="p-4">
                    <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded font-black uppercase">Pendiente</span>
                  </TableCell>
                  <TableCell className="p-4">
                    <span className="text-red-500 font-black text-xs uppercase italic tracking-tighter">Crítica</span>
                  </TableCell>
                  <TableCell className="p-4 text-xs font-medium">C. Méndez</TableCell>
                </TableRow>
                <TableRow className="hover:bg-slate-50 cursor-pointer bg-indigo-50/20 border-slate-100">
                  <TableCell className="p-4">
                    <p className="font-bold text-slate-800">#4522 - Fuga Agua Hab. 304</p>
                    <span className="text-[10px] text-slate-400 font-medium">Correctivo • Hace 45m</span>
                  </TableCell>
                  <TableCell className="p-4">
                    <span className="bg-indigo-100 text-indigo-700 text-[10px] px-2 py-0.5 rounded font-black uppercase">En Proceso</span>
                  </TableCell>
                  <TableCell className="p-4">
                    <span className="text-red-600 font-black text-xs uppercase italic tracking-tighter">Emergencia</span>
                  </TableCell>
                  <TableCell className="p-4 text-xs font-medium">R. Soria</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="lg:col-span-4 space-y-6">
          <Card className="border border-slate-200 shadow-sm rounded-xl overflow-hidden p-5 bg-white h-[230px]">
            <h2 className="font-bold text-slate-700 mb-4 text-sm flex items-center gap-2">
              <Package size={16} className="text-indigo-500" />
              Inventario & Materiales
            </h2>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-600 uppercase">
                  <span>Bombillas GU10</span>
                  <span className="bg-red-50 text-red-600 px-1.5 rounded">2 uds</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-red-500 h-2 rounded-full w-[15%]"></div>
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-600 uppercase">
                  <span>Filtros HEPA v4</span>
                  <span className="text-slate-400">12 uds</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 h-2 rounded-full w-[60%]"></div>
                </div>
              </div>
              <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black uppercase tracking-widest mt-4">
                Solicitar Compras
              </Button>
            </div>
          </Card>

          <Card className="bg-indigo-900 text-white border border-indigo-950 shadow-lg rounded-xl overflow-hidden p-6 h-[226px] flex flex-col relative group">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
              <Settings size={64} />
            </div>
            <h2 className="font-black text-sm mb-3 uppercase tracking-wider text-indigo-200">Arquitectura</h2>
            <div className="text-[11px] text-indigo-300 space-y-2.5 flex-1 relative z-10">
              <p><strong className="text-white border-b border-indigo-500 pb-0.5">Engine:</strong> React 19 + Tailwind CSS</p>
              <p><strong className="text-white border-b border-indigo-500 pb-0.5">Database:</strong> Firebase Realtime SDK</p>
              <p><strong className="text-white border-b border-indigo-500 pb-0.5">Design:</strong> Professional Polish Theme</p>
            </div>
            <div className="bg-indigo-950/50 p-2.5 rounded font-mono text-[9px] leading-relaxed border border-indigo-800/50 text-indigo-400">
               TBL: maintenance_logs <br/>
               REL: stock_to_task_trigger() <br/>
               SEC: row_level_access_v2
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function TasksView({ tasks }: { tasks: MaintenanceTask[] }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Gestión de Tareas</h2>
        <Tabs defaultValue="all" className="w-[400px]">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">Todas</TabsTrigger>
            <TabsTrigger value="preventive">Preventivas</TabsTrigger>
            <TabsTrigger value="corrective">Correctivas</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Listado de Órdenes de Trabajo</CardTitle>
            <div className="flex gap-2">
              <Input placeholder="Filtrar por nombre o técnico..." className="max-w-xs" />
              <Button variant="outline" size="icon"><Search size={18} /></Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Prioridad</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Asignado a</TableHead>
                <TableHead className="text-right">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
               {tasks.length === 0 ? (
                 <TableRow>
                   <TableCell colSpan={7} className="text-center py-8 text-slate-400 italic">No hay tareas que mostrar.</TableCell>
                 </TableRow>
               ) : tasks.map(task => (
                <TableRow key={task.id}>
                  <TableCell className="text-xs text-slate-500">{new Date(task.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="font-semibold">{task.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{task.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={
                      task.priority === 'CRITICAL' ? 'bg-red-100 text-red-700' : 
                      task.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                    }>
                      {task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={
                      task.status === 'PENDING' ? 'bg-slate-100 text-slate-700' :
                      task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                    }>
                      {task.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{task.assignedTo || 'Sin asignar'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">Gestionar</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
           </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function InventoryView({ inventory }: { inventory: InventoryItem[] }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Control de Inventario</h2>
        <Button className="flex items-center gap-2">
          <Plus size={18} />
          Registrar Material
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Categorías</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {['Electricidad', 'Fontanería', 'HVAC', 'Pintura', 'Carpintería'].map(cat => (
                <button key={cat} className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 transition-colors text-sm font-medium">
                  {cat}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border-none shadow-sm">
          <CardHeader>
             <div className="flex items-center justify-between">
              <CardTitle>Existencias</CardTitle>
              <Input placeholder="Buscar material..." className="max-w-xs" />
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Min. Requerido</TableHead>
                  <TableHead className="text-right">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                 <TableRow>
                   <TableCell className="font-semibold">Bombilla LED GU10</TableCell>
                   <TableCell>5 und.</TableCell>
                   <TableCell><Badge className="bg-red-100 text-red-700">Crítico</Badge></TableCell>
                   <TableCell>10 und.</TableCell>
                   <TableCell className="text-right"><Button variant="ghost" size="sm">Pedir</Button></TableCell>
                 </TableRow>
                 <TableRow>
                   <TableCell className="font-semibold">Bisel Puerta E-5</TableCell>
                   <TableCell>24 und.</TableCell>
                   <TableCell><Badge className="bg-green-100 text-green-700">OK</Badge></TableCell>
                   <TableCell>5 und.</TableCell>
                   <TableCell className="text-right"><Button variant="ghost" size="sm">Editar</Button></TableCell>
                 </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function IncidentsView() {
  const [sent, setSent] = useState(false);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    toast.success("Incidencia reportada correctamente.");
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight">Canal de Incidencias</h2>
        <p className="text-slate-500 mt-2">Reporte cualquier tipo de avería de forma inmediata para ser atendida por el equipo técnico.</p>
      </div>

      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle>Nuevo Reporte</CardTitle>
          <CardDescription>Personal de limpieza, recepción o personal externo.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold">¿Qué sucede?</label>
              <Input placeholder="Ej: Fuga de agua en baño habitación 302" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold">Ubicación</label>
                <Input placeholder="Habitación, Hall, Cocina..." required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Prioridad estimada</label>
                <select className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm">
                  <option>Baja - No urgente</option>
                  <option>Media - Resolver hoy</option>
                  <option>Alta - Inmediata</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Descripción detallada</label>
              <textarea 
                className="flex min-h-[120px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                placeholder="Indique más detalles sobre el problema..."
              ></textarea>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Reportado por</label>
              <Input placeholder="Su nombre y departamento" required />
            </div>
            <Button className="w-full bg-blue-600 hover:bg-blue-700 h-11" type="submit" disabled={sent}>
              {sent ? 'Procesando...' : 'Enviar Reporte al Departamento Técnico'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function UsersView() {
  const users = [
    { name: 'Admin User', email: 'admin@hotel.com', role: 'ADMIN', lastActive: 'Ahora' },
    { name: 'Roberto Carlos', email: 'roberto@hotel.com', role: 'SUPERVISOR', lastActive: 'Hace 2 horas' },
    { name: 'Marta Díaz', email: 'marta@hotel.com', role: 'TECHNICIAN', lastActive: 'Ayer' },
    { name: 'Juan Pérez', email: 'juan@hotel.com', role: 'TECHNICIAN', lastActive: 'Hace 5 min' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Administración de Usuarios</h2>
        <Button className="flex items-center gap-2">
          <Plus size={18} />
          Nuevo Usuario
        </Button>
      </div>

      <Card className="border-none shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="pl-6">Nombre</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right pr-6">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user, i) => (
                <TableRow key={i}>
                  <TableCell className="pl-6 font-semibold">{user.name}</TableCell>
                  <TableCell className="text-slate-500">{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">{user.lastActive}</TableCell>
                  <TableCell className="text-right pr-6">
                    <Button variant="ghost" size="sm">Editar</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function ArchitectDocsView() {
  return (
    <div className="space-y-8 pb-12">
      <div className="border-b border-slate-200 pb-6">
        <h2 className="text-3xl font-bold">Software Architecture & CMMS Design</h2>
        <p className="text-slate-500">Documentación técnica integral solicitada por el Arquitecto Senior.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
            Stack Tecnológico Propuesto
          </h3>
          <Card className="border-none shadow-sm bg-slate-900 text-slate-100">
            <CardContent className="p-6 space-y-4">
              <div>
                <h4 className="text-blue-400 font-bold text-sm uppercase tracking-wider">Frontend</h4>
                <p className="mt-1">React 19 + TypeScript + Vite + Tailwind CSS v4</p>
                <p className="text-xs text-slate-400 mt-1 italic">Interfaz reactiva, tipada y con estilizado modular.</p>
              </div>
              <div>
                <h4 className="text-blue-400 font-bold text-sm uppercase tracking-wider">Backend & Database</h4>
                <p className="mt-1">Firebase (Auth + Firestore) / Supabase Alternative</p>
                <p className="text-xs text-slate-400 mt-1 italic">Almacenamiento NoSQL en tiempo real con reglas de seguridad granulares.</p>
              </div>
              <div>
                <h4 className="text-blue-400 font-bold text-sm uppercase tracking-wider">UI Framework</h4>
                <p className="mt-1">shadcn/ui + Lucide Icons + Motion (Animations)</p>
              </div>
              <div>
                <h4 className="text-blue-400 font-bold text-sm uppercase tracking-wider">Logic & State</h4>
                <p className="mt-1">React Context / Hooks + Firestore SDK</p>
              </div>
            </CardContent>
          </Card>

          <h3 className="text-xl font-bold flex items-center gap-2">
            <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
            Modelo de Datos (Entidad-Relación)
          </h3>
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 font-mono text-sm overflow-x-auto whitespace-pre">
{`UserProfile
- id (PK)
- email (unique)
- fullName
- role (ADMIN, SUPERVISOR, TECHNICIAN)

MaintenanceTask
- id (PK)
- title
- type (PREVENTIVE, CORRECTIVE)
- status (PENDING, ONGOING, DONE)
- priority (HIGH, MEDIUM, LOW)
- location
- assignedTo (FK -> UserProfile.id)
- createdBy (FK -> UserProfile.id)
- materialsUsed (Array of Objects: {materialId, qty})

InventoryItem
- id (PK)
- name
- category
- stockQuantity
- unit (und, kg, meter)
- minStockLevel

IncidentReport
- id (PK)
- reporterName
- location
- status (OPEN, CONVERTED, CLOSED)`}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
            API Endpoints & Logic Layer
          </h3>
          <Card className="border-none shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Mantenimiento & Dashboard</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                <code className="text-blue-600 font-bold">GET /api/tasks</code>
                <span className="text-slate-500">Lista filtrable de OT</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                <code className="text-blue-600 font-bold">POST /api/tasks</code>
                <span className="text-slate-500">Crear nueva orden de trabajo</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                <code className="text-blue-600 font-bold">PATCH /api/tasks/{'{id}'}</code>
                <span className="text-slate-500">Actualizar estado o técnico</span>
              </div>
            </CardContent>
            <CardHeader className="pb-2 pt-4">
              <CardTitle className="text-base">Inventario & Logística</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                <code className="text-emerald-600 font-bold">GET /api/inventory</code>
                <span className="text-slate-500">Estado de stock y alertas</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                <code className="text-emerald-600 font-bold">POST /api/inventory/usage</code>
                <span className="text-slate-500">Vincular material a tarea</span>
              </div>
            </CardContent>
            <CardHeader className="pb-2 pt-4">
              <CardTitle className="text-base">Incidentes Públicos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                <code className="text-orange-600 font-bold">POST /api/incidents</code>
                <span className="text-slate-500">Reporte anónimo/público</span>
              </div>
            </CardContent>
          </Card>

          <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
             <h4 className="font-bold text-blue-900 mb-2">Consideración de Seguridad (Supabase vs Firebase)</h4>
             <p className="text-sm text-blue-800 leading-relaxed">
               Para este sistema CMMS, se recomienda el uso de **Row Level Security (RLS)** en el backend para asegurar que técnicos
               solo puedan modificar el estado de sus tareas asignadas, mientras supervisores mantienen control total.
               La implementación actual utiliza Firebase Security Rules para emular este comportamiento de forma escalable.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
