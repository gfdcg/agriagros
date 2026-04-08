import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '../../src/context/AuthContext';

export default function ProfileScreen() {
    const { user, logout } = useAuth();

    return (
        <View style={styles.container}>
            <Text style={styles.title}>My Profile</Text>
            {user && (
                <View style={styles.infoContainer}>
                    <Text style={styles.label}>Email:</Text>
                    <Text style={styles.value}>{user.email}</Text>
                    <Text style={styles.label}>Role:</Text>
                    <Text style={styles.value}>{user.role}</Text>
                </View>
            )}
            <TouchableOpacity style={styles.logoutButton} onPress={logout}>
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#fff', alignItems: 'center' },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30 },
    infoContainer: { width: '100%', marginBottom: 30 },
    label: { fontSize: 16, color: '#666', marginTop: 10 },
    value: { fontSize: 18, fontWeight: '500' },
    logoutButton: { backgroundColor: '#ef4444', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 8 },
    logoutText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
