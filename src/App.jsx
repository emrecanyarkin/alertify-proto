import React, { useState, useEffect, useRef } from 'react'
import {
  Shield,
  AlertTriangle,
  Heart,
  Battery,
  Wifi,
  WifiOff,
  Signal,
  MapPin,
  Map,
  User,
  Settings,
  Phone,
  Mic,
  Activity,
  Bell,
  Lock,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  Check,
  XCircle,
  X,
  ChevronLeft,
  ChevronRight,
  Navigation,
  Share2,
  Clock,
  ArrowRight,
  FileText,
  AlertOctagon,
  Volume2,
  Compass
} from 'lucide-react'

// Mock Data matching the screenshots
const INITIAL_CONTACTS = [
  { id: 1, name: 'John Doe', relation: 'Family', phone: '+1 (555) 123-4567', primary: true, badge: 'JD' },
  { id: 2, name: 'Maria Smith', relation: 'Friend', phone: '+1 (555) 234-5678', primary: false, badge: 'MS' },
  { id: 3, name: 'Robert Anderson', relation: 'Neighbor', phone: '+1 (555) 345-6789', primary: false, badge: 'RA' }
]

const SILENT_RECIPIENTS = [
  { id: 1, name: 'Amelia Rivera', relation: 'Neighbor', fallback: 'SMS fallback enabled', channel: 'SMS', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80' },
  { id: 2, name: 'Dr. Marcus Lee', relation: 'Cardiologist', fallback: 'Priority call', channel: 'Call', avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=100&auto=format&fit=crop&q=80' },
  { id: 3, name: 'Sofia Patel', relation: 'Sister', fallback: 'SMS & call', channel: 'SMS', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80' }
]

const INITIAL_INCIDENTS = [
  { 
    id: 'INC-702', 
    type: 'SOS Triggered', 
    time: 'Today 20:14', 
    location: 'Market St & 5th St', 
    status: 'Resolved', 
    description: 'Emergency SOS beacon activated manually. Alert system transmitted precise coordinates. Emergency dispatch resolved successfully.' 
  },
  { 
    id: 'INC-701', 
    type: 'Check-in Confirmed', 
    time: 'Today 18:30', 
    location: 'Downtown San Francisco', 
    status: 'Safe', 
    description: 'Scheduled safety check-in verified by user. Normal monitoring protocols resumed.' 
  }
]

export default function App() {
  // Navigation & History State
  const [currentScreen, setCurrentScreen] = useState('welcome')
  const [history, setHistory] = useState([])
  const [settingsSubPage, setSettingsSubPage] = useState(null) // null | 'hidden_trigger'

  // User & Environment State
  const [user, setUser] = useState({
    name: 'Sarah Parker',
    email: 'sarah.parker@email.com',
    phone: '+1 (555) 123-4567',
    battery: 12,
    heartRate: 72,
    location: 'Downtown San Francisco',
    locationDetail: 'Market St & 5th St',
    locationAccuracy: 'High (±5m)',
    offline: false
  })

  // App Toggles and Permissions
  const [permissions, setPermissions] = useState({
    location: true,
    notifications: true,
    microphone: true,
    motion: true,
    health: true
  })
  
  const [settings, setSettings] = useState({
    locationSharing: true,
    checkinReminders: true,
    fakeCallShortcut: false,
    emergencyAlerts: true,
    hiddenTrigger: true,
    silentCall: true,
    autoShareLocation: true,
    notifyImmediately: false,
    triggerMethod: 'Press Power Button 5 times' // default selected method
  })

  // Contacts
  const [contacts, setContacts] = useState(INITIAL_CONTACTS)
  const [contactModalMode, setContactModalMode] = useState(null) // 'add' | 'edit' | null
  const [selectedContact, setSelectedContact] = useState(null)

  // SOS Active State
  const [sosActive, setSosActive] = useState(false)
  const [sosTime, setSosTime] = useState(15) // start at 0:15 like screenshot
  const [sosCancelTaps, setSosCancelTaps] = useState(0)

  // Login & Signup Input States
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [registeredPassword, setRegisteredPassword] = useState('password123')

  const [signupName, setSignupName] = useState('')
  const [signupPhone, setSignupPhone] = useState('')
  const [signupEmail, setSignupEmail] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [signupConfirm, setSignupConfirm] = useState('')
  const [signupConsent, setSignupConsent] = useState(false)
  
  // Timer references
  const sosIntervalRef = useRef(null)
  const fakeCallTimeoutRef = useRef(null)
  const alertCountdownIntervalRef = useRef(null)
  const silentSOSIntervalRef = useRef(null)
  const ringtoneRef = useRef(null)

  // Check-in State
  const [checkinTime, setCheckinTime] = useState('Today, 8:30 PM')
  const [checkinRemaining, setCheckinRemaining] = useState(6138) // 01:42:18
  const [checkinStatus, setCheckinStatus] = useState('Active')
  const [checkinNote, setCheckinNote] = useState('')

  // Safe Route State
  const [routeDestination, setRouteDestination] = useState('')
  const [routeGenerated, setRouteGenerated] = useState(false)
  const [routeNavigating, setRouteNavigating] = useState(false)
  const [selectedRouteType, setSelectedRouteType] = useState('safest') // 'safest', 'balanced', 'fastest'

  // Auto Evidence Mode State
  const [evidenceRecording, setEvidenceRecording] = useState(true)
  const [evidenceTime, setEvidenceTime] = useState(277) // 00:04:37
  const [evidenceUploadProgress, setEvidenceUploadProgress] = useState(78)

  // Incidents
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS)
  const [selectedIncident, setSelectedIncident] = useState(null)

  // Fake Call state
  const [fakeCallState, setFakeCallState] = useState('idle') // 'idle' | 'simulating' | 'incoming' | 'active'
  const [fakeCallDelay, setFakeCallDelay] = useState(10)
  const [fakeCallCountdown, setFakeCallCountdown] = useState(0)
  const [fakeCallTimer, setFakeCallTimer] = useState(0)
  const [fakeCallerName, setFakeCallerName] = useState('Mom')
  const [fakeCallerPhone, setFakeCallerPhone] = useState('+1 (555) 000-1122')
  const [fakeCallScenario, setFakeCallScenario] = useState('Exit unsafe conversation')

  // Silent SOS Countdown
  const [silentSOSCountdown, setSilentSOSCountdown] = useState(3)

  // Modals & Popups
  const [toast, setToast] = useState(null)
  const [activeModal, setActiveModal] = useState(null) 
  // 'cancel_sos' | 'share_status' | 'call_services' | 'password_reset' | 'reschedule_checkin' | 'confirm_delete_contact' | 'incident_detail'
  // 'alert_low_battery' | 'alert_offline' | 'alert_fall' | 'alert_heart' | 'alert_accident'

  // Countdowns for Sensor Alerts
  const [sensorCountdown, setSensorCountdown] = useState(10)

  // Dynamic Island Notification
  const [islandMessage, setIslandMessage] = useState('Alertify Monitoring')

  // Toast triggers
  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  // Navigation Helper
  const navigateTo = (screen) => {
    setHistory((prev) => [...prev, currentScreen])
    setCurrentScreen(screen)
    setSettingsSubPage(null)
  }

  const goBack = () => {
    if (settingsSubPage) {
      setSettingsSubPage(null)
      return
    }
    if (history.length > 0) {
      const prev = history[history.length - 1]
      setHistory((prevStack) => prevStack.slice(0, -1))
      setCurrentScreen(prev)
    } else {
      navigateTo('home')
    }
  }

  // Handle SOS Timer
  useEffect(() => {
    if (sosActive) {
      sosIntervalRef.current = setInterval(() => {
        setSosTime((prev) => prev + 1)
      }, 1000)
    } else {
      clearInterval(sosIntervalRef.current)
      setSosTime(15)
      setSosCancelTaps(0)
    }
    return () => clearInterval(sosIntervalRef.current)
  }, [sosActive])

  // Handle Check-in Countdown
  useEffect(() => {
    let checkinInterval
    if (checkinStatus === 'Active' && checkinRemaining > 0) {
      checkinInterval = setInterval(() => {
        setCheckinRemaining((prev) => (prev > 0 ? prev - 1 : 0))
      }, 1000)
    }
    return () => clearInterval(checkinInterval)
  }, [checkinStatus, checkinRemaining])

  // Handle Fake Call simulation timer
  useEffect(() => {
    let interval
    if (fakeCallState === 'simulating' && fakeCallCountdown > 0) {
      interval = setInterval(() => {
        setFakeCallCountdown((prev) => {
          if (prev <= 1) {
            setFakeCallState('incoming')
            setIslandMessage('Incoming Fake Call...')
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [fakeCallState, fakeCallCountdown])

  // Handle active fake call duration ticking
  useEffect(() => {
    let tickInterval = null
    if (fakeCallState === 'active') {
      tickInterval = setInterval(() => {
        setFakeCallTimer(prev => prev + 1)
      }, 1000)
    } else {
      setFakeCallTimer(0)
    }
    return () => clearInterval(tickInterval)
  }, [fakeCallState])

  // Handle Fake Call Sound & Speech
  useEffect(() => {
    // Helper to start the Web Audio API ringtone (Opening theme chime motif)
    const startRingtone = () => {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return null;
        
        const audioCtx = new AudioContext();
        
        const playRingSequence = () => {
          const now = audioCtx.currentTime;
          
          // iPhone-like electronic ringtone motif (double chime pulse)
          const playNote = (freq, start, duration) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = 'triangle'; // Marimba-like warmer tone
            osc.frequency.setValueAtTime(freq, start);
            
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.15, start + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start(start);
            osc.stop(start + duration);
          };
          
          // E5, G5, A5, B5 double sequence
          const notes = [659.25, 783.99, 880.00, 987.77];
          notes.forEach((freq, idx) => {
            playNote(freq, now + (idx * 0.12), 0.25);
            playNote(freq, now + 0.6 + (idx * 0.12), 0.25);
          });
        };
        
        playRingSequence();
        const interval = setInterval(playRingSequence, 2500);
        
        return { audioCtx, interval };
      } catch (err) {
        console.error("Audio Context failed", err);
        return null;
      }
    };

    if (fakeCallState === 'incoming') {
      ringtoneRef.current = startRingtone();
    } else if (fakeCallState === 'active') {
      if (ringtoneRef.current) {
        clearInterval(ringtoneRef.current.interval);
        if (ringtoneRef.current.audioCtx.state !== 'closed') {
          ringtoneRef.current.audioCtx.close();
        }
        ringtoneRef.current = null;
      }

      // Clear any ongoing speech synthesis when call becomes active
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } else {
      if (ringtoneRef.current) {
        clearInterval(ringtoneRef.current.interval);
        if (ringtoneRef.current.audioCtx.state !== 'closed') {
          ringtoneRef.current.audioCtx.close();
        }
        ringtoneRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }

    return () => {
      if (ringtoneRef.current) {
        clearInterval(ringtoneRef.current.interval);
      }
    };
  }, [fakeCallState, fakeCallScenario]);

  // Handle Alert Countdown Modals (Fall, Accident)
  useEffect(() => {
    if (activeModal === 'alert_fall' || activeModal === 'alert_accident') {
      setSensorCountdown(10)
      alertCountdownIntervalRef.current = setInterval(() => {
        setSensorCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(alertCountdownIntervalRef.current)
            setActiveModal(null)
            triggerSOS()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearInterval(alertCountdownIntervalRef.current)
    }
    return () => clearInterval(alertCountdownIntervalRef.current)
  }, [activeModal])

  // Handle Silent SOS countdown
  useEffect(() => {
    if (currentScreen === 'silent_sos' && silentSOSCountdown > 0) {
      silentSOSIntervalRef.current = setInterval(() => {
        setSilentSOSCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(silentSOSIntervalRef.current)
            showToast('Silent SOS Sent Successfully!', 'danger')
            navigateTo('home')
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearInterval(silentSOSIntervalRef.current)
    }
    return () => clearInterval(silentSOSIntervalRef.current)
  }, [currentScreen, silentSOSCountdown])

  // SOS activation triggers
  const triggerSOS = () => {
    setSosActive(true)
    navigateTo('sos_active')
    setIslandMessage('SOS active - location sharing')
    showToast('SOS Beacon Activated!', 'danger')
  }

  const cancelSOS = () => {
    setSosActive(false)
    setActiveModal(null)
    setIslandMessage('Alertify Monitoring')
    showToast('SOS Emergency Cancelled', 'info')
    navigateTo('home')
  }

  const handleSosCardTap = () => {
    setSosCancelTaps(prev => {
      const next = prev + 1
      if (next >= 3) {
        cancelSOS()
        return 0
      } else {
        showToast(`Tap ${3 - next} more times to cancel SOS`, 'warning')
        return next
      }
    })
  }

  // Formatter for SOS timer (00:00)
  const formatSosTimer = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60).toString().padStart(2, '0')
    const secs = (totalSeconds % 60).toString().padStart(2, '0')
    return `${mins}:${secs}`
  }

  const formatCheckinTime = (secs) => {
    const hrs = Math.floor(secs / 3600).toString().padStart(2, '0')
    const mins = Math.floor((secs % 3600) / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${hrs}:${mins}:${s}`
  }

  const formatCallTime = (seconds) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0')
    const secs = (seconds % 60).toString().padStart(2, '0')
    return `${mins}:${secs}`
  }

  const getUserInitials = (name) => {
    if (!name) return 'U'
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return parts[0][0].toUpperCase()
  }

  // Handle outside panel actions (Presenter simulator tools)
  const handleSimulateBattery = () => {
    setUser(prev => ({ ...prev, battery: 12 }))
    setActiveModal('alert_low_battery')
    showToast('Critical Battery simulated!', 'warning')
  }

  const handleSimulateOffline = () => {
    setUser(prev => ({ ...prev, offline: !prev.offline }))
    if (!user.offline) {
      setActiveModal('alert_offline')
      showToast('Network loss simulated!', 'warning')
    } else {
      showToast('Internet connection restored!', 'success')
    }
  }

  const handleSimulateFall = () => {
    setActiveModal('alert_fall')
    showToast('Fall anomaly detected by accelerometer!', 'danger')
  }

  const handleSimulateAccident = () => {
    setActiveModal('alert_accident')
    showToast('High impact g-force detected!', 'danger')
  }

  const handleSimulateHeartRate = () => {
    setUser(prev => ({ ...prev, heartRate: 145 }))
    setActiveModal('alert_heart')
    showToast('Tachycardia spike detected!', 'danger')
  }

  const handleSimulateFakeCall = () => {
    const delay = fakeCallDelay || 10
    setFakeCallCountdown(delay)
    setFakeCallState('simulating')
    showToast(`Fake call scheduled in ${delay}s`, 'info')
  }

  // Contacts management helpers
  const handleAddContact = (newContact) => {
    const id = contacts.length > 0 ? Math.max(...contacts.map(c => c.id)) + 1 : 1
    const badge = newContact.name ? newContact.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'C'
    const contactToAdd = { id, badge, ...newContact, primary: newContact.primary || false }
    
    if (contactToAdd.primary) {
      setContacts(prev => prev.map(c => c.primary ? { ...c, primary: false } : c).concat(contactToAdd))
    } else {
      setContacts(prev => [...prev, contactToAdd])
    }
    setContactModalMode(null)
    showToast('Contact added successfully!')
  }

  const handleEditContact = (updatedContact) => {
    const badge = updatedContact.name ? updatedContact.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'C'
    const contactToSave = { ...updatedContact, badge }
    if (contactToSave.primary) {
      setContacts(prev => prev.map(c => c.id === contactToSave.id ? contactToSave : (c.primary ? { ...c, primary: false } : c)))
    } else {
      setContacts(prev => prev.map(c => c.id === contactToSave.id ? contactToSave : c))
    }
    setContactModalMode(null)
    setSelectedContact(null)
    showToast('Contact updated!')
  }

  const handleDeleteContact = (id) => {
    setContacts(prev => prev.filter(c => c.id !== id))
    setActiveModal(null)
    setSelectedContact(null)
    showToast('Contact removed.', 'info')
  }

  const handleSetPrimary = (id) => {
    setContacts(prev => prev.map(c => ({
      ...c,
      primary: c.id === id
    })))
    showToast('Primary contact updated!')
  }

  return (
    <div className="presentation-container">
      {/* Upper presentation meta */}
      <header className="presentation-header">
        <h1>Alertify</h1>
        <p>Interactive Mobile Personal Safety Application Prototype • Class Demo Version</p>
      </header>

      {/* Main Workspace Layout */}
      <div className="workspace-layout">
        
        {/* Left Side: Presenter Simulation Controller */}
        <div className="control-panel">
          <div className="panel-section">
            <h3>Presenter Controller</h3>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.4 }}>
              Use these triggers to simulate device sensors and network states during your presentation.
            </p>
          </div>

          <div className="panel-section">
            <h3>Simulate Critical Alerts</h3>
            <button className="panel-button emergency" onClick={handleSimulateFall}>
              <AlertOctagon size={16} />
              Fall Detected
            </button>
            <button className="panel-button emergency" onClick={handleSimulateAccident}>
              <Activity size={16} />
              Accident Detected
            </button>
            <button className="panel-button emergency" onClick={handleSimulateHeartRate}>
              <Heart size={16} />
              Heart Anomaly (145 BPM)
            </button>
            <button className="panel-button" onClick={handleSimulateBattery}>
              <Battery size={16} />
              Low Battery Mode (12%)
            </button>
            <button className="panel-button" onClick={handleSimulateOffline}>
              {user.offline ? <Wifi size={16} /> : <WifiOff size={16} />}
              {user.offline ? 'Restore Internet' : 'Go Offline (SMS Mode)'}
            </button>
          </div>

          <div className="panel-section">
            <h3>Simulate Phone Utilities</h3>
            <button className="panel-button" onClick={handleSimulateFakeCall}>
              <Phone size={16} />
              Trigger Fake Call (10s)
            </button>
          </div>
        </div>

        {/* Center: iPhone Frame */}
        <div className="iphone-frame">
          {/* Side Buttons for Visual Polish */}
          <div className="phone-btn volume-up"></div>
          <div className="phone-btn volume-down"></div>
          <div className="phone-btn power"></div>

          {/* Dynamic Island */}
          <div className="dynamic-island">
            <div className="dynamic-island-content">
              {sosActive ? (
                <>
                  <span className="pulse-indicator" style={{ background: 'var(--emergency)' }}></span>
                  <span style={{ color: 'var(--emergency)', fontWeight: 'bold' }}>SOS ACTIVE ({formatSosTimer(sosTime)})</span>
                </>
              ) : fakeCallState === 'simulating' ? (
                <>
                  <Clock size={12} style={{ animation: 'spin 2s linear infinite' }} />
                  <span>Call incoming in {fakeCallCountdown}s</span>
                </>
              ) : fakeCallState === 'incoming' || fakeCallState === 'active' ? (
                <>
                  <Phone size={12} style={{ color: 'var(--primary)' }} />
                  <span>Fake Call Running</span>
                </>
              ) : (
                <>
                  <Shield size={12} style={{ color: 'var(--primary)' }} />
                  <span>{islandMessage}</span>
                </>
              )}
            </div>
            <div className="dynamic-island-camera"></div>
          </div>

          {/* App Viewport Container */}
          <div className="app-viewport">
            
            {/* Status Bar */}
             <div className={`phone-status-bar ${(fakeCallState === 'incoming' || fakeCallState === 'active') ? 'status-bar-dark' : ''}`}>
              <span className="status-bar-time">9:41</span>
              <div className="status-bar-right">
                <Signal size={14} />
                {user.offline ? <WifiOff size={14} style={{ color: 'var(--emergency)' }} /> : <Wifi size={14} />}
                <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '0.75rem' }}>{user.battery}%</span>
                  <Battery size={14} style={{ color: user.battery <= 15 ? 'var(--emergency)' : 'currentColor' }} />
                </div>
              </div>
            </div>

            {/* Toast Notifications */}
            {toast && (
              <div className="toast-container">
                <div className={`toast ${toast.type === 'danger' ? 'toast-danger' : toast.type === 'warning' ? 'toast-warning' : ''}`}>
                  <Shield size={14} />
                  <span>{toast.message}</span>
                </div>
              </div>
            )}

            {/* Offline Fallback Banner */}
            {user.offline && currentScreen !== 'welcome' && currentScreen !== 'login' && currentScreen !== 'signup' && (
              <div style={{ 
                background: 'var(--warning-light)', 
                color: '#b45309', 
                fontSize: '0.75rem', 
                padding: '6px 12px', 
                textAlign: 'center', 
                fontWeight: '600', 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                gap: '6px'
              }}>
                <WifiOff size={12} />
                <span>Offline SMS Fallback Active</span>
              </div>
            )}

            {/* App Header */}
            {currentScreen !== 'welcome' && 
             currentScreen !== 'login' && 
             currentScreen !== 'signup' && 
             currentScreen !== 'permissions' && 
             currentScreen !== 'sos_active' && 
             currentScreen !== 'fake_call' && (
              <div className="app-header">
                {currentScreen !== 'home' ? (
                  <button className="header-back-btn" onClick={goBack}>
                    <ChevronLeft size={20} />
                    <span>Back</span>
                  </button>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Shield size={20} style={{ color: 'var(--primary)' }} />
                    <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>Alertify</h2>
                  </div>
                )}
                
                <h2 style={{ flex: 1, textAlign: 'right', fontSize: '0.95rem', fontWeight: 600 }}>
                  {currentScreen === 'home' && 'Dashboard'}
                  {currentScreen === 'risk_details' && 'Risk Analysis'}
                  {currentScreen === 'silent_sos' && 'Silent emergency'}
                  {currentScreen === 'live_tracking' && 'Live tracking'}
                  {currentScreen === 'checkin' && 'Check-in'}
                  {currentScreen === 'safe_route' && 'Safe route'}
                  {currentScreen === 'contacts' && 'Trusted Contacts'}
                  {currentScreen === 'settings' && 'Settings'}
                  {currentScreen === 'evidence' && 'Auto Evidence'}
                  {currentScreen === 'alerts_demo' && 'Critical Alerts'}
                  {currentScreen === 'incident_history' && 'History'}
                </h2>
              </div>
            )}

            {/* Screen Content Switcher */}
            <div className="app-screen-content">
              
              {/* 1. Welcome Screen */}
              {currentScreen === 'welcome' && (
                <div className="welcome-screen">
                  <div className="welcome-logo">
                    <Shield size={36} fill="white" />
                  </div>
                  <h1 className="welcome-title">Alertify</h1>
                  <p className="welcome-slogan">Stay safe with smart emergency support</p>
                  
                  <div className="welcome-actions">
                    <button className="btn btn-primary" onClick={() => navigateTo('signup')}>
                      Sign Up
                    </button>
                    <button className="btn btn-secondary" onClick={() => navigateTo('login')}>
                      Log In
                    </button>
                  </div>

                  <div className="welcome-footer">
                    <a href="#" onClick={(e) => { e.preventDefault(); showToast('Privacy Policy') }}>Privacy Policy</a>
                    <span style={{ margin: '0 8px', color: '#cbd5e1' }}>•</span>
                    <a href="#" onClick={(e) => { e.preventDefault(); showToast('Terms of Use') }}>Terms of Use</a>
                  </div>
                </div>
              )}

              {/* 2. Login Screen */}
              {currentScreen === 'login' && (
                <div className="form-screen">
                  <div className="form-header">
                    <h2>Welcome Back</h2>
                    <p>Sign in to your secure account</p>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Email or Phone</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="Enter your email or phone" 
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Password</label>
                    <input 
                      type="password" 
                      className="input-field" 
                      placeholder="Enter your password" 
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                    <a 
                      href="#" 
                      style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: '500' }}
                      onClick={(e) => {
                        e.preventDefault()
                        setLoginEmail(user.email || 'sarah.parker@email.com')
                        setLoginPassword(registeredPassword || 'password123')
                        showToast('Demo credentials autofilled', 'info')
                      }}
                    >
                      Autofill Demo
                    </a>
                    <a 
                      href="#" 
                      style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}
                      onClick={(e) => {
                        e.preventDefault()
                        setActiveModal('password_reset')
                      }}
                    >
                      Forgot Password?
                    </a>
                  </div>

                  <button 
                    className="btn btn-primary" 
                    style={{ marginTop: '16px' }}
                    onClick={() => {
                      const trimmedInput = loginEmail.trim().toLowerCase()
                      const trimmedPassword = loginPassword.trim()
                      const isEmailMatch = trimmedInput === user.email.trim().toLowerCase()
                      const isPhoneMatch = loginEmail.trim() === user.phone.trim()

                      if (!trimmedInput || !trimmedPassword) {
                        showToast('Email/Phone and password cannot be empty!', 'danger')
                        return
                      }
                      if ((!isEmailMatch && !isPhoneMatch) || trimmedPassword !== registeredPassword) {
                        showToast('Invalid email, phone, or password!', 'danger')
                        return
                      }
                      setUser(prev => ({ ...prev, email: isEmailMatch ? loginEmail.trim() : prev.email }))
                      showToast('Logged in successfully')
                      navigateTo('home')
                    }}
                  >
                    Log In
                  </button>

                  <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '12px' }}>
                    Don't have an account?{' '}
                    <a 
                      href="#" 
                      style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}
                      onClick={(e) => { e.preventDefault(); navigateTo('signup') }}
                    >
                      Sign Up
                    </a>
                  </p>
                </div>
              )}

              {/* 3. Sign Up Screen */}
              {currentScreen === 'signup' && (
                <div className="form-screen" style={{ overflowY: 'auto' }}>
                  <div className="form-header">
                    <h2>Create Account</h2>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Full Name</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="Enter your full name" 
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Phone Number</label>
                    <input 
                      type="tel" 
                      className="input-field" 
                      placeholder="Enter your phone number"
                      value={signupPhone}
                      onChange={(e) => setSignupPhone(e.target.value)}
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Email Address</label>
                    <input 
                      type="email" 
                      className="input-field" 
                      placeholder="Enter your email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Password</label>
                    <input 
                      type="password" 
                      className="input-field" 
                      placeholder="Create a password" 
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Confirm Password</label>
                    <input 
                      type="password" 
                      className="input-field" 
                      placeholder="Re-enter your password" 
                      value={signupConfirm}
                      onChange={(e) => setSignupConfirm(e.target.value)}
                    />
                  </div>

                  <label className="form-consent">
                    <input 
                      type="checkbox" 
                      checked={signupConsent}
                      onChange={(e) => setSignupConsent(e.target.checked)}
                    />
                    <span>I agree to the <a href="#" style={{ color: 'var(--primary)' }}>Privacy Policy</a> and <a href="#" style={{ color: 'var(--primary)' }}>Terms of Use</a></span>
                  </label>

                  <button 
                    className="btn btn-primary" 
                    onClick={() => {
                      if (!signupName.trim() || !signupPhone.trim() || !signupEmail.trim() || !signupPassword.trim() || !signupConfirm.trim()) {
                        showToast('Please fill out all fields!', 'danger')
                        return
                      }
                      if (signupPassword !== signupConfirm) {
                        showToast('Passwords do not match!', 'danger')
                        return
                      }
                      if (!signupConsent) {
                        showToast('Please agree to the Terms of Use & Privacy Policy!', 'danger')
                        return
                      }
                      setUser(prev => ({
                        ...prev,
                        name: signupName.trim(),
                        phone: signupPhone.trim(),
                        email: signupEmail.trim()
                      }))
                      setRegisteredPassword(signupPassword.trim())
                      showToast('Account setup initiated')
                      navigateTo('permissions')
                    }}
                  >
                    Sign Up
                  </button>

                  <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Already have an account?{' '}
                    <a 
                      href="#" 
                      style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none' }}
                      onClick={(e) => { e.preventDefault(); navigateTo('login') }}
                    >
                      Log In
                    </a>
                  </p>
                </div>
              )}

              {/* 4. Permission Setup Screen */}
              {currentScreen === 'permissions' && (
                <div className="form-screen" style={{ gap: '14px' }}>
                  <div className="form-header">
                    <h2>App Permissions</h2>
                    <p style={{ fontSize: '0.85rem' }}>Enable safety sensors to run Alertify monitoring.</p>
                  </div>

                  <div className="permission-card">
                    <div className="permission-info">
                      <div className="permission-title">
                        <MapPin size={16} style={{ color: 'var(--primary)' }} />
                        <span>Location tracking</span>
                      </div>
                      <div className="permission-desc">Used for live tracking, safe routes, and emergency coordinates.</div>
                    </div>
                    <button 
                      className={`btn-grant ${permissions.location ? 'granted' : ''}`}
                      onClick={() => setPermissions(p => ({ ...p, location: true }))}
                    >
                      {permissions.location ? 'Granted' : 'Allow'}
                    </button>
                  </div>

                  <div className="permission-card">
                    <div className="permission-info">
                      <div className="permission-title">
                        <Bell size={16} style={{ color: 'var(--primary)' }} />
                        <span>Critical Notifications</span>
                      </div>
                      <div className="permission-desc">Used for check-in alarms and emergency alerts.</div>
                    </div>
                    <button 
                      className={`btn-grant ${permissions.notifications ? 'granted' : ''}`}
                      onClick={() => setPermissions(p => ({ ...p, notifications: true }))}
                    >
                      {permissions.notifications ? 'Granted' : 'Allow'}
                    </button>
                  </div>

                  <div className="permission-card">
                    <div className="permission-info">
                      <div className="permission-title">
                        <Mic size={16} style={{ color: 'var(--primary)' }} />
                        <span>Microphone Record</span>
                      </div>
                      <div className="permission-desc">Allows voice-activated SOS and ambient audio recording.</div>
                    </div>
                    <button 
                      className={`btn-grant ${permissions.microphone ? 'granted' : ''}`}
                      onClick={() => setPermissions(p => ({ ...p, microphone: true }))}
                    >
                      {permissions.microphone ? 'Granted' : 'Allow'}
                    </button>
                  </div>

                  <div className="permission-card">
                    <div className="permission-info">
                      <div className="permission-title">
                        <Activity size={16} style={{ color: 'var(--primary)' }} />
                        <span>Motion & Accelerometer</span>
                      </div>
                      <div className="permission-desc">Utilized to detect heavy falls and vehicle accidents.</div>
                    </div>
                    <button 
                      className={`btn-grant ${permissions.motion ? 'granted' : ''}`}
                      onClick={() => setPermissions(p => ({ ...p, motion: true }))}
                    >
                      {permissions.motion ? 'Granted' : 'Allow'}
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => {
                        showToast('Monitoring active with standard sensors', 'warning')
                        navigateTo('home')
                      }}
                    >
                      Set Up Later
                    </button>
                    <button 
                      className="btn btn-primary"
                      onClick={() => {
                        showToast('All permissions granted!')
                        navigateTo('home')
                      }}
                    >
                      Continue
                    </button>
                  </div>
                </div>
              )}

              {/* 5. Home / Dashboard Screen */}
              {currentScreen === 'home' && (
                <>
                  {/* User Profile Info - Good afternoon Sarah */}
                  <div className="home-header">
                    <div className="home-greet">
                      <h4>Good afternoon</h4>
                      <h3>{user.name ? user.name.split(/\s+/)[0] : 'User'}</h3>
                    </div>
                    <div className="avatar-circle">
                      {getUserInitials(user.name)}
                    </div>
                  </div>

                  {/* Red SOS Button - Tap for Emergency */}
                  <div className="home-sos-circle-wrapper">
                    <button className="home-sos-circle" onClick={triggerSOS}>
                      <h2>SOS</h2>
                      <p>Tap for Emergency</p>
                    </button>
                  </div>

                  {/* Risk Level & Check-in Row (Two columns) */}
                  <div className="home-split-row">
                    <div className="split-card" style={{ cursor: 'pointer' }} onClick={() => navigateTo('risk_details')}>
                      <div className="split-card-header">
                        <span style={{ color: 'var(--primary)', fontSize: '1rem' }}>●</span>
                        <span>Risk Level</span>
                      </div>
                      <div className="split-card-val">Low</div>
                    </div>

                    <div className="split-card" style={{ cursor: 'pointer' }} onClick={() => navigateTo('checkin')}>
                      <div className="split-card-header">
                        <CheckCircle size={14} style={{ color: 'var(--primary)' }} />
                        <span>Check-in</span>
                      </div>
                      <div className="split-card-val">Active</div>
                    </div>
                  </div>

                  {/* Current Location card */}
                  <div className="card">
                    <div className="card-title">
                      <MapPin size={16} style={{ color: 'var(--primary)' }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <span>Current Location</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '700' }}>Live</span>
                      </div>
                    </div>
                    <div>
                      <strong style={{ fontSize: '0.95rem' }}>{user.location}</strong>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>{user.locationDetail}</p>
                    </div>
                  </div>

                  {/* Quick Actions Grid */}
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 800, marginBottom: '10px' }}>
                      Quick Actions
                    </h3>
                    <div className="quick-actions-grid">
                      <div className="action-card contacts" onClick={() => navigateTo('contacts')}>
                        <div className="action-icon">
                          <User size={18} />
                        </div>
                        <h4>Contacts</h4>
                      </div>

                      <div className="action-card fake-call" onClick={() => navigateTo('fake_call')}>
                        <div className="action-icon">
                          <Phone size={18} />
                        </div>
                        <h4>Fake Call</h4>
                      </div>

                      <div className="action-card safe-route" onClick={() => navigateTo('safe_route')}>
                        <div className="action-icon">
                          <Map size={18} />
                        </div>
                        <h4>Safe Route</h4>
                      </div>

                      <div className="action-card live-track" onClick={() => navigateTo('live_tracking')}>
                        <div className="action-icon">
                          <Compass size={18} />
                        </div>
                        <h4>Live Track</h4>
                      </div>
                    </div>
                  </div>

                  {/* Recent Alerts List */}
                  <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>Recent Alerts</span>
                      <a href="#" style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: '700' }} onClick={(e) => { e.preventDefault(); navigateTo('incident_history') }}>View All</a>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
                        <span>Check-in Confirmed</span>
                        <span style={{ color: 'var(--text-muted)' }}>18:30</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Safe Navigation Started</span>
                        <span style={{ color: 'var(--text-muted)' }}>17:15</span>
                      </div>
                    </div>
                  </div>

                  {/* Presenter Tools shortcut */}
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => navigateTo('alerts_demo')}
                    style={{ fontSize: '0.85rem', gap: '6px', padding: '10px' }}
                  >
                    <AlertTriangle size={14} style={{ color: 'var(--warning)' }} />
                    <span>Presenter Sensor Alerts Demo</span>
                  </button>
                </>
              )}

              {/* 6. SOS Activation Screen */}
              {currentScreen === 'sos_active' && (
                <div className="sos-active-view">
                  {/* Emergency Mode Header Bar */}
                  <div className="sos-active-header-bar">
                    <div className="sos-active-indicator">
                      <span></span>
                      <span>Emergency Mode Active</span>
                    </div>
                    <div className="sos-active-timer-badge">
                      {formatSosTimer(sosTime)}
                    </div>
                  </div>

                  {/* Huge Red SOS Square Card */}
                  <div className="sos-active-square-card-wrapper">
                    <div className="sos-active-square-card" onClick={handleSosCardTap}>
                      <h1>SOS</h1>
                      <div className="sos-active-pill">SOS Activated</div>
                      <div className="sos-active-cancel-text">Tap 3 Times to Cancel</div>
                    </div>
                  </div>

                  {/* Emergency Contacts card with badges */}
                  <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.9rem' }}>Emergency Contacts</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '700' }}>Notified</span>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
                      <div className="contact-avatar-badge-list">
                        <div className="contact-avatar-circle" style={{ background: '#0e7490', zIndex: 3 }}>JD</div>
                        <div className="contact-avatar-circle" style={{ background: '#6366f1', zIndex: 2 }}>MS</div>
                        <div className="contact-avatar-circle" style={{ background: '#ec4899', zIndex: 1 }}>RA</div>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-main)', fontWeight: '600' }}>
                        John Doe, Maria Smith, Robert Anderson
                      </span>
                    </div>
                  </div>

                  {/* Live location sharing */}
                  <div className="card">
                    <div className="card-title">
                      <MapPin size={16} style={{ color: 'var(--primary)' }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <span>Live Location Sharing</span>
                        <span style={{ fontSize: '0.75rem', color: '#15803d', fontWeight: '700' }}>● Active</span>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                      {user.location}
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto' }}>
                    <button className="btn btn-secondary" onClick={() => showToast('Live incident link copied!')}>
                      <Share2 size={16} />
                      Share Status Link
                    </button>
                    <button className="btn btn-primary" style={{ background: '#0ea5e9' }} onClick={() => setActiveModal('call_services')}>
                      <Phone size={16} />
                      Call Emergency dispatch
                    </button>
                  </div>
                </div>
              )}

              {/* 7. Silent Emergency Call Screen */}
              {currentScreen === 'silent_sos' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
                  <div className="silent-sos-queue-card">
                    <strong style={{ fontSize: '1rem', display: 'block', color: 'var(--text-main)' }}>
                      Emergency call queueing (silent)
                    </strong>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                      A quiet alert will be sent to emergency services and trusted contacts
                    </p>
                  </div>

                  <div className="silent-sos-confirm-window">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <strong style={{ fontSize: '0.85rem' }}>Confirmation window</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cancel within 3s to abort</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="silent-sos-confirm-timer">{silentSOSCountdown}s</div>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '8px 12px', fontSize: '0.8rem', width: 'auto' }}
                        onClick={() => {
                          showToast('Silent call cancelled.')
                          navigateTo('home')
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>

                  {/* Location sharing card with map */}
                  <div className="card">
                    <strong style={{ fontSize: '0.85rem' }}>Location sharing</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '-4px' }}>
                      Sharing to selected contacts • Last update 8s ago
                    </span>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginTop: '6px' }}>
                      <div style={{ width: '60px', height: '45px', background: '#e2e8f0', borderRadius: '4px', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ width: '8px', height: '8px', background: 'var(--emergency)', borderRadius: '50%', position: 'absolute', top: '40%', left: '50%' }}></div>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Precision: High • <br />Accuracy 12 m
                      </div>
                    </div>
                  </div>

                  {/* Recipients */}
                  <div className="card">
                    <strong style={{ fontSize: '0.85rem', marginBottom: '4px' }}>Recipients</strong>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {SILENT_RECIPIENTS.map(rec => (
                        <div key={rec.id} className="silent-sos-recipient-item">
                          <img src={rec.avatar} alt={rec.name} className="silent-sos-recipient-avatar" />
                          <div className="silent-sos-recipient-info">
                            <strong style={{ fontSize: '0.8rem' }}>{rec.name}</strong>
                            <span className="silent-sos-recipient-tag">{rec.relation} • {rec.fallback}</span>
                          </div>
                          <span className="silent-sos-channel-badge">{rec.channel}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button 
                    className="btn btn-primary" 
                    style={{ background: '#f97316', marginTop: 'auto' }}
                    onClick={() => {
                      showToast('Silent activation aborted.')
                      navigateTo('home')
                    }}
                  >
                    Abort Activation
                  </button>
                </div>
              )}

              {/* 8. Live Tracking Screen */}
              {currentScreen === 'live_tracking' && (
                <>
                  <div className="form-header">
                    <h2>Live Tracking</h2>
                    <p style={{ fontSize: '0.85rem' }}>Your location is being shared in real time</p>
                  </div>

                  {/* Grid map with floating user initials badges */}
                  <div className="map-container">
                    <div className="map-grid-line"></div>
                    <div className="map-circle-radar" style={{ width: '120px', height: '120px' }}></div>
                    <div className="map-circle-radar" style={{ width: '180px', height: '180px' }}></div>
                    <div className="map-pin-pulse"></div>

                    {/* Contact badges on map */}
                    <div className="map-contact-badge" style={{ top: '30px', right: '60px' }}>
                      <span></span>
                      SM
                    </div>
                    <div className="map-contact-badge" style={{ bottom: '40px', left: '70px' }}>
                      <span></span>
                      JD
                    </div>
                    <div className="map-contact-badge" style={{ bottom: '80px', right: '40px' }}>
                      <span></span>
                      ER
                    </div>
                  </div>

                  {/* Tracking Status Card */}
                  <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Status</span>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--primary)' }}>Active</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Elapsed Time</span>
                      <strong style={{ fontSize: '0.85rem' }}>00:08:24</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Location Accuracy</span>
                      <strong style={{ fontSize: '0.85rem' }}>High (±5m)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Battery Mode</span>
                      <strong style={{ fontSize: '0.85rem' }}>Optimized</strong>
                    </div>
                  </div>

                  {/* Shared with */}
                  <div className="card">
                    <strong style={{ fontSize: '0.85rem', marginBottom: '4px' }}>Shared With</strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {contacts.map(c => (
                        <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                          <span>{c.name} ({c.relation})</span>
                          <span style={{ color: 'var(--text-muted)' }}>{c.primary ? 'Primary Contact' : 'Emergency Contact'}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button className="btn btn-primary" onClick={() => { showToast('Sharing ended.'); navigateTo('home') }}>
                      Stop Sharing
                    </button>
                    <button className="btn btn-secondary" onClick={() => showToast('Medical details sent.')}>
                      View Emergency Details
                    </button>
                  </div>
                </>
              )}

              {/* 9. Check-in Monitoring Screen */}
              {currentScreen === 'checkin' && (
                <>
                  <div className="form-header">
                    <h2>Check-in Monitoring</h2>
                    <p style={{ fontSize: '0.85rem' }}>Stay accountable with scheduled safety check-ins</p>
                  </div>

                  {/* Card 1: Next Check-in */}
                  <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>Next Check-in</span>
                      <span className="status-badge active">Active</span>
                    </div>
                    <strong style={{ fontSize: '1.25rem' }}>{checkinTime}</strong>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '-4px' }}>
                      You'll receive a notification to confirm you're safe
                    </p>
                  </div>

                  {/* Card 2: Time Remaining */}
                  <div className="card">
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>Time Remaining</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.5rem', fontWeight: '800' }}>
                      <Clock size={20} style={{ color: 'var(--primary)' }} />
                      <span>{formatCheckinTime(checkinRemaining)}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button 
                      className="btn btn-primary"
                      onClick={() => {
                        setCheckinStatus('Confirmed')
                        showToast('Check-in safety logged.')
                      }}
                    >
                      <Check size={18} />
                      I'm Safe
                    </button>
                    <button className="btn btn-secondary" onClick={() => setActiveModal('reschedule_checkin')}>
                      Reschedule
                    </button>
                  </div>

                  {/* If Missed Card */}
                  <div className="card" style={{ background: '#fffbeb', borderColor: '#fde68a', color: '#b45309' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                      <AlertTriangle size={16} style={{ marginTop: '2px' }} />
                      <div>
                        <strong>If Missed</strong>
                        <p style={{ fontSize: '0.75rem', marginTop: '4px', lineHeight: '1.4', color: '#92400e' }}>
                          Your emergency contacts will be notified if you don't respond within 15 minutes of the scheduled time.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Optional Note */}
                  <div className="card">
                    <strong>Optional Note</strong>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="Add a note for this check-in..."
                      value={checkinNote}
                      onChange={(e) => setCheckinNote(e.target.value)}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--primary)' }}>
                      <MapPin size={12} />
                      <span>Current location attached</span>
                    </div>
                  </div>
                </>
              )}

              {/* 10. Safe Route Screen */}
              {currentScreen === 'safe_route' && (
                <>
                  <div className="form-header">
                    <h2>Safe Route</h2>
                    <p style={{ fontSize: '0.85rem' }}>Recommended route based on safer nearby areas</p>
                  </div>

                  <div className="card">
                    <div className="input-group">
                      <label className="input-label">Current Location</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px' }}>
                        <span style={{ width: '12px', height: '12px', background: 'var(--primary)', borderRadius: '50%' }}></span>
                        <span style={{ fontSize: '0.85rem' }}>Current Location</span>
                      </div>
                    </div>

                    <div className="input-group">
                      <label className="input-label">Destination</label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input 
                          type="text" 
                          className="input-field" 
                          placeholder="Enter destination..."
                          value={routeDestination}
                          onChange={(e) => setRouteDestination(e.target.value)}
                        />
                        <button 
                          className="btn btn-primary" 
                          style={{ width: 'auto', padding: '10px 14px' }}
                          onClick={() => setRouteGenerated(true)}
                        >
                          Go
                        </button>
                      </div>
                    </div>
                  </div>

                  {routeGenerated && (
                    <>
                      <div className="map-container">
                        <div className="map-grid-line"></div>
                        {/* Safe path drawn on map */}
                        <div style={{ 
                          position: 'absolute', 
                          top: '30%', 
                          left: '20%', 
                          width: '60%', 
                          height: '40%', 
                          borderBottom: '4px solid var(--primary)', 
                          borderLeft: '4px solid var(--primary)', 
                          borderRadius: '12px' 
                        }}></div>
                        <div style={{ position: 'absolute', bottom: '24%', left: '16%', width: '8px', height: '8px', background: 'var(--primary)', borderRadius: '50%' }}></div>
                        <div style={{ position: 'absolute', top: '24%', right: '16%', width: '8px', height: '8px', background: 'var(--emergency)', borderRadius: '50%' }}></div>
                        <div className="map-contact-badge" style={{ top: '15px', right: '40px' }}>Safe Route</div>
                      </div>

                      {/* Recommended route details card */}
                      <div className="card" style={{ borderColor: 'var(--primary-light)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: '0.95rem' }}>Recommended Route</strong>
                          <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '0.725rem', padding: '4px 10px', borderRadius: '20px', fontWeight: '700' }}>Safest</span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '6px', fontSize: '0.8rem' }}>
                          <div>
                            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Time</span>
                            <strong>18 min</strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Distance</span>
                            <strong>4.2 mi</strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Safety</span>
                            <strong style={{ color: 'var(--primary)' }}>High</strong>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <button 
                          className="btn btn-primary"
                          onClick={() => {
                            setRouteNavigating(true)
                            showToast('Safe navigation active.')
                          }}
                        >
                          <Navigation size={16} />
                          Start Safe Navigation
                        </button>
                        <button className="btn btn-secondary" onClick={() => showToast('Route shared.')}>
                          <Share2 size={16} />
                          Share Route
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* 11. Trusted Contacts Screen */}
              {currentScreen === 'contacts' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Manage the people who will be notified in emergencies
                    </p>
                    <button 
                      className="btn btn-primary" 
                      style={{ width: 'auto', padding: '6px 12px', fontSize: '0.75rem', borderRadius: '12px' }}
                      onClick={() => {
                        setSelectedContact({ name: '', relation: '', phone: '', primary: false })
                        setContactModalMode('add')
                      }}
                    >
                      <Plus size={12} />
                      Add Contact
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {contacts.map(c => (
                      <div key={c.id} className={`contact-item ${c.primary ? 'primary-contact' : ''}`}>
                        <div className="contact-header">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ 
                              width: '36px', 
                              height: '36px', 
                              borderRadius: '50%', 
                              background: c.primary ? 'var(--primary-light)' : '#f1f5f9', 
                              color: c.primary ? 'var(--primary)' : '#475569', 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'center', 
                              fontWeight: '700', 
                              fontSize: '0.8rem' 
                            }}>
                              {c.badge}
                            </div>
                            <div>
                              <span className="contact-name">{c.name}</span>
                              <span style={{ fontSize: '0.7rem', display: 'block', color: 'var(--text-muted)', marginTop: '2px' }}>
                                {c.relation} {c.primary && '• Primary'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="contact-info-row" style={{ marginTop: '4px' }}>
                          <Phone size={12} />
                          <span>{c.phone}</span>
                        </div>

                        <div className="contact-actions">
                          <button 
                            className="contact-action-btn"
                            onClick={() => {
                              setSelectedContact(c)
                              setContactModalMode('edit')
                            }}
                          >
                            <Edit2 size={10} />
                            Edit
                          </button>
                          <button 
                            className="contact-action-btn danger"
                            onClick={() => {
                              setSelectedContact(c)
                              setActiveModal('confirm_delete_contact')
                            }}
                          >
                            <Trash2 size={10} />
                            Remove
                          </button>
                          {!c.primary && (
                            <button 
                              className="contact-action-btn primary-action" 
                              style={{ marginLeft: 'auto' }}
                              onClick={() => handleSetPrimary(c.id)}
                            >
                              Set Primary
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* 12. Settings / Profile Screen */}
              {currentScreen === 'settings' && !settingsSubPage && (
                <>
                  {/* User Profile Card (Sarah Parker) */}
                  <div className="settings-profile-header">
                    <div className="settings-avatar-wrapper">
                      <div className="settings-avatar-circle">{getUserInitials(user.name)}</div>
                      <div className="settings-avatar-edit-icon" onClick={() => showToast('Avatar edit is mock.')}>
                        <Edit2 size={12} />
                      </div>
                    </div>
                    <strong style={{ fontSize: '1.2rem' }}>{user.name}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.email}</span>
                  </div>

                  {/* Profile Details Card */}
                  <div className="card">
                    <strong style={{ fontSize: '0.85rem' }}>Profile details</strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                      <div>
                        <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Full Name</span>
                        <strong>{user.name}</strong>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Phone Number</span>
                        <strong>{user.phone}</strong>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Email</span>
                        <strong>{user.email}</strong>
                      </div>
                    </div>
                    <button className="btn btn-secondary" style={{ padding: '8px', fontSize: '0.8rem' }} onClick={() => showToast('Profile editing is mock.')}>
                      Edit Profile
                    </button>
                  </div>

                  {/* Safety Settings Card */}
                  <div className="card">
                    <strong style={{ fontSize: '0.85rem' }}>Safety Settings</strong>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <div className="toggle-row">
                        <div className="toggle-info">
                          <span className="toggle-title">Live Location Sharing</span>
                          <span className="toggle-desc">Share your location with contacts</span>
                        </div>
                        <label className="switch">
                          <input 
                            type="checkbox" 
                            checked={settings.locationSharing}
                            onChange={() => setSettings(s => ({ ...s, locationSharing: !s.locationSharing }))}
                          />
                          <span className="slider"></span>
                        </label>
                      </div>

                      <div className="toggle-row">
                        <div className="toggle-info">
                          <span className="toggle-title">Check-in Reminders</span>
                          <span className="toggle-desc">Regular safety check-ins</span>
                        </div>
                        <label className="switch">
                          <input 
                            type="checkbox" 
                            checked={settings.checkinReminders}
                            onChange={() => setSettings(s => ({ ...s, checkinReminders: !s.checkinReminders }))}
                          />
                          <span className="slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Navigation settings links */}
                  <div className="settings-menu-group">
                    <div className="settings-menu-item" onClick={() => setSettingsSubPage('hidden_trigger')}>
                      <span>Hidden Emergency Trigger</span>
                      <div className="settings-menu-item-val">
                        <span>Configured</span>
                        <ChevronRight size={16} />
                      </div>
                    </div>

                    <div className="settings-menu-item" onClick={() => navigateTo('permissions')}>
                      <span>Sensor Permissions</span>
                      <div className="settings-menu-item-val">
                        <span>Manage</span>
                        <ChevronRight size={16} />
                      </div>
                    </div>

                    <div className="settings-menu-item" onClick={() => navigateTo('evidence')}>
                      <span>Auto Evidence Settings</span>
                      <div className="settings-menu-item-val">
                        <span>Active</span>
                        <ChevronRight size={16} />
                      </div>
                    </div>

                    <div className="settings-menu-item" onClick={() => navigateTo('silent_sos')}>
                      <span>Silent SOS Demo</span>
                      <div className="settings-menu-item-val" style={{ color: 'var(--emergency)' }}>
                        <span>Open</span>
                        <ChevronRight size={16} />
                      </div>
                    </div>
                  </div>

                  {/* Preferences Group */}
                  <div className="settings-menu-group">
                    <div className="settings-menu-item">
                      <span>Notifications</span>
                      <div className="settings-menu-item-val">
                        <span>Enabled</span>
                        <ChevronRight size={16} />
                      </div>
                    </div>
                    <div className="settings-menu-item">
                      <span>Language</span>
                      <div className="settings-menu-item-val">
                        <span>English</span>
                        <ChevronRight size={16} />
                      </div>
                    </div>
                    <div className="settings-menu-item">
                      <span>Appearance</span>
                      <div className="settings-menu-item-val">
                        <span>Light</span>
                        <ChevronRight size={16} />
                      </div>
                    </div>
                  </div>

                  {/* Log Out button */}
                  <button 
                    className="btn btn-secondary" 
                    style={{ color: 'var(--emergency)', borderColor: 'rgba(225,29,72,0.1)' }}
                    onClick={() => {
                      showToast('Logged out successfully.')
                      navigateTo('welcome')
                    }}
                  >
                    Log Out
                  </button>
                </>
              )}

              {/* 12b. Hidden Emergency Trigger Submenu */}
              {currentScreen === 'settings' && settingsSubPage === 'hidden_trigger' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="form-header">
                    <h2>Hidden Emergency Trigger</h2>
                    <p style={{ fontSize: '0.85rem' }}>Choose a discreet shortcut to activate emergency mode</p>
                  </div>

                  {/* Enable Switch Card */}
                  <div className="card">
                    <div className="toggle-row" style={{ border: 'none', padding: '0' }}>
                      <div className="toggle-info">
                        <span className="toggle-title">Enable Hidden Emergency Trigger</span>
                        <span className="toggle-desc">Activate emergency mode using a hardware button combination</span>
                      </div>
                      <label className="switch">
                        <input 
                          type="checkbox" 
                          checked={settings.hiddenTrigger}
                          onChange={() => setSettings(s => ({ ...s, hiddenTrigger: !s.hiddenTrigger }))}
                        />
                        <span className="slider"></span>
                      </label>
                    </div>
                  </div>

                  {/* Trigger Methods List */}
                  {settings.hiddenTrigger && (
                    <div className="card">
                      <strong style={{ fontSize: '0.85rem' }}>Trigger Method</strong>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {[
                          'Press Volume Up + Volume Down twice',
                          'Press Power Button 3 times',
                          'Press Power Button 5 times'
                        ].map(method => (
                          <div 
                            key={method} 
                            className="toggle-row" 
                            style={{ 
                              cursor: 'pointer', 
                              borderBottom: '1px solid #f1f5f9', 
                              padding: '12px 0',
                              background: settings.triggerMethod === method ? 'var(--primary-light)' : 'transparent',
                              borderRadius: '8px',
                              paddingLeft: '10px',
                              paddingRight: '10px'
                            }}
                            onClick={() => setSettings(s => ({ ...s, triggerMethod: method }))}
                          >
                            <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>{method}</span>
                            {settings.triggerMethod === method && <Check size={16} style={{ color: 'var(--primary)' }} />}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Behavior Switch Card */}
                  <div className="card">
                    <strong style={{ fontSize: '0.85rem' }}>Behavior</strong>
                    
                    <div className="toggle-row">
                      <div className="toggle-info">
                        <span className="toggle-title">Activate Silent Emergency Call</span>
                        <span className="toggle-desc">Start a discreet call to emergency services</span>
                      </div>
                      <label className="switch">
                        <input 
                          type="checkbox" 
                          checked={settings.silentCall}
                          onChange={() => setSettings(s => ({ ...s, silentCall: !s.silentCall }))}
                        />
                        <span className="slider"></span>
                      </label>
                    </div>

                    <div className="toggle-row">
                      <div className="toggle-info">
                        <span className="toggle-title">Share Live Location Automatically</span>
                        <span className="toggle-desc">Broadcast location to trusted contacts</span>
                      </div>
                      <label className="switch">
                        <input 
                          type="checkbox" 
                          checked={settings.autoShareLocation}
                          onChange={() => setSettings(s => ({ ...s, autoShareLocation: !s.autoShareLocation }))}
                        />
                        <span className="slider"></span>
                      </label>
                    </div>

                    <div className="toggle-row">
                      <div className="toggle-info">
                        <span className="toggle-title">Notify Trusted Contacts Immediately</span>
                        <span className="toggle-desc">Send alert to all emergency contacts</span>
                      </div>
                      <label className="switch">
                        <input 
                          type="checkbox" 
                          checked={settings.notifyImmediately}
                          onChange={() => setSettings(s => ({ ...s, notifyImmediately: !s.notifyImmediately }))}
                        />
                        <span className="slider"></span>
                      </label>
                    </div>
                  </div>

                  <button className="btn btn-primary" onClick={goBack}>
                    Save Changes
                  </button>
                </div>
              )}

              {/* 13. Auto Evidence Mode Screen */}
              {currentScreen === 'evidence' && (
                <>
                  <div className="form-header">
                    <h2>Auto Evidence Mode</h2>
                    <p style={{ fontSize: '0.85rem' }}>Recording and securely storing evidence</p>
                  </div>

                  {evidenceRecording && (
                    <div className="green-alert-header">
                      <div className="green-alert-icon">
                        <Mic size={18} style={{ animation: 'pulse-dot 1s infinite' }} />
                      </div>
                      <div className="green-alert-info">
                        <h3>Emergency Mode Active</h3>
                        <p>All evidence is being recorded</p>
                      </div>
                    </div>
                  )}

                  {/* Recording Status */}
                  <div className="card">
                    <strong style={{ fontSize: '0.85rem' }}>Recording Status</strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#e6f7f5', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Compass size={16} />
                          </div>
                          <div>
                            <strong style={{ fontSize: '0.85rem', display: 'block' }}>Video Recording</strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>1080p quality</span>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: '700', color: evidenceRecording ? 'var(--emergency)' : 'var(--text-muted)' }}>
                          {evidenceRecording ? '● Active' : 'Offline'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#e6f7f5', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Mic size={16} />
                          </div>
                          <div>
                            <strong style={{ fontSize: '0.85rem', display: 'block' }}>Audio Recording</strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>High quality</span>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: '700', color: evidenceRecording ? 'var(--emergency)' : 'var(--text-muted)' }}>
                          {evidenceRecording ? '● Active' : 'Offline'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Recording Time */}
                  <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>Recording Time</span>
                      <Clock size={16} style={{ color: 'var(--primary)' }} />
                    </div>
                    <strong style={{ fontSize: '1.5rem' }}>{formatCheckinTime(evidenceTime)}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Started at 8:45:23 PM</span>
                  </div>

                  {/* Location Tagged */}
                  <div className="card">
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#e6f7f5', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <MapPin size={16} />
                      </div>
                      <div>
                        <strong style={{ fontSize: '0.85rem', display: 'block' }}>Location Tagged</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>123 Main St, City, State</span>
                      </div>
                    </div>
                  </div>

                  {/* Secure Upload */}
                  <div className="card">
                    <div style={{ display: 'flex', justify: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                      <span>Secure Upload</span>
                      <strong>{evidenceUploadProgress}%</strong>
                    </div>
                    <div className="risk-meter">
                      <div className="risk-meter-fill risk-level-low" style={{ width: `${evidenceUploadProgress}%` }}></div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <Lock size={12} />
                      <span>End-to-End Encrypted: Evidence is secure and verified</span>
                    </div>
                  </div>

                  {evidenceRecording ? (
                    <button 
                      className="btn btn-danger" 
                      style={{ background: '#1e293b' }}
                      onClick={() => {
                        setEvidenceRecording(false)
                        showToast('Evidence recording paused.')
                      }}
                    >
                      Stop Recording
                    </button>
                  ) : (
                    <button 
                      className="btn btn-primary" 
                      onClick={() => {
                        setEvidenceRecording(true)
                        setEvidenceTime(0)
                        showToast('Recording restarted.')
                      }}
                    >
                      Start Recording
                    </button>
                  )}
                </>
              )}

              {/* 14. Critical Alerts Demo screen */}
              {currentScreen === 'alerts_demo' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div className="form-header">
                    <h2>Critical Alerts Demo</h2>
                    <p style={{ fontSize: '0.8rem' }}>Trigger individual sensor pop-ups inside the mock application view.</p>
                  </div>

                  <div className="card">
                    <h4 style={{ fontSize: '0.85rem', fontWeight: '700' }}>Sensor Anomaly Alerts</h4>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
                      <button className="btn btn-danger" onClick={handleSimulateFall}>
                        🚨 Simulate Possible Fall
                      </button>
                      <button className="btn btn-danger" onClick={handleSimulateAccident}>
                        🚗 Simulate Vehicle Crash
                      </button>
                      <button className="btn btn-danger" onClick={handleSimulateHeartRate}>
                        ❤️ Heart Anomaly Spike
                      </button>
                    </div>
                  </div>

                  <div className="card">
                    <h4 style={{ fontSize: '0.85rem', fontWeight: '700' }}>App State Disconnects</h4>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
                      <button className="btn btn-secondary" onClick={handleSimulateBattery}>
                        🔋 Trigger Battery Alarm (12%)
                      </button>
                      <button className="btn btn-secondary" onClick={handleSimulateOffline}>
                        🌐 {user.offline ? 'Reconnect Network' : 'Disconnect Network (Offline SMS)'}
                      </button>
                    </div>
                  </div>

                  <button className="btn btn-primary" onClick={goBack}>
                    Return to Dashboard
                  </button>
                </div>
              )}

              {/* 15. Fake Call Screen UI */}
              {currentScreen === 'fake_call' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  
                  {/* Incoming Caller Settings Form */}
                  <div className="card">
                    <div className="card-title">
                      <Phone size={16} />
                      <span>Configure Simulated Caller</span>
                    </div>

                    <div className="input-group">
                      <label className="input-label">Caller Name</label>
                      <input 
                        type="text" 
                        className="input-field" 
                        value={fakeCallerName}
                        onChange={(e) => setFakeCallerName(e.target.value)}
                      />
                    </div>

                    <div className="input-group">
                      <label className="input-label">Phone Number</label>
                      <input 
                        type="tel" 
                        className="input-field" 
                        value={fakeCallerPhone}
                        onChange={(e) => setFakeCallerPhone(e.target.value)}
                      />
                    </div>

                    <div className="input-group">
                      <label className="input-label">Delay (seconds)</label>
                      <select 
                        className="input-field"
                        value={fakeCallDelay}
                        onChange={(e) => setFakeCallDelay(Number(e.target.value))}
                      >
                        <option value={5}>5 seconds</option>
                        <option value={10}>10 seconds</option>
                        <option value={30}>30 seconds</option>
                      </select>
                    </div>

                    <div className="input-group">
                      <label className="input-label">Simulation Scenario</label>
                      <select 
                        className="input-field"
                        value={fakeCallScenario}
                        onChange={(e) => setFakeCallScenario(e.target.value)}
                      >
                        <option value="Exit unsafe conversation">Exit unsafe conversation</option>
                        <option value="Walking alone decoy">Walking alone decoy</option>
                        <option value="Awkward meeting override">Awkward meeting override</option>
                      </select>
                    </div>
                  </div>

                  <button className="btn btn-primary" onClick={handleSimulateFakeCall}>
                    Schedule Fake Call Now
                  </button>

                  {fakeCallState === 'simulating' && (
                    <div className="card" style={{ background: '#f0fdf4', textAlign: 'center', padding: '16px' }}>
                      <Clock size={24} style={{ color: 'var(--primary)', margin: '0 auto 8px auto', animation: 'spin 2s linear infinite' }} />
                      <strong style={{ fontSize: '0.9rem', color: 'var(--primary-dark)' }}>Simulating call in {fakeCallCountdown} seconds...</strong>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        You can stay on this page or navigate around. The incoming phone interface will take over when ready.
                      </p>
                      <button 
                        className="btn btn-danger" 
                        style={{ marginTop: '10px', padding: '6px' }}
                        onClick={() => {
                          setFakeCallState('idle')
                          showToast('Fake call simulation cancelled.', 'info')
                        }}
                      >
                        Cancel simulation
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <button 
                      className="btn btn-secondary"
                      onClick={() => {
                        setFakeCallState('incoming')
                        setIslandMessage('Incoming Fake Call...')
                      }}
                    >
                      Instant Call
                    </button>
                    <button 
                      className="btn btn-secondary"
                      onClick={() => {
                        setFakeCallState('active')
                        setIslandMessage('Fake Call active')
                      }}
                    >
                      Jump to Call
                    </button>
                  </div>
                </div>
              )}

              {/* 16. Incident History Screen */}
              {currentScreen === 'incident_history' && (
                <>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Review local logs generated by safety anomalies.
                  </p>

                  <div className="timeline" style={{ paddingLeft: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {incidents.map(inc => (
                      <div 
                        key={inc.id} 
                        className="card"
                        style={{ borderLeft: inc.type.includes('SOS') ? '4px solid var(--emergency)' : '4px solid var(--primary)' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <strong style={{ fontSize: '0.95rem' }}>{inc.type}</strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inc.time}</span>
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>Location: {inc.location}</p>
                        <button 
                          className="btn btn-secondary" 
                          style={{ width: 'auto', padding: '6px 12px', fontSize: '0.75rem', borderRadius: '8px', alignSelf: 'flex-end', marginTop: '6px' }}
                          onClick={() => {
                            setSelectedIncident(inc)
                            setActiveModal('incident_detail')
                          }}
                        >
                          View Details
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* 17. Risk Details Screen */}
              {currentScreen === 'risk_details' && (
                <>
                  <div className="card" style={{ textAlign: 'center', padding: '20px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Proximity safety score</span>
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', margin: '4px 0' }}>
                      18 / 100
                    </h2>
                    <strong>Risk Level: Low</strong>
                    <div className="risk-meter" style={{ marginTop: '12px' }}>
                      <div className="risk-meter-fill risk-level-low" style={{ width: '18%' }}></div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-title">
                      <AlertTriangle size={16} style={{ color: 'var(--primary)' }} />
                      <span>Weighted Risk Factors</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Current Area Crime Density</span>
                        <strong>Low (12%)</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Time of Day (Night Modifier)</span>
                        <strong>None (0%)</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Connectivity Loss Modifier</span>
                        <strong>Low (0%)</strong>
                      </div>
                    </div>
                  </div>

                  <div className="card" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: 'var(--primary-dark)' }}>
                    <strong>Alertify Recommendation:</strong>
                    <p style={{ fontSize: '0.75rem', lineHeight: '1.4', marginTop: '4px' }}>
                      Current area is secure. Fall detection sensors and voice trigger remain active.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-secondary" onClick={() => navigateTo('live_tracking')}>
                      Start Tracking
                    </button>
                    <button className="btn btn-primary" onClick={() => navigateTo('safe_route')}>
                      Open Safe Route
                    </button>
                  </div>
                </>
              )}

            </div>

            {/* Simulated Incoming / Active Fake Call View overlay */}
            {(fakeCallState === 'incoming' || fakeCallState === 'active') && (
              <div className="fake-call-screen">
                <div className="fake-call-header">
                  <div className="fake-call-avatar">
                    <User size={48} />
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: '800' }}>
                    {fakeCallerName}
                  </h2>
                  <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                    {fakeCallState === 'incoming' ? 'Simulated incoming call' : 'Fake call active'}
                  </span>
                  {fakeCallState === 'active' && (
                    <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 'bold' }}>
                      {formatCallTime(fakeCallTimer)}
                    </span>
                  )}
                </div>

                {fakeCallState === 'active' && (
                  <div className="fake-call-active-body">
                    <div className="sound-wave">
                      <div className="sound-wave-bar"></div>
                      <div className="sound-wave-bar"></div>
                      <div className="sound-wave-bar"></div>
                      <div className="sound-wave-bar"></div>
                      <div className="sound-wave-bar"></div>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic', maxWidth: '220px' }}>
                      Scenario: "{fakeCallScenario}"
                    </p>
                  </div>
                )}

                <div className="fake-call-actions">
                  <button 
                    className="fake-call-btn"
                    onClick={() => {
                      setFakeCallState('idle')
                      setIslandMessage('Alertify Active')
                      showToast('Fake call declined', 'info')
                    }}
                  >
                    <div className="fake-call-circle decline">
                      <X size={28} />
                    </div>
                    <span>Decline</span>
                  </button>

                  {fakeCallState === 'incoming' && (
                    <button 
                      className="fake-call-btn"
                      onClick={() => {
                        setFakeCallState('active')
                        setIslandMessage('Fake Call Running')
                        showToast('Fake call accepted')
                      }}
                    >
                      <div className="fake-call-circle accept">
                        <Phone size={28} />
                      </div>
                      <span>Accept</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Bottom Nav Bar (Home, Map, Alerts, Contacts, Settings) */}
            {currentScreen !== 'welcome' && 
             currentScreen !== 'login' && 
             currentScreen !== 'signup' && 
             currentScreen !== 'permissions' && 
             currentScreen !== 'sos_active' && 
             fakeCallState !== 'incoming' && 
             fakeCallState !== 'active' && (
              <div className="bottom-nav">
                <button 
                  className={`nav-item ${currentScreen === 'home' || currentScreen === 'risk_details' ? 'active' : ''}`}
                  onClick={() => {
                    setHistory([])
                    setCurrentScreen('home')
                  }}
                >
                  <Shield size={20} />
                  <span>Home</span>
                </button>

                <button 
                  className={`nav-item ${currentScreen === 'safe_route' || currentScreen === 'live_tracking' ? 'active' : ''}`}
                  onClick={() => {
                    setHistory([])
                    setCurrentScreen('safe_route')
                  }}
                >
                  <Map size={20} />
                  <span>Map</span>
                </button>

                <button 
                  className={`nav-item ${currentScreen === 'checkin' ? 'active' : ''}`}
                  onClick={() => {
                    setHistory([])
                    setCurrentScreen('checkin')
                  }}
                >
                  <Bell size={20} />
                  <span>Alerts</span>
                </button>

                <button 
                  className={`nav-item ${currentScreen === 'contacts' ? 'active' : ''}`}
                  onClick={() => {
                    setHistory([])
                    setCurrentScreen('contacts')
                  }}
                >
                  <User size={20} />
                  <span>Contacts</span>
                </button>

                <button 
                  className={`nav-item ${currentScreen === 'settings' || currentScreen === 'alerts_demo' || currentScreen === 'evidence' ? 'active' : ''}`}
                  onClick={() => {
                    setHistory([])
                    setCurrentScreen('settings')
                  }}
                >
                  <Settings size={20} />
                  <span>Settings</span>
                </button>
              </div>
            )}

            {/* App iOS Bottom Indicator bar */}
            <div className="home-indicator"></div>

            {/* App Overlay Modals */}
            
            {/* Modal: Confirm Cancel SOS */}
            {activeModal === 'cancel_sos' && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--emergency)' }}>Cancel SOS Emergency?</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Are you sure you want to terminate the active emergency session? This will alert your contacts that you are safe.
                  </p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-secondary" onClick={() => setActiveModal(null)}>
                      Keep Active
                    </button>
                    <button className="btn btn-danger" onClick={cancelSOS}>
                      Cancel SOS
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal: Call emergency services */}
            {activeModal === 'call_services' && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>Calling Emergency Services...</h3>
                  <p style={{ fontSize: '0.85rem' }}>
                    Alertify will now relay your live location coordinates directly to the nearest dispatch station.
                  </p>
                  <button className="btn btn-danger" onClick={() => {
                    setActiveModal(null)
                    showToast('Emergency dispatcher connected.')
                  }}>
                    End Call
                  </button>
                </div>
              </div>
            )}

            {/* Modal: Password Reset */}
            {activeModal === 'password_reset' && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>Reset Password</h3>
                  <p style={{ fontSize: '0.85rem' }}>Enter email to receive reset instructions.</p>
                  <input type="email" className="input-field" defaultValue={user.email} />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                    <button className="btn btn-primary" onClick={() => {
                      setActiveModal(null)
                      showToast('Password reset link sent.', 'info')
                    }}>
                      Send Reset link
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal: Reschedule Check-In */}
            {activeModal === 'reschedule_checkin' && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>Reschedule Check-In</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Choose a new timer interval:</p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => {
                        setCheckinTime('In 30 Minutes')
                        setCheckinRemaining(1800)
                        setCheckinStatus('Active')
                        setActiveModal(null)
                        showToast('Check-in rescheduled: 30m')
                      }}
                    >
                      In 30 Minutes
                    </button>
                    <button 
                      className="btn btn-secondary"
                      onClick={() => {
                        setCheckinTime('In 1 Hour')
                        setCheckinRemaining(3600)
                        setCheckinStatus('Active')
                        setActiveModal(null)
                        showToast('Check-in rescheduled: 1h')
                      }}
                    >
                      In 1 Hour
                    </button>
                    <button 
                      className="btn btn-secondary"
                      onClick={() => {
                        setCheckinTime('Tonight 10:00 PM')
                        setCheckinRemaining(6480) // roughly
                        setCheckinStatus('Active')
                        setActiveModal(null)
                        showToast('Check-in rescheduled: 10:00 PM')
                      }}
                    >
                      Tonight 10:00 PM
                    </button>
                  </div>
                  <button className="btn btn-primary" onClick={() => setActiveModal(null)}>Close</button>
                </div>
              </div>
            )}

            {/* Modal: Confirm Delete Contact */}
            {activeModal === 'confirm_delete_contact' && selectedContact && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3 style={{ color: 'var(--emergency)' }}>Remove Contact?</h3>
                  <p style={{ fontSize: '0.85rem' }}>
                    Are you sure you want to delete <strong>{selectedContact.name}</strong> from your trusted list?
                  </p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-secondary" onClick={() => { setSelectedContact(null); setActiveModal(null) }}>Cancel</button>
                    <button className="btn btn-danger" onClick={() => handleDeleteContact(selectedContact.id)}>Remove</button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal: Incident Detail */}
            {activeModal === 'incident_detail' && selectedIncident && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>Incident Details</h3>
                  <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div><strong>ID:</strong> {selectedIncident.id}</div>
                    <div><strong>Type:</strong> {selectedIncident.type}</div>
                    <div><strong>Timestamp:</strong> {selectedIncident.time}</div>
                    <div><strong>GPS Tag:</strong> {selectedIncident.location}</div>
                    <div><strong>Status:</strong> {selectedIncident.status}</div>
                    <div style={{ marginTop: '8px' }}>
                      <strong>Description:</strong>
                      <p style={{ color: 'var(--text-muted)', lineHeight: '1.4', marginTop: '4px' }}>
                        {selectedIncident.description}
                      </p>
                    </div>
                  </div>
                  <button className="btn btn-primary" onClick={() => { setSelectedIncident(null); setActiveModal(null) }}>Close</button>
                </div>
              </div>
            )}

            {/* Modal: Trigger - Battery Alert */}
            {activeModal === 'alert_low_battery' && (
              <div className="modal-overlay">
                <div className="modal-content" style={{ borderTop: '4px solid var(--warning)' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--warning)' }}>
                    <Battery size={24} />
                    <h3>Low Battery Emergency Mode</h3>
                  </div>
                  <p style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                    Battery is critically low (12%). Alertify will automatically preserve location tracking and transition to low-energy SMS communications.
                  </p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                    <button className="btn btn-primary" style={{ background: 'var(--warning)' }} onClick={() => {
                      setActiveModal(null)
                      showToast('Low Battery preservation mode enabled.', 'warning')
                    }}>
                      Enable
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal: Trigger - Offline Alert */}
            {activeModal === 'alert_offline' && (
              <div className="modal-overlay">
                <div className="modal-content" style={{ borderTop: '4px solid var(--warning)' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--warning)' }}>
                    <WifiOff size={24} />
                    <h3>Offline SMS Fallback</h3>
                  </div>
                  <p style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                    Internet connection is currently unavailable. Proximity safety alerts and location coordinates will be transmitted via secure fallback SMS.
                  </p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-secondary" onClick={() => setActiveModal(null)}>OK</button>
                    <button className="btn btn-primary" onClick={() => {
                      setActiveModal(null)
                      showToast('Relaying network checks...')
                    }}>
                      Retry
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal: Trigger - Possible Fall Detected */}
            {activeModal === 'alert_fall' && (
              <div className="modal-overlay">
                <div className="modal-content" style={{ borderTop: '4px solid var(--emergency)' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--emergency)' }}>
                    <AlertOctagon size={24} />
                    <h3>Possible Fall Detected</h3>
                  </div>
                  <p style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                    An accelerometer fall pattern was detected. An automated SOS emergency sequence will trigger unless verified.
                  </p>
                  <div className="card" style={{ background: '#fef2f2', textAlign: 'center', color: 'var(--emergency)' }}>
                    <strong>Sending SOS in {sensorCountdown}s</strong>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      className="btn btn-secondary"
                      onClick={() => {
                        setActiveModal(null)
                        showToast('Fall anomaly dismissed.')
                      }}
                    >
                      I'm OK
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => {
                        setActiveModal(null)
                        triggerSOS()
                      }}
                    >
                      Send SOS Now
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal: Trigger - Heart Rate Anomaly */}
            {activeModal === 'alert_heart' && (
              <div className="modal-overlay">
                <div className="modal-content" style={{ borderTop: '4px solid var(--emergency)' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--emergency)' }}>
                    <Heart size={24} />
                    <h3>Heart Rate Anomaly</h3>
                  </div>
                  <p style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                    Wearable sensors report your heart rate has crossed the safe ambient stress threshold.
                  </p>
                  <div className="card" style={{ background: '#fef2f2', textAlign: 'center', color: 'var(--emergency)' }}>
                    <strong style={{ fontSize: '1.25rem' }}>Current BPM: 145</strong>
                    <span style={{ fontSize: '0.75rem', display: 'block', color: 'var(--text-muted)' }}>Threshold: 120 BPM</span>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-secondary" onClick={() => { setActiveModal(null); showToast('Stress anomaly dismissed.') }}>Dismiss</button>
                    <button className="btn btn-danger" onClick={() => { setActiveModal(null); triggerSOS() }}>Get Help</button>
                  </div>
                </div>
              </div>
            )}

            {/* Modal: Trigger - Possible Accident Detected */}
            {activeModal === 'alert_accident' && (
              <div className="modal-overlay">
                <div className="modal-content" style={{ borderTop: '4px solid var(--emergency)' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--emergency)' }}>
                    <Activity size={24} />
                    <h3>Possible Accident Detected</h3>
                  </div>
                  <p style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                    High kinetic deceleration (impact pattern) was detected. Auto emergency services dispatch is prepared.
                  </p>
                  <div className="card" style={{ background: '#fef2f2', textAlign: 'center', color: 'var(--emergency)' }}>
                    <strong>Calling emergency helper in {sensorCountdown}s</strong>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      className="btn btn-secondary"
                      onClick={() => {
                        setActiveModal(null)
                        showToast('Safety confirmed. Accident alarm cleared.')
                      }}
                    >
                      I'm Safe
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => {
                        setActiveModal(null)
                        triggerSOS()
                      }}
                    >
                      Call for Help
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Form: Add/Edit Contact Modal */}
            {contactModalMode && selectedContact && (
              <div className="modal-overlay" style={{ zIndex: 1800 }}>
                <div className="modal-content">
                  <h3>{contactModalMode === 'add' ? 'Add Trusted Contact' : 'Edit Trusted Contact'}</h3>
                  
                  <div className="input-group">
                    <label className="input-label">Name</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      value={selectedContact.name}
                      onChange={(e) => setSelectedContact(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Phone Number</label>
                    <input 
                      type="tel" 
                      className="input-field" 
                      value={selectedContact.phone}
                      onChange={(e) => setSelectedContact(prev => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Relationship</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      placeholder="e.g. Brother, Friend"
                      value={selectedContact.relation}
                      onChange={(e) => setSelectedContact(prev => ({ ...prev, relation: e.target.value }))}
                    />
                  </div>

                  <label className="form-consent" style={{ margin: '4px 0' }}>
                    <input 
                      type="checkbox" 
                      checked={selectedContact.primary}
                      onChange={(e) => setSelectedContact(prev => ({ ...prev, primary: e.target.checked }))}
                    />
                    <span>Set as Primary Contact</span>
                  </label>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => {
                        setContactModalMode(null)
                        setSelectedContact(null)
                      }}
                    >
                      Cancel
                    </button>
                    <button 
                      className="btn btn-primary"
                      onClick={() => {
                        if (!selectedContact.name.trim() || !selectedContact.phone.trim() || !selectedContact.relation.trim()) {
                          showToast('Please fill out all fields', 'warning')
                          return
                        }
                        if (contactModalMode === 'add') {
                          handleAddContact(selectedContact)
                        } else {
                          handleEditContact(selectedContact)
                        }
                      }}
                    >
                      Save Contact
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  )
}
