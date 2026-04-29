import React from 'react';
import { useRouter } from 'expo-router';
import { verifyPin } from '../../src/services/api';
import { GradientBackground } from '../../src/components/GradientBackground';
import { PinPad } from '../../src/components/PinPad';

export default function PinScreen() {
  const router = useRouter();

  const handleSubmit = async (pin: string) => {
    const res = await verifyPin(pin);
    if (res?.data?.verified) {
      router.replace('/parent/dashboard');
    } else {
      throw new Error('Incorrect PIN');
    }
  };

  return (
    <GradientBackground>
      <PinPad onSubmit={handleSubmit} onCancel={() => router.back()} />
    </GradientBackground>
  );
}
