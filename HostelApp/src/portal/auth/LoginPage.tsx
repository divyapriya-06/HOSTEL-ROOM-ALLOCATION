import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  TextInput, Alert, Modal, Image,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../../core/AuthContext';

// Flutter login_page.dart brand colors
// deepPurple = #673AB7 (Colors.deepPurple)
// pink border on logo

type Nav = NativeStackNavigationProp<any>;

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Student' | 'Warden'>('Student');
  const [rollNo, setRollNo] = useState('');
  const [hostelName, setHostelName] = useState('Yamuna');
  const [secretKey, setSecretKey] = useState('');
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation<Nav>();
  const { login: authLogin, setUser, register: authRegister } = useAuth();

  const login = async () => {
    const e = email.trim();
    const p = password.trim();
    if (!e || !p) {
      Alert.alert('Error', 'Please enter email and password'); return;
    }
    setLoading(true);
    try {
      await authLogin(e, p);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message;
      Alert.alert('Error', msg);
    } finally { 
      setLoading(false); 
    }
  };

  const register = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill all fields'); return;
    }
    setLoading(true);
    try {
      await authRegister({
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
        role: role.toLowerCase(),
        rollNo: role === 'Student' ? rollNo.trim() : undefined,
        secretKey: role === 'Warden' ? secretKey.trim() : undefined,
        hostelName: hostelName,
      });
      Alert.alert('Success', 'Registration Successful! Please Login.');
      setIsLogin(true);
    } catch (e: any) {
      const msg = e.response?.data?.message || e.message;
      Alert.alert('Error', msg);
    } finally { setLoading(false); }
  };

  const { user } = useAuth();

  React.useEffect(() => {
    if (user.uid) {
      if (user.role === 'admin') navigation.replace('AdminHome');
      else if (user.role === 'warden') navigation.replace('WardenHome');
      else navigation.replace('StudentHome');
    }
  }, [user.uid, user.role]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        {/* LOGO – same as Flutter: circle with pink border */}
        <View style={styles.logoWrapper}>
          <View style={styles.logoBorder}>
            <View style={styles.logoCircle}>
              <Image
                source={require('../../../assets/logo.png')}
                style={styles.logoImg}
                resizeMode="cover"
              />
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />

        {/* LOGIN / REGISTER SWITCH */}
        <View style={styles.switchRow}>
          <SwitchBtn label="LOGIN" active={isLogin} onPress={() => setIsLogin(true)} />
          <View style={{ width: 12 }} />
          <SwitchBtn label="REGISTER" active={!isLogin} onPress={() => setIsLogin(false)} />
        </View>

        <View style={{ height: 30 }} />

        {/* FORM */}
        {!isLogin && (
          <InputField value={name} onChangeText={setName} placeholder="Name" />
        )}
        <InputField value={email} onChangeText={setEmail} placeholder="Email" />
        <InputField value={password} onChangeText={setPassword} placeholder="Password" secure />

        {/* ROLE DROPDOWN (register only) */}
        {!isLogin && (
          <View style={styles.roleDropdown}>
            <Text style={styles.roleLabel}>Role</Text>
            <View style={styles.roleOptions}>
              {(['Student', 'Warden'] as const).map(r => (
                <TouchableOpacity key={r} onPress={() => setRole(r)}
                  style={[styles.roleOption, role === r && styles.roleOptionActive]}>
                  <Text style={[styles.roleOptionText, role === r && { color: 'white' }]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* HOSTEL SELECTOR (register only) */}
        {!isLogin && (
          <View style={{ marginBottom: 20 }}>
            <Text style={styles.roleLabel}>Select Hostel</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 8 }}>
              {['Yamuna', 'Narmadha', 'Ganga', 'Ruby', 'Sapphire', 'Diamond'].map(h => (
                <TouchableOpacity key={h} onPress={() => setHostelName(h)}
                  style={[styles.roleOption, hostelName === h && styles.roleOptionActive, { paddingHorizontal: 16 }]}>
                  <Text style={[styles.roleOptionText, hostelName === h && { color: 'white' }]}>{h}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Roll No for Student, Secret Key for Warden */}
        {!isLogin && role === 'Student' && (
          <InputField value={rollNo} onChangeText={setRollNo} placeholder="Roll Number (e.g. S21CS042)" />
        )}
        {!isLogin && role === 'Warden' && (
          <InputField value={secretKey} onChangeText={setSecretKey} placeholder="Staff Secret Key" secure />
        )}

        <View style={{ height: 30 }} />

        {/* MAIN BUTTON */}
        <TouchableOpacity
          style={styles.mainBtn}
          onPress={isLogin ? login : register}
          disabled={loading}
          activeOpacity={0.85}
        >
          <Text style={styles.mainBtnText}>{loading ? 'Please wait...' : (isLogin ? 'LOGIN' : 'REGISTER')}</Text>
        </TouchableOpacity>

        {/* GOOGLE SIGN IN (login only) */}
        {isLogin && (
          <>
            <View style={{ height: 24 }} />
            <Text style={styles.orText}>OR</Text>
            <View style={{ height: 18 }} />
            <TouchableOpacity style={styles.googleBtn} activeOpacity={0.85}>
              <Image
                source={require('../../../assets/google.png')}
                style={styles.googleIcon}
                resizeMode="contain"
              />
              <Text style={styles.googleBtnText}>SIGN IN WITH GOOGLE</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function SwitchBtn({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.switchBtn, active && styles.switchBtnActive]}
      activeOpacity={0.85}
    >
      <Text style={[styles.switchBtnText, active && styles.switchBtnTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function InputField({ value, onChangeText, placeholder, secure }: {
  value: string; onChangeText: (t: string) => void; placeholder: string; secure?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.inputWrap, focused && styles.inputWrapFocused]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={secure}
        placeholderTextColor="#656464"
        style={styles.inputField}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: 'white' },
  container: { paddingHorizontal: 40, paddingTop: 30, paddingBottom: 40 },

  // Logo  
  logoWrapper: { alignItems: 'center' },
  logoBorder: {
    borderRadius: 30, borderWidth: 3, borderColor: '#E91E8C', // pink border
    padding: 10,
  },
  logoCircle: {
    width: 55, height: 55, borderRadius: 27.5,
    backgroundColor: 'white', overflow: 'hidden', alignItems: 'center', justifyContent: 'center',
  },
  logoImg: { width: 55, height: 55, borderRadius: 27.5 },

  // Switch buttons
  switchRow: { flexDirection: 'row' },
  switchBtn: {
    flex: 1, height: 48, alignItems: 'center', justifyContent: 'center',
    borderRadius: 8, borderWidth: 1, borderColor: '#673AB7',
    backgroundColor: 'white',
  },
  switchBtnActive: { backgroundColor: '#673AB7' },
  switchBtnText: { fontSize: 16, fontWeight: 'bold', color: '#673AB7' },
  switchBtnTextActive: { color: 'white' },

  // Input
  inputWrap: {
    borderWidth: 1, borderColor: '#9E9E9E', borderRadius: 8,
    paddingHorizontal: 16, paddingVertical: 14, marginBottom: 18,
  },
  inputWrapFocused: { borderColor: '#673AB7', borderWidth: 2 },
  inputField: {
    fontSize: 16, fontWeight: '700', color: '#000',
  },

  // Role dropdown
  roleDropdown: {
    borderWidth: 1, borderColor: '#9E9E9E', borderRadius: 8, padding: 12, marginBottom: 18,
  },
  roleLabel: { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 10 },
  roleOptions: { flexDirection: 'row', gap: 10 },
  roleOption: {
    flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: 1,
    borderColor: '#673AB7', alignItems: 'center',
  },
  roleOptionActive: { backgroundColor: '#673AB7' },
  roleOptionText: { fontWeight: '700', color: '#673AB7', fontSize: 15 },

  // Main button
  mainBtn: {
    width: '100%', height: 52, backgroundColor: '#673AB7',
    borderRadius: 8, alignItems: 'center', justifyContent: 'center',
  },
  mainBtnText: { fontSize: 16, fontWeight: 'bold', color: 'white' },

  // OR divider
  orText: { textAlign: 'center', fontWeight: 'bold', color: '#9E9E9E' },

  // Google button
  googleBtn: {
    width: '100%', height: 50, borderRadius: 8, borderWidth: 1, borderColor: '#00000080',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: 'white',
  },
  googleIcon: { width: 22, height: 22 },
  googleBtnText: { fontSize: 16, fontWeight: 'bold', color: '#000' },
});
