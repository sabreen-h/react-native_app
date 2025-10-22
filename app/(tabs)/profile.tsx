import { View, Text, StatusBar, Image, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-gesture-handler';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import useUser from '@/hooks/useUser';

export default function Profile() {
  const { user } = useUser();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  // Menu items (same as yours)
  const menuItem = [
    {
      id: 'orders',
      title: 'My orders',
      subtitle: 'Track your orders',
      icon: 'bag-outline',
      iconColor: 'blue',
      iconBg: '#DBEAFE',
      onPress: () => router.push('./(routes)/my-orders'),
    },
    {
      id: 'inbox',
      title: 'Inbox',
      subtitle: 'Messages and updates',
      icon: 'mail-outline',
      iconColor: 'red',
      iconBg: '#FECDD3',
      onPress: () => router.push('./(tabs)/messages'),
    },
    {
      id: 'shipping',
      title: 'Shipping Address',
      subtitle: 'Manage your shipping address',
      icon: 'location-outline',
      iconColor: 'green',
      iconBg: '#DBEAFE',
      onPress: () => router.push('./(routes)/shipping'),
    },
    {
      id: 'notification',
      title: 'Notifications',
      subtitle: 'Manage your notifications',
      icon: 'notifications-outline',
      iconColor: 'blue',
      iconBg: '#DBEAFE',
      onPress: () => router.push('./(routes)/notifications'),
    },
    {
      id: 'setting',
      title: 'Setting',
      subtitle: 'Manage your account',
      icon: 'settings-outline',
      iconColor: 'blue',
      iconBg: '#DBEAFE',
      onPress: () => router.push('./(routes)/setting'),
    },
    {
      id: 'change-password',
      title: 'Change Password',
      subtitle: 'Update your password',
      icon: 'lock-closed-outline',
      iconColor: 'blue',
      iconBg: '#DBEAFE',
      onPress: () => router.push('./(routes)/change-password'),
    },
  ];

  // ---- 📸 Function: Pick Image ----
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      alert('Permission to access gallery is required!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setSelectedImage(uri);
      setShowPhotoModal(true);
    }
  };

  // ---- 🔼 Function: Upload (mock / real API) ----
  const handleUpload = async () => {
  try {
    if (!selectedImage) return;
    setUploading(true);

    const formData = new FormData();
    formData.append('file', {
      uri: selectedImage,
      name: 'avatar.jpg',
      type: 'image/jpeg',
    } as any);

    const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/user/upload-avatar`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.message || 'Upload failed');
    alert('Profile photo updated!');
    setShowPhotoModal(false);
  } catch (err) {
    console.error(err);
    alert('Failed to upload photo');
  } finally {
    setUploading(false);
  }
};


  return (
    <SafeAreaView edges={['bottom']} className='flex-1 pt-12 bg-white'>
      <StatusBar barStyle={'dark-content'} backgroundColor={'#ffffff'} />

      {/* Header */}
      <View className='px-4 bg-white py-4 border-b border-gray-300'>
        <Text className='text-2xl font-poppins text-gray-600'>Profile</Text>
        <Text className='text-sm font-poppins text-gray-400'>
          Welcome back, {user?.name || 'User'}
        </Text>
      </View>

      <ScrollView className='flex-1'>
        <View className='p-4'>
          {/* Profile Header */}
          <View className='bg-white rounded-2xl shadow border-gray-100 p-4 mb-4'>
            <View className='items-center'>
              <View className='relative'>
                <Image
                  source={{
                    uri:
                      selectedImage ||
                      user?.avatar?.url ||
                      'https://via.placeholder.com/150',
                  }}
                  className='w-24 h-24 rounded-full'
                  resizeMode='cover'
                />
                <TouchableOpacity
                  onPress={pickImage}
                  activeOpacity={0.7}
                  className='absolute bottom-1 right-1 bg-blue-600 rounded-full p-1'
                >
                  <Ionicons name='camera-outline' size={14} color='white' />
                </TouchableOpacity>
              </View>

              <View className='mt-3'>
                <Text className='text-sm font-poppins text-gray-700'>
                  {user?.name || 'User'}
                </Text>
                <Text className='text-xs font-poppins text-gray-400'>
                  {user?.email || 'user@gmail.com'}
                </Text>
              </View>
            </View>
          </View>

          {/* Menu Items */}
          <View className='gap-3'>
            {menuItem.map((item) => (
              <TouchableOpacity
                key={item.id}
                onPress={item.onPress}
                activeOpacity={0.8}
                className='flex-row items-center justify-between bg-white rounded-xl p-4 border border-gray-100'
              >
                <View className='flex-row gap-3 items-center'>
                  <View className='w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center'>
                    <Ionicons name={item.icon as any} size={22} color={item.iconColor} />
                  </View>
                  <View>
                    <Text className='text-sm font-poppins text-gray-700'>{item.title}</Text>
                    <Text className='text-xs font-poppins text-gray-400'>{item.subtitle}</Text>
                  </View>
                </View>
                <Ionicons name='chevron-forward-outline' size={20} color='gray' />
              </TouchableOpacity>
            ))}
          </View>

          {/* Logout */}
          <View className='mt-8'>
            <TouchableOpacity
              onPress={() => router.push('/(routes)/login')}
              activeOpacity={0.7}
              className='bg-red-500 rounded-xl py-3 flex-row justify-center items-center'
            >
              <Ionicons name='log-out-outline' size={20} color='white' />
              <Text className='text-white ml-2 font-poppins text-sm'>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* 🖼️ Modal for image preview */}
      <Modal visible={showPhotoModal} transparent animationType='fade'>
        <View className='flex-1 bg-black/60 justify-center items-center'>
          <View className='bg-white rounded-2xl p-6 w-4/5'>
            <Text className='text-center font-poppins text-base mb-4'>Preview Image</Text>
            <Image source={{ uri: selectedImage || '' }} className='w-40 h-40 rounded-full self-center mb-4' />
            {uploading ? (
              <ActivityIndicator size='large' color='blue' />
            ) : (
              <View className='flex-row justify-between'>
                <TouchableOpacity
                  onPress={() => setShowPhotoModal(false)}
                  className='bg-gray-300 rounded-xl px-4 py-2'
                >
                  <Text>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleUpload}
                  className='bg-blue-600 rounded-xl px-4 py-2'
                >
                  <Text className='text-white'>Upload</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
