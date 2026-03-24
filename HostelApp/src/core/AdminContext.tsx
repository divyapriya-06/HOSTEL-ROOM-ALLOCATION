import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from './api';
import { socket } from './socket';

export interface HostelData {
  _id?: string;
  name: string;
  type: 'Girl' | 'Boy';
  totalStudents: number;
  totalWardens: number;
  vacancies: number;
  cotAvailability: { [key: string]: number };
  vacantRooms?: { room: string; vacancies: number }[];
}

export interface RequestData {
  _id?: string;
  id: string; // compatibility
  studentName: string;
  rollNumber: string;
  department: string;
  currentRoom: string;
  currentHostel: string;
  floor: string;
  wardenName: string;
  wardenStatus: string;
  reason: string;
  type: string;
  targetHostel: string;
  phoneNumber: string;
  parentsDetails: string;
  status: string;
  allocatedRoom?: any;
  createdAt?: string;
}

interface AdminContextType {
  hostels: HostelData[];
  requests: RequestData[];
  totalStudents: number;
  totalWardens: number;
  totalHostels: number;
  totalVacancies: number;
  girlsStudentsCount: number;
  boysStudentsCount: number;
  girlsWardensCount: number;
  boysWardensCount: number;
  girlsHostels: HostelData[];
  boysHostels: HostelData[];
  pendingRequestsCount: number;
  pendingUsersCount: number;
  students: any[];
  wardens: any[];
  acceptRequest: (reqId: string, allocatedRoom?: any) => Promise<void>;
  rejectRequest: (reqId: string) => Promise<void>;
  holdRequest: (reqId: string) => Promise<void>;
  addRequest: (req: any) => Promise<void>;
  updateRequest: (reqId: string, data: Partial<RequestData> & { allocatedRoom?: any }) => Promise<void>;
  fetchUsers: () => void;
  approveUser: (id: string, role: 'student' | 'warden') => Promise<void>;
  holdUser: (id: string, role: 'student' | 'warden') => Promise<void>;
  deleteUser: (id: string, role: 'student' | 'warden') => Promise<void>;
  fetchRooms: (hostelName: string) => Promise<any[]>;
  fetchRequests: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | null>(null);

const INITIAL_HOSTELS: HostelData[] = [];
const INITIAL_REQUESTS: RequestData[] = [];

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hostels, setHostels] = useState<HostelData[]>([]);
  const [requests, setRequests] = useState<RequestData[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [wardens, setWardens] = useState<any[]>([]);

  const fetchHostels = async () => {
    try {
      const res = await api.get(`/hostels?t=${Date.now()}`);
      setHostels(res.data);
    } catch (err) { console.error('Fetch hostels error:', err); }
  };

  const fetchRequests = async () => {
    try {
      const res = await api.get(`/requests?t=${Date.now()}`);
      const data = res.data.map((r: any) => ({ ...r, id: r._id }));
      setRequests(data);
    } catch (err) { console.error('Fetch requests error:', err); }
  };
  
  const fetchUsers = async () => {
    try {
      const sRes = await api.get(`/users/students?t=${Date.now()}`);
      const wRes = await api.get(`/users/wardens?t=${Date.now()}`);
      setStudents(sRes.data);
      setWardens(wRes.data);
    } catch (err) { console.error('Fetch users error:', err); }
  };

  useEffect(() => {
    fetchHostels();
    fetchRequests();
    fetchUsers();

    // Poll every 10 seconds to keep users list always fresh (catches missed socket events)
    const pollInterval = setInterval(() => {
      fetchUsers();
    }, 10000);

    // Socket listeners
    socket.connect();
    socket.on('hostelUpdated', (updated) => {
      setHostels(prev => prev.map(h => h._id === updated._id ? updated : h));
    });
    socket.on('hostelsUpdated', (all) => {
      setHostels(all);
    });
    socket.on('requestCreated', (newReq) => {
      setRequests(prev => [{ ...newReq, id: newReq._id }, ...prev]);
    });
    socket.on('requestUpdated', (updated) => {
      setRequests(prev => prev.map(r => r._id === updated._id ? { ...updated, id: updated._id } : r));
    });
    socket.on('userRegistered', () => {
      fetchUsers();
      fetchRequests();
    });
    socket.on('studentUpdated', (updated) => {
      setStudents(prev => prev.map(s => s._id === updated._id ? updated : s));
      fetchRequests(); // Refresh requests as well (e.g. if student status changed to Vacated)
    });

    return () => {
      clearInterval(pollInterval);
      socket.off('hostelUpdated');
      socket.off('hostelsUpdated');
      socket.off('requestCreated');
      socket.off('requestUpdated');
      socket.off('userRegistered');
      socket.off('studentUpdated');
      socket.disconnect();
    };
  }, []);

  const girlsHostels = hostels.filter(h => h.type === 'Girl');
  const boysHostels = hostels.filter(h => h.type === 'Boy');

  const totalStudents = hostels.reduce((s, h) => s + h.totalStudents, 0);
  const totalWardens = hostels.reduce((s, h) => s + h.totalWardens, 0);
  const totalHostels = hostels.length;
  const totalVacancies = hostels.reduce((s, h) => s + h.vacancies, 0);
  const girlsStudentsCount = girlsHostels.reduce((s, h) => s + h.totalStudents, 0);
  const boysStudentsCount = boysHostels.reduce((s, h) => s + h.totalStudents, 0);
  const girlsWardensCount = girlsHostels.reduce((s, h) => s + h.totalWardens, 0);
  const boysWardensCount = boysHostels.reduce((s, h) => s + h.totalWardens, 0);
  const pendingRequestsCount = requests.filter(r => r.status === 'Pending').length;
  const pendingUsersCount = [...students, ...wardens].filter(u => u.status === 'Pending').length;

  const fetchRooms = async (hostelName: string) => {
    try {
      const res = await api.get(`/hostels/${hostelName}/rooms?t=${Date.now()}`);
      return res.data;
    } catch (err) {
      console.error('Fetch rooms error:', err);
      return [];
    }
  };

  const acceptRequest = async (reqId: string, allocatedRoom?: any) => {
    try {
      console.log(`[AdminContext] Sending PUT to /requests/${reqId} with status: Approved`);
      await api.put(`/requests/${reqId}`, { status: 'Approved', allocatedRoom });
    } catch (err) { 
      console.error('Accept request error:', err);
      throw err;
    }
  };

  const rejectRequest = async (reqId: string) => {
    try {
      await api.put(`/requests/${reqId}`, { status: 'Rejected' });
    } catch (err) { 
      console.error('Reject request error:', err);
      throw err;
    }
  };

  const holdRequest = async (reqId: string) => {
    try {
      await api.put(`/requests/${reqId}`, { status: 'Holding' });
    } catch (err) { 
      console.error('Hold request error:', err);
      throw err;
    }
  };

  const addRequest = async (req: any) => {
    try {
      await api.post('/requests', req);
    } catch (err) { console.error('Add request error:', err); }
  };

  const updateRequest = async (reqId: string, data: any) => {
    try {
      await api.put(`/requests/${reqId}`, data);
    } catch (err) { 
      console.error('Update request error:', err);
      throw err;
    }
  };

  const approveUser = async (id: string, role: 'student' | 'warden') => {
    try {
      await api.put(`/users/${role}s/${id}/approve`);
      fetchUsers();
    } catch (err) { console.error('Approve user error:', err); }
  };

  const holdUser = async (id: string, role: 'student' | 'warden') => {
    try {
      await api.put(`/users/${role}s/${id}/hold`);
      fetchUsers();
    } catch (err) { console.error('Hold user error:', err); }
  };

  const deleteUser = async (id: string, role: 'student' | 'warden') => {
    try {
      console.log(`🔌 API: Deleting ${role} with ID: ${id}`);
      await api.delete(`/users/${role}s/${id}`);
      console.log(`✅ ${role} deleted successfully`);
      fetchUsers();
    } catch (err) { 
      console.error('Delete user error:', err);
      throw err;
    }
  };

  return (
    <AdminContext.Provider value={{
      hostels, requests,
      totalStudents, totalWardens, totalHostels, totalVacancies,
      girlsStudentsCount, boysStudentsCount, girlsWardensCount, boysWardensCount,
      girlsHostels, boysHostels, pendingRequestsCount, pendingUsersCount,
      students, wardens,
      acceptRequest, rejectRequest, holdRequest, addRequest, fetchUsers,
      approveUser, holdUser, deleteUser,
      fetchRooms, updateRequest, fetchRequests
    }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be inside AdminProvider');
  return ctx;
};
