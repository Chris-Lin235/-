import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import { uploadCustomerImage } from '../lib/uploadImage';
import type { CustomerStatus } from '../types/customer';

const statuses: CustomerStatus[] = ['潜在成交', '已成交', '未成交'];

export function CreateCustomerScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [wechat, setWechat] = useState('');
  const [sourceChannel, setSourceChannel] = useState('');
  const [status, setStatus] = useState<CustomerStatus>('潜在成交');
  const [notes, setNotes] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function pickImage(source: 'camera' | 'library') {
    const permission = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('需要授权', source === 'camera' ? '请允许使用相机。' : '请允许访问相册。');
      return;
    }
    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ quality: 0.75 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.75, mediaTypes: ImagePicker.MediaTypeOptions.Images });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  }

  async function saveCustomer() {
    if (!name.trim()) {
      Alert.alert('请填写客户姓名');
      return;
    }
    setSaving(true);
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setSaving(false);
      Alert.alert('登录已失效', '请重新登录后再创建客户。');
      return;
    }

    try {
      const imageUrl = imageUri ? await uploadCustomerImage(imageUri, userData.user.id) : null;
      const { error } = await supabase.from('customers').insert({
        merchant_id: userData.user.id,
        name: name.trim(),
        phone: phone.trim() || null,
        wechat: wechat.trim() || null,
        source_channel: sourceChannel.trim() || null,
        status,
        notes: notes.trim() || null,
        image_url: imageUrl,
      });
      if (error) throw error;
      Alert.alert('已保存', '客户创建成功。');
      navigation.goBack();
    } catch (error) {
      Alert.alert('保存失败', error instanceof Error ? error.message : '请稍后重试');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>创建客户</Text>
      <TextInput style={styles.input} placeholder="姓名 *" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="电话" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <TextInput style={styles.input} placeholder="微信" value={wechat} onChangeText={setWechat} />
      <TextInput style={styles.input} placeholder="来源渠道" value={sourceChannel} onChangeText={setSourceChannel} />
      <Text style={styles.label}>客户状态</Text>
      <View style={styles.statusRow}>{statuses.map((item) => (
        <Pressable key={item} style={[styles.statusPill, status === item && styles.statusPillActive]} onPress={() => setStatus(item)}>
          <Text style={status === item ? styles.statusTextActive : styles.statusText}>{item}</Text>
        </Pressable>
      ))}</View>
      <TextInput style={[styles.input, styles.notes]} placeholder="备注" multiline value={notes} onChangeText={setNotes} />
      <View style={styles.imageButtons}>
        <Pressable style={styles.imageButton} onPress={() => pickImage('camera')}><Text style={styles.imageButtonText}>拍照</Text></Pressable>
        <Pressable style={styles.imageButton} onPress={() => pickImage('library')}><Text style={styles.imageButtonText}>相册选择</Text></Pressable>
      </View>
      {imageUri ? <Image source={{ uri: imageUri }} style={styles.preview} /> : null}
      <Pressable style={styles.saveButton} onPress={saveCustomer} disabled={saving}>
        <Text style={styles.saveText}>{saving ? '保存中...' : '保存客户'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14, padding: 16, backgroundColor: '#f6f7fb' },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 4 },
  input: { backgroundColor: '#fff', borderColor: '#d8dbe3', borderRadius: 12, borderWidth: 1, fontSize: 16, padding: 14 },
  label: { color: '#374151', fontSize: 16, fontWeight: '700' },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statusPill: { backgroundColor: '#fff', borderColor: '#d8dbe3', borderRadius: 999, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  statusPillActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  statusText: { color: '#374151', fontWeight: '700' },
  statusTextActive: { color: '#fff', fontWeight: '800' },
  notes: { minHeight: 110, textAlignVertical: 'top' },
  imageButtons: { flexDirection: 'row', gap: 12 },
  imageButton: { backgroundColor: '#e0e7ff', borderRadius: 12, flex: 1, padding: 14 },
  imageButtonText: { color: '#1d4ed8', fontWeight: '800', textAlign: 'center' },
  preview: { borderRadius: 16, height: 180, width: '100%' },
  saveButton: { backgroundColor: '#16a34a', borderRadius: 14, marginTop: 8, padding: 16 },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '800', textAlign: 'center' },
});
