import { useRouter } from 'expo-router';
import React from 'react';
import { AccountScreen } from '../screens/AccountScreen';

export default function Account() {
  const router = useRouter();
  return <AccountScreen onBack={() => router.back()} />;
}
