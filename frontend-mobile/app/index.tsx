import { Redirect } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { View, Text } from 'react-native';

export default function Index() {
    const { token, isLoading } = useAuth();

    if (isLoading) return <View><Text>Loading...</Text></View>;

    return <Redirect href={token ? "/(tabs)" : "/(auth)/login"} />;
}
