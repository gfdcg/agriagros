import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, TextInput, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
// ... rest of imports
import React, { useState, useEffect } from 'react';

// ... interface

export default function Marketplace() {
    // ... states

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Image
                    source={require('../../assets/logo.png')}
                    style={styles.headerLogo}
                    resizeMode="contain"
                />
            </View>

            <View style={styles.filterSection}>
                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={20} color="#64748b" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Chercher des produits..."
                        value={searchTerm}
                        onChangeText={setSearchTerm}
                    />
                </View>

                <View style={styles.pieceFilterContainer}>
                    <Text style={styles.filterLabel}>Pièces / Carton:</Text>
                    <TextInput
                        style={styles.pieceInput}
                        placeholder="Ex: 24"
                        keyboardType="numeric"
                        value={piecesPerCarton}
                        onChangeText={setPiecesPerCarton}
                    />
                </View>
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>Chargement...</Text>
                </View>
            ) : (
                <FlatList
                    data={products}
                    renderItem={renderProduct}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={2}
                    columnWrapperStyle={styles.row}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="search-outline" size={64} color="#e2e8f0" />
                            <Text style={styles.emptyText}>Aucun produit trouvé</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    header: { paddingHorizontal: 20, paddingTop: 15, paddingBottom: 15, backgroundColor: '#fff', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
    headerLogo: { width: 180, height: 60 },
    greeting: { fontSize: 24, fontWeight: '800', color: '#0f172a', marginBottom: 2 },
    subtitle: { fontSize: 13, color: '#64748b', fontWeight: '500' },

    filterSection: { padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
    searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: 12, paddingHorizontal: 12, marginBottom: 12 },
    searchIcon: { marginRight: 8 },
    searchInput: { flex: 1, height: 44, fontSize: 16, color: '#0f172a' },

    pieceFilterContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    filterLabel: { fontSize: 14, fontWeight: '700', color: '#64748b', textTransform: 'uppercase' },
    pieceInput: { backgroundColor: '#f1f5f9', borderRadius: 8, px: 12, height: 36, width: 80, textAlign: 'center', fontSize: 14, fontWeight: '700', color: '#10b981' },

    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { color: '#64748b', fontWeight: '600' },

    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 100 },
    emptyText: { marginTop: 16, fontSize: 16, fontWeight: '600', color: '#94a3b8' },

    list: { padding: 12 },
    row: { gap: 12, marginBottom: 12 },
    card: { flex: 1, backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3, borderWidth: 1, borderColor: '#f1f5f9' },
    imagePlaceholder: { height: 140, backgroundColor: '#ecfdf5', justifyContent: 'center', alignItems: 'center' },
    cardContent: { padding: 12 },
    shopName: { fontSize: 10, fontWeight: '800', color: '#10b981', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
    productName: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 12, lineHeight: 20, height: 40 },
    footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
    price: { fontSize: 18, fontWeight: '900', color: '#0f172a' },
    unit: { fontSize: 10, color: '#64748b', fontWeight: '700', textTransform: 'uppercase' },
    stockBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    inStock: { backgroundColor: '#dcfce7' },
    outOfStock: { backgroundColor: '#fee2e2' },
    stockText: { fontSize: 10, fontWeight: '800', color: '#166534' },
});
