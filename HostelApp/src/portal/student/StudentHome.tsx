import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, TextInput, Alert, Modal,
  Pressable, Dimensions,
} from 'react-native';
import { useAuth } from '../../core/AuthContext';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { createDrawerNavigator, DrawerContentScrollView } from '@react-navigation/drawer';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useAdmin } from '../../core/AdminContext';
import { socket } from '../../core/socket';

// Flutter exact: brandGradient = [0xFF8A2BE2, 0xFFFF00FF]
const BRAND: [string, string] = ['#8A2BE2', '#FF00FF'];
const BG: [string, string] = ['#FCF4FF', '#F4EDFF'];

const Drawer = createDrawerNavigator();

// Menu items (same as Flutter student_home.dart)
const MENUS = [
  { icon: 'dashboard' as const, label: 'Dashboard' },
  { icon: 'swap-horiz' as const, label: 'Room Change' },
  { icon: 'exit-to-app' as const, label: 'Vacate' },
  { icon: 'history' as const, label: 'My Requests' },
];

// ── Custom Full Drawer (matches Flutter _buildDrawer) ────────
function DrawerContent({ activeMenu, onSelect, onLogout, userName, rollNo }: {
  activeMenu: string; onSelect: (m: string) => void; onLogout: () => void;
  userName: string; rollNo: string;
}) {
  return (
    <View style={styles.drawerRoot}>
      {/* Header */}
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.drawerHeader}>
        <Text style={styles.drawerName}>{userName}</Text>
        <Text style={styles.drawerRoll}>{rollNo}</Text>
      </LinearGradient>

      <View style={{ height: 10 }} />

      {/* Nav items */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 8 }}>
        {MENUS.map(m => {
          const active = activeMenu === m.label;
          return (
            <TouchableOpacity key={m.label} onPress={() => onSelect(m.label)}
              style={{ borderRadius: 30, overflow: 'hidden', marginVertical: 3 }}>
              {active ? (
                <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.drawerItemActive} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  <MaterialIcons name={m.icon} size={22} color="white" />
                  <Text style={[styles.drawerItemText, { color: 'white' }]}>{m.label}</Text>
                </LinearGradient>
              ) : (
                <View style={styles.drawerItemInactive}>
                  <MaterialIcons name={m.icon} size={22} color="#9E9E9E" />
                  <Text style={[styles.drawerItemText, { color: '#4A4A6A' }]}>{m.label}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Divider */}
      <View style={{ height: 1, backgroundColor: '#E0E0E0', marginHorizontal: 8 }} />

      {/* Logout */}
      <TouchableOpacity onPress={onLogout} style={{ marginHorizontal: 8, marginBottom: 50 }}>
        <View style={styles.logoutItem}>
          <MaterialIcons name="logout" size={22} color={BRAND[1]} />
          <Text style={[styles.drawerItemText, { color: BRAND[1] }]}>Logout</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

// ── Profile Bottom Sheet (matches Flutter _showDarkProfile) ──
function ProfileSheet({ visible, onClose, user: authUser }: { 
  visible: boolean; 
  onClose: () => void; 
  user: any;
}) {
  const admin = useAdmin();
  const user = admin.students.find(s => s.rollNo === authUser.rollNo) || authUser;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: '#00000050' }} onPress={onClose} />
      <View style={styles.profileSheet}>
        {/* Handle */}
        <View style={styles.sheetHandle} />
        <View style={{ height: 30 }} />

        {/* Avatar */}
        <View style={styles.profileAvatarBorder}>
          <View style={styles.profileAvatar}>
            <MaterialIcons name="person" size={50} color="white" />
          </View>
        </View>

        <View style={{ height: 20 }} />
        <Text style={styles.profileName}>{user.name ?? 'Student'}</Text>
        <Text style={styles.profileRoll}>{user.rollNo ?? 'N/A'}</Text>
        <View style={{ height: 30 }} />
        <ScrollView>
          {[
            { icon: 'apartment' as const, label: 'Hostel', value: user.hostelName ?? 'Yamuna' },
            { icon: 'layers' as const, label: 'Floor', value: user.floor ?? 'N/A' },
            { icon: 'meeting-room' as const, label: 'Room', value: user.roomNumber ?? 'N/A' },
            { icon: 'verified-user' as const, label: 'Warden', value: 'Mrs. Kavitha' },
            { icon: 'phone' as const, label: 'Warden Contact', value: '9876543210' },
          ].map(r => (
            <View key={r.label} style={styles.profileItem}>
              <MaterialIcons name={r.icon} size={22} color={BRAND[1]} />
              <View style={{ marginLeft: 20 }}>
                <Text style={styles.profileItemLabel}>{r.label}</Text>
                <Text style={styles.profileItemValue}>{r.value}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={{ height: 20 }} />
      </View>
    </Modal>
  );
}

function DashboardPage({ user: authUser }: { user: any }) {
  const admin = useAdmin();
  const user = admin.students.find(s => s.rollNo === authUser.rollNo) || authUser;
  const hostel = admin.hostels.find(h => h.name === (user.hostelName ?? 'Yamuna'));
  const totalCap = hostel ? hostel.totalStudents + hostel.vacancies : 0;
  const occRate = totalCap === 0 ? 0 : (hostel?.totalStudents || 0) / totalCap;

  return (
    <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
      {/* Welcome Card */}
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.welcomeCard}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={styles.welcomeText}>Welcome {user.name ?? 'Student'}</Text>
          <Text style={{ marginLeft: 8, fontSize: 20 }}>👋</Text>
        </View>
      </LinearGradient>
      
      {/* Current Room Info (User Request) */}
      <View style={[styles.formCard, { marginBottom: 20, borderColor: BRAND[1] + '40', borderWidth: 1 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                  <Text style={{ fontSize: 13, color: '#666', fontWeight: 'bold' }}>CURRENT RESIDENCE</Text>
                  <Text style={{ fontSize: 20, fontWeight: '900', color: '#1A237E' }}>Room {user.roomNumber || 'N/A'}</Text>
                  <Text style={{ color: '#5B146F', fontWeight: '700', fontSize: 14 }}>{user.hostelName || 'No assignment'}</Text>
              </View>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 12, borderRadius: 14 }}>
                <MaterialIcons name="meeting-room" size={20} color="white" />
              </LinearGradient>
          </View>
          <View style={{ height: 1, backgroundColor: '#EEE', marginVertical: 12 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <MaterialIcons name="layers" size={20} color="#666" />
              <Text style={{ marginLeft: 6, color: '#666', fontWeight: '600' }}>Floor: {user.floor || 'N/A'}</Text>
          </View>
      </View>

      {/* Occupancy Card */}
      <View style={styles.occupancyCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.occupancyTitle}>Hostel Status</Text>
          <View style={styles.insightBadge}>
            <MaterialIcons name="insights" size={20} color="#1A237E" />
          </View>
        </View>
        <View style={{ height: 18 }} />
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { flex: Math.max(occRate, 0.01) }]} />
          <View style={[styles.progressVacant, { flex: Math.max(1 - occRate, 0.01) }]} />
        </View>
        <View style={{ height: 16 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={styles.tagRow}>
            <View style={[styles.tagDot, { backgroundColor: '#2E7D32' }]} />
            <Text style={styles.tagText}>Occupancy {Math.round(occRate * 100)}%</Text>
          </View>
          <View style={styles.tagRow}>
            <View style={[styles.tagDot, { backgroundColor: '#C62828' }]} />
            <Text style={styles.tagText}>Vacancy {Math.round((1 - occRate) * 100)}%</Text>
          </View>
        </View>
      </View>

      <View style={{ height: 12 }} />
      <Text style={styles.metricsLabel}>HOSTEL METRICS</Text>

      <MetricCard icon="groups" label="Total Students" value={`${hostel?.totalStudents ?? 0}`} color="#4F46E5" />
      <View style={{ height: 10 }} />
      <MetricCard icon="verified-user" label="Assigned Wardens" value={`${hostel?.totalWardens ?? 0}`} color="#00796B" />
      <View style={{ height: 10 }} />
      <MetricCard icon="apartment" label="Current Hostel" value={user.hostelName || 'N/A'} color="#E11D48" />
      <View style={{ height: 10 }} />
      <MetricCard icon="weekend" label="Available Vacancies" value={`${hostel?.vacancies ?? 0}`} color="#E65100" />
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function MetricCard({ icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
  return (
    <View style={[styles.metricCard, { borderColor: color + '15' }]}>
      <View style={[styles.metricIcon, { backgroundColor: color + '1A' }]}>
        <MaterialIcons name={icon} size={22} color={color} />
      </View>
      <View style={{ flex: 1, marginLeft: 20 }}>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={[styles.metricValue, { color }]}>{value}</Text>
      </View>
      <MaterialIcons name="arrow-forward-ios" size={14} color={color + '55'} />
    </View>
  );
}

// ── Room Change Page ─────────────────────────────────────────
function RoomChangePage({ user }: { user: any }) {
  const { addRequest } = useAdmin();
  const [reason, setReason] = useState('');
  const [scope, setScope] = useState<'same' | 'other'>('same');
  const [targetHostel, setTargetHostel] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const allHostels = ['Yamuna', 'Ganga', 'Narmadha', 'Bhavani', 'Cauvery',
    'Sapphire', 'Emerald', 'Ruby', 'Diamond', 'Coral', 'Pearl']
    .filter(h => h !== user.hostelName);

  if (submitted) {
    return (
      <View style={styles.successPage}>
        <MaterialIcons name="check-circle" size={70} color="#8A2BE2" />
        <Text style={styles.successTitle}>Request Submitted!</Text>
        <Text style={styles.successSub}>Pending Warden → Admin approval.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.pageTitle}>Room Change Request</Text>

      {/* Student Details */}
      <View style={styles.formCard}>
        <Text style={styles.formCardTitle}>Student Details</Text>
        <DetailRow label="Name" value={user.name ?? 'Student'} />
        <DetailRow label="Roll No" value={user.rollNo ?? 'N/A'} />
        <DetailRow label="Room No" value={user.roomNumber ?? 'N/A'} />
        <DetailRow label="Hostel" value={user.hostelName ?? 'Yamuna'} />
        <DetailRow label="Floor" value={user.floor ?? 'N/A'} />
        <DetailRow label="Warden" value="Mrs. Kavitha" />
      </View>

      {/* Change Type */}
      <View style={styles.formCard}>
        <Text style={styles.formCardTitle}>Change Type</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity onPress={() => setScope('same')}
            style={[styles.scopeBtn, scope === 'same' && styles.scopeBtnActive]}>
            <Text style={[styles.scopeBtnText, scope === 'same' && { color: 'white' }]}>Within Hostel</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setScope('other')}
            style={[styles.scopeBtn, scope === 'other' && styles.scopeBtnActive]}>
            <Text style={[styles.scopeBtnText, scope === 'other' && { color: 'white' }]}>Other Hostel</Text>
          </TouchableOpacity>
        </View>

        {scope === 'other' && (
          <View style={{ marginTop: 14 }}>
            <Text style={styles.inputLabel}>Select Target Hostel</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                {allHostels.map(h => (
                  <TouchableOpacity key={h} onPress={() => setTargetHostel(h)}
                    style={[styles.hostelChip, targetHostel === h && styles.hostelChipActive]}>
                    <Text style={[styles.hostelChipText, targetHostel === h && { color: 'white' }]}>{h}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}
      </View>

      {/* Reason */}
      <View style={styles.formCard}>
        <Text style={styles.formCardTitle}>Reason</Text>
        <TextInput
          style={styles.textArea}
          multiline
          numberOfLines={4}
          value={reason}
          onChangeText={setReason}
          placeholder="Enter your reason..."
          placeholderTextColor="#999"
          textAlignVertical="top"
        />
      </View>

      {/* Status info */}
      <View style={[styles.formCard, { backgroundColor: '#F3EEFF' }]}>
        <Text style={{ color: '#8A2BE2', fontWeight: '600', fontSize: 14 }}>
          ℹ️ This request requires Warden → Admin approval
        </Text>
        <Text style={{ color: '#8A2BE2', fontSize: 13, marginTop: 4 }}>Status: Pending</Text>
      </View>

      <TouchableOpacity onPress={async () => {
        if (!reason.trim()) { Alert.alert('Error', 'Please enter a reason'); return; }
        if (scope === 'other' && !targetHostel) { Alert.alert('Error', 'Please select target hostel'); return; }
        
        await addRequest({
          studentId: user.uid,
          studentName: user.name,
          rollNumber: user.rollNo,
          currentRoom: user.roomNumber,
          currentHostel: user.hostelName,
          floor: user.floor,
          type: 'Room Change',
          targetHostel: scope === 'other' ? targetHostel : user.hostelName,
          reason,
          status: 'Pending'
        });
        
        setSubmitted(true);
      }} style={{ borderRadius: 8, overflow: 'hidden' }}>
        <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.submitBtn}>
          <Text style={styles.submitBtnText}>Submit Room Change Request</Text>
        </LinearGradient>
      </TouchableOpacity>
      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', marginBottom: 6 }}>
      <Text style={{ fontSize: 14, color: '#666', width: 80 }}>{label}:</Text>
      <Text style={{ fontSize: 14, color: '#333', fontWeight: '700', flex: 1 }}>{value}</Text>
    </View>
  );
}

// ── Vacate Page ──────────────────────────────────────────────
function VacatePage({ user }: { user: any }) {
  const { addRequest } = useAdmin();
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <View style={styles.successPage}>
        <MaterialIcons name="check-circle" size={70} color="#8A2BE2" />
        <Text style={styles.successTitle}>Vacate Request Submitted!</Text>
        <Text style={styles.successSub}>Pending Warden → Admin approval.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.pageTitle}>Vacate Request</Text>

      <View style={styles.formCard}>
        <Text style={styles.formCardTitle}>Student Details</Text>
        <DetailRow label="Name" value={user.name ?? 'Student'} />
        <DetailRow label="Roll No" value={user.rollNo ?? 'N/A'} />
        <DetailRow label="Room No" value={user.roomNumber ?? 'N/A'} />
        <DetailRow label="Hostel" value={user.hostelName ?? 'Yamuna'} />
        <DetailRow label="Floor" value={user.floor ?? 'N/A'} />
        <DetailRow label="Warden" value="Mrs. Kavitha" />
      </View>

      <View style={styles.formCard}>
        <Text style={styles.formCardTitle}>Reason for Vacating</Text>
        <TextInput
          style={styles.textArea}
          multiline
          numberOfLines={4}
          value={reason}
          onChangeText={setReason}
          placeholder="Enter your reason..."
          placeholderTextColor="#999"
          textAlignVertical="top"
        />
      </View>

      <View style={[styles.formCard, { backgroundColor: '#FFF3F3' }]}>
        <Text style={{ color: '#C62828', fontWeight: '600', fontSize: 14 }}>
          ⚠️ Requires sequential approval: Warden → Admin
        </Text>
        <Text style={{ color: '#C62828', fontSize: 13, marginTop: 4 }}>Status: Pending</Text>
      </View>

      <TouchableOpacity onPress={async () => {
        if (!reason.trim()) { Alert.alert('Error', 'Please enter a reason'); return; }
        
        await addRequest({
          studentId: user.uid,
          studentName: user.name,
          rollNumber: user.rollNo,
          currentRoom: user.roomNumber,
          currentHostel: user.hostelName,
          floor: user.floor,
          type: 'Vacate Hostel',
          reason,
          status: 'Pending'
        });

        setSubmitted(true);
      }} style={{ borderRadius: 8, overflow: 'hidden' }}>
        <LinearGradient colors={[BRAND[1], BRAND[0]]} style={styles.submitBtn}>
          <Text style={styles.submitBtnText}>Submit Vacate Request</Text>
        </LinearGradient>
      </TouchableOpacity>
      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

// ── My Requests Page ─────────────────────────────────────────
function MyRequestsPage({ rollNo }: { rollNo: string }) {
  const admin = useAdmin();
  const myRequests = admin.requests.filter(r => r.rollNumber === rollNo);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.pageTitle}>My Requests</Text>
      {myRequests.map(r => {
        const wardenColor = r.wardenStatus === 'Approved' ? '#2E7D32'
          : r.wardenStatus === 'Rejected' ? '#C62828'
            : r.wardenStatus === 'Holding' ? '#1565C0' : '#E65100';
            
        const adminColor = r.status === 'Approved' ? '#2E7D32'
          : r.status === 'Rejected' ? '#C62828'
            : r.status === 'Holding' ? '#1565C0' : '#E65100';

        return (
          <View key={r._id || r.id} style={styles.formCard}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View>
                    <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#1E1E2D' }}>{r.type}</Text>
                    <Text style={{ color: '#888', marginTop: 2, fontSize: 13 }}>{r.currentHostel} → {r.targetHostel || 'N/A'}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontSize: 12, color: '#999', fontWeight: 'bold', marginBottom: 4 }}>ADMIN STATUS</Text>
                    <View style={{ backgroundColor: adminColor + '14', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: adminColor + '20' }}>
                        <Text style={{ color: adminColor, fontWeight: '800', fontSize: 12 }}>{r.status}</Text>
                    </View>
                </View>
            </View>
            
            <View style={{ height: 1, backgroundColor: '#EEE', marginVertical: 12 }} />
            
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MaterialIcons name="verified-user" size={14} color="#666" />
                    <Text style={{ marginLeft: 6, fontSize: 13, color: '#666', fontWeight: '500' }}>Warden Approval</Text>
                </View>
                <View style={{ backgroundColor: wardenColor + '14', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: wardenColor + '20' }}>
                    <Text style={{ color: wardenColor, fontWeight: '800', fontSize: 12 }}>{r.wardenStatus}</Text>
                </View>
            </View>

            {r.type === 'Room Change' && r.allocatedRoom && (
                <View style={{ marginTop: 12, padding: 10, backgroundColor: '#F0F4FF', borderRadius: 8 }}>
                    <Text style={{ fontSize: 12, color: '#1A237E', fontWeight: 'bold' }}>
                        Allocated Room: {r.allocatedRoom.roomNumber} ({r.allocatedRoom.hostelName})
                    </Text>
                </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

// ── MAIN StudentHome ─────────────────────────────────────────
export default function StudentHome() {
  const { user, logout } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    socket.on('studentUpdated', (updated: any) => {
      if (updated.rollNo === user.rollNo) {
        if (updated.status === 'Vacated') {
          Alert.alert(
            'Request Approved',
            'Your vacate request has been approved. Your room has been officially vacated.',
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert(
            'Assignment Updated',
            `Your room assignment has been updated to Room ${updated.roomNumber} (${updated.hostelName}).`,
            [{ text: 'Great!' }]
          );
        }
      }
    });
    return () => {
      socket.off('studentUpdated');
    };
  }, [user.rollNo]);

  const handleSelect = (menu: string) => {
    setActiveMenu(menu);
    setDrawerOpen(false);
  };

  const handleLogout = () => {
    setDrawerOpen(false);
    logout();
    navigation.replace('Login');
  };

  const renderPage = () => {
    switch (activeMenu) {
      case 'Dashboard': return <DashboardPage user={user} />;
      case 'Room Change': return <RoomChangePage user={user} />;
      case 'Vacate': return <VacatePage user={user} />;
      case 'My Requests': return <MyRequestsPage rollNo={user.rollNo ?? ''} />;
      default: return <DashboardPage user={user} />;
    }
  };

  return (
    <LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={{ flex: 1 }}>
      {/* App Bar */}
      <View style={styles.appBar}>
        {/* Menu Icon – Flutter student uses plain purple menu icon (no gradient circle) */}
        <TouchableOpacity onPress={() => setDrawerOpen(true)} style={styles.appBarMenuBtn}>
          <MaterialIcons name="menu" size={22} color="#8A2BE2" />
        </TouchableOpacity>

        <View style={{ flex: 1 }} />

        {/* Notification */}
        <TouchableOpacity style={styles.appBarCircle}>
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.appBarCircleGrad}>
            <MaterialIcons name="notifications-none" size={20} color="white" />
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ width: 12 }} />

        {/* Profile */}
        <TouchableOpacity onPress={() => setProfileOpen(true)} style={styles.profileAvatarHeader}>
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.profileAvatarHeaderGrad}>
            <MaterialIcons name="person" size={20} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Page Content */}
      <View style={{ flex: 1 }}>
        {renderPage()}
      </View>

      {/* Drawer */}
      <Modal visible={drawerOpen} transparent animationType="none" onRequestClose={() => setDrawerOpen(false)}>
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <View style={{ width: 230, backgroundColor: 'white' }}>
            <DrawerContent
              activeMenu={activeMenu}
              onSelect={handleSelect}
              onLogout={handleLogout}
              userName={user.name ?? 'Student'}
              rollNo={user.rollNo ?? 'N/A'}
            />
          </View>
          <Pressable style={{ flex: 1, backgroundColor: '#00000040' }}
            onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>

      {/* Profile Sheet */}
      <ProfileSheet 
        visible={profileOpen} 
        onClose={() => setProfileOpen(false)} 
        user={user} 
      />
    </LinearGradient>
  );
}

// ── Styles ───────────────────────────────────────────────────
const styles = StyleSheet.create({
  // AppBar
  appBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 55, paddingBottom: 10, paddingHorizontal: 6,
    backgroundColor: 'transparent',
  },
  appBarMenuBtn: { padding: 10 },
  appBarCircle: {},
  appBarCircleGrad: {
    width: 40, height: 40, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
  },
  profileAvatarHeader: {},
  profileAvatarHeaderGrad: {
    width: 40, height: 40, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'white',
    marginRight: 16,
  },

  // Drawer
  drawerRoot: { flex: 1 },
  drawerHeader: {
    paddingTop: 80, paddingBottom: 24, paddingHorizontal: 16,
    borderBottomRightRadius: 30,
  },
  drawerName: { color: 'white', fontSize: 15, fontWeight: 'bold' },
  drawerRoll: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
  drawerItemActive: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 30,
  },
  drawerItemInactive: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 30,
  },
  drawerItemText: { fontSize: 15, fontWeight: 'bold', marginLeft: 15 },
  logoutItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10, marginTop: 8,
    backgroundColor: '#FF00FF14', borderRadius: 30,
  },

  // Profile Sheet
  profileSheet: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: 30, borderTopRightRadius: 30,
    padding: 30,
    height: Dimensions.get('window').height * 0.75,
  },
  sheetHandle: {
    width: 50, height: 5, backgroundColor: '#555',
    borderRadius: 10, alignSelf: 'center',
  },
  profileAvatarBorder: {
    borderWidth: 2, borderColor: '#FF00FF',
    borderRadius: 50, padding: 10, alignSelf: 'center',
  },
  profileAvatar: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#2D2D2D', alignItems: 'center', justifyContent: 'center',
  },
  profileName: { color: 'white', fontSize: 24, fontWeight: '900', textAlign: 'center' },
  profileRoll: { color: '#9E9E9E', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  profileItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#2D2D2D', borderRadius: 18,
    padding: 16, marginBottom: 15,
  },
  profileItemLabel: { color: '#9E9E9E', fontSize: 13, fontWeight: '600' },
  profileItemValue: { color: 'white', fontSize: 16, fontWeight: 'bold' },

  // Pages
  page: { padding: 26, paddingTop: 12, paddingBottom: 30 },
  pageTitle: { fontSize: 20, fontWeight: '800', color: '#5B146F', marginBottom: 20 },

  welcomeCard: { borderRadius: 15, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 12 },
  welcomeText: { fontSize: 16, fontWeight: '900', color: 'white' },

  occupancyCard: {
    backgroundColor: 'white', borderRadius: 18, padding: 20, marginBottom: 12,
    elevation: 3, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 20, shadowOffset: { width: 0, height: 10 },
  },
  occupancyTitle: { fontSize: 16, fontWeight: '900', color: '#1A237E', letterSpacing: -0.5 },
  insightBadge: { backgroundColor: '#1A237E14', padding: 10, borderRadius: 8 },
  progressBg: {
    height: 8, flexDirection: 'row', borderRadius: 12, overflow: 'hidden', backgroundColor: '#F5F5F5',
  },
  progressFill: { backgroundColor: '#43A047' },
  progressVacant: { backgroundColor: '#E53935' },
  tagRow: { flexDirection: 'row', alignItems: 'center' },
  tagDot: { width: 8, height: 8, borderRadius: 6, marginRight: 6 },
  tagText: { fontSize: 12, fontWeight: 'bold', color: '#78909C' },
  metricsLabel: {
    fontSize: 15, fontWeight: '900', color: '#5C5C70',
    letterSpacing: 1.5, marginBottom: 10, paddingLeft: 4,
  },

  metricCard: {
    padding: 18, backgroundColor: 'white', borderRadius: 15,
    flexDirection: 'row', alignItems: 'center',
    elevation: 1, borderWidth: 1,
    shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
  },
  metricIcon: { padding: 12, borderRadius: 14 },
  metricLabel: { fontSize: 14, fontWeight: '700', color: '#546E7A' },
  metricValue: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5, marginTop: 2 },

  formCard: {
    backgroundColor: 'white', borderRadius: 14, padding: 16, marginBottom: 14,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.05,
    shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
  },
  formCardTitle: { fontSize: 15, fontWeight: 'bold', color: '#444', marginBottom: 12 },
  inputLabel: { fontSize: 13, fontWeight: '700', color: '#555' },

  scopeBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    borderWidth: 1, borderColor: '#ddd', alignItems: 'center',
    backgroundColor: '#F9F9F9',
  },
  scopeBtnActive: { backgroundColor: '#8A2BE2', borderColor: '#8A2BE2' },
  scopeBtnText: { fontWeight: 'bold', color: '#666' },

  hostelChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 15,
    borderWidth: 1, borderColor: '#ddd', backgroundColor: 'white',
  },
  hostelChipActive: { backgroundColor: '#8A2BE2', borderColor: '#8A2BE2' },
  hostelChipText: { fontWeight: '600', color: '#555', fontSize: 13 },

  textArea: {
    borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8,
    padding: 12, minHeight: 100, fontSize: 14, color: '#333',
  },

  submitBtn: { paddingVertical: 12, alignItems: 'center', borderRadius: 8 },
  submitBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  successPage: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  successTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginTop: 16 },
  successSub: { fontSize: 14, color: '#666', marginTop: 8, textAlign: 'center' },
});
