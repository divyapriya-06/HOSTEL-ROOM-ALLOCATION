import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Modal, Pressable, Alert, FlatList,
} from 'react-native';
import { useAuth } from '../../core/AuthContext';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useAdmin } from '../../core/AdminContext';

// Original: brandGradient = [0xFF8A2BE2, 0xFFFF00FF]
// bg gradient = [0xFFFCF4FF, 0xFFF4EDFF]
const BRAND: [string, string] = ['#8A2BE2', '#FF00FF'];
const BG: [string, string, string] = ['#FCF4FF', '#F4EDFF', '#FFFFFF'];

const MENUS = [
  { icon: 'dashboard' as const, label: 'Dashboard' },
  { icon: 'apartment' as const, label: 'My Hostel' },
  { icon: 'assignment' as const, label: 'Requests' },
  { icon: 'exit-to-app' as const, label: 'Vacate' },
  { icon: 'history' as const, label: 'Activity' },
  { icon: 'person-remove' as const, label: 'Student Exit' },
];

// ── Drawer (exact Flutter warden drawer) ─────────────────────
function DrawerContent({ activeMenu, onSelect, onLogout, wardenName, hostelName }: {
  activeMenu: string; onSelect: (m: string) => void; onLogout: () => void;
  wardenName: string; hostelName: string;
}) {
  return (
    <View style={styles.drawerRoot}>
      {/* Header */}
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.drawerHeader} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        {/* Avatar */}
        <View style={styles.drawerAvatar}>
          <MaterialIcons name="person" size={26} color="white" />
        </View>
        <View style={{ height: 10 }} />
        <Text style={styles.drawerPortalTitle}>Warden Portal</Text>
        <View style={{ height: 2 }} />
        <Text style={styles.drawerSubtitle}>{wardenName}  •  {hostelName}</Text>
      </LinearGradient>

      <View style={{ height: 12 }} />

      {/* Nav items */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 8 }}>
        {MENUS.map((m, index) => {
          const active = activeMenu === m.label;
          return (
            <TouchableOpacity key={m.label} onPress={() => onSelect(m.label)}
              style={{ borderRadius: 30, overflow: 'hidden', marginVertical: 2 }}>
              <View style={[styles.drawerItem,
                active && { backgroundColor: '#FF7043' + '14' }]}>
                {/* Icon circle */}
                {active ? (
                  <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.drawerIconCircle} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                    <MaterialIcons name={m.icon} size={22} color="white" />
                  </LinearGradient>
                ) : (
                  <View style={[styles.drawerIconCircle, { backgroundColor: '#F0F2F5' }]}>
                    <MaterialIcons name={m.icon} size={22} color="rgba(74,74,106,0.6)" />
                  </View>
                )}
                <Text style={[styles.drawerItemText,
                  active
                    ? { color: '#FF7043', fontWeight: 'bold' }
                    : { color: '#4A4A6A', fontWeight: '600' }
                ]}>{m.label}</Text>
                {active && (
                  <>
                    <View style={{ flex: 1 }} />
                    <View style={{ width: 6, height: 6, borderRadius: 6, backgroundColor: '#FF7043', marginRight: 6 }} />
                  </>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Divider */}
      <View style={{ height: 1, backgroundColor: '#E0E0E0' }} />

      {/* Logout */}
      <View style={{ paddingHorizontal: 8, paddingVertical: 8, paddingBottom: 50 }}>
        <TouchableOpacity onPress={onLogout}>
          <View style={[styles.drawerItem, { backgroundColor: '#FF7043' + '14' }]}>
            <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.drawerIconCircle} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <MaterialIcons name="logout" size={22} color="white" />
            </LinearGradient>
            <Text style={[styles.drawerItemText, { color: '#FF7043', fontWeight: 'bold' }]}>Logout</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Account Dialog (exact Flutter _showAccountDetails) ───────
function AccountDialog({ visible, onClose, wardenName, wardenId, hostelName, floor }: {
  visible: boolean; onClose: () => void;
  wardenName: string; wardenId: string; hostelName: string; floor: string;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.dialogOverlay}>
        <View style={styles.dialog}>
          {/* Header */}
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.dialogHeader} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <View style={styles.dialogAvatar}>
              <MaterialIcons name="person" size={30} color="white" />
            </View>
            <View style={{ height: 10 }} />
            <Text style={styles.dialogName}>{wardenName}</Text>
            <Text style={styles.dialogSub}>{wardenName} • {hostelName}</Text>
          </LinearGradient>

          {/* Details */}
          <View style={styles.dialogBody}>
            <DialogRow icon="badge" label="Warden ID" value={wardenId} />
            <DialogRow icon="apartment" label="Hostel" value={hostelName} />
            <DialogRow icon="layers" label="Floor" value={floor} />
            <View style={{ height: 16 }} />
            <TouchableOpacity onPress={onClose}
              style={[styles.dialogCloseBtn, { borderColor: '#FF7043' + '50' }]}>
              <Text style={{ color: '#FF7043', fontWeight: 'bold' }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function DialogRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6 }}>
      <View style={[styles.dialogRowIcon, { backgroundColor: '#FFB74D' + '1F' }]}>
        <MaterialIcons name={icon} size={20} color="#FF7043" />
      </View>
      <View style={{ marginLeft: 12 }}>
        <Text style={{ fontSize: 12, color: '#9E9E9E', fontWeight: '600' }}>{label}</Text>
        <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#333' }}>{value}</Text>
      </View>
    </View>
  );
}

// ── Dashboard Page ───────────────────────────────────────────
function DashboardPage({ wardenName, hostelName }: { wardenName: string; hostelName: string }) {
  const admin = useAdmin();
  const hostel = admin.hostels.find(h => h.name === hostelName);
  const totalCapacity = hostel ? hostel.totalStudents + hostel.vacancies : 0;
  const occPercent = totalCapacity > 0 ? ((hostel!.totalStudents / totalCapacity) * 100).toFixed(1) : '0';
  const occRate = totalCapacity > 0 ? hostel!.totalStudents / totalCapacity : 0;

  return (
    <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
      {/* Welcome card */}
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.welcomeCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <Text style={styles.welcomeText}>Welcome {wardenName} 👋</Text>
      </LinearGradient>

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
          <View style={[styles.progressFill, { flex: Math.max(occRate, 0.01) }]} />
          <View style={[styles.progressVacant, { flex: Math.max(1 - occRate, 0.01) }]} />
        </View>
        <View style={{ height: 16 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={styles.tagRow}>
            <View style={[styles.tagDot, { backgroundColor: '#2E7D32' }]} />
            <Text style={styles.tagText}>Occupancy {occPercent}%</Text>
          </View>
          <View style={styles.tagRow}>
            <View style={[styles.tagDot, { backgroundColor: '#C62828' }]} />
            <Text style={styles.tagText}>Vacancy {hostel?.vacancies ?? 0}</Text>
          </View>
        </View>
      </View>

      {/* NEW REGISTRATION NOTIFICATION */}
      {(() => {
        const pendingCount = admin.students.filter(s => s.hostelName === hostelName && s.status === 'Pending').length;
        if (pendingCount === 0) return null;
        return (
          <TouchableOpacity style={[styles.occupancyCard, { backgroundColor: '#4F46E510', borderColor: '#4F46E540', borderWidth: 1, marginBottom: 12 }]}
            onPress={() => Alert.alert('New Registrations', `There are ${pendingCount} new students waiting for approval.`)}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
               <View style={{ backgroundColor: '#4F46E5', padding: 10, borderRadius: 10 }}>
                  <MaterialIcons name="person-add" size={20} color="white" />
               </View>
               <View style={{ marginLeft: 15, flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#4F46E5' }}>New Registrations</Text>
                  <Text style={{ fontSize: 12, color: '#666' }}>{pendingCount} students waiting for approval</Text>
               </View>
               <MaterialIcons name="chevron-right" size={20} color="#4F46E5" />
            </View>
          </TouchableOpacity>
        );
      })()}

      {/* Exit Clearance Notification */}
      {(() => {
        const vacatedCount = admin.students.filter(s => s.hostelName === hostelName && s.status === 'Vacated').length;
        if (vacatedCount === 0) return null;
        return (
          <TouchableOpacity style={[styles.occupancyCard, { backgroundColor: '#E5393510', borderColor: '#E5393540', borderWidth: 1 }]}
            onPress={() => Alert.alert('Exit Clearance', `There are ${vacatedCount} students who have vacated. Please perform final exit clearance.`)}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
               <View style={{ backgroundColor: '#E53935', padding: 10, borderRadius: 10 }}>
                  <MaterialIcons name="exit-to-app" size={20} color="white" />
               </View>
               <View style={{ marginLeft: 15, flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#E53935' }}>Exit Clearance Required</Text>
                  <Text style={{ fontSize: 12, color: '#666' }}>{vacatedCount} students ready for account deletion</Text>
               </View>
               <MaterialIcons name="chevron-right" size={20} color="#E53935" />
            </View>
          </TouchableOpacity>
        );
      })()}

      <Text style={styles.metricsLabel}>METRICS OVERVIEW</Text>
      <MetricCard icon="groups" label="Total Students" value={`${hostel?.totalStudents ?? 0}`} color="#4F46E5" />
      <View style={{ height: 10 }} />
      <MetricCard icon="verified-user" label="Warden Count" value={`${hostel?.totalWardens ?? 0}`} color="#00796B" />
      <View style={{ height: 10 }} />
      <MetricCard icon="apartment" label="Total Hostels" value="1" color="#E11D48" />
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

// ── My Hostel Page ───────────────────────────────────────────
function MyHostelPage({ hostelName }: { hostelName: string }) {
  const admin = useAdmin();
  const [selectedCot, setSelectedCot] = useState<{ label: string; key: string; color: string; count: number } | null>(null);
  const [rooms, setRooms] = useState<any[]>([]);
  const hostel = admin.hostels.find(h => h.name === hostelName);

  React.useEffect(() => {
    admin.fetchRooms(hostelName).then(data => setRooms(data));
  }, [hostelName]);

  if (!hostel) return <View style={styles.page}><Text>No hostel found</Text></View>;

  const totalCapacity = hostel.totalStudents + hostel.vacancies;
  const occupancyPercent = totalCapacity > 0
    ? ((hostel.totalStudents / totalCapacity) * 100).toFixed(1) : '0';

  const filteredRooms = rooms.filter(r => {
    const isTargetType = !selectedCot || r.cotType === selectedCot.key;
    const vacancy = (r.capacity || 0) - (r.occupants?.length || 0);
    return isTargetType && vacancy > 0;
  });

  return (
    <ScrollView contentContainerStyle={styles.page}>
      {/* Header */}
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hostelHeader} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <View style={styles.hostelHeaderIcon}>
          <MaterialIcons name="apartment" size={32} color="white" />
        </View>
        <View style={{ width: 16 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.hostelName}>{hostel.name}</Text>
          <Text style={styles.hostelSubHeader}>HOSTEL STATISTICS OVERVIEW</Text>
          <View style={{ height: 8 }} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={styles.headerBadge}>
              <MaterialIcons name="groups" size={12} color="white" />
              <Text style={styles.headerBadgeText}>{hostel.totalStudents} Students</Text>
            </View>
            <View style={styles.headerBadge}>
              <MaterialIcons name="door-front" size={12} color="white" />
              <Text style={styles.headerBadgeText}>{hostel.vacancies} Vacant</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <View style={{ height: 20 }} />
      <Text style={styles.sectionLabel}>HOSTEL METRICS</Text>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {[
          { title: 'TOTAL STRENGTH', value: `${totalCapacity}`, icon: 'groups' as const, color: '#1565C0' },
          { title: 'STUDENT COUNT', value: `${hostel.totalStudents}`, icon: 'person-outline' as const, color: '#2E7D32' },
          { title: 'WARDEN COUNT', value: `${hostel.totalWardens}`, icon: 'security' as const, color: '#6A1B9A' },
          { title: 'OCCUPANCY RATE', value: `${occupancyPercent}%`, icon: 'pie-chart' as const, color: '#E65100' },
          { title: 'VACANT COUNT', value: `${hostel.vacancies}`, icon: 'door-front' as const, color: '#C62828' },
          { title: 'TOTAL ROOMS', value: `${rooms.length}`, icon: 'hotel' as const, color: '#00695C' },
        ].map(s => (
          <View key={s.title} style={[styles.statCard, { borderColor: s.color + '20' }]}>
            <View style={[styles.statCardIcon, { backgroundColor: s.color + '1A' }]}>
              <MaterialIcons name={s.icon} size={22} color={s.color} />
            </View>
            <Text style={[styles.statCardValue, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statCardLabel}>{s.title}</Text>
          </View>
        ))}
      </View>

      <View style={{ height: 24 }} />
      <Text style={styles.sectionLabel}>VACANCY BY COT TYPE</Text>

      {[
        { label: '2-Cot Room', key: '2-Cot', icon: 'looks-two' as const, color: '#1565C0', count: 2 },
        { label: '4-Cot Room', key: '4-Cot', icon: 'looks-4' as const, color: '#2E7D32', count: 4 },
        { label: '6-Cot Room', key: '6-Cot', icon: 'looks-6' as const, color: '#6A1B9A', count: 6 },
      ].map(c => {
        const available = hostel.cotAvailability[c.key] ?? 0;
        return (
          <View key={c.label} style={[styles.cotCard, { borderColor: c.color + '25' }]}>
            <View style={[styles.cotIcon, { backgroundColor: c.color + '1A' }]}>
              <MaterialIcons name={c.icon} size={20} color={c.color} />
            </View>
            <View style={{ flex: 1, marginLeft: 16 }}>
              <Text style={styles.cotLabel}>{c.label}</Text>
              <Text style={{ color: '#888', fontSize: 12 }}>Available rooms</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.cotCount, { color: c.color }]}>{available}</Text>
              {available > 0 && (
                <TouchableOpacity onPress={() => setSelectedCot({ ...c })}>
                  <Text style={{ color: c.color, fontWeight: 'bold', fontSize: 12 }}>VIEW</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        );
      })}

      {/* Vacant Rooms Modal */}
      <Modal visible={!!selectedCot} transparent animationType="fade" onRequestClose={() => setSelectedCot(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.vacantModal}>
            <View style={[styles.modalHeader, { backgroundColor: selectedCot?.color }]}>
              <Text style={styles.modalTitle}>{hostelName} - {selectedCot?.label}</Text>
              <TouchableOpacity onPress={() => setSelectedCot(null)}>
                <MaterialIcons name="close" size={20} color="white" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <Text style={styles.modalSubtitle}>Room-wise Vacancy Details</Text>
              <ScrollView contentContainerStyle={styles.roomsGrid} showsVerticalScrollIndicator={false}>
                {filteredRooms.map((rv: any, i: number) => (
                  <View key={i} style={styles.roomSlotCard}>
                    <View style={[styles.roomIconBg, { backgroundColor: selectedCot?.color + '14' }]}>
                      <MaterialIcons name="meeting-room" size={20} color={selectedCot?.color} />
                    </View>
                    <View style={{ marginTop: 8 }}>
                      <Text style={styles.roomNumText}>Room {rv.roomNumber}</Text>
                      <View style={styles.vacancyBadge}>
                        <View style={styles.greenPulse} />
                        <Text style={styles.vacancyBadgeText}>{rv.capacity - rv.occupants.length} Left</Text>
                      </View>
                    </View>
                  </View>
                ))}
                {filteredRooms.length === 0 && (
                  <View style={styles.noDataBox}>
                    <MaterialIcons name="info-outline" size={30} color="#CCC" />
                    <Text style={styles.noDataText}>No vacant rooms found for this category.</Text>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

// ── Request Detail Modal (New) ────────────────────────────────
function RequestDetailModal({ visible, onClose, request, hostelName }: {
  visible: boolean; onClose: () => void; request: any; hostelName: string;
}) {
  const admin = useAdmin();
  const [viewState, setViewState] = useState<'details' | 'select_room'>('details');
  const [rooms, setRooms] = useState<any[]>([]);

  React.useEffect(() => {
    if (visible && request?.type === 'Room Change' && viewState === 'select_room') {
      admin.fetchRooms(hostelName).then(setRooms);
    }
  }, [visible, viewState, request?.type, hostelName]);

  if (!request) return null;

  const handleApprove = async (allocatedRoom?: any) => {
    try {
        await admin.updateRequest(request._id, {
            wardenStatus: 'Approved',
            allocatedRoom: allocatedRoom || request.allocatedRoom
        });
        Alert.alert('Success', 'Request approved by Warden');
        onClose();
    } catch (err) {
        Alert.alert('Error', 'Failed to approve request');
    }
  };

  const handleAction = async (newStatus: string) => {
    try {
        await admin.updateRequest(request._id, { wardenStatus: newStatus });
        Alert.alert('Updated', `Request status set to ${newStatus}`);
        onClose();
    } catch (err) {
        Alert.alert('Error', 'Failed to update request');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.detailModal}>
          <View style={[styles.modalHeader, { backgroundColor: BRAND[1] }]}>
            <Text style={styles.modalTitle}>{request.type} Detail</Text>
            <TouchableOpacity onPress={onClose}><MaterialIcons name="close" size={20} color="white" /></TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={{ padding: 20 }}>
            {viewState === 'details' ? (
              <>
                <Text style={{ fontSize: 16, fontWeight: '900', color: '#1A1A2E', marginBottom: 15 }}>{request.studentName}</Text>
                <DetailRow icon="badge" label="Roll Number" value={request.rollNumber} />
                <DetailRow icon="meeting-room" label="Current Room" value={request.currentRoom} />
                <DetailRow icon="notes" label="Reason" value={request.reason} />
                <DetailRow icon="info" label="Admin Status" value={request.status} />
                <DetailRow icon="verified-user" label="Warden Status" value={request.wardenStatus} />

                <View style={{ height: 30 }} />
                {request.wardenStatus === 'Pending' && (
                  <View style={{ gap: 10 }}>
                    <TouchableOpacity onPress={() => request.type === 'Room Change' ? setViewState('select_room') : handleApprove()}
                      style={[styles.actionBtn, { backgroundColor: '#43A047' }]}>
                      <Text style={styles.actionBtnText}>Approve Request</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleAction('Rejected')}
                      style={[styles.actionBtn, { backgroundColor: '#E53935' }]}>
                      <Text style={styles.actionBtnText}>Reject Request</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleAction('Holding')}
                      style={[styles.actionBtn, { backgroundColor: '#1E88E5' }]}>
                      <Text style={styles.actionBtnText}>Put on Hold</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            ) : (
              <>
                <TouchableOpacity onPress={() => setViewState('details')} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                  <MaterialIcons name="arrow-back" size={20} color="#333" />
                  <Text style={{ marginLeft: 8, fontWeight: 'bold' }}>Select Room to Allocate</Text>
                </TouchableOpacity>
                {rooms.map(r => {
                    const vacancies = r.capacity - r.occupants.length;
                    if (vacancies <= 0) return null;
                    return (
                        <TouchableOpacity key={r._id} style={styles.roomSelectCard} onPress={() => handleApprove(r)}>
                            <Text style={{ fontWeight: 'bold', fontSize: 16 }}>Room {r.roomNumber}</Text>
                            <Text style={{ color: '#666', fontSize: 12 }}>{r.cotType} • {vacancies} vacancies</Text>
                        </TouchableOpacity>
                    );
                })}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function DetailRow({ icon, label, value }: any) {
    return (
        <View style={{ flexDirection: 'row', marginBottom: 12 }}>
            <MaterialIcons name={icon} size={22} color="#FF7043" style={{ marginTop: 2 }} />
            <View style={{ marginLeft: 12 }}>
                <Text style={{ fontSize: 12, color: '#999', fontWeight: 'bold' }}>{label.toUpperCase()}</Text>
                <Text style={{ fontSize: 15, color: '#333', fontWeight: '600' }}>{value || 'N/A'}</Text>
            </View>
        </View>
    );
}

// ── Requests Page ─────────────────────────────────────────────
function RequestsPage({ hostelName }: { hostelName: string }) {
  const admin = useAdmin();
  const [filter, setFilter] = useState('All');
  const [selectedReq, setSelectedReq] = useState<any>(null);
  const filters = ['All', 'Pending', 'Approved', 'Rejected', 'Holding'];

  const myReqs = admin.requests
    .filter(r => r.currentHostel === hostelName)
    .sort((a, b) => {
      if (a.wardenStatus === 'Pending' && b.wardenStatus !== 'Pending') return -1;
      if (a.wardenStatus !== 'Pending' && b.wardenStatus === 'Pending') return 1;
      return 0;
    });

  const filtered = filter === 'All' ? myReqs : myReqs.filter(r => r.wardenStatus === filter);

  return (
    <View style={{ flex: 1 }}>
      {/* Branded Header */}
      <View style={{ padding: 20, backgroundColor: 'white', elevation: 2 }}>
        <Text style={{ fontSize: 24, fontWeight: '900', color: BRAND[1], letterSpacing: -0.5 }}>Student Requests</Text>
      </View>

      <View style={{ height: 58, backgroundColor: 'white' }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center', gap: 10 }}>
          {filters.map(f => {
            const isSelected = filter === f;
            return (
              <TouchableOpacity key={f} onPress={() => setFilter(f)}>
                <LinearGradient colors={isSelected ? BRAND : ['#F5F5F5', '#F5F5F5']} 
                  style={{ paddingHorizontal: 16, paddingVertical: 6, borderRadius: 15, elevation: isSelected ? 4 : 0 }}>
                  <Text style={{ color: isSelected ? 'white' : '#757575', fontWeight: isSelected ? 'bold' : '500', fontSize: 13 }}>{f}</Text>
                </LinearGradient>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {filtered.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: BRAND[1] + '14', alignItems: 'center', justifyContent: 'center' }}>
            <MaterialIcons name="assignment" size={40} color={BRAND[1] + '80'} />
          </View>
          <Text style={{ color: '#888', marginTop: 16, fontWeight: '600', fontSize: 16 }}>No requests found</Text>
          <Text style={{ color: '#AAA', fontSize: 13 }}>All clear for now!</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(r: any) => r._id || r.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
          renderItem={({ item }: { item: any }) => {
            const isPending = item.wardenStatus === 'Pending';
            const statusColor = item.wardenStatus === 'Approved' ? '#43A047'
              : item.wardenStatus === 'Rejected' ? '#E53935'
                : item.wardenStatus === 'Holding' ? '#1E88E5' : '#FB8C00';

            return (
              <TouchableOpacity onPress={() => setSelectedReq(item)}
                style={[styles.reqCard, isPending && { borderColor: BRAND[1] + '30', borderWidth: 1.5, elevation: 6 }]}>
                <View style={[styles.reqTypeIcon, { backgroundColor: statusColor + '14' }]}>
                  <MaterialIcons name={item.type === 'Room Change' ? 'swap-horiz' : 'exit-to-app'} size={22} color={statusColor} />
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={{ fontWeight: '800', fontSize: 16, color: '#1A1A2E' }}>{item.studentName}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 }}>
                    <MaterialIcons name="label-important-outline" size={13} color="#AAA" />
                    <Text style={{ fontSize: 12, color: '#666', fontWeight: '500', marginLeft: 3 }}>{item.type}  •  Room {item.currentRoom}</Text>
                  </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: statusColor + '14', borderColor: statusColor + '20', borderWidth: 1 }]}>
                  <Text style={{ color: statusColor, fontWeight: 'bold', fontSize: 12 }}>{item.wardenStatus}</Text>
                </View>
                <MaterialIcons name="chevron-right" size={20} color="#BDBDBD" style={{ marginLeft: 8 }} />
              </TouchableOpacity>
            );
          }}
        />
      )}

      <RequestDetailModal 
        visible={!!selectedReq} 
        onClose={() => setSelectedReq(null)} 
        request={selectedReq} 
        hostelName={hostelName} 
      />
    </View>
  );
}

// ── Vacate Page ───────────────────────────────────────────────
function VacatePage({ hostelName }: { hostelName: string }) {
  const admin = useAdmin();
  const [name, setName] = useState('');
  const [roll, setRoll] = useState('');
  const [room, setRoom] = useState('');
  const [reason, setReason] = useState('');

  const submit = () => {
    if (!name || !roll || !room || !reason) { Alert.alert('Error', 'Please fill all fields'); return; }
    admin.addRequest({
      studentId: 'V-' + Date.now(),
      studentName: name,
      rollNumber: roll,
      currentRoom: room,
      currentHostel: hostelName,
      floor: 'Any',
      type: 'Vacate Hostel',
      reason,
      status: 'Pending',
      wardenStatus: 'Approved',
      timestamp: new Date()
    });
    Alert.alert('Success', 'Vacate request submitted');
    setName(''); setRoll(''); setRoom(''); setReason('');
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hostelHeader, { padding: 22 }]}>
        <View style={styles.hostelHeaderIcon}>
          <MaterialIcons name="exit-to-app" size={32} color="white" />
        </View>
        <View style={{ marginLeft: 16, flex: 1 }}>
          <Text style={{ color: 'white', fontSize: 20, fontWeight: '900' }}>Hostel Vacating</Text>
          <Text style={{ color: 'white', opacity: 0.8, fontSize: 13 }}>Submit on behalf of student</Text>
        </View>
      </LinearGradient>

      <View style={{ height: 24 }} />
      <Text style={styles.sectionLabel}>STUDENT DETAILS</Text>
      <View style={styles.formCard}>
        <FormField label="Student Name" value={name} onChange={setName} icon="person" />
        <FormField label="Roll Number" value={roll} onChange={setRoll} icon="badge" />
        <FormField label="Room No." value={room} onChange={setRoom} icon="meeting-room" />
        <FormField label="Reason" value={reason} onChange={setReason} icon="notes" multiline />
      </View>

      <View style={{ height: 20 }} />
      <TouchableOpacity onPress={submit}>
        <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.submitBtn}>
          <MaterialIcons name="send" size={20} color="white" style={{ marginRight: 8 }} />
          <Text style={{ color: 'white', fontWeight: '900', fontSize: 16 }}>Submit Request</Text>
        </LinearGradient>
      </TouchableOpacity>
      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

function FormField({ label, value, onChange, icon, multiline }: any) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 12, fontWeight: '600', color: '#666', marginBottom: 4 }}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF8F0', borderRadius: 12, borderWidth: 1, borderColor: '#EEE', paddingHorizontal: 12 }}>
        <MaterialIcons name={icon} size={22} color="#FF7043" />
        <Pressable style={{ flex: 1, marginLeft: 10, paddingVertical: multiline ? 10 : 12 }}>
          <Text style={{ fontSize: 14, color: value ? '#333' : '#AAA' }}>{value || label}</Text>
        </Pressable>
        {/* Placeholder for real input if needed. using modal for simplicity or just inline */}
      </View>
    </View>
  );
}

// ── Student Exit Page ──────────────────────────────────────────
function StudentExitPage({ hostelName }: { hostelName: string }) {
  const admin = useAdmin();
  // Case-insensitive hostel name matching
  const vacatedStudents = admin.students.filter(s => 
    s.hostelName?.toLowerCase() === hostelName?.toLowerCase() && 
    (s.status === 'Vacated' || s.status?.toLowerCase() === 'vacated')
  );

  const handleDelete = (student: any) => {
    const studentId = student._id || student.id || student.studentId;
    console.log('DEBUG: Student object:', student);
    
    if (!studentId) {
      Alert.alert('Debug Tool', `Missing ID! Student data: ${JSON.stringify(student)}`);
      return;
    }

    Alert.alert(
      'Delete Account',
      `Delete ${student.name} (Roll: ${student.rollNo})?\nID: ${studentId}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: async () => {
            try {
              console.log('🗑️ Attempting delete for ID:', studentId);
              await admin.deleteUser(studentId, 'student');
              Alert.alert('Success', 'Student account deleted. Refreshing list...');
              // Forced refresh
              setTimeout(() => {
                admin.fetchUsers();
                admin.fetchRequests();
              }, 1000);
            } catch (err: any) {
              console.error('❌ Deletion failed:', err);
              Alert.alert('Error', `Failed to delete student: ${err.message || 'Unknown error'}`);
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hostelHeader, { padding: 22 }]}>
        <View style={styles.hostelHeaderIcon}>
          <MaterialIcons name="person-remove" size={32} color="white" />
        </View>
        <View style={{ marginLeft: 16, flex: 1 }}>
          <Text style={{ color: 'white', fontSize: 20, fontWeight: '900' }}>Student Exit Clearance</Text>
          <Text style={{ color: 'white', opacity: 0.8, fontSize: 13 }}>Finalize departure & delete data</Text>
        </View>
        <TouchableOpacity onPress={() => admin.fetchUsers()} style={{ padding: 10 }}>
           <MaterialIcons name="refresh" size={20} color="white" />
        </TouchableOpacity>
      </LinearGradient>

      <View style={{ height: 24 }} />
      <Text style={styles.sectionLabel}>PENDING EXIT CLEARANCE</Text>

      {vacatedStudents.length === 0 ? (
        <View style={styles.noDataBox}>
          <MaterialIcons name="verified" size={50} color="#43A04750" />
          <Text style={{ color: '#666', marginTop: 15, fontWeight: '700' }}>All clear!</Text>
          <Text style={{ color: '#999', fontSize: 12 }}>No students pending for exit clearance.</Text>
        </View>
      ) : (
        vacatedStudents.map(s => (
          <View key={s._id} style={styles.reqCard}>
            <View style={[styles.reqTypeIcon, { backgroundColor: '#FF704314' }]}>
              <MaterialIcons name="person" size={20} color="#FF7043" />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={{ fontWeight: '800', fontSize: 16, color: '#1A1A2E' }}>{s.name}</Text>
              <Text style={{ color: '#666', fontSize: 12 }}>{s.rollNo} • Status: Vacated</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(s)}
              style={{ backgroundColor: '#E53935', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 }}>
              <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 13 }}>DELETE</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

// ── Activity Page ─────────────────────────────────────────────
function ActivityPage() {
  const activities = [
    { icon: 'swap-horiz' as const, text: 'Meera submitted room change request', time: '2h ago', color: '#1E88E5' },
    { icon: 'exit-to-app' as const, text: 'Sneha submitted vacate request', time: '1d ago', color: '#FB8C00' },
    { icon: 'person-add' as const, text: 'New student Riya registered', time: '2d ago', color: '#2E7D32' },
  ];
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.sectionLabel}>RECENT ACTIVITY</Text>
      <View style={{ height: 12 }} />
      {activities.map((a, i) => (
        <View key={i} style={styles.reqCard}>
          <View style={[styles.reqTypeIcon, { backgroundColor: a.color + '1A' }]}>
            <MaterialIcons name={a.icon} size={22} color={a.color} />
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={{ fontWeight: '600', fontSize: 14, color: '#333' }}>{a.text}</Text>
            <Text style={{ color: '#BDBDBD', fontSize: 12, marginTop: 2 }}>{a.time}</Text>
          </View>
        </View>
      ))}
      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

// ── Allocation Page ───────────────────────────────────────────
function AllocationPage({ hostelName }: { hostelName: string }) {
  const admin = useAdmin();
  const [viewState, setViewState] = useState<'categories' | 'rooms' | 'form'>('categories');
  const [selectedCot, setSelectedCot] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<any | null>(null);
  const [rooms, setRooms] = useState<any[]>([]);

  const [name, setName] = useState('');
  const [roll, setRoll] = useState('');

  React.useEffect(() => {
    if (viewState === 'rooms' && hostelName) {
      admin.fetchRooms(hostelName).then(data => setRooms(data));
    }
  }, [viewState, hostelName]);

  const vacantRooms = rooms.filter(r => r.cotType === selectedCot && (r.capacity - r.occupants.length) > 0);

  const renderContent = () => {
    switch (viewState) {
      case 'categories':
        return (
          <View>
             <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hostelHeader, { padding: 22 }]}>
              <View style={styles.hostelHeaderIcon}>
                <MaterialIcons name="add-to-photos" size={32} color="white" />
              </View>
              <View style={{ marginLeft: 16, flex: 1 }}>
                <Text style={{ color: 'white', fontSize: 20, fontWeight: '900' }}>Room Allocation</Text>
                <Text style={{ color: 'white', opacity: 0.8, fontSize: 13 }}>Select a cot type to allocate</Text>
              </View>
            </LinearGradient>
            <View style={{ height: 24 }} />
            <Text style={styles.sectionLabel}>AVAILABLE COT TYPES</Text>
            {['2-Cot', '4-Cot', '6-Cot'].map(cot => (
              <TouchableOpacity key={cot} onPress={() => { setSelectedCot(cot); setViewState('rooms'); }}
                style={styles.cotCard}>
                <View style={[styles.cotIcon, { backgroundColor: '#1565C01A' }]}>
                  <MaterialIcons name={cot.startsWith('2') ? 'looks-two' : cot.startsWith('4') ? 'looks-4' : 'looks-6'} size={20} color="#1565C0" />
                </View>
                <View style={{ flex: 1, marginLeft: 16 }}>
                  <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#1A1A2E' }}>{cot} Room</Text>
                </View>
                <MaterialIcons name="chevron-right" size={20} color="#AAA" />
              </TouchableOpacity>
            ))}
          </View>
        );
      case 'rooms':
        return (
          <View>
            <TouchableOpacity onPress={() => setViewState('categories')} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
              <MaterialIcons name="arrow-back-ios" size={22} color="#333" />
              <Text style={{ fontSize: 16, fontWeight: '900', color: '#333' }}>Select Room - {selectedCot}</Text>
            </TouchableOpacity>
            {vacantRooms.map(r => (
              <TouchableOpacity key={r._id} style={styles.reqCard} onPress={() => { setSelectedRoom(r); setViewState('form'); }}>
                <View style={[styles.reqTypeIcon, { backgroundColor: BRAND[1] + '14' }]}>
                  <MaterialIcons name="meeting-room" size={22} color={BRAND[1]} />
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={{ fontWeight: '900', fontSize: 16, color: '#1A1A2E' }}>Room {r.roomNumber}</Text>
                  <Text style={{ color: '#43A047', fontWeight: '800', fontSize: 12 }}>{r.capacity - r.occupants.length} Vacancies Available</Text>
                </View>
                <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 }}>
                  <Text style={{ color: 'white', fontWeight: 'bold' }}>Allocate</Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
            {vacantRooms.length === 0 && (
                 <View style={{ alignItems: 'center', marginTop: 40 }}>
                    <MaterialIcons name="info-outline" size={40} color="#CCC" />
                    <Text style={{ color: '#999', marginTop: 10 }}>No vacant {selectedCot} rooms found.</Text>
                 </View>
            )}
          </View>
        );
      case 'form':
        return (
          <View>
            <TouchableOpacity onPress={() => setViewState('rooms')} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
              <MaterialIcons name="arrow-back-ios" size={22} color="#333" />
              <Text style={{ fontSize: 16, fontWeight: '900', color: '#333' }}>New Student Allocation</Text>
            </TouchableOpacity>
            <View style={styles.formCard}>
              <Text style={{ fontSize: 12, fontWeight: '900', color: '#8D6E63', marginBottom: 12 }}>Room {selectedRoom?.roomNumber} • {selectedCot}</Text>
              <FormField label="Student Name" value={name} onChange={setName} icon="person" />
              <FormField label="Roll Number" value={roll} onChange={setRoll} icon="badge" />
            </View>
            <TouchableOpacity onPress={() => {
               if(!name || !roll) return Alert.alert('Error', 'Full fill basic details');
               // Submit a request that is immediately approved for allocation
               admin.addRequest({
                studentName: name,
                rollNumber: roll,
                currentRoom: selectedRoom!.roomNumber,
                currentHostel: hostelName,
                floor: 'Any',
                type: 'Room Change', // Or 'Room Allocation' if supported, but backend 'Room Change' logic handles moving
                reason: 'Direct Allocation',
                status: 'Approved',
                wardenStatus: 'Approved',
                allocatedRoom: selectedRoom
              });
              Alert.alert('Success', 'Allocation completed and student moved.');
              setViewState('categories');
              setName(''); setRoll('');
            }}>
              <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.submitBtn}>
                <Text style={{ color: 'white', fontWeight: '900', fontSize: 16 }}>Confirm Allocation</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        );
    }
  };


  return (
    <ScrollView contentContainerStyle={styles.page}>
      {renderContent()}
      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

// ── MAIN WardenHome ───────────────────────────────────────────
export default function WardenHome() {
  const { user, logout } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const wardenName = user.name ?? 'Warden';
  const hostelName = user.hostelName ?? 'Yamuna';
  const wardenId = user.uid ?? 'W1024';
  const floor = user.floor ?? '2nd Floor';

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
      case 'Dashboard': return <DashboardPage wardenName={wardenName} hostelName={hostelName} />;
      case 'My Hostel': return <MyHostelPage hostelName={hostelName} />;
      case 'Requests': return <RequestsPage hostelName={hostelName} />;
      case 'Allocation': return <AllocationPage hostelName={hostelName} />;
      case 'Vacate': return <VacatePage hostelName={hostelName} />;
      case 'Activity': return <ActivityPage />;
      case 'Student Exit': return <StudentExitPage hostelName={hostelName} />;
      default: return <DashboardPage wardenName={wardenName} hostelName={hostelName} />;
    }
  };

  return (
    <LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }} style={{ flex: 1 }} locations={[0, 0.5, 1]}>
      {/* AppBar – Flutter style: gradient menu circle, gradient notification + avatar with border */}
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => setDrawerOpen(true)} style={{ padding: 10 }}>
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.appBarCircle} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <MaterialIcons name="menu" size={22} color="white" />
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ flex: 1 }} />

        <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.appBarCircle} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          <MaterialIcons name="notifications" size={20} color="white" />
        </LinearGradient>

        <View style={{ width: 10 }} />

        <TouchableOpacity onPress={() => setAccountOpen(true)}>
          <LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.appBarCircle, { borderWidth: 2, borderColor: 'white', marginRight: 16 }]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <MaterialIcons name="person" size={20} color="white" />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Page */}
      <View style={{ flex: 1 }}>
        {renderPage()}
      </View>

      {/* Drawer */}
      <Modal visible={drawerOpen} transparent animationType="none" onRequestClose={() => setDrawerOpen(false)}>
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <View style={{ width: 215, backgroundColor: 'white' }}>
            <DrawerContent
              activeMenu={activeMenu}
              onSelect={handleSelect}
              onLogout={handleLogout}
              wardenName={wardenName}
              hostelName={hostelName}
            />
          </View>
          <Pressable style={{ flex: 1, backgroundColor: '#00000040' }} onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>

      {/* Account Dialog */}
      <AccountDialog
        visible={accountOpen}
        onClose={() => setAccountOpen(false)}
        wardenName={wardenName}
        wardenId={wardenId}
        hostelName={hostelName}
        floor={floor}
      />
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
  },

  // Drawer
  drawerRoot: { flex: 1 },
  drawerHeader: {
    paddingTop: 80, paddingBottom: 20, paddingHorizontal: 16,
    borderBottomRightRadius: 30,
  },
  drawerAvatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 2, borderColor: 'white',
    alignItems: 'center', justifyContent: 'center',
  },
  drawerPortalTitle: { color: 'white', fontSize: 17, fontWeight: '900' },
  drawerSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '500' },
  drawerItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 8, borderRadius: 30,
  },
  drawerIconCircle: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  drawerItemText: { fontSize: 13, marginLeft: 12 },

  // Account Dialog
  dialogOverlay: { flex: 1, backgroundColor: '#00000060', alignItems: 'center', justifyContent: 'center' },
  dialog: { backgroundColor: 'white', borderRadius: 15, width: '85%', overflow: 'hidden' },
  dialogHeader: {
    paddingHorizontal: 16, paddingTop: 24, paddingBottom: 20, alignItems: 'center',
  },
  dialogAvatar: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 2, borderColor: 'white',
    alignItems: 'center', justifyContent: 'center',
  },
  dialogName: { color: 'white', fontSize: 16, fontWeight: '900' },
  dialogSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  dialogBody: { padding: 20 },
  dialogRowIcon: {
    width: 34, height: 34, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },
  dialogCloseBtn: {
    borderWidth: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center',
  },

  // Pages
  page: { padding: 16, paddingBottom: 40 },
  sectionLabel: {
    fontSize: 12, fontWeight: '900', color: '#8D6E63',
    letterSpacing: 1.5, paddingLeft: 4, marginBottom: 10,
  },
  metricsLabel: {
    fontSize: 12, fontWeight: '900', color: '#8D6E63',
    letterSpacing: 1.5, paddingLeft: 4, marginBottom: 10,
  },

  welcomeCard: { borderRadius: 15, padding: 20, marginBottom: 12 },
  welcomeText: { fontSize: 16, fontWeight: '900', color: 'white' },

  occupancyCard: {
    backgroundColor: 'white', borderRadius: 18, padding: 20, marginBottom: 12,
    elevation: 3, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 20, shadowOffset: { width: 0, height: 10 },
  },
  occupancyTitle: { fontSize: 16, fontWeight: '900', color: '#1A237E' },
  insightBadge: { backgroundColor: '#1A237E14', padding: 10, borderRadius: 8 },
  progressBg: { height: 8, flexDirection: 'row', borderRadius: 12, overflow: 'hidden', backgroundColor: '#F5F5F5' },
  progressFill: { backgroundColor: '#43A047' },
  progressVacant: { backgroundColor: '#E53935' },
  tagRow: { flexDirection: 'row', alignItems: 'center' },
  tagDot: { width: 8, height: 8, borderRadius: 6, marginRight: 6 },
  tagText: { fontSize: 12, fontWeight: 'bold', color: '#78909C' },

  metricCard: {
    padding: 18, backgroundColor: 'white', borderRadius: 15,
    flexDirection: 'row', alignItems: 'center', elevation: 1, borderWidth: 1,
  },
  metricIcon: { padding: 12, borderRadius: 14 },
  metricLabel: { fontSize: 14, fontWeight: '700', color: '#546E7A' },
  metricValue: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5, marginTop: 2 },

  // Hostel page
  hostelHeader: { borderRadius: 26, padding: 22, flexDirection: 'row', alignItems: 'center' },
  hostelHeaderIcon: {
    width: 62, height: 62, borderRadius: 31,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center', justifyContent: 'center',
  },
  hostelName: { color: 'white', fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  hostelSubHeader: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '800', letterSpacing: 1.2, marginTop: 2 },
  headerBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 15,
    paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)',
  },
  headerBadgeText: { color: 'white', fontSize: 12, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: {
    width: '47%', backgroundColor: 'white', borderRadius: 14,
    padding: 14, alignItems: 'center', borderWidth: 1, elevation: 1,
  },
  statCardIcon: { padding: 10, borderRadius: 12, marginBottom: 8 },
  statCardValue: { fontSize: 20, fontWeight: '900' },
  statCardLabel: { fontSize: 12, fontWeight: '900', color: '#8D6E63', letterSpacing: 1, textAlign: 'center', marginTop: 4 },
  cotCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'white', borderRadius: 14, padding: 16,
    marginBottom: 12, borderWidth: 1, elevation: 2, borderColor: '#EEE',
  },
  cotIcon: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cotLabel: { fontWeight: 'bold', fontSize: 15, color: '#333' },
  cotCount: { fontSize: 28, fontWeight: '900' },

  // Form
  formCard: { backgroundColor: 'white', borderRadius: 15, padding: 18, elevation: 4, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 },
  submitBtn: { borderRadius: 16, padding: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', elevation: 6, shadowColor: BRAND[1], shadowOpacity: 0.3, shadowRadius: 12 },

  // Requests
  reqCard: {
    backgroundColor: 'white', borderRadius: 14, padding: 14,
    flexDirection: 'row', alignItems: 'center', marginBottom: 12, elevation: 2, borderColor: '#EEE', borderWidth: 1,
  },
  reqTypeIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  reqType: { fontWeight: 'bold', fontSize: 15, color: '#1A1A2E' },
  reqStudent: { color: '#666', fontSize: 13, marginTop: 2 },
  acceptBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center' },
  rejectBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#FFEBEE', alignItems: 'center', justifyContent: 'center' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },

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
  modalSubtitle: { fontSize: 13, color: '#666', marginBottom: 15, fontWeight: '600' },
  roomsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between',
  },
  roomSlotCard: {
    width: '48%', backgroundColor: 'white', borderRadius: 16, padding: 16,
    marginBottom: 12, borderWidth: 1, borderColor: '#F0F0F0',
    elevation: 3, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10,
  },
  roomIconBg: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  roomNumText: { fontSize: 15, fontWeight: '800', color: '#1A1A2E' },
  vacancyBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  greenPulse: { width: 6, height: 6, borderRadius: 6, backgroundColor: '#43A047' },
  vacancyBadgeText: { fontSize: 12, fontWeight: 'bold', color: '#43A047' },
  noDataBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
  noDataText: { color: '#AAA', marginTop: 10, fontSize: 12, textAlign: 'center' },
  detailModal: {
    width: '100%', backgroundColor: 'white', borderRadius: 15,
    overflow: 'hidden', maxHeight: '90%',
  },
  actionBtn: {
    paddingVertical: 14, borderRadius: 12, alignItems: 'center',
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.1,
  },
  actionBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  roomSelectCard: {
    padding: 16, backgroundColor: '#F5F5F5', borderRadius: 12,
    marginBottom: 8, borderWidth: 1, borderColor: '#EEE',
  },
  roomText: { fontSize: 12, fontWeight: 'bold', color: '#1E1E2D' },
});
