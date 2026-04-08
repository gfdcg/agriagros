import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_URL = 'http://10.0.2.2:3000';

interface Product {
    id: number;
    name: string;
    description: string;
    pricePerUnit: number;
    unit: string;
    stock: number;
    minimumOrder: number;
    shop: { id: number; name: string; description: string };
}

export default function ProductDetails() {
    const { id } = useLocalSearchParams();
    const [product, setProduct] = useState<Product | null>(null);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        try {
            const response = await axios.get(`${API_URL}/products/${id}`);
            setProduct(response.data);
            setQuantity(response.data.minimumOrder);
        } catch (error) {
            console.error('Failed to fetch product', error);
        }
    };

    if (!product) {
        return (
            <View style={styles.center}>
                <Text style={styles.loading}>Loading...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header Image */}
            <View style={styles.imageHeader}>
                <View style={styles.placeholderImg}>
                    <Ionicons name="leaf" size={100} color="#10b981" opacity={0.1} />
                </View>

                <SafeAreaView style={styles.headerActions}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.circleBtn}>
                        <Ionicons name="arrow-back" size={20} color="#0f172a" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.circleBtn}>
                        <Ionicons name="heart-outline" size={20} color="#0f172a" />
                    </TouchableOpacity>
                </SafeAreaView>
            </View>

            {/* Content */}
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Shop Info */}
                <View style={styles.shopBadge}>
                    <Ionicons name="storefront" size={14} color="#10b981" />
                    <Text style={styles.shopBadgeText}>{product.shop.name}</Text>
                </View>

                {/* Product Name & Price */}
                <Text style={styles.title}>{product.name}</Text>
                <View style={styles.priceRow}>
                    <View>
                        <Text style={styles.price}>{product.pricePerUnit} DH</Text>
                        <Text style={styles.priceUnit}>per {product.unit}</Text>
                    </View>
                    <View style={[styles.badge, product.stock > 0 ? styles.badgeSuccess : styles.badgeError]}>
                        <Text style={styles.badgeText}>
                            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </Text>
                    </View>
                </View>

                {/* Description */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Description</Text>
                    <Text style={styles.description}>{product.description}</Text>
                </View>

                {/* Details */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Details</Text>
                    <View style={styles.detailsGrid}>
                        <View style={styles.detailItem}>
                            <Text style={styles.detailLabel}>Minimum Order</Text>
                            <Text style={styles.detailValue}>{product.minimumOrder} {product.unit}</Text>
                        </View>
                        <View style={styles.detailItem}>
                            <Text style={styles.detailLabel}>Unit</Text>
                            <Text style={styles.detailValue}>{product.unit}</Text>
                        </View>
                    </View>
                </View>

                {/* Quantity Picker */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quantity</Text>
                    <View style={styles.quantityPicker}>
                        <TouchableOpacity
                            style={styles.quantityBtn}
                            onPress={() => setQuantity(Math.max(product.minimumOrder, quantity - 1))}
                        >
                            <Ionicons name="remove" size={20} color="#475569" />
                        </TouchableOpacity>
                        <View style={styles.quantityDisplay}>
                            <Text style={styles.quantityText}>{quantity}</Text>
                            <Text style={styles.quantityUnit}>{product.unit}</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.quantityBtn}
                            onPress={() => setQuantity(Math.min(product.stock, quantity + 1))}
                        >
                            <Ionicons name="add" size={20} color="#475569" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Bottom Bar */}
            <View style={styles.bottomBar}>
                <View style={styles.totalSection}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalPrice}>{(product.pricePerUnit * quantity).toFixed(2)} DH</Text>
                </View>
                <TouchableOpacity style={styles.orderButton} disabled={product.stock === 0}>
                    <Text style={styles.orderButtonText}>Place Order</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loading: { fontSize: 16, color: '#64748b' },

    imageHeader: { height: 280, backgroundColor: '#ecfdf5', position: 'relative' },
    placeholderImg: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    headerActions: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20 },
    circleBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },

    content: { flex: 1, paddingTop: 20 },
    shopBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 20, marginBottom: 12 },
    shopBadgeText: { fontSize: 12, fontWeight: '700', color: '#10b981', textTransform: 'uppercase', letterSpacing: 0.5 },

    title: { fontSize: 28, fontWeight: '800', color: '#0f172a', paddingHorizontal: 20, marginBottom: 16, lineHeight: 34 },
    priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 24 },
    price: { fontSize: 32, fontWeight: '900', color: '#0f172a' },
    priceUnit: { fontSize: 14, color: '#64748b', marginTop: 2 },
    badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
    badgeSuccess: { backgroundColor: '#dcfce7' },
    badgeError: { backgroundColor: '#fee2e2' },
    badgeText: { fontSize: 12, fontWeight: '700', color: '#166534' },

    section: { paddingHorizontal: 20, marginBottom: 24 },
    sectionTitle: { fontSize: 11, fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
    description: { fontSize: 15, color: '#475569', lineHeight: 24 },

    detailsGrid: { flexDirection: 'row', gap: 12 },
    detailItem: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0' },
    detailLabel: { fontSize: 11, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: 6 },
    detailValue: { fontSize: 16, fontWeight: '700', color: '#0f172a' },

    quantityPicker: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: '#fff', padding: 4, borderRadius: 16, borderWidth: 1, borderColor: '#e2e8f0' },
    quantityBtn: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
    quantityDisplay: { flex: 1, alignItems: 'center' },
    quantityText: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
    quantityUnit: { fontSize: 12, color: '#64748b', marginTop: 2 },

    bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#e2e8f0', flexDirection: 'row', alignItems: 'center', gap: 16, paddingBottom: 32 },
    totalSection: { flex: 1 },
    totalLabel: { fontSize: 11, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: 4 },
    totalPrice: { fontSize: 24, fontWeight: '900', color: '#0f172a' },
    orderButton: { backgroundColor: '#10b981', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 14, shadowColor: '#10b981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
    orderButtonText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
