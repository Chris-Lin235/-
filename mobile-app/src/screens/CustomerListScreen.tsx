import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { supabase } from '../lib/supabase';
import type { Customer } from '../types/customer';

type RootStackParamList = { Customers: undefined; CreateCustomer: undefined };

export function CustomerListScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    setLoading(false);
    if (!error) setCustomers((data ?? []) as Customer[]);
  }, []);

  useFocusEffect(useCallback(() => { loadCustomers(); }, [loadCustomers]));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>客户列表</Text>
        <Pressable style={styles.addButton} onPress={() => navigation.navigate('CreateCustomer')}>
          <Text style={styles.addText}>+ 新建</Text>
        </Pressable>
      </View>
      <FlatList
        data={customers}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadCustomers} />}
        ListEmptyComponent={<Text style={styles.empty}>暂无客户，点击“新建”添加第一位客户。</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.created}>{new Date(item.created_at).toLocaleString()}</Text>
            </View>
            <Text style={[styles.status, statusStyles[item.status]]}>{item.status}</Text>
          </View>
        )}
      />
    </View>
  );
}

const statusStyles = StyleSheet.create({
  潜在成交: { backgroundColor: '#fef3c7', color: '#92400e' },
  已成交: { backgroundColor: '#dcfce7', color: '#166534' },
  未成交: { backgroundColor: '#fee2e2', color: '#991b1b' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f7fb', padding: 16 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '800' },
  addButton: { backgroundColor: '#2563eb', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10 },
  addText: { color: '#fff', fontWeight: '700' },
  row: { alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12, padding: 16 },
  name: { fontSize: 18, fontWeight: '700' },
  created: { color: '#6b7280', marginTop: 6 },
  status: { borderRadius: 999, fontWeight: '700', overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 6 },
  empty: { color: '#6b7280', marginTop: 40, textAlign: 'center' },
});
