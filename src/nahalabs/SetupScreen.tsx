import React, {useEffect, useState} from 'react';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';

import {runNahaLabsSetup} from './bootstrap';

export const SetupScreen: React.FC = () => {
  const [status, setStatus] = useState('Starting up');
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setError(null);
    runNahaLabsSetup(t => live && setStatus(t)).catch(e => {
      if (live) {
        setError(String(e?.message ?? e));
      }
    });
    return () => {
      live = false;
    };
  }, [attempt]);

  return (
    <View
      testID="nahalabs-setup"
      style={{
        flex: 1,
        backgroundColor: '#F5F5F7',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 28,
      }}>
      <Text style={{fontSize: 13, letterSpacing: 3, color: '#355241', fontWeight: '700'}}>
        NAHALABS
      </Text>
      <Text style={{fontSize: 24, fontWeight: '600', color: '#1D1D1F', marginTop: 8, textAlign: 'center'}}>
        Claims Leakage Pal
      </Text>
      <Text style={{fontSize: 13, color: '#6E6E73', marginTop: 4, textAlign: 'center'}}>
        a revenue protection and recovery company
      </Text>
      {error ? (
        <>
          <Text style={{marginTop: 28, color: '#B00020', textAlign: 'center'}}>
            Setup did not finish: {error}
          </Text>
          <TouchableOpacity
            onPress={() => setAttempt(a => a + 1)}
            style={{marginTop: 16, backgroundColor: '#355241', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 24}}>
            <Text style={{color: '#fff', fontWeight: '600'}}>Try again</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <ActivityIndicator style={{marginTop: 28}} color="#355241" />
          <Text style={{marginTop: 14, color: '#1D1D1F', textAlign: 'center'}}>{status}</Text>
        </>
      )}
    </View>
  );
};
