import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  FlatList, Alert, Modal, Pressable, TextInput, Platform
} from 'react-native';
import { useAuth } from '../../core/AuthContext';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useAdmin, RequestData } from '../../core/AdminContext';
import { socket } from '../../core/socket';

// Flutter admin_home.dart exact: brandGradient = [0xFF8A2BE2, 0xFFFF00FF]
// bg gradient = [0xFFFCF4FF, 0xFFF4EDFF]
const BRAND: [string, string] = ['#8A2BE2', '#FF00FF'];
const BG: [string, string] = ['#FCF4FF', '#F4EDFF'];

const MENUS = [
  { icon: 'dashboard' as const, label: 'Dashboard' },
  { icon: 'apartment' as const, label: 'Hostels' },
  { icon: 'people' as const, label: 'Users' },
  { icon: 'assignment' as const, label: 'Requests' },
  { icon: 'cloud-upload' as const, label: 'Upload' },
];

// ── Drawer (exact Flutter admin_home.dart drawer) ─────────────
function AdminDrawer({ activeIdx, onSelect, onLogout }: {
  activeIdx: number; onSelect: (i: number) => void; onLogout: () => void;
}) {
  return (
    <View style={drawStyles.root}>
      {/* Header */}
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}  style={drawStyles.header} >
        <Text style={drawStyles.headerTitle}>Admin Portal</Text>
      </LinearGradient>

      <View style={{ height: 12 }} />

      {/* Nav items */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 8 }}>
        {MENUS.map((m, i) => {
          const active = activeIdx === i;
          return (
            <TouchableOpacity key={m.label} onPress={() => onSelect(i)}
              style={{ borderRadius: 30, overflow: 'hidden', marginVertical: 2 }}>
              <View style={[drawStyles.item, active && { backgroundColor: '#FF00FF' + '14' }]}>
                {active ? (
                  <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}  style={drawStyles.iconCircle} >
                    <MaterialIcons name={m.icon} size={22} color="white" />
                  </LinearGradient>
                ) : (
                  <View style={[drawStyles.iconCircle, { backgroundColor: '#F0F2F5' }]}>
                    <MaterialIcons name={m.icon} size={22} color="rgba(74,74,106,0.6)" />
                  </View>
                )}
                <Text style={[drawStyles.itemText,
                  active
                    ? { color: '#FF00FF', fontWeight: 'bold' }
                    : { color: '#4A4A6A', fontWeight: '600' }
                ]}>{m.label}</Text>
                {active && (
                  <>
                    <View style={{ flex: 1 }} />
                    <View style={{ width: 6, height: 6, borderRadius: 6, backgroundColor: '#FF00FF', marginRight: 6 }} />
                  </>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={{ height: 1, backgroundColor: '#E0E0E0' }} />

      {/* Logout */}
      <View style={{ paddingHorizontal: 8, paddingVertical: 8, paddingBottom: 50 }}>
        <TouchableOpacity onPress={onLogout}>
          <View style={[drawStyles.item, { backgroundColor: '#FF00FF' + '14' }]}>
            <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}  style={drawStyles.iconCircle} >
              <MaterialIcons name="logout" size={22} color="white" />
            </LinearGradient>
            <Text style={[drawStyles.itemText, { color: '#FF00FF', fontWeight: 'bold' }]}>Logout</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const drawStyles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingTop: 70, paddingBottom: 20, paddingLeft: 16, paddingRight: 16,
    borderBottomRightRadius: 30,
  },
  headerTitle: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  item: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 8, borderRadius: 30,
  },
  iconCircle: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  itemText: { fontSize: 13, marginLeft: 12 },
});

// ── DASHBOARD ────────────────────────────────────────────────
function DashboardPage({ onSetActiveIdx }: { onSetActiveIdx: (i: number) => void }) {
  const { user } = useAuth();
  const admin = useAdmin();
  const totalCapacity = admin.totalStudents + admin.totalVacancies;
  const occ = totalCapacity === 0 ? 0 : admin.totalStudents / totalCapacity;

  return (
    <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
      {/* Welcome */}
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}  style={styles.welcomeCard}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={styles.welcomeText}>Welcome {user.name ?? 'Admin'}</Text>
          <Text style={{ marginLeft: 8, fontSize: 20 }}>👋</Text>
        </View>
      </LinearGradient>

      {/* Pending Approvals Alert (Registrations) */}
      {admin.pendingUsersCount > 0 && (
        <TouchableOpacity onPress={() => onSetActiveIdx(2)}
          style={[styles.occupancyCard, { backgroundColor: '#FFF3E0', borderColor: '#FFE0B2', borderWidth: 2, marginBottom: 12 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF0E0', alignItems: 'center', justifyContent: 'center' }}>
              <MaterialIcons name="person-add" size={20} color="#E65100" />
            </View>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={{ fontWeight: '900', color: '#BF360C', fontSize: 16 }}>Pending Approvals</Text>
              <Text style={{ color: '#E65100', fontSize: 12, fontWeight: '600' }}>
                {admin.pendingUsersCount} new registration{admin.pendingUsersCount > 1 ? 's' : ''} waiting.
              </Text>
            </View>
            <MaterialIcons name="arrow-forward-ios" size={20} color="#E65100" />
          </View>
        </TouchableOpacity>
      )}

      {/* Pending Requests Alert (Room Change/Vacate) */}
      {admin.pendingRequestsCount > 0 && (
        <TouchableOpacity onPress={() => onSetActiveIdx(3)}
          style={[styles.occupancyCard, { backgroundColor: '#E3F2FD', borderColor: '#BBDEFB', borderWidth: 2, marginBottom: 20 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#E1F5FE', alignItems: 'center', justifyContent: 'center' }}>
              <MaterialIcons name="assignment-late" size={20} color="#1565C0" />
            </View>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={{ fontWeight: '900', color: '#0D47A1', fontSize: 16 }}>Pending Requests</Text>
              <Text style={{ color: '#1565C0', fontSize: 12, fontWeight: '600' }}>
                {admin.pendingRequestsCount} student request{admin.pendingRequestsCount > 1 ? 's' : ''} to review.
              </Text>
            </View>
            <MaterialIcons name="arrow-forward-ios" size={20} color="#1565C0" />
          </View>
        </TouchableOpacity>
      )}

      {/* Occupancy */}
      <View style={styles.occupancyCard}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.occupancyTitle}>Occupancy Status</Text>
          <View style={styles.insightBadge}>
            <MaterialIcons name="insights" size={20} color="#1A237E" />
          </View>
        </View>
        <View style={{ height: 18 }} />
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { flex: Math.max(occ, 0.01) }]} />
          <View style={[styles.progressVacant, { flex: Math.max(1 - occ, 0.01) }]} />
        </View>
        <View style={{ height: 16 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={styles.tagRow}><View style={[styles.tagDot, { backgroundColor: '#2E7D32' }]} />
            <Text style={styles.tagText}>Occupancy {Math.round(occ * 100)}%</Text></View>
          <View style={styles.tagRow}><View style={[styles.tagDot, { backgroundColor: '#C62828' }]} />
            <Text style={styles.tagText}>Vacancy {Math.round((1 - occ) * 100)}%</Text></View>
        </View>
      </View>

      <Text style={styles.metricsLabel}>METRICS OVERVIEW</Text>
      <MetricCard icon="groups" label="Total Students" value={`${admin.totalStudents}`} color="#4F46E5" />
      <View style={{ height: 10 }} />
      <MetricCard icon="verified-user" label="Assigned Wardens" value={`${admin.totalWardens}`} color="#00796B" />
      <View style={{ height: 10 }} />
      <MetricCard icon="apartment" label="Total Hostels" value={`${admin.totalHostels}`} color="#E11D48" />
      <View style={{ height: 10 }} />
      <MetricCard icon="weekend" label="Available Vacancies" value={`${admin.totalVacancies}`} color="#E65100" />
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

// ── HOSTEL CATEGORY ──────────────────────────────────────────
function HostelCategoryPage({ onNavigate }: { onNavigate: (page: string, params?: any) => void }) {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.pageHeading}>RESIDENTIAL UNITS</Text>
      <View style={{ height: 30 }} />
      <TouchableOpacity style={styles.categoryCard} activeOpacity={0.8}
        onPress={() => onNavigate('HostelList', { type: 'Girl' })}>
        <LinearGradient colors={['#E11D48', '#F43F5E']} style={styles.categoryIcon}>
          <MaterialIcons name="apartment" size={30} color="white" />
        </LinearGradient>
        <View style={{ marginLeft: 20, flex: 1 }}>
          <Text style={styles.categoryTitle}>Girls Hostel</Text>
        </View>
        <MaterialIcons name="arrow-forward-ios" size={20} color="#E11D4855" />
      </TouchableOpacity>
      <View style={{ height: 20 }} />
      <TouchableOpacity style={styles.categoryCard} activeOpacity={0.8}
        onPress={() => onNavigate('HostelList', { type: 'Boy' })}>
        <LinearGradient colors={['#0D47A1', '#1976D2']} style={styles.categoryIcon}>
          <MaterialIcons name="business" size={30} color="white" />
        </LinearGradient>
        <View style={{ marginLeft: 20, flex: 1 }}>
          <Text style={styles.categoryTitle}>Boys Hostel</Text>
        </View>
        <MaterialIcons name="arrow-forward-ios" size={20} color="#0D47A155" />
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ── USERS PAGE ───────────────────────────────────────────────
function UsersPage() {
  const admin = useAdmin();
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  const filterList = (list: any[]) => {
    let filtered = list;
    if (filter !== 'All') {
      filtered = filtered.filter(u => u.status === filter);
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(u => 
        u.name?.toLowerCase().includes(q) || 
        u.email?.toLowerCase().includes(q) ||
        u.rollNo?.toLowerCase().includes(q) ||
        u.hostelName?.toLowerCase().includes(q)
      );
    }
    return filtered;
  };

  const students = filterList(admin.students);
  const wardens = filterList(admin.wardens);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return { bg: '#E8F5E9', text: '#2E7D32' };
      case 'Holding': return { bg: '#FFFDE7', text: '#FBC02D' };
      default: return { bg: '#FFF3E0', text: '#E65100' };
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.pageHeading}>MANAGEMENT CONSOLE</Text>

      {/* Search Bar */}
      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={20} color="#90A4AE" />
        <TextInput 
          style={styles.searchInput}
          placeholder="Search students or wardens..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#90A4AE"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <MaterialIcons name="close" size={22} color="#90A4AE" />
          </TouchableOpacity>
        )}
      </View>
      
      {/* Status Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginVertical: 20 }}>
        {['All', 'Pending', 'Approved', 'Holding'].map(f => (
          <TouchableOpacity key={f} onPress={() => setFilter(f)}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}>
            <Text style={[styles.filterTabText, filter === f && { color: 'white' }]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Summary Section */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <MaterialIcons name="school" size={22} color="#4F46E5" />
        <Text style={{ fontSize: 17, fontWeight: '800', color: '#4F46E5', letterSpacing: 0.5 }}>RESIDENTIAL STATS</Text>
      </View>
      <UserCard label="Total Students" count={admin.students.length} color="#E11D48" icon="groups" />
      <View style={{ height: 12 }} />
      <UserCard label="Staff Members" count={admin.wardens.length} color="#673AB7" icon="admin-panel-settings" />
      
      <View style={{ height: 32 }} />
      
      {/* Student List */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <MaterialIcons name="people" size={22} color="#4F46E5" />
        <Text style={{ fontSize: 17, fontWeight: '800', color: '#4F46E5', letterSpacing: 0.5 }}>STUDENTS ({students.length})</Text>
      </View>
      {students.length === 0 ? (
        <Text style={{ color: '#999', fontStyle: 'italic', marginBottom: 20 }}>No students matching filter</Text>
      ) : (
        students.map((s, idx) => {
          const sColor = getStatusColor(s.status);
          return (
            <View key={s._id || idx} style={styles.userListItem}>
              <View style={[styles.userShortIcon, { backgroundColor: '#4F46E514' }]}>
                <MaterialIcons name="person" size={20} color="#4F46E5" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontWeight: '700', color: '#1E1E2D' }}>{s.name}</Text>
                <Text style={{ fontSize: 12, color: '#666' }}>{s.rollNo} • {s.hostelName}</Text>
                <View style={[styles.statusBadge, { backgroundColor: sColor.bg }]}>
                  <Text style={{ color: sColor.text, fontSize: 12, fontWeight: '800' }}>{s.status?.toUpperCase() || 'PENDING'}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {s.status !== 'Approved' && (
                  <TouchableOpacity onPress={() => admin.approveUser(s._id, 'student')} style={styles.miniActionBtn}>
                    <MaterialIcons name="check" size={20} color="#2E7D32" />
                  </TouchableOpacity>
                )}
                {s.status !== 'Holding' && (
                  <TouchableOpacity onPress={() => admin.holdUser(s._id, 'student')} style={[styles.miniActionBtn, { backgroundColor: '#FFFDE7' }]}>
                    <MaterialIcons name="pause" size={20} color="#FBC02D" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => admin.deleteUser(s._id, 'student')} style={[styles.miniActionBtn, { backgroundColor: '#FFEBEE' }]}>
                  <MaterialIcons name="delete-outline" size={20} color="#C62828" />
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}

      <View style={{ height: 32 }} />

      {/* Warden List */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <MaterialIcons name="verified-user" size={22} color="#673AB7" />
        <Text style={{ fontSize: 17, fontWeight: '800', color: '#673AB7', letterSpacing: 0.5 }}>WARDENS LIST ({wardens.length})</Text>
      </View>
      {wardens.length === 0 ? (
        <Text style={{ color: '#999', fontStyle: 'italic', marginBottom: 20 }}>No wardens matching filter</Text>
      ) : (
        wardens.map((w, idx) => {
          const wColor = getStatusColor(w.status);
          return (
            <View key={w._id || idx} style={styles.userListItem}>
              <View style={[styles.userShortIcon, { backgroundColor: '#673AB714' }]}>
                <MaterialIcons name="security" size={20} color="#673AB7" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontWeight: '700', color: '#1E1E2D' }}>{w.name}</Text>
                <Text style={{ fontSize: 12, color: '#666' }}>{w.hostelName} Warden</Text>
                <View style={[styles.statusBadge, { backgroundColor: wColor.bg }]}>
                  <Text style={{ color: wColor.text, fontSize: 12, fontWeight: '800' }}>{w.status?.toUpperCase() || 'PENDING'}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {w.status !== 'Approved' && (
                  <TouchableOpacity onPress={() => admin.approveUser(w._id, 'warden')} style={styles.miniActionBtn}>
                    <MaterialIcons name="check" size={20} color="#2E7D32" />
                  </TouchableOpacity>
                )}
                {w.status !== 'Holding' && (
                  <TouchableOpacity onPress={() => admin.holdUser(w._id, 'warden')} style={[styles.miniActionBtn, { backgroundColor: '#FFFDE7' }]}>
                    <MaterialIcons name="pause" size={20} color="#FBC02D" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => admin.deleteUser(w._id, 'warden')} style={[styles.miniActionBtn, { backgroundColor: '#FFEBEE' }]}>
                  <MaterialIcons name="delete-outline" size={20} color="#C62828" />
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}
      
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

function UserCard({ label, count, color, icon }: { label: string; count: number; color: string; icon: any }) {
  return (
    <View style={[styles.userCard, { borderColor: color + '25' }]}>
      <View style={[styles.userCardIcon, { backgroundColor: color + '1A' }]}>
        <MaterialIcons name={icon} size={22} color={color} />
      </View>
      <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: '900', color: '#263238', flex: 1 }}>{label}</Text>
      <LinearGradient colors={[color, color + 'CC']} style={styles.userCount}>
        <Text style={{ color: 'white', fontWeight: '900', fontSize: 16 }}>{count}</Text>
      </LinearGradient>
    </View>
  );
}

// ── REQUESTS PAGE ────────────────────────────────────────────
function RequestsPage({ onNavigate }: { onNavigate: (page: string, params?: any) => void }) {
  const admin = useAdmin();
  const [filter, setFilter] = useState('All');
  const filters = ['All', 'Pending', 'Approved', 'Rejected', 'Holding'];

  const filtered = admin.requests
    .filter(r => filter === 'All' || r.status === filter)
    .sort((a, b) => {
      if (a.status === 'Pending' && b.status !== 'Pending') return -1;
      if (a.status !== 'Pending' && b.status === 'Pending') return 1;
      return 0;
    });

  return (
    <View style={{ flex: 1 }}>
      {/* Branded Header Title */}
      <View style={{ padding: 20, backgroundColor: 'white', elevation: 2 }}>
        <Text style={{ fontSize: 24, fontWeight: '900', color: BRAND[0], letterSpacing: -0.5 }}>Student Requests</Text>
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          style={{ maxHeight: 58, backgroundColor: 'white' }} 
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center', gap: 10 }}>
          {filters.map(f => {
            const isSelected = filter === f;
            return (
              <TouchableOpacity key={f} onPress={() => setFilter(f)}
                style={[
                  styles.filterChip, 
                  isSelected && { backgroundColor: '#4F46E5', borderColor: '#4F46E5', elevation: 4 }
                ]}>
                <Text style={[styles.filterText, isSelected && { color: 'white' }]}>{f}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {filtered.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#F5F5F5', alignItems: 'center', justifyContent: 'center' }}>
            <MaterialIcons name="inbox" size={40} color="#E0E0E0" />
          </View>
          <Text style={{ color: '#BDBDBD', marginTop: 12, fontWeight: '600', fontSize: 16 }}>No requests found</Text>
          <Text style={{ color: '#E0E0E0', fontSize: 13 }}>All clear for now!</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={r => r.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 80 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }) => {
            const isPending = item.status === 'Pending';
            const typeColor = item.type === 'Room Change' ? '#1E88E5' : '#FB8C00';
            const statusColor = item.status === 'Approved' ? '#2E7D32'
              : item.status === 'Rejected' ? '#C62828'
                : item.status === 'Holding' ? '#1565C0' : '#E65100';

            return (
              <TouchableOpacity onPress={() => onNavigate('RequestDetail', { reqId: item.id })}
                style={[
                   styles.reqCard, 
                   isPending && { borderColor: '#4F46E51A', borderWidth: 1.5 }
                ]}>
                <View style={[styles.reqTypeIcon, { backgroundColor: typeColor + '1A' }]}>
                  <MaterialIcons name={item.type === 'Room Change' ? 'swap-horiz' : 'exit-to-app'} size={22} color={typeColor} />
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={{ fontWeight: 'bold', fontSize: 15, color: '#1E1E2D' }}>{item.type}</Text>
                  <Text style={{ color: '#666', fontSize: 13, marginTop: 2 }}>{item.studentName}</Text>
                  {item.type === 'Room Change' && (
                    <Text style={{ color: BRAND[0], fontSize: 12, fontWeight: 'bold', marginTop: 4 }}>
                      {item.currentRoom} ➜ {item.allocatedRoom?.roomNumber || '...'}
                    </Text>
                  )}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <View style={{ backgroundColor: statusColor + '1A', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: statusColor + '20' }}>
                    <Text style={{ color: statusColor, fontWeight: '900', fontSize: 12 }}>{item.status}</Text>
                  </View>
                  <Text style={{ fontSize: 12, color: '#BBB', marginTop: 4 }}>{item.wardenStatus === 'Approved' ? 'Warden ✔' : item.wardenStatus}</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#E0E0E0" style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

// ── UPLOAD PAGE ──────────────────────────────────────────────
function UploadPage() {
  const [format, setFormat] = useState('CSV');
  const [userType, setUserType] = useState('Student');
  const [fileName, setFileName] = useState('');

  const handlePickFile = () => {
    // Hidden file input for Web/Mobile trigger
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.onchange = (e: any) => {
        const file = e.target.files[0];
        if (file) setFileName(file.name);
      };
      input.click();
    } else {
      // For mobile testing simulation (actual DocumentPicker would be better for native)
      setFileName(`data_${Date.now()}.${format.toLowerCase()}`);
    }
  };

  const handleUpload = () => {
    if (!fileName) {
      Alert.alert('Error', 'Please choose a file first');
      return;
    }
    Alert.alert('Upload Success', `Successfully uploaded ${userType} data in ${format} format.`);
    setFileName('');
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.pageHeading}>DATA MANAGEMENT</Text>
      
      <View style={styles.occupancyCard}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
          <View style={[styles.userCardIcon, { backgroundColor: '#4F46E51A' }]}>
            <MaterialIcons name="cloud-upload" size={24} color="#4F46E5" />
          </View>
          <Text style={{ marginLeft: 16, fontSize: 18, fontWeight: '900', color: '#1E1E2D' }}>Bulk Upload</Text>
        </View>

        <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#666', marginBottom: 8 }}>CHOOSE FORMAT</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
          {['PDF', 'JSON', 'CSV', 'PNG'].map(f => (
            <TouchableOpacity key={f} onPress={() => setFormat(f)}
              style={[
                { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12, borderWidth: 1.5, borderColor: '#F0F2F5', backgroundColor: '#F8FAFC' },
                format === f && { borderColor: '#4F46E5', backgroundColor: '#E0E7FF' }
              ]}>
              <Text style={{ fontWeight: '800', fontSize: 12, color: format === f ? '#4F46E5' : '#64748B' }}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#666', marginBottom: 8 }}>SELECT CATEGORY</Text>
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 25 }}>
          {['Student', 'Warden'].map(t => (
            <TouchableOpacity key={t} onPress={() => setUserType(t)}
              style={[
                { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 15, borderWidth: 1.5, borderColor: '#F0F2F5' },
                userType === t && { borderColor: '#8A2BE2', backgroundColor: '#F5F3FF' }
              ]}>
              <MaterialIcons name={t === 'Student' ? 'person' : 'security'} size={20} color={userType === t ? '#8A2BE2' : '#64748B'} />
              <Text style={{ marginLeft: 8, fontWeight: 'bold', color: userType === t ? '#8A2BE2' : '#64748B' }}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity onPress={handlePickFile}
          style={{ 
            borderWidth: 2, borderStyle: 'dashed', borderColor: '#CBD5E1', 
            borderRadius: 20, padding: 30, alignItems: 'center', marginBottom: 30,
            backgroundColor: fileName ? '#F0FDF4' : '#F8FAFC' 
          }}>
          <MaterialIcons name={fileName ? "description" : "attach-file"} size={32} color={fileName ? "#22C55E" : "#94A3B8"} />
          <Text style={{ marginTop: 10, color: fileName ? "#166534" : "#64748B", fontWeight: 'bold' }}>
            {fileName ? fileName : 'SELECT FILE FROM SYSTEM'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleUpload} activeOpacity={0.8}>
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}  style={{ borderRadius: 16, paddingVertical: 18, alignItems: 'center', elevation: 8, shadowColor: '#FF00FF', shadowOpacity: 0.3, shadowRadius: 10 }}>
            <Text style={{ color: 'white', fontSize: 16, fontWeight: '900', letterSpacing: 1 }}>PROCESS UPLOAD</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

// ── HOSTEL LIST PAGE ─────────────────────────────────────────
export function HostelListPage({ route, navigation }: any) {
  const { type } = route.params;
  const admin = useAdmin();
  const hostels = type === 'Girl' ? admin.girlsHostels : admin.boysHostels;
  const isGirl = type === 'Girl';
  const themeColor = isGirl ? '#E11D48' : '#1976D2';

  return (
    <LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.page, { paddingTop: 16 }]}>
        <Text style={styles.pageHeading}>{isGirl ? 'Girls Hostels' : 'Boys Hostels'}</Text>
        <View style={{ height: 20 }} />
        {hostels.map(h => (
          <TouchableOpacity key={h.name} activeOpacity={0.8}
            style={styles.hostelListItem}
            onPress={() => navigation.navigate('HostelDetail', { hostelName: h.name })}>
            <View style={[styles.hostelListIconBox, { backgroundColor: themeColor + '14' }]}>
              <MaterialIcons name="apartment" size={20} color={themeColor} />
            </View>
            <View style={{ marginLeft: 16, flex: 1 }}>
              <Text style={styles.hostelListTitle}>{h.name}</Text>
            </View>
            <MaterialIcons name="arrow-forward-ios" size={20} color="#BDBDBD" />
          </TouchableOpacity>
        ))}
        <View style={{ height: 60 }} />
      </ScrollView>
    </LinearGradient>
  );
}


// ── HOSTEL DETAIL PAGE ───────────────────────────────────────
export function HostelDetailPage({ route }: any) {
  const { hostelName } = route.params;
  const admin = useAdmin();
  const h = admin.hostels.find(x => x.name === hostelName);
  const [rooms, setRooms] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    setLoading(true);
    admin.fetchRooms(hostelName).then(data => {
      setRooms(data);
      setLoading(false);
    });
  }, [hostelName]);

  if (!h) return <LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={{ flex: 1 }}><Text>Not found</Text></LinearGradient>;

  const isGirl = h.type === 'Girl';
  const [c1, c2] = isGirl ? ['#E11D48', '#F43F5E'] : ['#0D47A1', '#1976D2'];

  const [selectedCot, setSelectedCot] = useState<{ type: string; count: number; available: number } | null>(null);

  const filteredRooms = rooms.filter(r => {
    const isTargetType = !selectedCot || r.cotType === selectedCot.type;
    const vacancy = (r.capacity || 0) - (r.occupants?.length || 0);
    return isTargetType && vacancy > 0;
  });

  return (
    <LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.page, { paddingTop: 20 }]}>
        <LinearGradient colors={[c1, c2]} style={styles.hostelSummaryCard} >
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <MaterialIcons name="groups" size={20} color="white" />
              <Text style={styles.summaryValue}>{h.totalStudents}</Text>
              <Text style={styles.summaryLabel}>TOTAL</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <MaterialIcons name="chair" size={20} color="white" />
              <Text style={styles.summaryValue}>{h.vacancies}</Text>
              <Text style={styles.summaryLabel}>VACANCY</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={{ height: 30 }} />
        <Text style={styles.adminSectionLabel}>ROOM CATEGORIES</Text>
        <View style={{ height: 16 }} />

        {Object.entries(h.cotAvailability).map(([type, available]) => {
          const cotCount = type.includes('4') ? 4 : type.includes('6') ? 6 : type.includes('8') ? 8 : 2;
          const isAvailable = available > 0;
          return (
            <View key={type} style={styles.cotTypeRow}>
              <LinearGradient 
                colors={isAvailable ? [c1, c2] : ['#E0E0E0', '#BDBDBD']} 
                style={styles.cotIconBox}
              >
                <MaterialIcons name="bed" size={20} color="white" />
              </LinearGradient>
              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text style={styles.cotTypeTitle}>{cotCount}-Cot Setup</Text>
                <Text style={styles.cotTypeSub}>
                  {isAvailable ? `${available} Units Free` : 'Full'}
                </Text>
              </View>
              {isAvailable && (
                <TouchableOpacity onPress={() => setSelectedCot({ type, count: cotCount, available })}>
                  <Text style={{ color: c1, fontWeight: 'bold' }}>VIEW</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        <Modal visible={!!selectedCot} transparent animationType="fade" onRequestClose={() => setSelectedCot(null)}>
          <View style={styles.modalOverlay}>
            <View style={styles.vacantModal}>
              <View style={[styles.modalHeader, { backgroundColor: c1 }]}>
                <Text style={styles.modalTitle}>{hostelName} - {selectedCot?.count}-Cot Rooms</Text>
                <TouchableOpacity onPress={() => setSelectedCot(null)}>
                  <MaterialIcons name="close" size={20} color="white" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.modalBody}>
                <Text style={styles.modalSubtitle}>Room-wise Vacancy Details</Text>
                <ScrollView contentContainerStyle={styles.roomsGrid} showsVerticalScrollIndicator={false}>
                  {filteredRooms.map((rv, i) => (
                    <View key={i} style={styles.roomSlotCard}>
                      <View style={[styles.roomIconBg, { backgroundColor: c1 + '14' }]}>
                        <MaterialIcons name="meeting-room" size={20} color={c1} />
                      </View>
                      <View style={{ marginTop: 8 }}>
                        <Text style={styles.roomNumText}>Room {rv.roomNumber}</Text>
                        <View style={styles.vacancyBadge}>
                          <View style={styles.greenPulse} />
                          <Text style={styles.vacancyBadgeText}>{rv.capacity - rv.occupants.length} Left</Text>
                        </View>
                        <Text style={{ fontSize: 12, color: '#999', marginTop: 2 }}>{rv.cotType}</Text>
                      </View>
                    </View>
                  ))}
                  {filteredRooms.length === 0 && (
                    <View style={styles.noDataBox}>
                      <MaterialIcons name="info-outline" size={30} color="#CCC" />
                      <Text style={styles.noDataText}>No vacant {selectedCot?.count}-Cot rooms found in this hostel.</Text>
                    </View>
                  )}
                </ScrollView>
              </View>
            </View>
          </View>
        </Modal>

        <View style={{ height: 60 }} />
      </ScrollView>
    </LinearGradient>
  );
}


// ── REQUEST DETAIL PAGE ──────────────────────────────────────
export function RequestDetailPage({ route, navigation }: any) {
  const { reqId } = route.params;
  const admin = useAdmin();
  const req = admin.requests.find(r => r.id === reqId);
  if (!req) return <LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={{ flex: 1 }}><Text>Not found</Text></LinearGradient>;

  const confirm = (action: string, fn: () => Promise<void>) => {
    console.log(`[Admin] confirm called: ${action} for ${reqId}`);
    
    const executeAction = async () => {
      try {
        console.log(`[Admin] Calling ${action} function...`);
        await fn(); 
        console.log(`[Admin] ${action} success!`);
        if (Platform.OS === 'web') {
          window.alert(`Request ${action}d successfully`);
        } else {
          Alert.alert('Success', `Request ${action}d successfully`);
        }
        navigation.goBack(); 
      } catch (err: any) {
        console.error(`[Admin] ${action} error:`, err);
        const msg = err.response?.data?.error || err.message || 'Unknown error';
        if (Platform.OS === 'web') {
            window.alert(`Error: ${msg}`);
        } else {
            Alert.alert('Error', `Failed to ${action} request: ${msg}`);
        }
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`${action} this request?`)) {
        executeAction();
      }
    } else {
      Alert.alert(`Confirm ${action}`, `${action} this request?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Yes', onPress: () => { executeAction(); } },
      ]);
    }
  };

  return (
    <LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.detailCard}>
          {([
            ['Student', req.studentName], ['Roll No', req.rollNumber],
            ['Department', req.department], 
            ['Old Room', req.currentRoom || 'N/A'],
            ['Old Hostel', req.currentHostel || 'N/A'],
            req.type === 'Room Change' ? ['New Room', req.allocatedRoom?.roomNumber || 'Pending Allocation'] : null,
            req.type === 'Room Change' ? ['New Hostel', req.targetHostel || 'N/A'] : null,
            ['Old Floor', req.floor || 'N/A'],
            (req.type === 'Room Change' && req.allocatedRoom?.floor) ? ['New Floor', req.allocatedRoom.floor] : null,
            ['Request Type', req.type],
            ['Reason', req.reason], ['Warden', req.wardenName],
            ['Warden Status', req.wardenStatus], ['Status', req.status],
            ['Phone', req.phoneNumber], ['Parent Details', req.parentsDetails],
          ] as [string, string][]).filter(Boolean).map(([l, v]) => (
            <View key={l} style={styles.detailRow}>
              <Text style={styles.detailLabel}>{l}</Text>
              <Text style={styles.detailValue}>{v}</Text>
            </View>
          ))}
        </View>

        {req.status === 'Pending' && (
          <View style={{ flexDirection: 'row', marginTop: 20, gap: 10 }}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#E8F5E9' }]}
              onPress={async () => {
                console.log("Approve button pressed");
                confirm('Approve', async () => { await admin.acceptRequest(reqId, req.allocatedRoom); });
              }}>
              <MaterialIcons name="check-circle" size={20} color="#2E7D32" />
              <Text style={{ color: '#2E7D32', fontWeight: 'bold', fontSize: 13 }}>Approve</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FFF8E1' }]}
              onPress={async () => {
                console.log("Hold button pressed");
                confirm('Hold', async () => { await admin.holdRequest(reqId); });
              }}>
              <MaterialIcons name="pause-circle-outline" size={20} color="#F57F17" />
              <Text style={{ color: '#F57F17', fontWeight: 'bold', fontSize: 13 }}>Hold</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FFEBEE' }]}
              onPress={async () => {
                console.log("Reject button pressed");
                confirm('Reject', async () => { await admin.rejectRequest(reqId); });
              }}>
              <MaterialIcons name="cancel" size={20} color="#C62828" />
              <Text style={{ color: '#C62828', fontWeight: 'bold', fontSize: 13 }}>Reject</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </LinearGradient>
  );
}

// ── ADMIN HOME ───────────────────────────────────────────────
export default function AdminHome() {
  const { logout } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const admin = useAdmin();
  const { user } = useAuth();
  const [activeIdx, setActiveIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifViewed, setNotifViewed] = useState(false);
  const totalPending = admin.pendingUsersCount + admin.pendingRequestsCount;
  const prevPendingRef = useRef(totalPending);

  // Only reset badge if new notifications arrive (count increases)
  useEffect(() => {
    if (totalPending > prevPendingRef.current) {
      setNotifViewed(false);
    }
    prevPendingRef.current = totalPending;
  }, [totalPending]);

  // Listen for new registrations
  React.useEffect(() => {
    socket.on('userRegistered', (data: any) => {
      Alert.alert(
        'New Registration',
        `${data.name} has registered as a ${data.role} for ${data.hostelName}.`,
        [{ text: 'OK' }]
      );
    });
    return () => {
      socket.off('userRegistered');
    };
  }, []);

  const handleSelect = (i: number) => { setActiveIdx(i); setDrawerOpen(false); };
  const handleLogout = () => { setDrawerOpen(false); logout(); navigation.replace('Login'); };

  const handleNavigate = (page: string, params?: any) => {
    navigation.navigate(page, params);
  };

  const renderPage = () => {
    switch (activeIdx) {
      case 0: return <DashboardPage onSetActiveIdx={setActiveIdx} />;
      case 1: return <HostelCategoryPage onNavigate={handleNavigate} />;
      case 2: return <UsersPage />;
      case 3: return <RequestsPage onNavigate={handleNavigate} />;
      case 4: return <UploadPage />;
      default: return <DashboardPage onSetActiveIdx={setActiveIdx} />;
    }
  };

  return (
    <LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={{ flex: 1 }}>
      {/* AppBar – Flutter admin: gradient circle for menu icon */}
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => setDrawerOpen(true)} style={{ padding: 10 }}>
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}  style={styles.appBarCircle} >
            <MaterialIcons name="format-list-bulleted" size={22} color="white" />
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ flex: 1 }} />

        <TouchableOpacity onPress={() => { setActiveIdx(0); setNotifViewed(true); }}>
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}  style={styles.appBarCircle} >
            <MaterialIcons name="notifications" size={20} color="white" />
            {(totalPending > 0 && !notifViewed) && (
              <View style={styles.appBarBadge}>
                <Text style={styles.appBarBadgeText}>{totalPending}</Text>
              </View>
            )}
          </LinearGradient>
        </TouchableOpacity>
        <View style={{ width: 12 }} />
        <TouchableOpacity onPress={() => setShowProfile(true)}>
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}  style={[styles.appBarCircle, { borderWidth: 2, borderColor: 'white', marginRight: 16 }]} >
            <MaterialIcons name="person" size={20} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1 }}>
        {renderPage()}
      </View>

      {/* Drawer */}
      <Modal visible={drawerOpen} transparent animationType="none" onRequestClose={() => setDrawerOpen(false)}>
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <View style={{ width: 215, backgroundColor: 'white' }}>
            <AdminDrawer activeIdx={activeIdx} onSelect={handleSelect} onLogout={handleLogout} />
          </View>
          <Pressable style={{ flex: 1, backgroundColor: '#00000040' }} onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>

      {/* Profile Modal */}
      <Modal visible={showProfile} transparent animationType="fade" onRequestClose={() => setShowProfile(false)}>
        <View style={styles.profileModalOverlay}>
          <LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={styles.profileModalContent}>
            <View style={styles.profileHeader}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}  style={styles.profileAvatar} >
                <MaterialIcons name="person" size={40} color="white" />
              </LinearGradient>
              <TouchableOpacity onPress={() => setShowProfile(false)} style={styles.profileCloseBtn}>
                <MaterialIcons name="close" size={20} color="#5B146F" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user.name || 'Admin'}</Text>
              <Text style={styles.profileRole}>{user.role || 'Super Admin'}</Text>
              
              <View style={styles.profileDetailRow}>
                <MaterialIcons name="email" size={20} color="#5B146F" />
                <Text style={styles.profileDetailText}>{user.email || 'admin@hostel.com'}</Text>
              </View>
              
              <View style={styles.profileDetailRow}>
                <MaterialIcons name="verified-user" size={20} color="#5B146F" />
                <Text style={styles.profileDetailText}>Authorized Access</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.profileLogoutBtn} onPress={handleLogout}>
              <Text style={{ color: 'white', fontWeight: 'bold' }}>LOGOUT</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </Modal>
    </LinearGradient>
  );
}

// ── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  appBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: 55, paddingBottom: 10, paddingHorizontal: 6,
  },
  appBarCircle: {
    width: 40, height: 40, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
    position: 'relative',
  },
  appBarBadge: {
    position: 'absolute', top: 2, right: 2,
    backgroundColor: '#FF3D00', minWidth: 16, height: 16,
    borderRadius: 8, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'white',
  },
  appBarBadgeText: { color: 'white', fontSize: 12, fontWeight: 'bold' },

  page: { paddingHorizontal: 26, paddingTop: 50, paddingBottom: 30 },
  pageHeading: { fontSize: 20, fontWeight: '800', color: '#5B146F', letterSpacing: 1.3, marginBottom: 4 },

  welcomeCard: { 
    borderRadius: 15, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 12,
    elevation: 8, shadowColor: '#FF00FF', shadowOpacity: 0.35, shadowRadius: 15, shadowOffset: { width: 0, height: 8 }
  },
  welcomeText: { fontSize: 16, fontWeight: '900', color: 'white' },

  occupancyCard: {
    backgroundColor: 'white', borderRadius: 18, padding: 20, marginBottom: 12,
    elevation: 10, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 20, shadowOffset: { width: 0, height: 10 },
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)',
  },

  searchBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'white',
    borderRadius: 15, paddingHorizontal: 12, paddingVertical: 8, marginVertical: 10,
    elevation: 4, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: '#1E1E2D' },

  filterTab: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 25, backgroundColor: '#F0F2F5', borderWidth: 1, borderColor: '#E0E0E0' },
  filterTabActive: { backgroundColor: '#4F46E5', borderColor: '#4F46E5' },
  filterTabText: { fontSize: 14, fontWeight: '700', color: '#666' },

  profileModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  profileModalContent: { width: '85%', borderRadius: 30, padding: 25, paddingTop: 100, elevation: 20 },
  profileHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  profileAvatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', elevation: 10 },
  profileCloseBtn: { padding: 10 },
  profileInfo: { marginVertical: 20 },
  profileName: { fontSize: 24, fontWeight: '900', color: '#1E1E2D' },
  profileRole: { fontSize: 16, color: '#5B146F', fontWeight: 'bold', marginBottom: 20 },
  profileDetailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  profileDetailText: { marginLeft: 12, fontSize: 15, color: '#4A4A6A' },
  profileLogoutBtn: { 
    backgroundColor: '#E11D48', paddingVertical: 14, borderRadius: 15, 
    alignItems: 'center', marginTop: 10, elevation: 5, shadowColor: '#E11D48', shadowOpacity: 0.3, shadowRadius: 10
  },
  occupancyTitle: { fontSize: 16, fontWeight: '900', color: '#1A237E', letterSpacing: -0.5 },
  insightBadge: { backgroundColor: '#1A237E14', padding: 10, borderRadius: 8 },
  progressBg: { height: 8, flexDirection: 'row', borderRadius: 12, overflow: 'hidden', backgroundColor: '#F5F5F5' },
  progressFill: { backgroundColor: '#2E7D32' },
  progressVacant: { backgroundColor: '#E53935' },
  tagRow: { flexDirection: 'row', alignItems: 'center' },
  tagDot: { width: 8, height: 8, borderRadius: 6, marginRight: 6 },
  tagText: { fontSize: 12, fontWeight: 'bold', color: '#78909C' },
  metricsLabel: { fontSize: 15, fontWeight: '900', color: '#5C5C70', letterSpacing: 1.5, marginBottom: 10, paddingLeft: 4 },

  metricCard: {
    padding: 16, backgroundColor: 'white', borderRadius: 15,
    flexDirection: 'row', alignItems: 'center', elevation: 4, borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
    shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
  },
  metricIcon: { padding: 12, borderRadius: 14 },
  metricLabel: { fontSize: 14, fontWeight: '700', color: '#546E7A' },
  metricValue: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },

  categoryCard: {
    backgroundColor: 'white', borderRadius: 18, padding: 24,
    flexDirection: 'row', alignItems: 'center', elevation: 10,
    borderWidth: 1, borderColor: '#F5F5F5',
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 10 },
  },
  categoryIcon: { 
    width: 64, height: 64, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
    elevation: 5, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }
  },
  categoryTitle: { fontSize: 16, fontWeight: '900', color: '#1E1E2D' },

  userCard: {
    backgroundColor: 'white', borderRadius: 18, padding: 20,
    flexDirection: 'row', alignItems: 'center', elevation: 8, borderWidth: 1,
    borderColor: '#F5F5F5',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 15, shadowOffset: { width: 0, height: 8 },
  },
  userCardIcon: { padding: 12, borderRadius: 16 },
  userCount: { borderRadius: 12, paddingHorizontal: 15, paddingVertical: 6 },

  // Hostel List items (minimalist as per User Request in Flutter source)
  hostelListItem: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 12,
    backgroundColor: 'white', borderRadius: 15, padding: 20,
    borderWidth: 1, borderColor: '#F5F5F5',
    shadowColor: '#000', shadowOpacity: 0.02, shadowRadius: 5, elevation: 1,
  },
  hostelListIconBox: { padding: 10, borderRadius: 10 },
  hostelListTitle: { fontSize: 16, fontWeight: 'bold', color: '#1E1E2D' },

  hostelSummaryCard: {
    width: '100%', padding: 24, borderRadius: 18,
    elevation: 8, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 15, shadowOffset: { width: 0, height: 8 },
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  summaryItem: { alignItems: 'center' },
  summaryValue: { color: 'white', fontSize: 24, fontWeight: '900', marginTop: 8 },
  summaryLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: 'bold' },
  summaryDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.24)' },

  adminSectionLabel: { fontSize: 14, fontWeight: '900', color: '#9E9EB8', letterSpacing: 1.2 },
  cotTypeRow: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 12,
    backgroundColor: 'white', borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#F5F5F5',
  },
  cotIconBox: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cotTypeTitle: { fontSize: 16, fontWeight: 'bold', color: '#1E1E2D' },
  cotTypeSub: { fontSize: 13, color: '#9E9E9E', marginTop: 2 },

  filterChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10,
    borderWidth: 1, borderColor: '#ddd', backgroundColor: 'white',
  },
  filterText: { fontWeight: 'bold', fontSize: 13, color: '#555' },

  reqCard: {
    backgroundColor: 'white', borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center', elevation: 1,
  },
  reqTypeIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  hostelCard: {
    backgroundColor: 'white', borderRadius: 14, padding: 16, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center', elevation: 1,
  },
  hostelIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  hostelName: { fontSize: 16, fontWeight: '800', color: '#1E1E2D' },

  hostelStatCard: { flex: 1, backgroundColor: 'white', borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1, elevation: 1 },

  detailCard: { backgroundColor: 'white', borderRadius: 16, padding: 16, elevation: 2 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  detailLabel: { color: '#888', fontWeight: '600', fontSize: 13 },
  detailValue: { color: '#333', fontWeight: 'bold', fontSize: 13, maxWidth: '55%', textAlign: 'right' },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', padding: 12, borderRadius: 12, gap: 6,
  },

  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center', padding: 20,
  },
  vacantModal: {
    width: '100%', backgroundColor: 'white', borderRadius: 15,
    overflow: 'hidden', maxHeight: '80%',
  },
  modalHeader: {
    padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  modalTitle: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  modalBody: { padding: 20 },
  modalSubtitle: { fontSize: 14, color: '#666', marginBottom: 15, fontWeight: '600' },
  roomsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between',
  },
  roomSlotCard: {
    width: '48%', backgroundColor: 'white', borderRadius: 16, padding: 16,
    marginBottom: 12, borderWidth: 1, borderColor: '#F0F0F0',
    elevation: 3, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10,
  },
  roomIconBg: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  roomNumText: { fontSize: 15, fontWeight: '800', color: '#1E1E2D' },
  vacancyBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  greenPulse: { width: 6, height: 6, borderRadius: 6, backgroundColor: '#4CAF50' },
  vacancyBadgeText: { fontSize: 12, fontWeight: 'bold', color: '#4CAF50' },
  noDataBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
  noDataText: { color: '#AAA', marginTop: 10, fontSize: 13, textAlign: 'center' },
  roomText: { fontSize: 12, fontWeight: 'bold', color: '#1E1E2D' },
  userListItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'white',
    padding: 12, borderRadius: 16, marginBottom: 8, elevation: 1,
  },
  userShortIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 6, borderRadius: 6, marginTop: 4 },
  miniActionBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center' },
});


