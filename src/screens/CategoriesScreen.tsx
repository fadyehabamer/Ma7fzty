import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { Layout, Fonts } from '../constants/theme';
import { useTheme } from '../hooks/useTheme';
import { Category, TransactionType } from '../types';
import { t, isRTL, getFlexDirection } from '../utils/i18n';
import AppIcon from '../components/common/AppIcon';
import CategoryFormModal, { CategoryFormValues } from '../components/common/CategoryFormModal';

const CategoriesScreen = ({ navigation }: any) => {
    const { state, dispatch } = useApp();
    const { colors } = useTheme();
    const lang = state.settings.language || 'en';
    const rtl = isRTL(lang);
    const [filter, setFilter] = useState<'all' | TransactionType>('all');
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Category | null>(null);

    const filteredCategories = state.categories.filter((c) =>
        filter === 'all' ? true : c.type === filter
    );

    const getCategoryCount = (catId: string) =>
        state.transactions.filter((tx) => tx.categoryId === catId).length;

    const getCategoryTotal = (catId: string) =>
        state.transactions.filter((tx) => tx.categoryId === catId).reduce((s, tx) => s + tx.amount, 0);

    const currency = state.settings.currency;
    const symbol = currency?.symbol || '$';

    const openAdd = () => { setEditing(null); setShowForm(true); };
    const openEdit = (cat: Category) => { setEditing(cat); setShowForm(true); };
    const closeModal = () => setShowForm(false);

    const handleSave = (values: CategoryFormValues) => {
        if (editing) {
            dispatch({ type: 'UPDATE_CATEGORY', payload: { id: editing.id, ...values, isDefault: editing.isDefault } });
        } else {
            dispatch({ type: 'ADD_CATEGORY', payload: { id: Date.now().toString(), ...values } });
        }
        closeModal();
    };

    const handleDelete = (id: string, name: string) => {
        Alert.alert(t('delete', lang), `${lang === 'ar' ? 'حذف' : 'Delete'} "${name}"?`, [
            { text: t('cancel', lang), style: 'cancel' },
            { text: t('delete', lang), style: 'destructive', onPress: () => { dispatch({ type: 'DELETE_CATEGORY', payload: id }); closeModal(); } },
        ]);
    };

    const filters: { label: string; value: 'all' | TransactionType }[] = [
        { label: t('all', lang), value: 'all' },
        { label: t('expense', lang), value: 'expense' },
        { label: t('income', lang), value: 'income' },
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            {/* Header */}
            <View style={[styles.header, { flexDirection: getFlexDirection(lang), borderBottomColor: colors.border }]}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                        <Path d={rtl ? "M5 12h14M12 5l7 7-7 7" : "M19 12H5M12 19l-7-7 7-7"} stroke={colors.text} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    </Svg>
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{t('categories', lang)}</Text>
                <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={openAdd}>
                    <Text style={styles.addBtnText}>+</Text>
                </TouchableOpacity>
            </View>

            {/* Filter Tabs */}
            <View style={[styles.filterRow, { backgroundColor: colors.card }]}>
                {filters.map((f) => (
                    <TouchableOpacity
                        key={f.value}
                        style={[styles.filterTab, filter === f.value && { backgroundColor: colors.primary + '15' }]}
                        onPress={() => setFilter(f.value)}
                    >
                        <Text style={[styles.filterText, { color: colors.textSecondary }, filter === f.value && { color: colors.primary, fontFamily: Fonts.bold }]}>{f.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* List */}
            <FlatList
                data={filteredCategories}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ padding: Layout.spacing.md }}
                renderItem={({ item }) => {
                    const count = getCategoryCount(item.id);
                    const total = getCategoryTotal(item.id);
                    return (
                        <TouchableOpacity
                            style={[styles.catCard, { backgroundColor: colors.card }]}
                            onPress={() => openEdit(item)}
                            onLongPress={() => handleDelete(item.id, item.name)}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.catRow, { flexDirection: getFlexDirection(lang) }]}>
                                <View style={[styles.catEmoji, { backgroundColor: item.type === 'expense' ? colors.danger + '10' : colors.success + '10' }, rtl && { marginRight: 0, marginLeft: Layout.spacing.md }]}>
                                    <AppIcon name={item.emoji} size={22} color={item.type === 'expense' ? colors.danger : colors.success} />
                                </View>
                                <View style={[styles.catInfo, rtl && { alignItems: 'flex-end' }]}>
                                    <Text style={[styles.catName, { color: colors.text }]}>{item.name}</Text>
                                    <Text style={[styles.catCount, { color: colors.textSecondary }]}>
                                        {count} {count === 1 ? t('item', lang) : t('items', lang)}
                                        {item.isDefault ? ` · ${t('default', lang)}` : ''}
                                    </Text>
                                </View>
                                <View style={[styles.catTotal, rtl && { alignItems: 'flex-start' }]}>
                                    <Text style={[styles.catTotalValue, { color: item.type === 'expense' ? colors.danger : colors.success }]}>
                                        {symbol}{total.toFixed(2)}
                                    </Text>
                                    <Text style={[styles.catType, { color: colors.textSecondary }]}>{t(item.type, lang)}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    );
                }}
            />

            {/* Add / edit form */}
            <CategoryFormModal
                visible={showForm}
                category={editing}
                defaultType={filter === 'income' ? 'income' : 'expense'}
                onClose={closeModal}
                onSave={handleSave}
                onDelete={editing ? () => handleDelete(editing.id, editing.name) : undefined}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Layout.spacing.md, paddingVertical: Layout.spacing.sm, borderBottomWidth: 1 },
    backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { flex: 1, fontFamily: Fonts.bold, fontSize: 20, textAlign: 'center' },
    addBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
    addBtnText: { color: '#FFF', fontSize: 24, fontFamily: Fonts.bold, marginTop: -2 },
    filterRow: { flexDirection: 'row', margin: Layout.spacing.md, borderRadius: Layout.borderRadius.md, padding: 4 },
    filterTab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: Layout.borderRadius.sm },
    filterText: { fontFamily: Fonts.medium, fontSize: 14 },
    catCard: { borderRadius: Layout.borderRadius.md, marginBottom: Layout.spacing.sm, padding: Layout.spacing.md, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 2 },
    catRow: { flexDirection: 'row', alignItems: 'center' },
    catEmoji: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: Layout.spacing.md },
    catInfo: { flex: 1 },
    catName: { fontFamily: Fonts.semiBold, fontSize: 16, writingDirection: 'auto' },
    catCount: { fontFamily: Fonts.regular, fontSize: 12, marginTop: 2, writingDirection: 'auto' },
    catTotal: { alignItems: 'flex-end' },
    catTotalValue: { fontFamily: Fonts.bold, fontSize: 16 },
    catType: { fontFamily: Fonts.regular, fontSize: 11, marginTop: 2 },
});

export default CategoriesScreen;
