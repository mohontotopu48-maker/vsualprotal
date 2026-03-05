"use client"

import { useSession, signOut, signIn } from "next-auth/react"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  LayoutDashboard, CheckSquare, Users, Calendar, MessageCircle,
  FileText, Settings, LogOut, Menu, X, Plus, Trash2, UserPlus,
  Loader2, AlertCircle, Target, Zap, TrendingUp, ChevronRight,
  Sparkles, ClipboardList, BarChart3, Send, Star, Lightbulb, Video,
  Mail, ExternalLink
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

const WHATSAPP_GROUP_LINK = "https://chat.whatsapp.com/Ci9oTOvhtF0IQz96yiR1nI"
const fadeInUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -20 } }
const staggerContainer = { animate: { transition: { staggerChildren: 0.1 } } }
const scaleIn = { initial: { scale: 0.9, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.9, opacity: 0 } }

type Profile = { id: string; email: string; name: string; role: string; avatar: string | null; phone: string | null; isActive: boolean; createdAt: string }
type Task = { id: string; title: string; description: string | null; status: string; priority: string; dueDate: string | null; createdAt: string; creator: { id: string; name: string; email: string; avatar: string | null }; assignees: { user: { id: string; name: string; email: string; avatar: string | null } }[] }
type Note = { id: string; title: string; content: string; category: string; isShared: boolean; createdAt: string; author: { id: string; name: string; email: string; avatar: string | null } }
type Lead = { id: string; name: string; email: string | null; phone: string | null; source: string | null; status: string; notes: string | null; createdAt: string }
type Project = { id: string; name: string; description: string | null; clientName: string | null; clientEmail: string | null; status: string; startDate: string | null; endDate: string | null; createdAt: string; creator: { id: string; name: string; email: string; avatar: string | null }; items: ProjectItem[] }
type ProjectItem = { id: string; type: string; title: string; content: string | null; status: string; customLinks: string | null; notes: string | null; tags: string | null; createdAt: string; creator: { id: string; name: string; email: string; avatar: string | null }; dailyPlans: DailyPlan[]; meetingNotes: MeetingNote[]; executionPlans: ExecutionPlan[] }
type DailyPlan = { id: string; date: string; title: string; description: string | null; status: string }
type MeetingNote = { id: string; title: string; content: string; attendees: string | null; date: string }
type ExecutionPlan = { id: string; title: string; description: string | null; steps: string | null; status: string; progress: number }
type Mention = { id: string; type: string; title: string; content: string; isRead: boolean; createdAt: string; sender: { id: string; name: string; email: string; avatar: string | null }; receiver: { id: string; name: string; email: string; avatar: string | null } }
type ActivityLog = { id: string; action: string; entityType: string; entityId: string | null; description: string; createdAt: string; user: { id: string; name: string; email: string; role: string } }

function GlassCard({ children, className, hover = true }: { children: React.ReactNode; className?: string; hover?: boolean }) {
  return (
    <motion.div variants={scaleIn} whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : undefined}
      className={cn("relative overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br from-white/80 to-white/40 dark:from-gray-900/80 dark:to-gray-800/40 backdrop-blur-xl shadow-lg", hover && "hover:shadow-2xl hover:border-primary/30", className)}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
      <div className="relative">{children}</div>
    </motion.div>
  )
}

function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
      <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-br from-primary/10 via-transparent to-transparent blur-3xl" />
      <motion.div animate={{ scale: [1.2, 1, 1.2], rotate: [90, 0, 90] }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-tr from-primary/10 via-transparent to-transparent blur-3xl" />
    </div>
  )
}

function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const { toast } = useToast()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setIsLoading(true); setError("")
    try {
      await fetch("/api/seed", { method: "POST" })
      const result = await signIn("credentials", { email, password, redirect: false, callbackUrl: "/" })
      if (result?.error) { setError("Invalid email or password"); toast({ title: "Login Failed", variant: "destructive" }) }
      else window.location.reload()
    } catch { setError("Login failed") } finally { setIsLoading(false) }
  }

  const credentials = [
    { name: "Sal (Master Admin)", email: "info.vsualdm@gmail.com", pass: "Vsual@#2026Go" },
    { name: "GEO (Master Admin)", email: "geovsualdm@gmail.com", pass: "Vsual@#2026Go" }
  ]

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative">
      <AnimatedBackground />
      <motion.div initial="initial" animate="animate" variants={staggerContainer} className="w-full max-w-md space-y-8">
        <motion.div variants={fadeInUp} className="text-center space-y-4">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-primary/60 shadow-xl shadow-primary/25">
            <LayoutDashboard className="w-10 h-10 text-primary-foreground" />
          </motion.div>
          <h1 className="text-4xl font-bold tracking-tight">Visual Digital Media</h1>
          <p className="text-muted-foreground">Internal Management Portal</p>
        </motion.div>
        <motion.div variants={scaleIn}>
          <GlassCard className="p-6">
            <CardHeader className="space-y-1 pb-4 px-0"><CardTitle className="text-xl">Welcome back</CardTitle><CardDescription>Enter credentials</CardDescription></CardHeader>
            <CardContent className="px-0">
              <form onSubmit={handleLogin} className="space-y-4">
                {error && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>}
                <div className="space-y-2"><Label>Email</Label><Input type="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-12" /></div>
                <div className="space-y-2"><Label>Password</Label><Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required className="h-12" /></div>
                <Button type="submit" className="w-full h-12 bg-gradient-to-r from-primary to-primary/80" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Sparkles className="mr-2 h-5 w-5" />}
                  {isLoading ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            </CardContent>
          </GlassCard>
        </motion.div>
        <motion.div variants={fadeInUp}>
          <GlassCard className="p-4" hover={false}>
            <p className="text-sm text-muted-foreground mb-3">Demo Credentials:</p>
            <div className="grid grid-cols-2 gap-3">
              {credentials.map((cred, i) => (
                <motion.div key={i} whileHover={{ scale: 1.02 }} className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-3 cursor-pointer" onClick={() => { setEmail(cred.email); setPassword(cred.pass) }}>
                  <p className="font-medium text-sm">{cred.name}</p>
                  <p className="text-xs text-muted-foreground">{cred.email}</p>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </motion.div>
    </div>
  )
}

function Dashboard({ user }: { user: { id: string; name: string; email: string; role: string } }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("dashboard")
  const [tasks, setTasks] = useState<Task[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [mentions, setMentions] = useState<Mention[]>([])
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)
  const { toast } = useToast()
  const isMasterAdmin = user.role === "MASTER_ADMIN"
  const isAdmin = isMasterAdmin || user.role === "ADMIN"

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tasksRes, profilesRes, notesRes, leadsRes, projectsRes, mentionsRes] = await Promise.all([
          fetch("/api/tasks"), fetch("/api/profiles"), fetch("/api/notes"), fetch("/api/leads"), fetch("/api/projects"), fetch("/api/mentions?type=received")
        ])
        if (tasksRes.ok) setTasks(await tasksRes.json())
        if (profilesRes.ok) setProfiles(await profilesRes.json())
        if (notesRes.ok) setNotes(await notesRes.json())
        if (leadsRes.ok) setLeads(await leadsRes.json())
        if (projectsRes.ok) setProjects(await projectsRes.json())
        if (mentionsRes.ok) { const m = await mentionsRes.json(); setMentions(m); setUnreadCount(m.filter((x: Mention) => !x.isRead).length) }
        if (isMasterAdmin) { const logsRes = await fetch("/api/activity-logs"); if (logsRes.ok) setActivityLogs((await logsRes.json()).logs || []) }
      } catch (e) { console.error(e) } finally { setIsLoading(false) }
    }
    fetchData()
  }, [isMasterAdmin])

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, color: "from-blue-500 to-cyan-500" },
    { id: "projects", label: "Projects", icon: ClipboardList, color: "from-violet-500 to-purple-500" },
    { id: "tasks", label: "Tasks", icon: CheckSquare, color: "from-emerald-500 to-teal-500" },
    { id: "team", label: "Team", icon: Users, color: "from-orange-500 to-amber-500", adminOnly: true },
    { id: "calendar", label: "Calendar", icon: Calendar, color: "from-rose-500 to-pink-500" },
    { id: "leads", label: "Leads", icon: FileText, color: "from-sky-500 to-blue-500" },
    { id: "notes", label: "Notes", icon: FileText, color: "from-lime-500 to-green-500" },
    { id: "mentions", label: "Mentions", icon: MessageCircle, color: "from-indigo-500 to-violet-500", badge: unreadCount },
    { id: "integrations", label: "Integrations", icon: Settings, color: "from-gray-500 to-slate-500", adminOnly: true },
    { id: "activity", label: "Activity Logs", icon: BarChart3, color: "from-red-500 to-rose-500", masterAdminOnly: true },
  ]
  const filteredMenuItems = menuItems.filter(item => (!item.adminOnly || isAdmin) && (!item.masterAdminOnly || isMasterAdmin))

  return (
    <div className="min-h-screen flex bg-background">
      <AnimatedBackground />
      <AnimatePresence>{sidebarOpen && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}</AnimatePresence>
      
      <motion.aside initial={false} animate={{ x: sidebarOpen ? 0 : "-100%" }} transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed lg:static inset-y-0 left-0 z-50 w-72 border-r transform lg:translate-x-0 bg-gradient-to-b from-card via-card to-muted/30 backdrop-blur-xl">
        <div className="flex flex-col h-full">
          <div className="h-16 flex items-center justify-between px-4 border-b">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg"><LayoutDashboard className="w-5 h-5 text-primary-foreground" /></div>
              <div><span className="font-bold text-lg">VDM Portal</span><p className="text-xs text-muted-foreground">Management Suite</p></div>
            </div>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(false)}><X className="h-5 w-5" /></Button>
          </div>
          <div className="px-4 py-2 border-b">
            <a href={WHATSAPP_GROUP_LINK} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 transition-colors">
              <MessageCircle className="h-4 w-4 text-emerald-600" /><span className="text-sm font-medium text-emerald-700">Team WhatsApp</span><ExternalLink className="h-3 w-3 text-emerald-600 ml-auto" />
            </a>
          </div>
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {filteredMenuItems.map((item, index) => (
              <motion.button key={item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}
                onClick={() => { setActiveTab(item.id); setSidebarOpen(false) }}
                className={cn("w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all", activeTab === item.id ? `bg-gradient-to-r ${item.color} text-white shadow-lg` : "text-muted-foreground hover:text-foreground hover:bg-white/50")}>
                <item.icon className="h-5 w-5" /><span>{item.label}</span>
                {item.badge && item.badge > 0 && <Badge className="ml-auto bg-red-500 text-white text-xs px-2">{item.badge}</Badge>}
              </motion.button>
            ))}
          </nav>
          <div className="p-4 border-t">
            <div className="flex items-center gap-3 mb-3">
              <Avatar className="h-11 w-11 ring-2 ring-primary/20"><AvatarFallback className="bg-gradient-to-br from-primary to-primary/60 text-primary-foreground font-semibold">{user.name.charAt(0).toUpperCase()}</AvatarFallback></Avatar>
              <div className="flex-1 min-w-0"><p className="font-semibold truncate">{user.name}</p><p className="text-xs text-muted-foreground truncate">{user.email}</p></div>
            </div>
            <div className="flex items-center justify-between">
              <Badge className={cn("text-xs", isMasterAdmin && "bg-gradient-to-r from-primary to-primary/80")}>{isMasterAdmin ? "Master Admin" : isAdmin ? "Admin" : "Team Member"}</Badge>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => signOut({ callbackUrl: "/" })}><LogOut className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
      </motion.aside>

      <main className="flex-1 flex flex-col min-h-screen">
        <header className="h-16 border-b bg-card/80 backdrop-blur-xl flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="h-5 w-5" /></Button>
            <h1 key={activeTab} className="text-xl font-bold capitalize">{activeTab}</h1>
          </div>
          <div className="flex items-center gap-2">
            {activeTab === "projects" && <CreateProjectDialog onProjectCreated={(p) => setProjects([p, ...projects])} />}
            {activeTab === "tasks" && <CreateTaskDialog profiles={profiles} onTaskCreated={(t) => setTasks([t, ...tasks])} />}
            {activeTab === "team" && isAdmin && <AddMemberDialog onMemberAdded={(m) => setProfiles([...profiles, m])} />}
            {activeTab === "notes" && <CreateNoteDialog onNoteCreated={(n) => setNotes([n, ...notes])} />}
            {activeTab === "mentions" && <CreateMentionDialog profiles={profiles.filter(p => p.id !== user.id)} onMentionCreated={(m) => setMentions([m, ...mentions])} />}
            <Button size="sm" variant="outline" onClick={() => window.open("mailto:?subject=Update from VDM Portal", "_blank")}><Mail className="h-4 w-4 mr-2" />Email</Button>
          </div>
        </header>
        <div className="flex-1 p-4 lg:p-6 overflow-auto">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div key="loading" className="flex items-center justify-center h-64"><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}><Loader2 className="h-10 w-10 text-primary" /></motion.div></motion.div>
            ) : (
              <motion.div key={activeTab} initial="initial" animate="animate" exit="exit" variants={staggerContainer}>
                {activeTab === "dashboard" && <DashboardOverview user={user} tasks={tasks} profiles={profiles} notes={notes} leads={leads} projects={projects} mentions={mentions} />}
                {activeTab === "projects" && <ProjectsSection projects={projects} onProjectDeleted={(id) => setProjects(projects.filter(p => p.id !== id))} />}
                {activeTab === "tasks" && <TaskManager tasks={tasks} onTaskUpdate={(t) => setTasks(tasks.map(x => x.id === t.id ? t : x))} onTaskDelete={(id) => setTasks(tasks.filter(t => t.id !== id))} />}
                {activeTab === "team" && isAdmin && <TeamSection profiles={profiles} isMasterAdmin={isMasterAdmin} onMemberDeleted={(id) => setProfiles(profiles.filter(p => p.id !== id))} />}
                {activeTab === "calendar" && <CalendarSection />}
                {activeTab === "leads" && <LeadsSection leads={leads} />}
                {activeTab === "notes" && <NotesSection notes={notes} />}
                {activeTab === "mentions" && <MentionsSection mentions={mentions} onMarkRead={async (id) => { await fetch("/api/mentions", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }); setMentions(mentions.map(m => m.id === id ? { ...m, isRead: true } : m)); setUnreadCount(Math.max(0, unreadCount - 1)) }} />}
                {activeTab === "integrations" && isAdmin && <IntegrationsSection />}
                {activeTab === "activity" && isMasterAdmin && <ActivityLogsSection logs={activityLogs} onDeleteLog={(id) => setActivityLogs(activityLogs.filter(l => l.id !== id))} />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}

function WhatsAppSupport() {
  const supports = [
    { 
      name: "Sal", 
      phone: "+1 (562) 944-0500", 
      link: "https://wa.me/15629440500", 
      color: "from-[#25D366] to-[#128C7E]",
      role: "Master Admin"
    },
    { 
      name: "GEO", 
      phone: "+44 7453 406618", 
      link: "https://wa.me/447453406618", 
      color: "from-[#25D366] to-[#128C7E]",
      role: "Master Admin"
    }
  ]
  return (
    <motion.div variants={fadeInUp} className="w-full">
      <GlassCard className="border-emerald-500/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-xl flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <MessageCircle className="h-5 w-5 text-white" />
            </div>
            Direct WhatsApp SMS
          </CardTitle>
          <CardDescription>Instant communication with the management team</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          {supports.map((s, i) => (
            <motion.a 
              key={i} 
              href={s.link} 
              target="_blank" 
              rel="noopener noreferrer" 
              whileHover={{ scale: 1.02, y: -2 }} 
              whileTap={{ scale: 0.98 }}
              className={cn(
                "group relative flex items-center justify-between p-5 rounded-2xl bg-gradient-to-r text-white shadow-lg overflow-hidden transition-all duration-300",
                s.color
              )}
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <MessageCircle className="h-24 w-24 -mr-8 -mt-8" />
              </div>
              <div className="flex items-center gap-4 relative z-10">
                <Avatar className="h-14 w-14 border-2 border-white/30 shadow-inner">
                  <AvatarFallback className="bg-white/20 text-white text-xl font-bold">
                    {s.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-lg leading-tight">{s.name}</p>
                    <Badge className="bg-white/20 hover:bg-white/30 text-[10px] py-0 h-4 border-none">
                      {s.role}
                    </Badge>
                  </div>
                  <p className="text-sm text-white/90 font-medium mt-0.5">{s.phone}</p>
                  <p className="text-[10px] text-white/70 mt-1 flex items-center gap-1 uppercase tracking-wider font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    Available now
                  </p>
                </div>
              </div>
              <div className="bg-white/20 p-3 rounded-full relative z-10 group-hover:bg-white/30 transition-colors">
                <Send className="h-6 w-6" />
              </div>
            </motion.a>
          ))}
        </CardContent>
      </GlassCard>
    </motion.div>
  )
}

function DashboardOverview({ user, tasks, profiles, notes, leads, projects, mentions }: { user: { id: string; name: string; email: string; role: string }; tasks: Task[]; profiles: Profile[]; notes: Note[]; leads: Lead[]; projects: Project[]; mentions: Mention[] }) {
  const isAdmin = user.role === "MASTER_ADMIN" || user.role === "ADMIN"
  const myTasks = tasks.filter(t => t.assignees.some(a => a.user.id === user.id) || t.creator.id === user.id)
  const stats = [
    { title: "Projects", value: projects.length, icon: ClipboardList, color: "from-violet-500 to-purple-600" },
    { title: "Tasks", value: tasks.length, icon: CheckSquare, color: "from-emerald-500 to-teal-600" },
    { title: "In Progress", value: tasks.filter(t => t.status === "IN_PROGRESS").length, icon: Zap, color: "from-amber-500 to-orange-600" },
    ...(isAdmin ? [{ title: "Team", value: profiles.length, icon: Users, color: "from-blue-500 to-cyan-600" }] : [])
  ]
  return (
    <div className="space-y-6">
      <div><h2 className="text-3xl font-bold">Welcome, {user.name}! 👋</h2><p className="text-muted-foreground mt-1">Here's what's happening</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <GlassCard className="p-6">
              <div className="flex items-start justify-between"><div><p className="text-sm text-muted-foreground">{s.title}</p><p className="text-3xl font-bold">{s.value}</p></div>
                <motion.div className={cn("w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br", s.color)} whileHover={{ rotate: 10, scale: 1.1 }}><s.icon className="h-6 w-6 text-white" /></motion.div></div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
      <WhatsAppSupport />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={fadeInUp}><GlassCard>
          <CardHeader><CardTitle className="text-lg">My Tasks</CardTitle></CardHeader>
          <CardContent className="space-y-3 max-h-80 overflow-y-auto">
            {myTasks.length === 0 ? <div className="text-center py-8 text-muted-foreground"><CheckSquare className="h-10 w-10 mx-auto mb-2 opacity-50" /><p>No tasks</p></div> :
              myTasks.slice(0, 5).map((t, i) => (
                <motion.div key={t.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex items-center justify-between p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <div><p className="font-medium truncate">{t.title}</p><p className="text-xs text-muted-foreground">{t.priority}</p></div>
                  <Badge className={cn(t.status === "DONE" && "bg-emerald-500 text-white", t.status === "IN_PROGRESS" && "bg-amber-500 text-white")}>{t.status.replace("_", " ")}</Badge>
                </motion.div>
              ))}
          </CardContent>
        </GlassCard></motion.div>
        <motion.div variants={fadeInUp}><GlassCard>
          <CardHeader><CardTitle className="text-lg">Mentions</CardTitle></CardHeader>
          <CardContent className="space-y-3 max-h-80 overflow-y-auto">
            {mentions.filter(m => !m.isRead).length === 0 ? <div className="text-center py-8 text-muted-foreground"><MessageCircle className="h-10 w-10 mx-auto mb-2 opacity-50" /><p>No new mentions</p></div> :
              mentions.filter(m => !m.isRead).slice(0, 5).map((m, i) => (
                <motion.div key={m.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <div className="flex items-center gap-2 mb-1"><Badge variant="outline">{m.type}</Badge><span className="text-xs text-muted-foreground">from {m.sender.name}</span></div>
                  <p className="font-medium">{m.title}</p>
                </motion.div>
              ))}
          </CardContent>
        </GlassCard></motion.div>
      </div>
    </div>
  )
}

function ProjectsSection({ projects, onProjectDeleted }: { projects: Project[]; onProjectDeleted: (id: string) => void }) {
  const [selected, setSelected] = useState<Project | null>(null)
  const [tab, setTab] = useState("PLAN")
  const types = [{ id: "PLAN", label: "Plan", icon: Target }, { id: "IDEA", label: "Idea", icon: Lightbulb }, { id: "CONTENT", label: "Content", icon: FileText }, { id: "VIDEO_SCRIPT", label: "Video Script", icon: Video }]
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.length === 0 ? <GlassCard className="col-span-full py-16"><div className="text-center text-muted-foreground"><ClipboardList className="h-16 w-16 mx-auto mb-4 opacity-50" /><p>No projects</p></div></GlassCard> :
          projects.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -4 }}>
              <GlassCard className="p-6 cursor-pointer" onClick={() => setSelected(p)}>
                <div className="flex items-start justify-between mb-3"><h3 className="font-semibold text-lg">{p.name}</h3><Badge className={cn(p.status === "ACTIVE" && "bg-emerald-500 text-white")}>{p.status}</Badge></div>
                {p.clientName && <p className="text-sm text-muted-foreground mb-2">Client: {p.clientName}</p>}
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{p.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">{types.map(t => { const c = p.items.filter(i => i.type === t.id).length; return c > 0 ? <Badge key={t.id} variant="outline" className="text-xs">{t.label}: {c}</Badge> : null })}</div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={(e) => { e.stopPropagation(); if(confirm("Delete?")) onProjectDeleted(p.id) }}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </GlassCard>
            </motion.div>
          ))}
      </div>
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selected && (<><DialogHeader><DialogTitle className="text-2xl">{selected.name}</DialogTitle><CardDescription>{selected.description}</CardDescription></DialogHeader>
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="grid grid-cols-4 w-full">{types.map(t => <TabsTrigger key={t.id} value={t.id} className="flex items-center gap-2"><t.icon className="h-4 w-4" />{t.label}</TabsTrigger>)}</TabsList>
              {types.map(t => (
                <TabsContent key={t.id} value={t.id} className="space-y-4">
                  <div className="flex justify-between items-center"><h3 className="font-semibold">{t.label} Items</h3></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selected.items.filter(i => i.type === t.id).map((item, i) => (
                      <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                        <Card><CardHeader className="pb-2"><CardTitle className="text-base">{item.title}</CardTitle></CardHeader>
                          <CardContent><p className="text-sm text-muted-foreground mb-3 line-clamp-2">{item.content}</p><Badge variant="outline">{item.status}</Badge></CardContent></Card>
                      </motion.div>
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs></>)}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function TaskManager({ tasks, onTaskUpdate, onTaskDelete }: { tasks: Task[]; onTaskUpdate: (t: Task) => void; onTaskDelete: (id: string) => void }) {
  const { toast } = useToast()
  const [dragged, setDragged] = useState<Task | null>(null)
  const cols = [
    { id: "TODO", title: "To Do", tasks: tasks.filter(t => t.status === "TODO") },
    { id: "IN_PROGRESS", title: "In Progress", tasks: tasks.filter(t => t.status === "IN_PROGRESS") },
    { id: "DONE", title: "Done", tasks: tasks.filter(t => t.status === "DONE") }
  ]
  const handleDrop = async (e: React.DragEvent, status: string) => {
    e.preventDefault()
    if (!dragged || dragged.status === status) return
    try { const res = await fetch(`/api/tasks/${dragged.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }); if (res.ok) { onTaskUpdate(await res.json()); toast({ title: "Task moved" }) } } catch { toast({ title: "Error", variant: "destructive" }) }
    finally { setDragged(null) }
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cols.map((col, i) => (
        <motion.div key={col.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="rounded-2xl p-4 bg-muted/30 min-h-[400px]" onDragOver={(e) => e.preventDefault()} onDrop={(e) => handleDrop(e, col.id)}>
          <div className="flex items-center justify-between mb-4"><h3 className="font-semibold">{col.title}</h3><Badge variant="secondary">{col.tasks.length}</Badge></div>
          <div className="space-y-3">
            {col.tasks.map((t, i) => (
              <motion.div key={t.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="p-4 bg-white/80 dark:bg-gray-800/80 rounded-xl cursor-grab hover:shadow-lg" draggable onDragStart={() => setDragged(t)}>
                <div className="flex items-start justify-between mb-2"><h4 className="font-medium text-sm">{t.title}</h4><Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => { if(confirm("Delete?")) onTaskDelete(t.id) }}><Trash2 className="h-3 w-3" /></Button></div>
                {t.description && <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{t.description}</p>}
                <Badge className={cn("text-xs", t.priority === "HIGH" && "bg-red-100 text-red-700", t.priority === "MEDIUM" && "bg-amber-100 text-amber-700")}>{t.priority}</Badge>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  )
}

function CreateProjectDialog({ onProjectCreated }: { onProjectCreated: (p: Project) => void }) {
  const [open, setOpen] = useState(false); const [loading, setLoading] = useState(false); const [name, setName] = useState(""); const [desc, setDesc] = useState(""); const [client, setClient] = useState(""); const { toast } = useToast()
  const submit = async (e: React.FormEvent) => { e.preventDefault(); if (!name) return; setLoading(true); try { const res = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, description: desc, clientName: client }) }); if (res.ok) { onProjectCreated(await res.json()); toast({ title: "Created" }); setOpen(false); setName(""); setDesc(""); setClient("") } } catch { toast({ title: "Error", variant: "destructive" }) } finally { setLoading(false) } }
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button size="sm" className="bg-gradient-to-r from-violet-500 to-purple-600"><Plus className="h-4 w-4 mr-2" />New Project</Button></DialogTrigger>
    <DialogContent><DialogHeader><DialogTitle>Create Project</DialogTitle></DialogHeader><form onSubmit={submit} className="space-y-4">
      <div className="space-y-2"><Label>Name *</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
      <div className="space-y-2"><Label>Description</Label><Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} /></div>
      <div className="space-y-2"><Label>Client</Label><Input value={client} onChange={(e) => setClient(e.target.value)} /></div>
      <DialogFooter><Button type="submit" disabled={loading} className="w-full">Create</Button></DialogFooter>
    </form></DialogContent></Dialog>
}

function CreateTaskDialog({ profiles, onTaskCreated }: { profiles: Profile[]; onTaskCreated: (t: Task) => void }) {
  const [open, setOpen] = useState(false); const [loading, setLoading] = useState(false); const [title, setTitle] = useState(""); const [desc, setDesc] = useState(""); const [priority, setPriority] = useState("MEDIUM"); const [assignees, setAssignees] = useState<string[]>([]); const { toast } = useToast()
  const submit = async (e: React.FormEvent) => { e.preventDefault(); if (!title) return; setLoading(true); try { const res = await fetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, description: desc, priority, assigneeIds: assignees }) }); if (res.ok) { onTaskCreated(await res.json()); toast({ title: "Created" }); setOpen(false); setTitle(""); setDesc(""); setAssignees([]) } } catch { toast({ title: "Error", variant: "destructive" }) } finally { setLoading(false) } }
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-2" />New Task</Button></DialogTrigger>
    <DialogContent><DialogHeader><DialogTitle>Create Task</DialogTitle></DialogHeader><form onSubmit={submit} className="space-y-4">
      <div className="space-y-2"><Label>Title *</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
      <div className="space-y-2"><Label>Description</Label><Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} /></div>
      <div className="space-y-2"><Label>Priority</Label><Select value={priority} onValueChange={setPriority}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="LOW">Low</SelectItem><SelectItem value="MEDIUM">Medium</SelectItem><SelectItem value="HIGH">High</SelectItem></SelectContent></Select></div>
      <div className="space-y-2"><Label>Assignees</Label><div className="flex flex-wrap gap-2">{profiles.map(p => <label key={p.id} className="flex items-center gap-2 text-sm px-3 py-1 rounded-lg bg-muted"><input type="checkbox" checked={assignees.includes(p.id)} onChange={(e) => setAssignees(e.target.checked ? [...assignees, p.id] : assignees.filter(id => id !== p.id))} className="rounded" />{p.name}</label>)}</div></div>
      <DialogFooter><Button type="submit" disabled={loading} className="w-full">Create</Button></DialogFooter>
    </form></DialogContent></Dialog>
}

function AddMemberDialog({ onMemberAdded }: { onMemberAdded: (m: Profile) => void }) {
  const [open, setOpen] = useState(false); const [loading, setLoading] = useState(false); const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [role, setRole] = useState("USER"); const { toast } = useToast()
  const submit = async (e: React.FormEvent) => { e.preventDefault(); if (!name || !email || !password) return; setLoading(true); try { const res = await fetch("/api/profiles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password, role }) }); if (res.ok) { onMemberAdded(await res.json()); toast({ title: "Added" }); setOpen(false); setName(""); setEmail(""); setPassword("") } else { const d = await res.json(); toast({ title: d.error, variant: "destructive" }) } } catch { toast({ title: "Error", variant: "destructive" }) } finally { setLoading(false) } }
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button size="sm"><UserPlus className="h-4 w-4 mr-2" />Add Member</Button></DialogTrigger>
    <DialogContent><DialogHeader><DialogTitle>Add Member</DialogTitle></DialogHeader><form onSubmit={submit} className="space-y-4">
      <div className="space-y-2"><Label>Name *</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
      <div className="space-y-2"><Label>Email *</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      <div className="space-y-2"><Label>Password *</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
      <div className="space-y-2"><Label>Role</Label><Select value={role} onValueChange={setRole}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USER">Team Member</SelectItem><SelectItem value="ADMIN">Admin</SelectItem></SelectContent></Select></div>
      <DialogFooter><Button type="submit" disabled={loading} className="w-full">Add</Button></DialogFooter>
    </form></DialogContent></Dialog>
}

function CreateNoteDialog({ onNoteCreated }: { onNoteCreated: (n: Note) => void }) {
  const [open, setOpen] = useState(false); const [loading, setLoading] = useState(false); const [title, setTitle] = useState(""); const [content, setContent] = useState(""); const [category, setCategory] = useState("general"); const [shared, setShared] = useState(false); const { toast } = useToast()
  const submit = async (e: React.FormEvent) => { e.preventDefault(); if (!title || !content) return; setLoading(true); try { const res = await fetch("/api/notes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, content, category, isShared: shared }) }); if (res.ok) { onNoteCreated(await res.json()); toast({ title: "Created" }); setOpen(false); setTitle(""); setContent("") } } catch { toast({ title: "Error", variant: "destructive" }) } finally { setLoading(false) } }
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button size="sm" variant="outline"><Plus className="h-4 w-4 mr-2" />New Note</Button></DialogTrigger>
    <DialogContent><DialogHeader><DialogTitle>Create Note</DialogTitle></DialogHeader><form onSubmit={submit} className="space-y-4">
      <div className="space-y-2"><Label>Title *</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
      <div className="space-y-2"><Label>Content *</Label><Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={4} required /></div>
      <div className="space-y-2"><Label>Category</Label><Select value={category} onValueChange={setCategory}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="general">General</SelectItem><SelectItem value="meeting">Meeting</SelectItem><SelectItem value="idea">Idea</SelectItem><SelectItem value="important">Important</SelectItem></SelectContent></Select></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} className="rounded" />Share with team</label>
      <DialogFooter><Button type="submit" disabled={loading} className="w-full">Create</Button></DialogFooter>
    </form></DialogContent></Dialog>
}

function CreateMentionDialog({ profiles, onMentionCreated }: { profiles: Profile[]; onMentionCreated: (m: Mention) => void }) {
  const [open, setOpen] = useState(false); const [loading, setLoading] = useState(false); const [to, setTo] = useState(""); const [type, setType] = useState("NOTE"); const [title, setTitle] = useState(""); const [content, setContent] = useState(""); const { toast } = useToast()
  const submit = async (e: React.FormEvent) => { e.preventDefault(); if (!to || !title || !content) return; setLoading(true); try { const res = await fetch("/api/mentions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ receiverId: to, type, title, content }) }); if (res.ok) { onMentionCreated(await res.json()); setOpen(false); setTo(""); setTitle(""); setContent("") } } catch { toast({ title: "Error", variant: "destructive" }) } finally { setLoading(false) } }
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button size="sm"><Send className="h-4 w-4 mr-2" />Send Mention</Button></DialogTrigger>
    <DialogContent><DialogHeader><DialogTitle>Send Mention</DialogTitle></DialogHeader><form onSubmit={submit} className="space-y-4">
      <div className="space-y-2"><Label>To *</Label><Select value={to} onValueChange={setTo}><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent>{profiles.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select></div>
      <div className="space-y-2"><Label>Type *</Label><Select value={type} onValueChange={setType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="NOTE">Note</SelectItem><SelectItem value="TEXT">Text</SelectItem><SelectItem value="LINK">Link</SelectItem><SelectItem value="DOCUMENT">Document</SelectItem></SelectContent></Select></div>
      <div className="space-y-2"><Label>Title *</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
      <div className="space-y-2"><Label>Content *</Label><Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={3} required /></div>
      <DialogFooter><Button type="submit" disabled={loading} className="w-full">Send</Button></DialogFooter>
    </form></DialogContent></Dialog>
}

function TeamSection({ profiles, isMasterAdmin, onMemberDeleted }: { profiles: Profile[]; isMasterAdmin: boolean; onMemberDeleted: (id: string) => void }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {profiles.map((p, i) => (
        <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
          <GlassCard className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3"><Avatar className="h-12 w-12"><AvatarFallback className="bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">{p.name.charAt(0)}</AvatarFallback></Avatar><div><h3 className="font-semibold">{p.name}</h3><p className="text-sm text-muted-foreground">{p.email}</p></div></div>
              <Badge className={cn(p.role === "MASTER_ADMIN" && "bg-gradient-to-r from-primary to-primary/80")}>{p.role}</Badge>
            </div>
            <div className="flex items-center justify-between"><Badge variant={p.isActive ? "default" : "destructive"}>{p.isActive ? "Active" : "Inactive"}</Badge>
              {isMasterAdmin && p.role !== "MASTER_ADMIN" && <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => { if(confirm("Remove?")) onMemberDeleted(p.id) }}><Trash2 className="h-4 w-4" /></Button>}
            </div>
          </GlassCard>
        </motion.div>
      ))}
    </div>
  )
}

function MentionsSection({ mentions, onMarkRead }: { mentions: Mention[]; onMarkRead: (id: string) => void }) {
  return (
    <div className="space-y-4">
      {mentions.length === 0 ? <GlassCard className="py-16"><div className="text-center text-muted-foreground"><MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-50" /><p>No mentions</p></div></GlassCard> :
        mentions.map((m, i) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <GlassCard className={cn("p-6", !m.isRead && "border-primary/50")}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <Avatar className="h-10 w-10"><AvatarFallback className="bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">{m.sender.name.charAt(0)}</AvatarFallback></Avatar>
                  <div><div className="flex items-center gap-2 mb-1"><Badge variant="outline">{m.type}</Badge><span className="text-sm text-muted-foreground">from {m.sender.name}</span></div><h3 className="font-semibold">{m.title}</h3><p className="text-sm text-muted-foreground mt-1">{m.content}</p></div>
                </div>
                {!m.isRead && <Button size="sm" variant="outline" onClick={() => onMarkRead(m.id)}>Mark Read</Button>}
              </div>
            </GlassCard>
          </motion.div>
        ))}
    </div>
  )
}

function ActivityLogsSection({ logs, onDeleteLog }: { logs: ActivityLog[]; onDeleteLog: (id: string) => void }) {
  return (
    <GlassCard>
      <CardHeader><CardTitle>Activity Logs</CardTitle><CardDescription>Master Admin Only</CardDescription></CardHeader>
      <CardContent>
        <div className="space-y-2">
          {logs.length === 0 ? <div className="text-center py-8 text-muted-foreground"><BarChart3 className="h-10 w-10 mx-auto mb-2 opacity-50" /><p>No activity</p></div> :
            logs.map((l, i) => (
              <motion.div key={l.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }} className="flex items-center justify-between p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <Badge variant={cn(l.action === "DELETE" && "bg-red-100 text-red-700", l.action === "CREATE" && "bg-emerald-100 text-emerald-700", l.action === "UPDATE" && "bg-blue-100 text-blue-700")}>{l.action}</Badge>
                  <div><p className="font-medium text-sm">{l.description}</p><p className="text-xs text-muted-foreground">by {l.user.name} • {new Date(l.createdAt).toLocaleString()}</p></div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => { if(confirm("Delete?")) onDeleteLog(l.id) }}><Trash2 className="h-4 w-4" /></Button>
              </motion.div>
            ))}
        </div>
      </CardContent>
    </GlassCard>
  )
}

function CalendarSection() { return <GlassCard><CardHeader><CardTitle>Calendar</CardTitle></CardHeader><CardContent className="py-12"><div className="text-center text-muted-foreground"><Calendar className="h-16 w-16 mx-auto mb-4 opacity-50" /><p>Coming soon</p></div></CardContent></GlassCard> }
function LeadsSection({ leads }: { leads: Lead[] }) {
  return <GlassCard><CardHeader><div className="flex items-center justify-between"><div><CardTitle>Leads</CardTitle><CardDescription>Manage leads</CardDescription></div>
    <Button size="sm" variant="outline" onClick={() => window.open(WHATSAPP_GROUP_LINK, "_blank")}><MessageCircle className="h-4 w-4 mr-2" />WhatsApp</Button></div></CardHeader>
    <CardContent>{leads.length === 0 ? <div className="text-center py-12 text-muted-foreground"><FileText className="h-16 w-16 mx-auto mb-4 opacity-50" /><p>No leads</p></div> :
      <div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b">{["Name", "Contact", "Status", "Date"].map(h => <th key={h} className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">{h}</th>)}</tr></thead>
        <tbody>{leads.map(l => <tr key={l.id} className="border-b last:border-0 hover:bg-muted/50"><td className="py-3 px-2 font-medium">{l.name}</td><td className="py-3 px-2 text-sm text-muted-foreground">{l.email || l.phone || "-"}</td><td className="py-3 px-2"><Badge variant="outline">{l.status}</Badge></td><td className="py-3 px-2 text-sm text-muted-foreground">{new Date(l.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>}</CardContent></GlassCard>
}
function NotesSection({ notes }: { notes: Note[] }) {
  return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{notes.length === 0 ? <GlassCard className="col-span-full py-16"><div className="text-center text-muted-foreground"><FileText className="h-16 w-16 mx-auto mb-4 opacity-50" /><p>No notes</p></div></GlassCard> :
    notes.map((n, i) => <motion.div key={n.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}><GlassCard className="p-6">
      <div className="flex items-start justify-between mb-2"><h3 className="font-semibold">{n.title}</h3><Badge variant="outline">{n.category}</Badge></div>
      <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{n.content}</p>
      <div className="flex items-center justify-between pt-3 border-t"><div className="flex items-center gap-2"><Avatar className="h-6 w-6"><AvatarFallback className="text-xs">{n.author.name.charAt(0)}</AvatarFallback></Avatar><span className="text-xs text-muted-foreground">{n.author.name}</span></div>{n.isShared && <Badge variant="outline" className="text-xs">Shared</Badge>}</div>
    </GlassCard></motion.div>)}</div>
}
function IntegrationsSection() {
  return <div className="space-y-6">{[
    { title: "WhatsApp", desc: "Team group chat", icon: MessageCircle, color: "from-emerald-500 to-teal-600", link: WHATSAPP_GROUP_LINK },
    { title: "Email", desc: "Direct email sending", icon: Mail, color: "from-blue-500 to-cyan-600" },
    { title: "LLM", desc: "AI models configured", icon: Sparkles, color: "from-violet-500 to-purple-600" }
  ].map((item, i) => <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}><GlassCard>
    <CardHeader><div className="flex items-center gap-3"><div className={cn("w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br", item.color)}><item.icon className="h-5 w-5 text-white" /></div><div><CardTitle>{item.title}</CardTitle><CardDescription>{item.desc}</CardDescription></div></div></CardHeader>
    {item.link && <CardContent><Button variant="outline" asChild><a href={item.link} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4 mr-2" />Open</a></Button></CardContent>}
  </GlassCard></motion.div>)}</div>
}

export default function Page() {
  const { data: session, status } = useSession()
  if (status === "loading") return <div className="min-h-screen flex items-center justify-center"><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}><Loader2 className="h-10 w-10 text-primary" /></motion.div></div>
  if (!session?.user) return <LoginForm />
  return <Dashboard user={session.user} />
}
