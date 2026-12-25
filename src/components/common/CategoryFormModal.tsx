import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { Layout, Fonts } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import { useKeyboardHeight } from '../../hooks/useKeyboardHeight';
import { Category, TransactionType } from '../../types';
import { t, isRTL, getFlexDirection } from '../../utils/i18n';
import { PICKER_ICONS, resolveIcon } from '../../constants/icons';

export interface CategoryFormValues {
    name: string;
    emoji: string; // Ionicons name
    type: TransactionType;
}

interface Props {
    visible: boolean;
    // Set to edit an existing category; leave empty to create one.
    category?: Category | null;
    // Type preselected when creating.
    defaultType?: TransactionType;
    onClose: () => void;
    onSave: (values: CategoryFormValues) => void;
    onDelete?: () => void;
}

const NEW_CATEGORY_ICON = 'pricetag';

// Create / edit form for a category, shared by the Categories screen and the
// add-transaction screen. The chosen icon is previewed next to the name so it
// is always visible, wherever it sits in the icon grid.
const CategoryFormModal = ({ visible, category, defaultType = 'expense', onClose, onSave, onDelete }: Props) => {
    const { state } = useApp();
    const { colors } = useTheme();
    const keyboardHeight = useKeyboardHeight();
    const lang = state.settings.language || 'en';
    const rtl = isRTL(lang);

    const [name, setName] = useState('');
    const [icon, setIcon] = useState(NEW_CATEGORY_ICON);
    const [type, setType] = useState<TransactionType>(defaultType);

    // Load the form each time the modal opens.
    useEffect(() => {
        if (!visible) return;
        setName(category?.name ?? '');
        setIcon(category ? resolveIcon(category.emoji) : NEW_CATEGORY_ICON);
        setType(category?.type ?? defaultType);
    }, [visible, category, defaultType]);

    const typeColor = type === 'expense' ? colors.danger : colors.success;
    const canSave = !!name.trim();

    const handleSave = () => {
        if (!canSave) return;
        onSave({ name: name.trim(), emoji: icon, type });
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={{ flex: 1, paddingBottom: keyboardHeight }}>
                <View style={styles.overlay}>
                    <View style={styles.centerer}>
                        <View style={[styles.content, { backgroundColor: colors.card }]}>
                            <Text style={[styles.title, { color: colors.text, textAlign: rtl ? 'right' : 'left' }]}>
                                {category ? (lang === 'ar' ? 'تعديل الفئة' : 'Edit Category') : t('newCategory', lang)}
                            </Text>

                            {/* Live preview of the chosen icon + name */}
                            <View style={[styles.previewRow, { flexDirection: getFlexDirection(lang) }]}>
                                <View style={[styles.previewBubble, { backgroundColor: typeColor + '18' }]}>
                                    <Ionicons name={icon as any} size={28} color={typeColor} />
                                </View>
                                <TextInput
                                    style={[styles.nameInput, { borderColor: colors.border, color: colors.text, textAlign: rtl ? 'right' : 'left', writingDirection: rtl ? 'rtl' : 'ltr' }]}
                                    placeholder={t('categoryName', lang)}
                                    placeholderTextColor={colors.textSecondary}
                                    value={name}
                                    onChangeText={setName}
                                    returnKeyType="done"
                                />
                            </View>

                            <Text style={[styles.pickerLabel, { color: colors.textSecondary, textAlign: rtl ? 'right' : 'left' }]}>
                                {lang === 'ar' ? 'اختر أيقونة' : 'Choose an icon'}
                            </Text>
                            <ScrollView
                                style={styles.iconScroll}
                                contentContainerStyle={[styles.iconGrid, rtl && { flexDirection: 'row-reverse' }]}
                                keyboardShouldPersistTaps="handled"
                                nestedScrollEnabled
                            >
                                {PICKER_ICONS.map((ic) => {
                                    const active = icon === ic;
                                    return (
                                        <View key={ic} style={styles.iconCellWrap}>
                                            <TouchableOpacity
                                                style={[styles.iconCell, { borderColor: colors.border }, active && { borderColor: typeColor, backgroundColor: typeColor + '18' }]}
                                                onPress={() => setIcon(ic)}
                                                activeOpacity={0.7}
                                                accessibilityRole="button"
                                                accessibilityLabel={ic}
                                                accessibilityState={{ selected: active }}
                                            >
                                                <Ionicons name={ic as any} size={22} color={active ? typeColor : colors.text} />
                                            </TouchableOpacity>
                                        </View>
                                    );
                                })}
                            </ScrollView>

                            <View style={[styles.typeRow, { flexDirection: getFlexDirection(lang) }]}>
                                <TouchableOpacity
                                    style={[styles.typeOpt, { borderColor: colors.border }, type === 'expense' && { borderColor: colors.danger, backgroundColor: colors.danger + '10' }]}
                                    onPress={() => setType('expense')}
                                >
                                    <Text style={[styles.typeOptText, { color: colors.textSecondary }, type === 'expense' && { color: colors.danger }]}>{t('expense', lang)}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.typeOpt, { borderColor: colors.border }, type === 'income' && { borderColor: colors.success, backgroundColor: colors.success + '10' }]}
                                    onPress={() => setType('income')}
                                >
                                    <Text style={[styles.typeOptText, { color: colors.textSecondary }, type === 'income' && { color: colors.success }]}>{t('income', lang)}</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={[styles.btns, { flexDirection: getFlexDirection(lang) }]}>
                                <TouchableOpacity style={[styles.cancelBtn, { borderColor: colors.border }]} onPress={onClose}>
                                    <Text style={[styles.cancelText, { color: colors.textSecondary }]}>{t('cancel', lang)}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary, opacity: canSave ? 1 : 0.4 }]} onPress={handleSave} disabled={!canSave}>
                                    <Text style={styles.saveText}>{category ? t('save', lang) : t('addCategory', lang)}</Text>
                                </TouchableOpacity>
                            </View>

                            {category && onDelete && (
                                <TouchableOpacity style={styles.deleteLink} onPress={onDelete} activeOpacity={0.7}>
                                    <Text style={[styles.deleteLinkText, { color: colors.danger }]}>{lang === 'ar' ? 'حذف الفئة' : 'Delete category'}</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', padding: Layout.spacing.lg },
    // Unpadded box the card is measured against, so `maxHeight: '100%'` keeps
    // the card inside the area left above the keyboard.
    centerer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    content: {
        width: '100%',
        maxWidth: 400,
        maxHeight: '100%',
        borderRadius: 24,
        padding: Layout.spacing.lg,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
    },
    title: { fontFamily: Fonts.bold, fontSize: 20, marginBottom: Layout.spacing.md },
    previewRow: { flexDirection: 'row', alignItems: 'center', gap: Layout.spacing.sm, marginBottom: Layout.spacing.md },
    previewBubble: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    nameInput: { flex: 1, height: 56, borderWidth: 1.5, borderRadius: Layout.borderRadius.md, paddingHorizontal: Layout.spacing.md, fontFamily: Fonts.medium, fontSize: 16 },
    pickerLabel: { fontFamily: Fonts.semiBold, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: Layout.spacing.xs },
    // Shows about four rows and scrolls; shrinks when the keyboard takes space.
    iconScroll: { flexGrow: 0, flexShrink: 1, maxHeight: 216, minHeight: 54, marginHorizontal: -3, marginBottom: Layout.spacing.md },
    iconGrid: { flexDirection: 'row', flexWrap: 'wrap' },
    iconCellWrap: { width: '16.66%', aspectRatio: 1, padding: 3 },
    iconCell: { flex: 1, borderRadius: Layout.borderRadius.md, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
    typeRow: { flexDirection: 'row', gap: Layout.spacing.sm, marginBottom: Layout.spacing.md },
    typeOpt: { flex: 1, paddingVertical: 12, borderRadius: Layout.borderRadius.md, borderWidth: 1.5, alignItems: 'center' },
    typeOptText: { fontFamily: Fonts.semiBold, fontSize: 15 },
    btns: { flexDirection: 'row', gap: Layout.spacing.md },
    cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: Layout.borderRadius.md, borderWidth: 1.5, alignItems: 'center' },
    cancelText: { fontFamily: Fonts.semiBold, fontSize: 16 },
    saveBtn: { flex: 2, paddingVertical: 14, borderRadius: Layout.borderRadius.md, alignItems: 'center' },
    saveText: { fontFamily: Fonts.bold, fontSize: 16, color: '#FFF' },
    deleteLink: { alignItems: 'center', paddingTop: Layout.spacing.md },
    deleteLinkText: { fontFamily: Fonts.semiBold, fontSize: 14 },
});

export default CategoryFormModal;
