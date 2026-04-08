import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://10.0.2.2:3000';

interface OrderItem {
    id: number;
    product: { name: string; pricePerUnit: number; unit: string };
    quantity: number;
    price: number;
}

interface Order {
    id: number;
    shop: { name: string };
    items: OrderItem[];
    totalPrice: number;
    status: string;
    createdAt: string;
}

export default function Orders() {
    const [orders, setOrders] = useState<Order[]>([]);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            const response = await axios.get(`${API_URL}/orders`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setOrders(response.data);
        } catch (error) {
            console.error('Failed to fetch orders', error);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, { bg: string; text: string }> = {
            PENDING: { bg: '#fef3c7', text: '#92400e' },
            CONFIRMED: { bg: '#dbeafe', text: '#1e40af' },
            SHIPPED: { bg: '#e0e7ff', text: '#4338ca' },
            DELIVERED: { bg: '#dcfce7', text: '#166534' },
            CANCELLED: { bg: '#fee2e2', text: '#991b1b' },
        };
        return colors[status] || { bg: '#f1f5f9', text: '#475569' };
    };

    const renderOrder = ({ item }: { item: Order }) => {
        const statusColor = getStatusColor(item.status);

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.orderMeta}>
                        <Text style={styles.orderLabel}>Order</Text>
                        <Text style={styles.orderId}>#{item.id}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
                        <Text style={[styles.statusText, { color: statusColor.text }]}>{item.status}</Text>
                    </View>
                </View>

                <View style={styles.shopRow}>
                    <Ionicons name="storefront-outline" size={16} color="#64748b" />
                    <Text style={styles.shopName}>{item.shop.name}</Text>
                    <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.items}>
                    {item.items.map((orderItem) => (
                        <View key={orderItem.id} style={styles.itemRow}>
                            <View style={styles.itemIcon}>
                                <Ionicons name="cube-outline" size={16} color="#64748b" />
                            </View>
                            <View style={styles.itemInfo}>
                                <Text style={styles.itemName}>{orderItem.product.name}</Text>
                                <Text style={styles.itemQty}>
                                    {orderItem.quantity} × {orderItem.product.pricePerUnit} DH/{orderItem.product.unit}
                                </Text>
                            </View>
                            <Text style={styles.itemPrice}>{orderItem.price.toFixed(2)} DH</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.divider} />

                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalPrice}>{item.totalPrice.toFixed(2)} DH</Text>
                </View>
            </View>
        );
    };

    if (orders.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.greeting}>Orders</Text>
                    <Text style={styles.subtitle}>Your order history</Text>
                </View>
                <View style={styles.empty}>
                    <View style={styles.emptyIcon}>
                        <Ionicons name="receipt-outline" size={48} color="#cbd5e1" />
                    </View>
                    <Text style={styles.emptyTitle}>No orders yet</Text>
                    <Text style={styles.emptySubtitle}>Your orders will appear here</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Orders</Text>
                    <Text style={styles.subtitle}>{orders.length} total orders</Text>
                </View>
            </View>

            <FlatList
                data={orders}
                renderItem={renderOrder}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.list}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    greeting: { fontSize: 24, fontWeight: '700', color: '#0f172a', marginBottom: 2 },
    subtitle: { fontSize: 13, color: '#64748b', fontWeight: '500' },

    list: { padding: 16 },
    card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },

    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    orderMeta: { flexDirection: 'column', gap: 4 },
    orderLabel: { fontSize: 10, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5 },
    orderId: { fontSize: 16, fontWeight: '800', color: '#0f172a', fontFamily: 'monospace' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    statusText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },

    shopRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    shopName: { flex: 1, fontSize: 13, fontWeight: '600', color: '#475569' },
    date: { fontSize: 12, color: '#94a3b8' },

    divider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 12 },

    items: { gap: 8 },
    itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    itemIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
    itemInfo: { flex: 1 },
    itemName: { fontSize: 14, fontWeight: '600', color: '#0f172a', marginBottom: 2 },
    itemQty: { fontSize: 11, color: '#64748b' },
    itemPrice: { fontSize: 14, fontWeight: '700', color: '#0f172a' },

    totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    totalLabel: { fontSize: 13, fontWeight: '700', color: '#64748b', textTransform: 'uppercase' },
    totalPrice: { fontSize: 20, fontWeight: '900', color: '#0f172a' },

    empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
    emptyIcon: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    emptyTitle: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
    emptySubtitle: { fontSize: 14, color: '#64748b', textAlign: 'center' },
});
