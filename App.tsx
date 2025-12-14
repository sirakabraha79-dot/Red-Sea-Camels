import React, { useState, useEffect } from 'react';
import { MOCK_CYCLISTS, MOCK_EVENTS } from './constants';
import { AppView, Cyclist, Ride, GroupEvent, UserRole } from './types';
import { Dashboard } from './components/Dashboard';
import { CoachChat } from './components/CoachChat';
import { Events } from './components/Events';
import { AddMemberModal } from './components/AddMemberModal';
import { Auth } from './components/Auth';
import { Profile } from './components/Profile';
import { RideDetails } from './components/RideDetails';
import { Community } from './components/Community';
import { analyzeRide } from './services/geminiService';
import { 
  Bike, 
  LayoutDashboard, 
  MessageSquare, 
  ChevronLeft, 
  MapPin, 
  Timer, 
  TrendingUp, 
  Zap,
  Menu,
  X,
  Calendar,
  LogOut,
  Settings,
  Mail,
  Phone,
  Users
} from 'lucide-react';

const App: React.FC = () => {
  // --- Auth State ---
  const [currentUser, setCurrentUser] = useState<Cyclist | null>(null);

  // --- App Data State ---
  const [cyclists, setCyclists] = useState<Cyclist[]>([]);
  const [events, setEvents] = useState<GroupEvent[]>(MOCK_EVENTS);
  
  // --- View State ---
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [selectedCyclist, setSelectedCyclist] = useState<Cyclist | null>(null);
  const [selectedRide, setSelectedRide] = useState<Ride | null>(null);
  const [rideAnalysis, setRideAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);

  // --- Initialization ---
  useEffect(() => {
    // Load from local storage or init with mocks
    const storedCyclists = localStorage.getItem('peloton_cyclists');
    if (storedCyclists) {
      setCyclists(JSON.parse(storedCyclists));
    } else {
      setCyclists(MOCK_CYCLISTS);
      localStorage.setItem('peloton_cyclists', JSON.stringify(MOCK_CYCLISTS));
    }

    const storedEvents = localStorage.getItem('peloton_events');
    if (storedEvents) {
        setEvents(JSON.parse(storedEvents));
    }
  }, []);

  // Persist data whenever it changes
  useEffect(() => {
    if (cyclists.length > 0) {
      localStorage.setItem('peloton_cyclists', JSON.stringify(cyclists));
    }
  }, [cyclists]);

  useEffect(() => {
      if (events.length > 0) {
          localStorage.setItem('peloton_events', JSON.stringify(events));
      }
  }, [events]);


  // --- Handlers ---

  const handleLogin = (user: Cyclist) => {
    setCurrentUser(user);
    setSelectedCyclist(user); // Default selection to self
    setCurrentView(AppView.DASHBOARD);
  };

  const handleSignup = (newUser: Cyclist) => {
    setCyclists(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    setSelectedCyclist(newUser);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleCyclistSelect = (c: Cyclist) => {
    setSelectedCyclist(c);
    setCurrentView(AppView.MEMBERS);
  };

  const handleRideSelect = (r: Ride) => {
    setSelectedRide(r);
    setRideAnalysis(null); // Reset previous analysis
    setCurrentView(AppView.RIDE_DETAILS);
  };

  const handleGenerateAnalysis = async () => {
    if (!selectedRide) return;
    setIsAnalyzing(true);
    // Prepare a simplified version of data for Gemini to save tokens but keep value
    const dataSummary = JSON.stringify({
      distance: selectedRide.distance,
      elevation: selectedRide.elevationGain,
      avgPower: selectedRide.avgPower,
      segments: selectedRide.segments.filter((_, i) => i % 5 === 0) // Downsample
    });
    
    const analysis = await analyzeRide(dataSummary);
    setRideAnalysis(analysis);
    setIsAnalyzing(false);
  };

  const handleAddCyclist = (data: { name: string, ftp: number, weight: number, email?: string, phone?: string, role: UserRole }) => {
    const newCyclist: Cyclist = {
        id: `c_${Date.now()}`,
        name: data.name,
        avatar: `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(data.name)}&glasses=sunglasses&backgroundColor=10b981`,
        ftp: data.ftp,
        weight: data.weight,
        totalDistance: 0,
        rides: [],
        username: data.name.toLowerCase().replace(/\s+/g, ''),
        password: 'demo', // Default password for manually added members
        email: data.email,
        phone: data.phone,
        role: data.role
    };
    
    setCyclists(prev => [...prev, newCyclist]);
  };

  const handleDeleteCyclist = (id: string) => {
    if (currentUser?.role !== 'ADMIN') return;
    setCyclists(prev => prev.filter(c => c.id !== id));
  };

  const handleUpdateUser = (updatedUser: Cyclist) => {
    // Update the cyclists array
    setCyclists(prev => prev.map(c => c.id === updatedUser.id ? updatedUser : c));
    // Update the current user session
    setCurrentUser(updatedUser);
  };

  const handleSaveProfile = (updatedUser: Cyclist) => {
    handleUpdateUser(updatedUser);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleAddEvent = (eventData: Omit<GroupEvent, 'id' | 'attendees' | 'creatorId'>) => {
    if (!currentUser) return;
    const newEvent: GroupEvent = {
        id: `e_${Date.now()}`,
        creatorId: currentUser.id,
        ...eventData,
        attendees: [currentUser.id]
    };
    setEvents(prev => [...prev, newEvent].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
  };

  const handleUpdateEvent = (updatedEvent: GroupEvent) => {
    setEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
  };

  const handleJoinEvent = (eventId: string) => {
    if (!currentUser) return;
    setEvents(prev => prev.map(e => {
        if (e.id === eventId) {
            if (e.attendees.includes(currentUser.id)) {
                return { ...e, attendees: e.attendees.filter(id => id !== currentUser.id) };
            } else {
                return { ...e, attendees: [...e.attendees, currentUser.id] };
            }
        }
        return e;
    }));
  };

  // --- Render Logic ---

  if (!currentUser) {
    return <Auth cyclists={cyclists} onLogin={handleLogin} onSignup={handleSignup} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return (
          <Dashboard 
            currentUser={currentUser}
            cyclists={cyclists} 
            events={events}
            onSelectCyclist={handleCyclistSelect} 
            onAddMember={() => setIsAddMemberModalOpen(true)}
            onViewEvents={() => setCurrentView(AppView.EVENTS)}
            onDeleteMember={handleDeleteCyclist}
          />
        );

      case AppView.EVENTS:
        return (
            <Events 
                currentUser={currentUser}
                events={events} 
                cyclists={cyclists} 
                onAddEvent={handleAddEvent}
                onUpdateEvent={handleUpdateEvent}
                onJoinEvent={handleJoinEvent}
            />
        );
      
      case AppView.PROFILE:
        return (
            <Profile 
                user={currentUser} 
                onSave={handleSaveProfile} 
                onUpdate={handleUpdateUser}
                onCancel={() => setCurrentView(AppView.DASHBOARD)}
            />
        );
      
      case AppView.COMMUNITY:
        return (
            <Community 
              currentUser={currentUser} 
              cyclists={cyclists} 
              onSelectCyclist={handleCyclistSelect}
            />
        );

      case AppView.COACH:
        // Ensure selectedCyclist is set (default to current user if null, though handled in login)
        const targetCyclist = selectedCyclist || currentUser;
        return (
            <div className="max-w-4xl mx-auto animate-fade-in">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-white mb-2">AI Performance Coach</h2>
                    <p className="text-slate-400">Chat with Le Directeur about your stats, strategy, and recovery.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 space-y-4">
                         <div className="bg-cycling-card p-4 rounded-xl border border-slate-700">
                            <h3 className="font-bold text-white mb-3">Analyzing</h3>
                            <div className="flex items-center gap-3 mb-4">
                                <img src={targetCyclist.avatar} className="w-12 h-12 rounded-full border-2 border-emerald-500" />
                                <div>
                                    <p className="font-bold text-white">{targetCyclist.name}</p>
                                    <p className="text-xs text-slate-400">FTP: {targetCyclist.ftp}W</p>
                                </div>
                            </div>
                            <div className="text-sm text-slate-300">
                                Context provided includes {targetCyclist.rides.length} rides and group comparisons.
                            </div>
                         </div>
                         <button 
                            onClick={() => setCurrentView(AppView.MEMBERS)}
                            className="w-full text-left p-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors text-sm border border-slate-700"
                         >
                            Select different rider to analyze
                         </button>
                    </div>
                    <div className="md:col-span-2">
                        <CoachChat activeCyclist={targetCyclist} groupData={cyclists} />
                    </div>
                </div>
            </div>
        );

      case AppView.MEMBERS:
        const activeMember = selectedCyclist || currentUser;
        return (
          <div className="space-y-6 animate-fade-in">
             <button onClick={() => setCurrentView(AppView.DASHBOARD)} className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors mb-2">
                <ChevronLeft size={16} /> Back to Dashboard
             </button>
             
             <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-full md:w-1/3 bg-cycling-card p-6 rounded-xl border border-slate-700 sticky top-24">
                   <div className="flex flex-col items-center text-center mb-6">
                      <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-emerald-500 to-sky-500 mb-4">
                        <img src={activeMember.avatar} className="w-full h-full rounded-full object-cover border-4 border-slate-900 bg-slate-800" />
                      </div>
                      <h2 className="text-2xl font-bold text-white">{activeMember.name}</h2>
                      <p className="text-emerald-400 font-mono">FTP: {activeMember.ftp}W</p>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-slate-800 p-3 rounded-lg text-center">
                          <p className="text-xs text-slate-400 uppercase">Weight</p>
                          <p className="font-bold text-white">{activeMember.weight} kg</p>
                      </div>
                      <div className="bg-slate-800 p-3 rounded-lg text-center">
                          <p className="text-xs text-slate-400 uppercase">W/kg</p>
                          <p className="font-bold text-white">{(activeMember.ftp / activeMember.weight).toFixed(2)}</p>
                      </div>
                   </div>

                   {(activeMember.email || activeMember.phone) && (
                       <div className="bg-slate-800/50 p-4 rounded-lg w-full mb-6 border border-slate-700">
                          <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-3 text-left tracking-wider">Contact Info</h4>
                          <div className="space-y-2">
                            {activeMember.email && (
                                <div className="flex items-center gap-2 text-sm text-slate-300">
                                    <div className="p-1.5 bg-slate-700 rounded text-emerald-400"><Mail size={12}/></div>
                                    <span className="truncate">{activeMember.email}</span>
                                </div>
                            )}
                            {activeMember.phone && (
                                <div className="flex items-center gap-2 text-sm text-slate-300">
                                    <div className="p-1.5 bg-slate-700 rounded text-emerald-400"><Phone size={12}/></div>
                                    <span>{activeMember.phone}</span>
                                </div>
                            )}
                          </div>
                       </div>
                   )}

                   {/* Only show 'Edit Profile' button if viewing own profile */}
                   {activeMember.id === currentUser.id && (
                       <button 
                         onClick={() => setCurrentView(AppView.PROFILE)}
                         className="w-full mb-6 bg-slate-800 hover:bg-slate-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition-colors border border-slate-600"
                       >
                         <Settings size={16} /> Edit Profile
                       </button>
                   )}

                   <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                      <div className="flex justify-between items-center mb-2 sticky top-0 bg-cycling-card py-2 z-10">
                        <h3 className="text-sm font-bold text-slate-400 uppercase">Teammates</h3>
                      </div>
                      {cyclists.map(c => (
                          <button 
                            key={c.id}
                            onClick={() => setSelectedCyclist(c)}
                            className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors ${activeMember.id === c.id ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-400'}`}
                          >
                             <img src={c.avatar} className="w-6 h-6 rounded-full bg-slate-700" />
                             <span className="text-sm truncate flex-1 text-left">{c.name}</span>
                             {c.id === currentUser.id && <span className="text-[10px] bg-slate-700 px-1 rounded text-white">YOU</span>}
                          </button>
                      ))}
                   </div>
                </div>

                <div className="w-full md:w-2/3 space-y-4">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <MapPin className="text-sky-400" /> Recent Activities
                    </h3>
                    {activeMember.rides.length === 0 ? (
                        <div className="bg-cycling-card p-8 rounded-xl border border-slate-700 text-center text-slate-500 border-dashed">
                            <Bike size={48} className="mx-auto mb-3 opacity-20" />
                            <p>No rides logged yet for this season.</p>
                            <p className="text-sm">Get out there and ride!</p>
                        </div>
                    ) : (
                        activeMember.rides.map(ride => (
                            <div key={ride.id} onClick={() => handleRideSelect(ride)} className="bg-cycling-card p-4 rounded-xl border border-slate-700 hover:border-emerald-500/50 cursor-pointer transition-all hover:translate-x-1 group">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-bold text-lg text-white group-hover:text-emerald-400 transition-colors">{ride.name}</h4>
                                            {ride.source === 'STRAVA' && <span className="text-[10px] bg-[#FC4C02] text-white px-1.5 rounded">STRAVA</span>}
                                            {ride.source === 'ZWIFT' && <span className="text-[10px] bg-orange-500 text-white px-1.5 rounded">ZWIFT</span>}
                                            {ride.source === 'GARMIN' && <span className="text-[10px] bg-sky-600 text-white px-1.5 rounded">GARMIN</span>}
                                        </div>
                                        <p className="text-xs text-slate-500">{ride.date}</p>
                                    </div>
                                    <div className="px-3 py-1 rounded-full bg-slate-800 text-xs font-mono text-slate-300 border border-slate-600">
                                        Suffering: {ride.sufferScore}/100
                                    </div>
                                </div>
                                <div className="grid grid-cols-4 gap-2 text-sm">
                                    <div>
                                        <p className="text-slate-500 text-xs">Distance</p>
                                        <p className="font-semibold text-white">{ride.distance}km</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500 text-xs">Time</p>
                                        <p className="font-semibold text-white">{Math.floor(ride.duration / 60)}h {ride.duration % 60}m</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500 text-xs">Elevation</p>
                                        <p className="font-semibold text-white">{ride.elevationGain}m</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500 text-xs">Avg Power</p>
                                        <p className="font-semibold text-emerald-400">{ride.avgPower}W</p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
             </div>
          </div>
        );

      case AppView.RIDE_DETAILS:
        if (!selectedRide) return null;
        return (
            <RideDetails 
              ride={selectedRide}
              onBack={() => setCurrentView(AppView.MEMBERS)}
              onAnalyze={handleGenerateAnalysis}
              isAnalyzing={isAnalyzing}
              analysisResult={rideAnalysis}
            />
        );
      
      default:
        return <div>Not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-cycling-dark text-cycling-text font-sans selection:bg-emerald-500 selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 h-16">
         <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-bold text-xl cursor-pointer" onClick={() => setCurrentView(AppView.DASHBOARD)}>
                <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                    <Bike className="text-slate-900" size={20} />
                </div>
                Red Sea <span className="text-emerald-500">Camels</span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
                <NavButton active={currentView === AppView.DASHBOARD} onClick={() => setCurrentView(AppView.DASHBOARD)} icon={<LayoutDashboard size={18} />} label="Dashboard" />
                <NavButton active={currentView === AppView.EVENTS} onClick={() => setCurrentView(AppView.EVENTS)} icon={<Calendar size={18} />} label="Events" />
                <NavButton active={currentView === AppView.COMMUNITY} onClick={() => setCurrentView(AppView.COMMUNITY)} icon={<Users size={18} />} label="Community" />
                <NavButton active={currentView === AppView.MEMBERS || currentView === AppView.RIDE_DETAILS || currentView === AppView.PROFILE} onClick={() => {setSelectedCyclist(currentUser); setCurrentView(AppView.MEMBERS);}} icon={<TrendingUp size={18} />} label="Performance" />
                <NavButton active={currentView === AppView.COACH} onClick={() => setCurrentView(AppView.COACH)} icon={<MessageSquare size={18} />} label="Coach AI" />
            </div>

            {/* User Profile / Logout */}
            <div className="hidden md:flex items-center gap-4 border-l border-slate-800 pl-4 ml-4">
               <button 
                onClick={() => setCurrentView(AppView.PROFILE)}
                className="flex items-center gap-2 group hover:bg-slate-800 rounded-lg pr-2 transition-colors"
               >
                  <img src={currentUser.avatar} className="w-8 h-8 rounded-full border border-slate-700 group-hover:border-emerald-500 transition-colors" alt="User" />
                  <span className="text-sm font-medium text-white max-w-[100px] truncate">{currentUser.name}</span>
               </button>
               <button onClick={handleLogout} className="text-slate-500 hover:text-red-400 transition-colors" title="Log Out">
                  <LogOut size={18} />
               </button>
            </div>

            {/* Mobile Menu Toggle */}
            <button className="md:hidden text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
         </div>

         {/* Mobile Nav */}
         {isMobileMenuOpen && (
             <div className="md:hidden bg-slate-900 border-b border-slate-800 shadow-xl">
                 <div className="flex flex-col p-4 space-y-2">
                    <div className="flex items-center gap-3 pb-4 mb-2 border-b border-slate-800" onClick={() => {setCurrentView(AppView.PROFILE); setIsMobileMenuOpen(false);}}>
                        <img src={currentUser.avatar} className="w-10 h-10 rounded-full" />
                        <div>
                            <p className="font-bold text-white">{currentUser.name}</p>
                            <button className="text-xs text-emerald-400 flex items-center gap-1">
                                <Settings size={12} /> Edit Profile
                            </button>
                        </div>
                    </div>

                    <NavButton mobile active={currentView === AppView.DASHBOARD} onClick={() => {setCurrentView(AppView.DASHBOARD); setIsMobileMenuOpen(false);}} icon={<LayoutDashboard size={18} />} label="Dashboard" />
                    <NavButton mobile active={currentView === AppView.EVENTS} onClick={() => {setCurrentView(AppView.EVENTS); setIsMobileMenuOpen(false);}} icon={<Calendar size={18} />} label="Events" />
                    <NavButton mobile active={currentView === AppView.COMMUNITY} onClick={() => {setCurrentView(AppView.COMMUNITY); setIsMobileMenuOpen(false);}} icon={<Users size={18} />} label="Community" />
                    <NavButton mobile active={currentView === AppView.MEMBERS} onClick={() => {setSelectedCyclist(currentUser); setCurrentView(AppView.MEMBERS); setIsMobileMenuOpen(false);}} icon={<TrendingUp size={18} />} label="Performance" />
                    <NavButton mobile active={currentView === AppView.COACH} onClick={() => {setCurrentView(AppView.COACH); setIsMobileMenuOpen(false);}} icon={<MessageSquare size={18} />} label="Coach AI" />
                    <button 
                        onClick={() => {handleLogout(); setIsMobileMenuOpen(false);}}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-slate-800 w-full justify-start mt-2 border-t border-slate-800 pt-3"
                    >
                        <LogOut size={18} /> Log Out
                    </button>
                 </div>
             </div>
         )}
      </nav>

      {/* Main Content */}
      <main className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
        {renderContent()}
      </main>

      {/* Modals */}
      <AddMemberModal 
        isOpen={isAddMemberModalOpen} 
        onClose={() => setIsAddMemberModalOpen(false)}
        onAdd={handleAddCyclist}
      />
    </div>
  );
};

// Helper for Nav Buttons
const NavButton: React.FC<{active: boolean; onClick: () => void; icon: React.ReactNode; label: string; mobile?: boolean}> = ({active, onClick, icon, label, mobile}) => (
    <button 
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-medium ${
            active 
            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
            : 'text-slate-400 hover:text-white hover:bg-slate-800'
        } ${mobile ? 'w-full justify-start rounded-lg' : ''}`}
    >
        {icon}
        {label}
    </button>
);

export default App;